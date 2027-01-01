#!/usr/bin/env python3
"""
臺中市豐原區南陽國小三～五年級多元題型平板測驗系統 — 自動化驗收腳本
檢查項目：
1. JS 語法檢查（node --check）與 manifest.json 格式檢查
2. data/registry.js 與全部 15 個題庫檔（g3/g4/g5 × 5 科）載入與結構合法性
3. 題目 ID 全域唯一、無重複題幹、年級與科目欄位一致
4. 8 種真實國小考卷題型必填欄位與答案邊界嚴格驗證
5. 題型覆蓋率檢核（各年級皆涵蓋全部 8 種題型、各科多元題型 >= 4 種）
6. 安全紅線檢查：零外部 CDN、全相對路徑（./...）、localStorage 統一前綴 nyes_exam_、零個資掃描
"""

import json
import re
import subprocess
import sys
from pathlib import Path

ROOT = Path(__file__).resolve().parent.parent
GRADES = [3, 4, 5]
SUBJECTS = ["chinese", "math", "science", "social", "english"]
ALLOWED_TYPES = {"single", "tf", "multi", "fill", "match", "order", "math_work", "open"}
MIN_QUESTIONS_PER_FILE = 10

errors = []
warnings = []


def add_error(msg: str) -> None:
    errors.append(msg)


def add_warning(msg: str) -> None:
    warnings.append(msg)


def check_js_syntax() -> None:
    js_files = [
        ROOT / "js" / "engine.js",
        ROOT / "sw.js",
        ROOT / "data" / "registry.js",
    ]
    for g in GRADES:
        for s in SUBJECTS:
            js_files.append(ROOT / "data" / f"g{g}" / f"{s}.js")

    for path in js_files:
        if not path.exists():
            add_error(f"缺少必要檔案：{path.relative_to(ROOT)}")
            continue
        proc = subprocess.run(
            ["node", "--check", str(path)],
            capture_output=True,
            text=True,
        )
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


def load_registry_and_banks():
    loader_script = r"""
const fs = require('fs');
const path = require('path');
const vm = require('vm');

const root = process.argv[1];
const sandbox = { window: {} };
sandbox.window = sandbox;
const ctx = vm.createContext(sandbox);

function runFile(relPath) {
  const full = path.join(root, relPath);
  const code = fs.readFileSync(full, 'utf8');
  vm.runInContext(code, ctx, { filename: relPath });
}

runFile('data/registry.js');
for (const g of [3, 4, 5]) {
  for (const s of ['chinese', 'math', 'science', 'social', 'english']) {
    runFile(`data/g${g}/${s}.js`);
  }
}

process.stdout.write(JSON.stringify({
  registry: sandbox.EXAM_REGISTRY,
  bank: sandbox.EXAM_BANK
}));
"""
    proc = subprocess.run(
        ["node", "-e", loader_script, str(ROOT)],
        capture_output=True,
        text=True,
    )
    if proc.returncode != 0:
        add_error(f"透過 Node 載入題庫失敗：{proc.stderr.strip()}")
        return None, None
    try:
        payload = json.loads(proc.stdout)
        return payload.get("registry"), payload.get("bank")
    except json.JSONDecodeError as exc:
        add_error(f"題庫輸出 JSON 解析失敗：{exc}")
        return None, None


