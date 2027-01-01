#!/usr/bin/env python3
"""
臺中市豐原區南陽國小三～五年級多元題型平板測驗系統 — 版本解耦自動化驗收腳本
檢查項目：
1. 掃描 data/ 底下所有題庫檔，驗證與 data/registry.js 的 AVAILABLE_BANKS 100% 一致（路徑、鍵名、題數）
2. JS 語法檢查（node --check）與 manifest.json 格式檢查
3. 題目共通欄位（含 grade/semester/subject/publisher）、ID 版本前綴、全域唯一性與無重複題幹
4. 8 種真實國小考卷題型必填欄位與答案邊界嚴格檢核
5. 超綱防呆檢查：確認五上社會無五下臺灣史關鍵字、五上數學無表面積／容積／百分率等五下超綱題
6. 安全與整合檢核：零外部 CDN、全相對路徑（./...）、DOM ID 完整性、SW 資源路徑存在、localStorage 前綴 nyes_exam_、零個資
"""

import json
import re
import subprocess
import sys
from pathlib import Path

ROOT = Path(__file__).resolve().parent.parent
ALLOWED_TYPES = {"single", "tf", "multi", "fill", "match", "order", "math_work", "open"}
ALLOWED_PERIODS = {"midterm", "final"}
SUBJ_ABBR = {"chinese": "ch", "math": "ma", "science": "sc", "social": "so", "english": "en"}
PUB_ABBR = {"kangxuan": "kx", "hanlin": "hl", "nanyi": "ny"}

# 五上 108 課綱不超綱防呆關鍵字（避免混入五下或舊課綱單元）
FORBIDDEN_G5_S1_SOCIAL = ["清領", "清帝國", "日治", "日據", "八堡圳", "嘉南大圳", "瑠公圳", "總督府", "二二八", "十大建設", "牡丹社", "劉銘傳"]
FORBIDDEN_G5_S1_MATH = ["表面積", "容積", "百分率", "打折", "打八折", "立方公尺"]
FORBIDDEN_G5_S1_SCIENCE = ["酸鹼", "石蕊試紙", "紫色高麗菜", "摩擦力", "彈簧秤", "營養器官", "種子傳播"]

# Phase 2 五年級上學期五科正式題庫強制規格（每科 100 題、期中 50 / 期末 50、合計 500 題）
PHASE2_G5_S1_TARGETS = {
    "g5_s1_math_kangxuan": {
        "total": 100, "midterm": 50, "final": 50,
        "types": {"tf": 15, "single": 25, "fill": 25, "math_work": 35},
    },
    "g5_s1_chinese_nanyi": {
        "total": 100, "midterm": 50, "final": 50,
        "types": {"fill": 35, "single": 30, "order": 15, "match": 10, "open": 10},
    },
    "g5_s1_science_kangxuan": {
        "total": 100, "midterm": 50, "final": 50,
        "types": {"tf": 20, "single": 30, "multi": 20, "match": 15, "fill": 10, "open": 5},
    },
    "g5_s1_social_kangxuan": {
        "total": 100, "midterm": 50, "final": 50,
        "types": {"tf": 20, "single": 35, "multi": 15, "match": 15, "order": 10, "open": 5},
    },
    "g5_s1_english_kangxuan": {
        "total": 100, "midterm": 50, "final": 50,
        "types": {"single": 30, "fill": 25, "match": 20, "order": 20, "tf": 5},
        "min_tts": 25,
    },
}

errors = []


def add_error(msg: str) -> None:
    errors.append(msg)


def discover_bank_files() -> list[Path]:
    data_dir = ROOT / "data"
    files = sorted(
        p for p in data_dir.rglob("*.js")
        if p.name not in ("registry.js", "curriculum_map.js")
    )
    return files


def check_js_syntax(bank_files: list[Path]) -> None:
    js_files = [
        ROOT / "js" / "generator.js",
        ROOT / "js" / "gen_math.js",
        ROOT / "js" / "engine.js",
        ROOT / "sw.js",
        ROOT / "data" / "registry.js",
        ROOT / "data" / "curriculum_map.js",
    ] + bank_files

    for path in js_files:
        if not path.exists():
            add_error(f"缺少必要檔案：{path.relative_to(ROOT)}")
            continue
        proc = subprocess.run(["node", "--check", str(path)], capture_output=True, text=True)
        if proc.returncode != 0:
            add_error(f"JS 語法錯誤 ({path.relative_to(ROOT)}): {proc.stderr.strip()}")