def validate_question(q: dict, expected_grade: int, expected_subject: str, bank_key: str) -> None:
    qid = q.get("id")
    prefix = f"[{bank_key}:{qid}]"

    # 共通必填欄位檢查
    required_common = ["id", "grade", "subject", "unit", "type", "q", "exp", "points"]
    for field in required_common:
        if field not in q or q[field] is None or (isinstance(q[field], str) and q[field].strip() == ""):
            add_error(f"{prefix} 缺少或空白共通欄位：{field}")

    if q.get("grade") != expected_grade:
        add_error(f"{prefix} grade 應為 {expected_grade}，實際為 {q.get('grade')}")
    if q.get("subject") != expected_subject:
        add_error(f"{prefix} subject 應為 {expected_subject}，實際為 {q.get('subject')}")

    points = q.get("points")
    if not isinstance(points, (int, float)) or points <= 0:
        add_error(f"{prefix} points 必須為正數，目前為 {points}")

    qtype = q.get("type")
    if qtype not in ALLOWED_TYPES:
        add_error(f"{prefix} 不支援的題型 type：{qtype}")
        return

    if "tts" in q and (not isinstance(q["tts"], str) or q["tts"].strip() == ""):
        add_error(f"{prefix} 可選欄位 tts 若提供則不可為空字串")

    # 8 種題型專屬欄位嚴格檢核
    if qtype == "single":
        opts = q.get("options")
        ans = q.get("ans")
        if not isinstance(opts, list) or len(opts) != 4 or any(not isinstance(o, str) or not o.strip() for o in opts):
            add_error(f"{prefix} single 題型必須包含 4 個非空字串 options")
        if not isinstance(ans, int) or isinstance(ans, bool) or not (0 <= ans < 4):
            add_error(f"{prefix} single 題型 ans 必須為 0~3 整數，目前為 {ans}")

    elif qtype == "tf":
        if not isinstance(q.get("ans"), bool):
            add_error(f"{prefix} tf 題型 ans 必須為布林值 true/false，目前為 {q.get('ans')}")

    elif qtype == "multi":
        opts = q.get("options")
        ans = q.get("ans")
        if not isinstance(opts, list) or len(opts) < 4:
            add_error(f"{prefix} multi 題型至少需 4 個選項")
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


def check_security_and_paths() -> None:
    code_files = [
        ROOT / "index.html",
        ROOT / "css" / "style.css",
        ROOT / "js" / "engine.js",
        ROOT / "manifest.json",
        ROOT / "sw.js",
        ROOT / "data" / "registry.js",
    ]
    for g in GRADES:
        for s in SUBJECTS:
            code_files.append(ROOT / "data" / f"g{g}" / f"{s}.js")

    ext_url_re = re.compile(r"https?://", re.IGNORECASE)
    abs_asset_re = re.compile(r"""(?:src|href)\s*=\s*["']/(?!/)""", re.IGNORECASE)
    email_re = re.compile(r"[A-Za-z0-9._%+-]+@[A-Za-z0-9.-]+\.[A-Za-z]{2,}")
    phone_re = re.compile(r"\b09\d{2}[- ]?\d{3}[- ]?\d{3}\b")
    tw_id_re = re.compile(r"\b[A-Z][12]\d{8}\b")

    for path in code_files:
        if not path.exists():
            continue
        rel = path.relative_to(ROOT)
        text = path.read_text(encoding="utf-8")

        if ext_url_re.search(text):
            add_error(f"偵測到外部連結（違反零外部 CDN 紅線）：{rel}")
        if path.suffix in (".html", ".css") and abs_asset_re.search(text):
            add_error(f"偵測到根目錄絕對路徑（應改用 ./ 相對路徑）：{rel}")
        if email_re.search(text):
            add_error(f"偵測到疑似電子郵件地址（違反零個資紅線）：{rel}")
        if phone_re.search(text):
            add_error(f"偵測到疑似手機號碼（違反零個資紅線）：{rel}")
        if tw_id_re.search(text):
            add_error(f"偵測到疑似身分證字號（違反零個資紅線）：{rel}")

    # 檢查 engine.js 所有 localStorage 鍵名常數皆為 nyes_exam_ 開頭
    engine_text = (ROOT / "js" / "engine.js").read_text(encoding="utf-8")
    storage_block = re.search(r"const\s+STORAGE_KEYS\s*=\s*\{([\s\S]*?)\};", engine_text)
    if not storage_block:
        add_error("js/engine.js 未定義 STORAGE_KEYS")
    else:
        for key_val in re.findall(r":\s*'([^']+)'", storage_block.group(1)):
            if not key_val.startswith("nyes_exam_"):
                add_error(f"localStorage 鍵名違反前綴規範（須以 nyes_exam_ 開頭）：{key_val}")

    # 檢查 sw.js 具備 Network-First 與版本號
    sw_text = (ROOT / "sw.js").read_text(encoding="utf-8")
    if "CACHE_VERSION" not in sw_text:
        add_error("sw.js 缺少 CACHE_VERSION 版本號定義")
    if "fetch(req)" not in sw_text and "fetch(event.request)" not in sw_text:
        add_error("sw.js 未實作 Network-First 的 fetch 邏輯")