def check_manifest() -> None:
    manifest_path = ROOT / "manifest.json"
    if not manifest_path.exists():
        add_error("缺少 manifest.json")
        return
    try:
        data = json.loads(manifest_path.read_text(encoding="utf-8"))
    except json.JSONDecodeError as exc:
        add_error(f"manifest.json 解析失敗：{exc}")
        return

    for key in ("start_url", "scope"):
        val = str(data.get(key, ""))
        if not val.startswith("./"):
            add_error(f"manifest.json 的 {key} 必須使用相對路徑（./...），目前為：{val}")
    for icon in data.get("icons", []):
        src = str(icon.get("src", ""))
        if not src.startswith("./"):
            add_error(f"manifest.json 的 icon src 必須使用相對路徑（./...），目前為：{src}")


def load_registry_and_banks(bank_files: list[Path]):
    rel_list = [p.relative_to(ROOT).as_posix() for p in bank_files]
    loader_script = r"""
const fs = require('fs');
const path = require('path');
const vm = require('vm');

const root = process.argv[1];
const files = JSON.parse(process.argv[2]);
const sandbox = { window: {} };
sandbox.window = sandbox;
const ctx = vm.createContext(sandbox);

function runFile(relPath) {
  const full = path.join(root, relPath);
  const code = fs.readFileSync(full, 'utf8');
  vm.runInContext(code, ctx, { filename: relPath });
}

runFile('data/registry.js');
for (const f of files) {
  runFile(f);
}

process.stdout.write(JSON.stringify({
  registry: sandbox.EXAM_REGISTRY,
  availableBanks: sandbox.AVAILABLE_BANKS,
  bank: sandbox.EXAM_BANK
}));
"""
    proc = subprocess.run(
        ["node", "-e", loader_script, str(ROOT), json.dumps(rel_list)],
        capture_output=True,
        text=True,
    )
    if proc.returncode != 0:
        add_error(f"透過 Node 載入題庫失敗：{proc.stderr.strip()}")
        return None, None, None
    try:
        payload = json.loads(proc.stdout)
        return payload.get("registry"), payload.get("availableBanks"), payload.get("bank")
    except json.JSONDecodeError as exc:
        add_error(f"題庫輸出 JSON 解析失敗：{exc}")
        return None, None, None


def validate_question(q: dict, meta: dict, bank_key: str, unit_map: dict) -> None:
    qid = q.get("id")
    prefix = f"[{bank_key}:{qid}]"

    required_common = ["id", "grade", "semester", "subject", "publisher", "unitId", "examPeriod", "unit", "type", "q", "exp", "points"]
    for field in required_common:
        if field not in q or q[field] is None or (isinstance(q[field], str) and q[field].strip() == ""):
            add_error(f"{prefix} 缺少或空白共通欄位：{field}")

    for field in ("grade", "semester", "subject", "publisher"):
        if q.get(field) != meta.get(field):
            add_error(f"{prefix} {field} 應為 {meta.get(field)}，實際為 {q.get(field)}")

    unit_id = q.get("unitId")
    exam_period = q.get("examPeriod")
    if exam_period not in ALLOWED_PERIODS:
        add_error(f"{prefix} examPeriod 必須為 'midterm' 或 'final'，目前為 {exam_period}")
    if unit_id not in unit_map:
        add_error(f"{prefix} unitId '{unit_id}' 未定義於 registry.js 的 {bank_key}.units 中")
    else:
        expected_period = unit_map[unit_id].get("period")
        if exam_period in ALLOWED_PERIODS and exam_period != expected_period:
            add_error(f"{prefix} examPeriod ({exam_period}) 與 registry.js 單元 '{unit_id}' 所屬期別 ({expected_period}) 不符")

    expected_id_prefix = f"g{meta['grade']}_s{meta['semester']}_{SUBJ_ABBR[meta['subject']]}_{PUB_ABBR[meta['publisher']]}_"
    if not isinstance(qid, str) or not qid.startswith(expected_id_prefix):
        add_error(f"{prefix} ID 須以版本前綴 {expected_id_prefix} 開頭")

    points = q.get("points")
    if not isinstance(points, (int, float)) or points <= 0:
        add_error(f"{prefix} points 必須為正數，目前為 {points}")

    # 五上 108 課綱超綱防呆檢核
    combined_text = f"{q.get('unit', '')} {q.get('q', '')} {q.get('exp', '')}"
    if meta["grade"] == 5 and meta["semester"] == 1:
        if meta["subject"] == "social":
            for kw in FORBIDDEN_G5_S1_SOCIAL:
                if kw in combined_text:
                    add_error(f"{prefix} 五上社會疑含五下超綱關鍵字：「{kw}」")
        elif meta["subject"] == "math":
            for kw in FORBIDDEN_G5_S1_MATH:
                if kw in combined_text:
                    add_error(f"{prefix} 五上數學疑含五下超綱關鍵字：「{kw}」")
        elif meta["subject"] == "science":
            for kw in FORBIDDEN_G5_S1_SCIENCE:
                if kw in combined_text:
                    add_error(f"{prefix} 五上自然疑含舊課綱／五下超綱關鍵字：「{kw}」")

    qtype = q.get("type")
    if qtype not in ALLOWED_TYPES:
        add_error(f"{prefix} 不支援的題型 type：{qtype}")
        return

    if "tts" in q and (not isinstance(q["tts"], str) or q["tts"].strip() == ""):
        add_error(f"{prefix} 可選欄位 tts 若提供則不可為空字串")

    if qtype == "single":
        opts = q.get("options")
        ans = q.get("ans")
        if not isinstance(opts, list) or len(opts) != 4 or any(not isinstance(o, str) or not o.strip() for o in opts):
            add_error(f"{prefix} single 題型必須包含 4 個非空字串 options")
        else:
            norm_opts = [re.sub(r"\s+", "", o) for o in opts]
            if len(set(norm_opts)) != len(norm_opts):
                add_error(f"{prefix} single 題型 options 含有重複選項：{opts}")
        if not isinstance(ans, int) or isinstance(ans, bool) or not (0 <= ans < 4):
            add_error(f"{prefix} single 題型 ans 必須為 0~3 整數，目前為 {ans}")

    elif qtype == "tf":
        if not isinstance(q.get("ans"), bool):
            add_error(f"{prefix} tf 題型 ans 必須為布林值 true/false，目前為 {q.get('ans')}")

    elif qtype == "multi":
        opts = q.get("options")
        ans = q.get("ans")
        if not isinstance(opts, list) or len(opts) < 4 or any(not isinstance(o, str) or not o.strip() for o in opts):
            add_error(f"{prefix} multi 題型至少需 4 個非空字串選項")
        else:
            norm_opts = [re.sub(r"\s+", "", o) for o in opts]
            if len(set(norm_opts)) != len(norm_opts):
                add_error(f"{prefix} multi 題型 options 含有重複選項：{opts}")
        if not isinstance(ans, list) or len(ans) < 1:
            add_error(f"{prefix} multi 題型 ans 必須為非空索引陣列")
        elif isinstance(opts, list):
            if any(not isinstance(i, int) or isinstance(i, bool) or not (0 <= i < len(opts)) for i in ans):
                add_error(f"{prefix} multi 題型 ans 索引超出選項範圍：{ans}")
            if len(set(ans)) != len(ans):
                add_error(f"{prefix} multi 題型 ans 含有重複索引：{ans}")

    elif qtype == "fill":
        blanks = q.get("blanks")
        if not isinstance(blanks, list) or len(blanks) < 1:
            add_error(f"{prefix} fill 題型必須包含至少 1 個 blanks 項目")
        else:
            for bi, blank in enumerate(blanks):
                if not isinstance(blank, dict):
                    add_error(f"{prefix} fill blanks[{bi}] 必須為物件")
                    continue
                acc = blank.get("accept")
                if not isinstance(acc, list) or len(acc) < 1 or any(not isinstance(a, str) or not a.strip() for a in acc):
                    add_error(f"{prefix} fill blanks[{bi}].accept 必須為非空字串陣列")

    elif qtype == "match":
        left = q.get("left")
        right = q.get("right")
        ans = q.get("ans")
        if not isinstance(left, list) or len(left) < 2:
            add_error(f"{prefix} match 題型 left 至少需 2 項")
        if not isinstance(right, list) or len(right) < 2:
            add_error(f"{prefix} match 題型 right 至少需 2 項")
        if not isinstance(ans, list) or (isinstance(left, list) and len(ans) != len(left)):
            add_error(f"{prefix} match 題型 ans 長度必須等於 left 長度")
        elif isinstance(right, list):
            if any(not isinstance(i, int) or isinstance(i, bool) or not (0 <= i < len(right)) for i in ans):
                add_error(f"{prefix} match 題型 ans 索引超出 right 範圍：{ans}")
            if len(set(ans)) != len(ans):
                add_error(f"{prefix} match 題型 ans 含有重複配對索引：{ans}")

    elif qtype == "order":
        items = q.get("items")
        ans = q.get("ans")
        if not isinstance(items, list) or len(items) < 3:
            add_error(f"{prefix} order 題型 items 至少需 3 張詞卡")
        if not isinstance(ans, list) or len(ans) < 3:
            add_error(f"{prefix} order 題型 ans 至少需 3 項")
        if isinstance(items, list) and isinstance(ans, list):
            if sorted(items) != sorted(ans):
                add_error(f"{prefix} order 題型 items 與 ans 元素集合不一致")
            if items == ans:
                add_error(f"{prefix} order 題型 items 尚未打亂順序（與 ans 完全相同）")

    elif qtype == "math_work":
        ans = q.get("ans")
        steps = q.get("steps")
        if not isinstance(ans, list) or len(ans) < 1 or any(not isinstance(a, str) or not a.strip() for a in ans):
            add_error(f"{prefix} math_work 題型 ans 必須為非空答案字串陣列")
        if not isinstance(steps, list) or len(steps) < 2 or any(not isinstance(s, str) or not s.strip() for s in steps):
            add_error(f"{prefix} math_work 題型 steps 必須包含至少 2 條標準解題步驟")
        if "ansUnit" in q and not isinstance(q["ansUnit"], str):
            add_error(f"{prefix} math_work 題型 ansUnit 必須為字串")

    elif qtype == "open":
        sample = q.get("sample")
        rubric = q.get("rubric")
        if not isinstance(sample, str) or not sample.strip():
            add_error(f"{prefix} open 題型必須包含非空 sample 參考範例")
        if not isinstance(rubric, list) or not (2 <= len(rubric) <= 4) or any(not isinstance(r, str) or not r.strip() for r in rubric):
            add_error(f"{prefix} open 題型 rubric 必須包含 2~4 項評分檢核點")