def main() -> int:
    print("=== 南陽國小多元題型平板測驗系統 — 自動化驗收開始 ===")
    check_js_syntax()
    check_manifest()
    check_security_and_paths()

    registry, bank = load_registry_and_banks()
    if registry is None or bank is None:
        for err in errors:
            print(f"[FAIL] {err}")
        return 1

    seen_ids = {}
    seen_stems = {}
    total_questions = 0
    global_type_counts = {t: 0 for t in ALLOWED_TYPES}

    for g in GRADES:
        grade_cfg = registry.get("grades", {}).get(str(g))
        if not grade_cfg:
            add_error(f"registry.js 缺少 {g} 年級設定")
            continue

        grade_types = set()
        for s in SUBJECTS:
            meta = grade_cfg.get("subjects", {}).get(s)
            if not meta:
                add_error(f"registry.js 缺少 {g} 年級 {s} 科目設定")
                continue

            bank_key = f"g{g}_{s}"
            if meta.get("bankKey") != bank_key:
                add_error(f"registry.js {bank_key} 的 bankKey 設定不符：{meta.get('bankKey')}")
            expected_file = f"./data/g{g}/{s}.js"
            if meta.get("file") != expected_file:
                add_error(f"registry.js {bank_key} 的 file 路徑必須為 {expected_file}")

            qlist = bank.get(bank_key)
            if not isinstance(qlist, list):
                add_error(f"window.EXAM_BANK['{bank_key}'] 未正確掛載為陣列")
                continue

            if len(qlist) < MIN_QUESTIONS_PER_FILE:
                add_error(f"{bank_key} 題數不足（目前 {len(qlist)} 題，需至少 {MIN_QUESTIONS_PER_FILE} 題）")

            subj_types = set()
            tts_count = 0
            for q in qlist:
                total_questions += 1
                validate_question(q, g, s, bank_key)
                qid = q.get("id")
                if qid in seen_ids:
                    add_error(f"題目 ID 重複：{qid}（同時出現在 {seen_ids[qid]} 與 {bank_key}）")
                else:
                    seen_ids[qid] = bank_key

                stem_norm = re.sub(r"\s+", "", str(q.get("q", "")))
                if stem_norm in seen_stems:
                    add_error(f"題幹重複：{qid} 與 {seen_stems[stem_norm]} 題幹完全相同")
                else:
                    seen_stems[stem_norm] = qid

                qtype = q.get("type")
                if qtype in ALLOWED_TYPES:
                    subj_types.add(qtype)
                    grade_types.add(qtype)
                    global_type_counts[qtype] += 1
                if q.get("tts"):
                    tts_count += 1

            if len(subj_types) < 4:
                add_error(f"{bank_key} 題型過於單一（目前僅 {len(subj_types)} 種：{sorted(subj_types)}，需 >= 4 種）")
            if s == "english" and tts_count < 4:
                add_error(f"{bank_key} 英語科含 tts 朗讀題數過少（目前 {tts_count} 題，建議 >= 4 題）")

        missing_types = ALLOWED_TYPES - grade_types
        if missing_types:
            add_error(f"{g} 年級尚未完整覆蓋全部 8 種題型，缺少：{sorted(missing_types)}")

    print(f"已檢查題庫檔案：15 個｜累計總題數：{total_questions} 題")
    print("各題型分布統計：")
    for t in sorted(global_type_counts):
        print(f"  - {t:10s}: {global_type_counts[t]} 題")

    if warnings:
        print("\n警告事項：")
        for w in warnings:
            print(f"  [WARN] {w}")

    if errors:
        print(f"\n=== 驗收失敗：共發現 {len(errors)} 項錯誤 ===")
        for e in errors:
            print(f"  [FAIL] {e}")
        return 1

    print("\n=== ALL PASS：全部 15 個題庫、8 種題型、JS 語法、相對路徑、零 CDN 與零個資檢核全數通過！ ===")
    return 0


if __name__ == "__main__":
    sys.exit(main())