def check_security_and_integration(bank_files: list[Path], available_banks: dict) -> None:
    code_files = [
        ROOT / "index.html",
        ROOT / "css" / "style.css",
        ROOT / "js" / "generator.js",
        ROOT / "js" / "gen_math.js",
        ROOT / "js" / "engine.js",
        ROOT / "manifest.json",
        ROOT / "sw.js",
        ROOT / "data" / "registry.js",
        ROOT / "data" / "curriculum_map.js",
    ] + bank_files

    ext_url_re = re.compile(r"https?://", re.IGNORECASE)
    abs_asset_re = re.compile(r"""(?:src|href)\s*=\s*["']/(?!/)""", re.IGNORECASE)
    email_re = re.compile(r"[A-Za-z0-9._%+-]+@[A-Za-z0-9.-]+\.[A-Za-z]{2,}")
    phone_re = re.compile(r"\b09\d{2}[- ]?\d{3}[- ]?\d{3}\b")
    tw_id_re = re.compile(r"\b[A-Z][12]\d{8}\b")

    for path in code_files:
        rel = path.relative_to(ROOT)
        text = path.read_text(encoding="utf-8")
        if ext_url_re.search(text):
            add_error(f"偵測到外部連結（違反零外部 CDN 紅線）：{rel}")
        if path.suffix in (".html", ".css") and abs_asset_re.search(text):
            add_error(f"偵測到根目錄絕對路徑（應改用 ./ 相對路徑）：{rel}")
        if email_re.search(text):
            add_error(f"偵測到疑似電子郵件（違反零個資紅線）：{rel}")
        if phone_re.search(text):
            add_error(f"偵測到疑似手機號碼（違反零個資紅線）：{rel}")
        if tw_id_re.search(text):
            add_error(f"偵測到疑似身分證字號（違反零個資紅線）：{rel}")

    # 檢查 index.html 未寫死任何題庫 script（須由引擎動態載入）
    html_text = (ROOT / "index.html").read_text(encoding="utf-8")
    hardcoded_banks = re.findall(r'src=["\']\./data/g\d+/[^"\']+["\']', html_text)
    if hardcoded_banks:
        add_error(f"index.html 不應寫死題庫 <script>（應由引擎動態按需載入）：{hardcoded_banks}")

    # 檢查 engine.js 所有 $('id') 在 index.html 皆存在
    engine_text = (ROOT / "js" / "engine.js").read_text(encoding="utf-8")
    html_ids = set(re.findall(r'id="([^"]+)"', html_text))
    js_ids = set(re.findall(r"\$\('([^']+)'\)", engine_text))
    missing_ids = sorted(js_ids - html_ids)
    if missing_ids:
        add_error(f"js/engine.js 引用了 index.html 不存在的 DOM ID：{missing_ids}")

    # 檢查 engine.js 所有 STORAGE_KEYS 皆以 nyes_exam_ 開頭且包含 nyes_exam_version_prefs
    storage_block = re.search(r"const\s+STORAGE_KEYS\s*=\s*\{([\s\S]*?)\};", engine_text)
    if not storage_block:
        add_error("js/engine.js 未定義 STORAGE_KEYS")
    else:
        vals = re.findall(r":\s*'([^']+)'", storage_block.group(1))
        for kv in vals:
            if not kv.startswith("nyes_exam_"):
                add_error(f"localStorage 鍵名須以 nyes_exam_ 開頭：{kv}")
        if "nyes_exam_version_prefs" not in vals:
            add_error("STORAGE_KEYS 缺少版本偏好鍵名 nyes_exam_version_prefs")
        if "nyes_exam_unit_prefs" not in vals:
            add_error("STORAGE_KEYS 缺少單元勾選記憶鍵名 nyes_exam_unit_prefs")

    # 檢查 sw.js Network-First、版本號、所有快取資源存在且涵蓋全部已建置題庫
    sw_text = (ROOT / "sw.js").read_text(encoding="utf-8")
    if "CACHE_VERSION" not in sw_text:
        add_error("sw.js 缺少 CACHE_VERSION 版本號定義")
    if "fetch(req)" not in sw_text and "fetch(event.request)" not in sw_text:
        add_error("sw.js 未實作 Network-First 的 fetch 策略")
    sw_assets = set(re.findall(r"'(\./[^']*)'", sw_text))
    for asset in sorted(sw_assets):
        if asset != "./" and not (ROOT / asset[2:]).exists():
            add_error(f"sw.js 快取清單包含不存在的檔案：{asset}")
    for meta in (available_banks or {}).values():
        if meta["file"] not in sw_assets:
            add_error(f"sw.js 尚未將已建置題庫納入離線快取：{meta['file']}")


def main() -> int:
    print("=== 南陽國小多元題型平板測驗系統（版本解耦＋單元範圍架構）— 自動化驗收開始 ===")
    bank_files = discover_bank_files()
    if not bank_files:
        add_error("data/ 底下未找到任何題庫檔")
        print("[FAIL] data/ 底下未找到任何題庫檔")
        return 1

    check_js_syntax(bank_files)
    check_manifest()

    registry, available_banks, bank = load_registry_and_banks(bank_files)
    if registry is None or available_banks is None or bank is None:
        for err in errors:
            print(f"[FAIL] {err}")
        return 1

    check_security_and_integration(bank_files, available_banks)

    # 驗證磁碟題庫檔案與 AVAILABLE_BANKS 100% 一致
    disk_rel_set = {"./" + p.relative_to(ROOT).as_posix() for p in bank_files}
    reg_rel_set = {m["file"] for m in available_banks.values()}

    unregistered = sorted(disk_rel_set - reg_rel_set)
    missing_on_disk = sorted(reg_rel_set - disk_rel_set)
    if unregistered:
        add_error(f"磁碟存在未註冊於 AVAILABLE_BANKS 的題庫檔：{unregistered}")
    if missing_on_disk:
        add_error(f"AVAILABLE_BANKS 註冊了不存在的題庫檔：{missing_on_disk}")

    seen_ids = {}
    seen_stems = {}
    total_questions = 0
    global_type_counts = {t: 0 for t in ALLOWED_TYPES}
    g5_s1_types = set()
    period_summary = {}
    bank_type_summary = {}
    bank_tts_summary = {}
    phase2_total = 0

    for bank_key, meta in sorted(available_banks.items()):
        expected_key = f"g{meta['grade']}_s{meta['semester']}_{meta['subject']}_{meta['publisher']}"
        if bank_key != expected_key or meta.get("key") != expected_key:
            add_error(f"AVAILABLE_BANKS 鍵名格式不符：{bank_key}（應為 {expected_key}）")

        expected_file = f"./data/g{meta['grade']}/s{meta['semester']}/{meta['subject']}_{meta['publisher']}.js"
        if meta.get("file") != expected_file:
            add_error(f"{bank_key} 檔案路徑不符規範：{meta.get('file')}（應為 {expected_file}）")

        units_list = meta.get("units")
        unit_map = {}
        if not isinstance(units_list, list) or len(units_list) == 0:
            add_error(f"{bank_key} 缺少 units 單元目錄定義")
        else:
            for u in units_list:
                if not isinstance(u, dict):
                    add_error(f"{bank_key} units 含非物件項目")
                    continue
                uid = u.get("id")
                ulabel = u.get("label")
                uperiod = u.get("period")
                if not isinstance(uid, str) or not uid.strip():
                    add_error(f"{bank_key} units 含空白 id")
                    continue
                if uid in unit_map:
                    add_error(f"{bank_key} units 含重複 id：{uid}")
                if not isinstance(ulabel, str) or not ulabel.strip():
                    add_error(f"{bank_key} units[{uid}] 缺少 label")
                if uperiod not in ALLOWED_PERIODS:
                    add_error(f"{bank_key} units[{uid}] period 必須為 midterm 或 final，目前為 {uperiod}")
                unit_map[uid] = u

        qlist = bank.get(bank_key)
        if not isinstance(qlist, list):
            add_error(f"window.EXAM_BANK['{bank_key}'] 未正確掛載為陣列")
            continue

        if len(qlist) != meta.get("count"):
            add_error(f"{bank_key} 註冊題數（{meta.get('count')}）與實際題數（{len(qlist)}）不符")

        tts_count = 0
        actual_unit_counts = {uid: 0 for uid in unit_map}
        bank_period_counts = {"midterm": 0, "final": 0}
        bank_type_counts = {}
        for q in qlist:
            total_questions += 1
            validate_question(q, meta, bank_key, unit_map)
            qid = q.get("id")
            if qid in seen_ids:
                add_error(f"題目 ID 重複：{qid}（{seen_ids[qid]} 與 {bank_key}）")
            else:
                seen_ids[qid] = bank_key

            stem_norm = re.sub(r"\s+", "", str(q.get("q", "")))
            if stem_norm in seen_stems:
                add_error(f"題幹重複：{qid} 與 {seen_stems[stem_norm]} 完全相同")
            else:
                seen_stems[stem_norm] = qid

            uid = q.get("unitId")
            if uid in actual_unit_counts:
                actual_unit_counts[uid] += 1
            ep = q.get("examPeriod")
            if ep in bank_period_counts:
                bank_period_counts[ep] += 1

            qt = q.get("type")
            if qt in ALLOWED_TYPES:
                global_type_counts[qt] += 1
                bank_type_counts[qt] = bank_type_counts.get(qt, 0) + 1
                if meta["grade"] == 5 and meta["semester"] == 1:
                    g5_s1_types.add(qt)
            if q.get("tts"):
                tts_count += 1

        period_summary[bank_key] = bank_period_counts
        bank_type_summary[bank_key] = bank_type_counts
        bank_tts_summary[bank_key] = tts_count

        if bank_period_counts["midterm"] == 0 or bank_period_counts["final"] == 0:
            add_error(f"{bank_key} 期中（{bank_period_counts['midterm']} 題）與期末（{bank_period_counts['final']} 題）皆須至少有 1 題示範題")

        for uid, u in unit_map.items():
            if "count" in u and u["count"] != actual_unit_counts[uid]:
                add_error(f"{bank_key} registry.js 單元 '{uid}' 註冊題數（{u['count']}）與實際題數（{actual_unit_counts[uid]}）不符")

        if meta["subject"] == "english" and tts_count < 4:
            add_error(f"{bank_key} 英語科含 tts 朗讀題數過少（目前 {tts_count} 題）")

        # Phase 2 五上五科正式題庫強制規格驗證
        if bank_key in PHASE2_G5_S1_TARGETS:
            spec = PHASE2_G5_S1_TARGETS[bank_key]
            phase2_total += len(qlist)
            if len(qlist) != spec["total"]:
                add_error(f"[Phase 2] {bank_key} 總題數必須嚴格等於 {spec['total']} 題，目前為 {len(qlist)} 題")
            if bank_period_counts["midterm"] != spec["midterm"] or bank_period_counts["final"] != spec["final"]:
                add_error(
                    f"[Phase 2] {bank_key} 期中／期末題數須為 {spec['midterm']}/{spec['final']}，"
                    f"目前為 {bank_period_counts['midterm']}/{bank_period_counts['final']}"
                )
            for uid, cnt in actual_unit_counts.items():
                if cnt <= 0:
                    add_error(f"[Phase 2] {bank_key} 單元 '{uid}' 題數必須 > 0，目前為 {cnt}")
            if bank_type_counts != spec["types"]:
                add_error(f"[Phase 2] {bank_key} 多元題型配比不符！規定 {spec['types']}，實際 {bank_type_counts}")
            if "min_tts" in spec and tts_count < spec["min_tts"]:
                add_error(f"[Phase 2] {bank_key} 英語離線 TTS 題數須 >= {spec['min_tts']}，目前僅 {tts_count} 題")

    missing_phase2 = sorted(set(PHASE2_G5_S1_TARGETS) - set(available_banks))
    if missing_phase2:
        add_error(f"[Phase 2] 缺少五上目標題庫：{missing_phase2}")
    elif phase2_total != 500:
        add_error(f"[Phase 2] 五上五科目標題庫合計必須為 500 題，目前為 {phase2_total} 題")

    # 驗證五上已完整涵蓋全部 8 種題型
    missing_g5_types = sorted(ALLOWED_TYPES - g5_s1_types)
    if missing_g5_types:
        add_error(f"五年級上學期尚未涵蓋全部 8 種題型，缺少：{missing_g5_types}")

    # 驗證預設版本設定存在
    for gs_key in ("g3_s1", "g4_s1", "g5_s1"):
        if gs_key not in registry.get("defaultVersions", {}):
            add_error(f"registry.js 缺少 {gs_key} 預設版本設定")

    print(f"已驗證版本題庫檔：{len(available_banks)} 份｜累計總題數：{total_questions} 題（其中 Phase 2 五上五科：{phase2_total} 題）")
    for bk, m in sorted(available_banks.items()):
        pc = period_summary.get(bk, {"midterm": 0, "final": 0})
        tc = bank_type_summary.get(bk, {})
        tts_info = f"｜TTS {bank_tts_summary[bk]} 題" if m["subject"] == "english" else ""
        print(f"  - {bk:26s} ({m['count']:3d} 題｜期中 {pc['midterm']:2d} / 期末 {pc['final']:2d}{tts_info}) -> {m['file']}")
        if bk in PHASE2_G5_S1_TARGETS:
            tc_str = ", ".join(f"{k}:{v}" for k, v in sorted(tc.items()))
            print(f"      題型分布：{tc_str}")
    print("全站 8 種題型分布統計：")
    for t in sorted(global_type_counts):
        print(f"  - {t:10s}: {global_type_counts[t]} 題")

    if errors:
        print(f"\n=== 驗收失敗：共發現 {len(errors)} 項錯誤 ===")
        for e in errors:
            print(f"  [FAIL] {e}")
        return 1

    print("\n=== ALL PASS：Phase 2 五上五科 500 題、期中期末 50/50、多元題型配比、英語 TTS>=25、選項不重複、不超綱防呆、零 CDN、相對路徑與零個資檢核全數通過！ ===")
    return 0


if __name__ == "__main__":
    sys.exit(main())
