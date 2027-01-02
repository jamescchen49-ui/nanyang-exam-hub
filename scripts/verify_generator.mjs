#!/usr/bin/env node
/**
 * 臺中市豐原區南陽國小 三～六年級多元題型平板測驗系統 — 全站動態出題引擎總驗收腳本
 * 驗收項目：
 * 1. 系統日期鎖定學期函式：1 月與 8～12 月必回傳 s1，2～7 月必回傳 s2
 * 2. 全組合壓力測試：g3～g6 × s1/s2 × 康軒／翰林／南一 × 五科（含單單元與多單元情境）
 *    驗證 100 題合法多元題型、嚴格配比、無 NaN/undefined、零重複題幹、選項無重複、英語 TTS>=25、五上不超綱
 * 3. 連續生成兩回（帶入 seen_hashes）防重複機制檢核，統計五科不重複率
 * 4. 全專案紅線檢查：零外部 CDN、零個人姓名／班級／座號個資、全相對路徑（./...）、無「待擴充」殘留
 */

import fs from 'node:fs';
import path from 'node:path';
import vm from 'node:vm';
import { execFileSync } from 'node:child_process';
import { fileURLToPath } from 'node:url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const ROOT = path.resolve(__dirname, '..');

const GRADES = [3, 4, 5, 6];
const SEMESTERS = [1, 2];
const PUBLISHERS = ['kangxuan', 'hanlin', 'nanyi'];
const SUBJECTS = ['chinese', 'math', 'science', 'social', 'english'];

const EXPECTED_RATIOS = {
  chinese: { fill: 35, single: 30, order: 15, match: 10, open: 10 },
  math: { tf: 15, single: 25, fill: 25, math_work: 35 },
  science: { tf: 20, single: 30, multi: 20, match: 15, fill: 10, open: 5 },
  social: { tf: 20, single: 35, multi: 15, match: 15, order: 10, open: 5 },
  english: { single: 30, fill: 25, match: 20, order: 20, tf: 5 }
};

const FORBIDDEN_G5_S1 = {
  science: ['酸鹼', '石蕊試紙', '紫色高麗菜', '摩擦力', '彈簧秤', '營養器官', '種子傳播'],
  social: ['清領', '清帝國', '日治', '日據', '八堡圳', '嘉南大圳', '瑠公圳', '總督府', '二二八', '十大建設', '牡丹社', '劉銘傳'],
  math: ['表面積', '容積', '百分率', '打折', '打八折', '立方公尺']
};

const errors = [];
function fail(msg) {
  errors.push(msg);
}

function normalizeStem(text) {
  return String(text == null ? '' : text)
    .replace(/\u3000/g, ' ')
    .replace(/[\uFF01-\uFF5E]/g, (ch) => String.fromCharCode(ch.charCodeAt(0) - 0xfee0))
    .replace(/\s+/g, '')
    .replace(/[，。！？、；：（）()「」『』【】《》〈〉—…‧·.,!?;:'"＂＇]/g, '')
    .toLowerCase();
}

function createMemoryStorage() {
  const store = new Map();
  return {
    getItem(k) { return store.has(k) ? store.get(k) : null; },
    setItem(k, v) { store.set(String(k), String(v)); },
    removeItem(k) { store.delete(String(k)); },
    clear() { store.clear(); }
  };
}

function loadSandbox() {
  const localStorage = createMemoryStorage();
  const sandbox = {
    window: null,
    console,
    Math,
    Date,
    Set,
    Map,
    Array,
    Object,
    Number,
    BigInt,
    String,
    Boolean,
    JSON,
    RegExp,
    localStorage
  };
  sandbox.window = sandbox;
  sandbox.globalThis = sandbox;
  vm.createContext(sandbox);

  const scripts = [
    'data/registry.js',
    'data/curriculum_map.js',
    'js/generator.js',
    'js/gen_math.js',
    'js/gen_chinese.js',
    'js/gen_science.js',
    'js/gen_social.js',
    'js/gen_english.js',
    'js/engine.js'
  ];

  for (const rel of scripts) {
    const abs = path.join(ROOT, rel);
    if (!fs.existsSync(abs)) {
      fail(`缺少必要腳本檔案：${rel}`);
      continue;
    }
    const code = fs.readFileSync(abs, 'utf8');
    vm.runInContext(code, sandbox, { filename: rel });
  }

  // 同時載入現有靜態種子題庫以便完整模擬真實調度器行為
  const banks = sandbox.EXAM_REGISTRY?.AVAILABLE_BANKS || {};
  for (const [bankKey, meta] of Object.entries(banks)) {
    const rel = String(meta.file || '').replace(/^\.\//, '');
    const abs = path.join(ROOT, rel);
    if (fs.existsSync(abs)) {
      const code = fs.readFileSync(abs, 'utf8');
      vm.runInContext(code, sandbox, { filename: rel });
    } else {
      fail(`靜態種子題庫檔案不存在：${bankKey} -> ${meta.file}`);
    }
  }

  return sandbox;
}

function checkJsSyntax() {
  const jsFiles = [
    'data/registry.js',
    'data/curriculum_map.js',
    'js/generator.js',
    'js/gen_math.js',
    'js/gen_chinese.js',
    'js/gen_science.js',
    'js/gen_social.js',
    'js/gen_english.js',
    'js/engine.js',
    'sw.js'
  ];
  for (const rel of jsFiles) {
    const abs = path.join(ROOT, rel);
    try {
      execFileSync(process.execPath, ['--check', abs], { stdio: 'pipe' });
    } catch (err) {
      fail(`JS 語法檢查失敗 (${rel})：${err.stderr?.toString() || err.message}`);
    }
  }
}

function checkSemesterLock(sandbox) {
  const reg = sandbox.EXAM_REGISTRY;
  if (!reg || typeof reg.getCurrentLockedSemester !== 'function' || typeof reg.getLockedSemesterInfo !== 'function') {
    fail('EXAM_REGISTRY 缺少學期鎖定函式');
    return;
  }

  const testCases = [
    { month: 1, day: 1, expectedSem: 1, expectedId: 's1' },
    { month: 1, day: 31, expectedSem: 1, expectedId: 's1' },
    { month: 2, day: 1, expectedSem: 2, expectedId: 's2' },
    { month: 3, day: 15, expectedSem: 2, expectedId: 's2' },
    { month: 4, day: 10, expectedSem: 2, expectedId: 's2' },
    { month: 5, day: 20, expectedSem: 2, expectedId: 's2' },
    { month: 6, day: 30, expectedSem: 2, expectedId: 's2' },
    { month: 7, day: 31, expectedSem: 2, expectedId: 's2' },
    { month: 8, day: 1, expectedSem: 1, expectedId: 's1' },
    { month: 9, day: 1, expectedSem: 1, expectedId: 's1' },
    { month: 10, day: 10, expectedSem: 1, expectedId: 's1' },
    { month: 11, day: 11, expectedSem: 1, expectedId: 's1' },
    { month: 12, day: 31, expectedSem: 1, expectedId: 's1' }
  ];

  for (const tc of testCases) {
    const dt = new Date(2026, tc.month - 1, tc.day, 12, 0, 0);
    const sem = reg.getCurrentLockedSemester(dt);
    const info = reg.getLockedSemesterInfo(dt);
    if (sem !== tc.expectedSem || info.id !== tc.expectedId) {
      fail(`學期鎖定錯誤：2026/${tc.month}/${tc.day} 預期 ${tc.expectedId}，實際回傳 semester=${sem}, id=${info.id}`);
    }
  }
}

function validatePaper(paper, ctxLabel, subject, grade, semester, checkExactRatio, computePaperFp) {
  if (!paper || paper.status !== 'ok') {
    fail(`${ctxLabel} 生成失敗：status=${paper?.status}, msg=${paper?.message}`);
    return null;
  }
  const qs = paper.questions || [];
  if (qs.length !== 100) {
    fail(`${ctxLabel} 題數錯誤：預期 100 題，實際 ${qs.length} 題`);
    return null;
  }

  const idSet = new Set();
  const stemSet = new Set();
  const paperFpSet = new Set();
  const typeCounts = {};
  let ttsCount = 0;

  for (let i = 0; i < qs.length; i++) {
    const q = qs[i];
    const qTag = `${ctxLabel} #${i + 1} (${q?.id || 'no-id'})`;

    if (!q || !q.id || !q.type || typeof q.q !== 'string' || !q.q.trim()) {
      fail(`${qTag} 缺少基本必填欄位`);
      continue;
    }

    if (idSet.has(q.id)) fail(`${qTag} 題目 ID 重複`);
    idSet.add(q.id);

    const stemKey = normalizeStem(q.q);
    if (stemSet.has(stemKey)) fail(`${qTag} 單卷內題幹重複：${q.q.slice(0, 40)}`);
    stemSet.add(stemKey);

    const paperFp = typeof computePaperFp === 'function'
      ? computePaperFp(q)
      : `${q.type}|${stemKey}`;
    if (paperFpSet.has(paperFp)) fail(`${qTag} 單卷內題目指紋重複：${paperFp.slice(0, 50)}`);
    paperFpSet.add(paperFp);

    const serialized = JSON.stringify(q);
    if (/\bNaN\b|\bundefined\b/.test(serialized)) {
      fail(`${qTag} 含非法 NaN 或 undefined：${serialized.slice(0, 120)}`);
    }

    // 五上 108 課綱超綱防呆檢查
    if (grade === 5 && semester === 1 && FORBIDDEN_G5_S1[subject]) {
      const combinedText = `${q.q} ${q.exp || ''} ${(q.options || []).join(' ')} ${(q.left || []).join(' ')} ${(q.right || []).join(' ')}`;
      for (const kw of FORBIDDEN_G5_S1[subject]) {
        if (combinedText.includes(kw)) {
          fail(`${qTag} 疑含五上超綱關鍵字「${kw}」：${q.q.slice(0, 50)}`);
        }
      }
    }

    typeCounts[q.type] = (typeCounts[q.type] || 0) + 1;
    if (q.tts && String(q.tts).trim()) ttsCount += 1;

    // 題型細部結構檢核
    if (q.type === 'single') {
      if (!Array.isArray(q.options) || q.options.length !== 4) {
        fail(`${qTag} 單選題 options 長度不為 4`);
      } else {
        const normOpts = q.options.map((o) => String(o ?? '').trim());
        if (new Set(normOpts).size !== 4 || normOpts.includes('')) {
          fail(`${qTag} 單選題選項重複或為空：${JSON.stringify(q.options)}`);
        }
      }
      if (!Number.isInteger(q.ans) || q.ans < 0 || q.ans >= 4) {
        fail(`${qTag} 單選題 ans 索引非法：${q.ans}`);
      }
    } else if (q.type === 'tf') {
      if (typeof q.ans !== 'boolean') {
        fail(`${qTag} 是非題 ans 必須為布林值`);
      }
    } else if (q.type === 'multi') {
      if (!Array.isArray(q.options) || q.options.length < 4) {
        fail(`${qTag} 複選題 options 少於 4 項`);
      } else {
        const normOpts = q.options.map((o) => String(o ?? '').trim());
        if (new Set(normOpts).size !== normOpts.length || normOpts.includes('')) {
          fail(`${qTag} 複選題選項重複或為空`);
        }
      }
      if (!Array.isArray(q.ans) || q.ans.length < 2 || q.ans.length > q.options.length) {
        fail(`${qTag} 複選題 ans 必須至少 2 項且不超過選項數`);
      }
    } else if (q.type === 'fill') {
      if (!Array.isArray(q.blanks) || q.blanks.length === 0) {
        fail(`${qTag} 填充題 blanks 不可為空`);
      } else {
        for (const b of q.blanks) {
          if (!b || !Array.isArray(b.accept) || b.accept.length === 0 || !String(b.accept[0]).trim()) {
            fail(`${qTag} 填充題 accept 無效`);
          }
        }
      }
    } else if (q.type === 'match') {
      if (!Array.isArray(q.left) || !Array.isArray(q.right) || !Array.isArray(q.ans) ||
          q.left.length < 3 || q.left.length !== q.right.length || q.left.length !== q.ans.length) {
        fail(`${qTag} 配合題結構不完整`);
      } else {
        if (new Set(q.left).size !== q.left.length || new Set(q.right).size !== q.right.length) {
          fail(`${qTag} 配合題左右欄含重複項`);
        }
        if (new Set(q.ans).size !== q.ans.length) {
          fail(`${qTag} 配合題 ans 對應索引含重複`);
        }
      }
    } else if (q.type === 'order') {
      if (!Array.isArray(q.items) || !Array.isArray(q.ans) || q.items.length < 3 || q.items.length !== q.ans.length) {
        fail(`${qTag} 排序題 items/ans 結構錯誤`);
      } else if (q.items.every((v, idx) => v === q.ans[idx])) {
        fail(`${qTag} 排序題 items 未打散（與 ans 完全一致）`);
      }
    } else if (q.type === 'math_work') {
      if (!Array.isArray(q.ans) || q.ans.length === 0 || !Array.isArray(q.steps) || q.steps.length === 0) {
        fail(`${qTag} 數學計算題缺少 ans 或 steps`);
      }
    } else if (q.type === 'open') {
      if (typeof q.sample !== 'string' || !q.sample.trim() || !Array.isArray(q.rubric) || q.rubric.length < 2) {
        fail(`${qTag} 簡答題缺少 sample 或 rubric（至少 2 項）`);
      }
    } else {
      fail(`${qTag} 未知題型：${q.type}`);
    }
  }

  // 絕非全單選
  const distinctTypes = Object.keys(typeCounts);
  if (distinctTypes.length < 4) {
    fail(`${ctxLabel} 題型過於單調（僅 ${distinctTypes.length} 種）：${JSON.stringify(typeCounts)}`);
  }

  // 嚴格比對目標配比（若含早期 8 題示範種子自帶額外題型如 tf/multi，容許該種子占 1~2 題偏差，另行於純動態測驗嚴格檢核）
  if (checkExactRatio && EXPECTED_RATIOS[subject]) {
    const exp = EXPECTED_RATIOS[subject];
    for (const [t, cnt] of Object.entries(exp)) {
      if ((typeCounts[t] || 0) !== cnt) {
        fail(`${ctxLabel} 題型配比不符！預期 ${JSON.stringify(exp)}，實際 ${JSON.stringify(typeCounts)}`);
        break;
      }
    }
  }

  // 英語離線 TTS >= 25
  if (subject === 'english' && ttsCount < 25) {
    fail(`${ctxLabel} 英語 TTS 題數不足 25 題（實際 ${ttsCount} 題）`);
  }

  return { typeCounts, ttsCount };
}

function runMatrixStressTest(sandbox) {
  const gen = sandbox.EXAM_GENERATOR;
  const reg = sandbox.EXAM_REGISTRY;

  for (const subj of SUBJECTS) {
    if (!gen.hasDynamicGenerator(subj)) {
      fail(`科目 ${subj} 尚未掛載動態出題引擎`);
    }
  }

  const subjectRatioStats = {};
  let totalPapersTested = 0;

  for (const grade of GRADES) {
    for (const semester of SEMESTERS) {
      for (const publisher of PUBLISHERS) {
        for (const subject of SUBJECTS) {
          const units = sandbox.getCurriculumUnits(grade, semester, subject, publisher);
          if (!Array.isArray(units) || units.length === 0) {
            fail(`curriculum_map 缺少 g${grade}_s${semester}_${subject}_${publisher} 單元清單`);
            continue;
          }

          const bankKey = reg.makeBankKey(grade, semester, subject, publisher);
          const staticSeeds = Array.isArray(sandbox.EXAM_BANK?.[bankKey]) ? sandbox.EXAM_BANK[bankKey] : [];
          const hasLegacyExtraSeedType = staticSeeds.some((q) => q && !(q.type in (EXPECTED_RATIOS[subject] || {})));

          // 情境 A：全冊多單元（清掉 seen_hashes 以測試乾淨首卷）
          gen.clearSeenHashes();
          const allUnitIds = units.map((u) => u.id);
          const paperAll = gen.generateExamPaper({
            grade,
            semester,
            subject,
            publisher,
            selectedUnitIds: allUnitIds,
            staticSeeds,
            targetCount: 100,
            shuffle: true,
            recordSeen: false
          });
          const resAll = validatePaper(
            paperAll,
            `[全冊] g${grade}_s${semester}_${subject}_${publisher}`,
            subject,
            grade,
            semester,
            !hasLegacyExtraSeedType,
            gen.computePaperFingerprint
          );
          totalPapersTested += 1;

          // 若該版本含早期 8 題示範種子，額外驗證其純動態 100 題嚴格符合標準題型配比
          if (hasLegacyExtraSeedType) {
            gen.clearSeenHashes();
            const paperPureDyn = gen.generateExamPaper({
              grade,
              semester,
              subject,
              publisher,
              selectedUnitIds: allUnitIds,
              staticSeeds: [],
              targetCount: 100,
              shuffle: true,
              recordSeen: false
            });
            validatePaper(
              paperPureDyn,
              `[純動態] g${grade}_s${semester}_${subject}_${publisher}`,
              subject,
              grade,
              semester,
              true,
              gen.computePaperFingerprint
            );
            totalPapersTested += 1;
          }

          // 情境 B：只勾選 1 個單元（單單元壓力測試）
          gen.clearSeenHashes();
          const singleUnitId = units[(grade + semester) % units.length].id;
          const singleSeeds = staticSeeds.filter((q) => q && q.unitId === singleUnitId);
          const singleHasLegacyExtra = singleSeeds.some((q) => !(q.type in (EXPECTED_RATIOS[subject] || {})));
          const paperSingle = gen.generateExamPaper({
            grade,
            semester,
            subject,
            publisher,
            selectedUnitIds: [singleUnitId],
            staticSeeds,
            targetCount: 100,
            shuffle: true,
            recordSeen: false
          });
          validatePaper(
            paperSingle,
            `[單單元:${singleUnitId}] g${grade}_s${semester}_${subject}_${publisher}`,
            subject,
            grade,
            semester,
            !singleHasLegacyExtra,
            gen.computePaperFingerprint
          );
          totalPapersTested += 1;

          if (resAll && !hasLegacyExtraSeedType && !subjectRatioStats[subject]) {
            subjectRatioStats[subject] = resAll;
          }
        }
      }
    }
  }

  return { totalPapersTested, subjectRatioStats };
}

function runDedupTwoRoundTest(sandbox) {
  const gen = sandbox.EXAM_GENERATOR;
  const reg = sandbox.EXAM_REGISTRY;
  const dedupReport = {};

  // 針對五科各測試多組（含純動態與含靜態種子、全冊與單單元）連續兩回生成
  const cases = [
    { subject: 'chinese', grade: 5, semester: 1, publisher: 'nanyi', mode: 'all' },
    { subject: 'chinese', grade: 4, semester: 2, publisher: 'kangxuan', mode: 'single' },
    { subject: 'math', grade: 5, semester: 1, publisher: 'kangxuan', mode: 'all' },
    { subject: 'math', grade: 6, semester: 2, publisher: 'hanlin', mode: 'single' },
    { subject: 'science', grade: 5, semester: 1, publisher: 'kangxuan', mode: 'all' },
    { subject: 'science', grade: 6, semester: 1, publisher: 'hanlin', mode: 'single' },
    { subject: 'social', grade: 5, semester: 1, publisher: 'kangxuan', mode: 'all' },
    { subject: 'social', grade: 6, semester: 2, publisher: 'nanyi', mode: 'single' },
    { subject: 'english', grade: 5, semester: 1, publisher: 'kangxuan', mode: 'all' },
    { subject: 'english', grade: 3, semester: 2, publisher: 'hanlin', mode: 'single' }
  ];

  for (const c of cases) {
    gen.clearSeenHashes();
    const units = sandbox.getCurriculumUnits(c.grade, c.semester, c.subject, c.publisher);
    const selectedUnitIds = c.mode === 'single' ? [units[0].id] : units.map((u) => u.id);
    const bankKey = reg.makeBankKey(c.grade, c.semester, c.subject, c.publisher);
    const staticSeeds = Array.isArray(sandbox.EXAM_BANK?.[bankKey]) ? sandbox.EXAM_BANK[bankKey] : [];

    // 第 1 回（寫入 seen_hashes）
    const r1 = gen.generateExamPaper({
      grade: c.grade,
      semester: c.semester,
      subject: c.subject,
      publisher: c.publisher,
      selectedUnitIds,
      staticSeeds,
      targetCount: 100,
      shuffle: true,
      recordSeen: true
    });
    const seenAfterR1 = gen.getSeenHashCount();
    if (seenAfterR1 < 90) {
      fail(`[防重複] ${c.subject} (${c.mode}) 第 1 回後 seen_hashes 寫入異常：${seenAfterR1}`);
    }

    // 第 2 回（帶入第 1 回 seen_hashes）
    const r2 = gen.generateExamPaper({
      grade: c.grade,
      semester: c.semester,
      subject: c.subject,
      publisher: c.publisher,
      selectedUnitIds,
      staticSeeds,
      targetCount: 100,
      shuffle: true,
      recordSeen: true
    });

    validatePaper(
      r2,
      `[第2回防重複:${c.mode}] g${c.grade}_s${c.semester}_${c.subject}_${c.publisher}`,
      c.subject,
      c.grade,
      c.semester,
      true,
      gen.computePaperFingerprint
    );

    const fp1 = new Set(r1.questions.map((q) => gen.computeQuestionFingerprint(q)));
    const stem1 = new Set(r1.questions.map((q) => normalizeStem(q.q)));

    let overlapFp = 0;
    let overlapStem = 0;
    for (const q of r2.questions) {
      if (fp1.has(gen.computeQuestionFingerprint(q))) overlapFp += 1;
      if (stem1.has(normalizeStem(q.q))) overlapStem += 1;
    }

    const uniqueRate = Number(((100 - overlapStem)).toFixed(1));
    // 防重複底線檢核：全冊至少 85% 以上不重複；單單元至少 60% 以上不重複
    const minExpected = c.mode === 'all' ? 85 : 60;
    if (uniqueRate < minExpected) {
      fail(`[防重複率過低] ${c.subject} g${c.grade}_s${c.semester} (${c.mode}) 第 2 回不重複率僅 ${uniqueRate}%（低於 ${minExpected}%）`);
    }

    if (!dedupReport[c.subject]) dedupReport[c.subject] = {};
    dedupReport[c.subject][c.mode] = {
      label: `g${c.grade}_s${c.semester}_${c.publisher}`,
      overlapFp,
      overlapStem,
      uniqueRate
    };
  }

  return dedupReport;
}

function checkSecurityAndPaths() {
  const scanTargets = [
    'index.html',
    'manifest.json',
    'sw.js',
    'css/style.css',
    'data/registry.js',
    'data/curriculum_map.js',
    'js/generator.js',
    'js/gen_math.js',
    'js/gen_chinese.js',
    'js/gen_science.js',
    'js/gen_social.js',
    'js/gen_english.js',
    'js/engine.js'
  ];

  const externalCdnRe = /(https?:\/\/|\/\/cdn\.|fonts\.googleapis\.com|unpkg\.com|jsdelivr\.net|cdnjs\.cloudflare\.com)/i;
  const piiPatterns = [
    /\b09\d{2}-?\d{3}-?\d{3}\b/,
    /[A-Za-z0-9._%+-]+@[A-Za-z0-9.-]+\.[A-Za-z]{2,}/,
    /座號\s*[:：]\s*\d+/,
    /學號\s*[:：]\s*\d+/
  ];

  for (const rel of scanTargets) {
    const abs = path.join(ROOT, rel);
    if (!fs.existsSync(abs)) {
      fail(`紅線檢查找不到檔案：${rel}`);
      continue;
    }
    const content = fs.readFileSync(abs, 'utf8');

    // 外部 CDN 檢查（排除 SVG xmlns）
    const cleaned = content.replace(/http:\/\/www\.w3\.org\/2000\/svg/g, '');
    if (externalCdnRe.test(cleaned)) {
      const m = cleaned.match(externalCdnRe);
      fail(`偵測到疑似外部 CDN 或外部連結 (${rel})：${m[0]}`);
    }

    // 個資檢查
    for (const re of piiPatterns) {
      if (re.test(content)) {
        fail(`偵測到疑似個人隱私資訊 (${rel})：${re}`);
      }
    }
  }

  // index.html 相對路徑與五科載入檢查
  const html = fs.readFileSync(path.join(ROOT, 'index.html'), 'utf8');
  const attrMatches = [...html.matchAll(/(?:src|href)="([^"]+)"/g)];
  for (const m of attrMatches) {
    const val = m[1];
    if (val.startsWith('#') || val.startsWith('data:')) continue;
    if (!val.startsWith('./')) {
      fail(`index.html 資源未使用相對路徑 (./...)：${val}`);
    } else {
      const targetPath = path.join(ROOT, val.slice(2));
      if (!fs.existsSync(targetPath)) {
        fail(`index.html 引用檔案不存在：${val}`);
      }
    }
  }

  for (const engineFile of ['./js/gen_math.js', './js/gen_chinese.js', './js/gen_science.js', './js/gen_social.js', './js/gen_english.js']) {
    if (!html.includes(`src="${engineFile}"`)) {
      fail(`index.html 尚未載入動態引擎：${engineFile}`);
    }
  }

  // sw.js 相對路徑、檔案存在與快取清單完整性
  const swText = fs.readFileSync(path.join(ROOT, 'sw.js'), 'utf8');
  const swAssets = [...swText.matchAll(/'(\.\/[^']*)'/g)].map((m) => m[1]);
  for (const asset of swAssets) {
    if (asset === './') continue;
    const abs = path.join(ROOT, asset.slice(2));
    if (!fs.existsSync(abs)) {
      fail(`sw.js 快取清單路徑不存在：${asset}`);
    }
  }
  for (const reqAsset of ['./js/gen_science.js', './js/gen_social.js']) {
    if (!swAssets.includes(reqAsset)) {
      fail(`sw.js CORE_ASSETS 缺少 ${reqAsset}`);
    }
  }

  // 檢查已移除「待擴充／第 2～3 棒」殘留並顯示「⚡ 即時生成 100 題」
  const engineJs = fs.readFileSync(path.join(ROOT, 'js/engine.js'), 'utf8');
  if (/第\s*2[～~-]3\s*棒|待擴充/.test(engineJs) || /第\s*2[～~-]3\s*棒|待擴充/.test(html)) {
    fail('index.html 或 js/engine.js 仍殘留「待擴充／第 2～3 棒」過時提示字樣');
  }
  if (!engineJs.includes('⚡ 即時生成 100 題')) {
    fail('js/engine.js 未正確顯示「⚡ 即時生成 100 題」標示');
  }
}

function runIntraPaperZeroDupCheck(sandbox) {
  const gen = sandbox.EXAM_GENERATOR;
  const reg = sandbox.EXAM_REGISTRY;
  if (typeof gen.computePaperFingerprint !== 'function') {
    fail('EXAM_GENERATOR 缺少 computePaperFingerprint 函式');
    return { checkedPapers: 0 };
  }

  let checkedPapers = 0;
  // 針對五科各抽檢「單選 1 單元」與「多單元」連續 3 回（含 seen_hashes 飽和後 fallback 重抽），嚴格要求每份 100 題卷內零重複
  const scenarios = [
    { grade: 5, semester: 1, publisher: 'kangxuan', subject: 'math', unitSlice: [9, 10], label: '五上數學單單元(柱體錐體和球)' },
    { grade: 5, semester: 1, publisher: 'kangxuan', subject: 'math', unitSlice: [0, 5], label: '五上數學多單元(期中5單元)' },
    { grade: 6, semester: 2, publisher: 'kangxuan', subject: 'math', unitSlice: [0, 1], label: '六下數學單單元' },
    { grade: 4, semester: 1, publisher: 'hanlin', subject: 'math', unitSlice: [1, 2], label: '四上數學單單元' },
    { grade: 5, semester: 1, publisher: 'nanyi', subject: 'chinese', unitSlice: [0, 1], label: '五上國語單單元' },
    { grade: 5, semester: 1, publisher: 'kangxuan', subject: 'science', unitSlice: [0, 1], label: '五上自然單單元' },
    { grade: 5, semester: 1, publisher: 'kangxuan', subject: 'social', unitSlice: [0, 2], label: '五上社會多單元' },
    { grade: 5, semester: 1, publisher: 'kangxuan', subject: 'english', unitSlice: [0, 1], label: '五上英語單單元' }
  ];

  for (const sc of scenarios) {
    gen.clearSeenHashes();
    const units = sandbox.getCurriculumUnits(sc.grade, sc.semester, sc.subject, sc.publisher);
    const pickedUnits = units.slice(sc.unitSlice[0], sc.unitSlice[1]);
    const selectedUnitIds = pickedUnits.length > 0 ? pickedUnits.map((u) => u.id) : [units[0].id];
    const bankKey = reg.makeBankKey(sc.grade, sc.semester, sc.subject, sc.publisher);
    const staticSeeds = Array.isArray(sandbox.EXAM_BANK?.[bankKey]) ? sandbox.EXAM_BANK[bankKey] : [];

    for (let round = 1; round <= 3; round++) {
      const paper = gen.generateExamPaper({
        grade: sc.grade,
        semester: sc.semester,
        subject: sc.subject,
        publisher: sc.publisher,
        selectedUnitIds,
        staticSeeds,
        targetCount: 100,
        shuffle: true,
        recordSeen: true
      });
      validatePaper(
        paper,
        `[卷內零重複:${sc.label}:第${round}回]`,
        sc.subject,
        sc.grade,
        sc.semester,
        false,
        gen.computePaperFingerprint
      );
      checkedPapers += 1;
    }
  }

  // 額外抽驗所有 74 個數學主題單獨抽 100 題均零重複
  const mathTopics = sandbox.GEN_SUBJECTS?.math?.supportedTopics || [];
  for (const topicKey of mathTopics) {
    const dynQs = sandbox.GEN_SUBJECTS.math.generate({
      grade: 5,
      semester: 2,
      subject: 'math',
      publisher: 'kangxuan',
      units: [{ id: 'u1', label: topicKey, period: 'midterm', topicKeys: [topicKey] }],
      targetTotal: 100,
      needCount: 100,
      existingQuestions: [],
      seenHashes: new Set(),
      excludeHashes: new Set(),
      paperStemSet: new Set(),
      paperFingerprints: new Set(),
      computeFingerprint: gen.computeQuestionFingerprint,
      computePaperFingerprint: gen.computePaperFingerprint,
      normalizeStem: gen.normalizeStem
    });
    const fpSet = new Set();
    const stemSet = new Set();
    if (dynQs.length !== 100) {
      fail(`[數學單主題零重複:${topicKey}] 題數不足 100 題（實際 ${dynQs.length} 題）`);
    }
    for (const q of dynQs) {
      const fp = gen.computePaperFingerprint(q);
      const st = gen.normalizeStem(q.q);
      if (fpSet.has(fp) || stemSet.has(st)) {
        fail(`[數學單主題零重複:${topicKey}] 出現卷內重複題：${q.q.slice(0, 40)}`);
        break;
      }
      fpSet.add(fp);
      stemSet.add(st);
    }
    checkedPapers += 1;
  }

  return { checkedPapers };
}

function runMathGradingUnitTests(sandbox) {
  const grading = sandbox.EXAM_GRADING;
  if (!grading || typeof grading.gradeQuestion !== 'function' || typeof grading.isMathAnswerMatch !== 'function') {
    fail('js/engine.js 未正確匯出 EXAM_GRADING 判題函式');
    return { totalCases: 0 };
  }

  const cases = [
    // 標準解答無單位、作答有單位（判對）
    { name: 'fill: 120公分 vs 120', type: 'fill', expected: ['120', '120.0'], given: '120公分', want: true },
    { name: 'math_work: 120公分 vs 120', type: 'math_work', expected: ['120', '120.0'], ansUnit: '公分', given: '120公分', want: true },
    { name: 'fill: 8個面 vs 8', type: 'fill', expected: ['8'], given: '8個面', want: true },
    { name: 'math_work: 8個面 vs 8 (無ansUnit)', type: 'math_work', expected: ['8'], ansUnit: '', given: '8個面', want: true },
    { name: 'fill: 22個 vs 22', type: 'fill', expected: ['22'], given: '22個', want: true },
    { name: 'math_work: 22個面 vs 22 (ansUnit=個)', type: 'math_work', expected: ['22'], ansUnit: '個', given: '22個面', want: true },
    // 標準解答有單位、作答無單位（雙向寬容判對）
    { name: 'fill: 5 vs 5 條', type: 'fill', expected: ['5 條'], given: '5', want: true },
    { name: 'math_work: 5 vs 5 條', type: 'math_work', expected: ['5 條'], ansUnit: '', given: '5', want: true },
    // 前置贅字、全形數字、千分位逗號、英文大小寫單位、小數與分數等值（判對）
    { name: 'fill: 答：約 1,200 CM vs 1200', type: 'fill', expected: ['1200'], given: '答：約 1,200 CM', want: true },
    { name: 'fill: 共８個頂點 vs 8', type: 'fill', expected: ['8'], given: '共８個頂點', want: true },
    { name: 'math_work: 120.00公分 vs 120', type: 'math_work', expected: ['120'], ansUnit: '公分', given: '120.00公分', want: true },
    { name: 'math_work: 4 1/12 公升 vs 4又1/12', type: 'math_work', expected: ['4又1/12', '49/12'], ansUnit: '公升', given: '4 1/12 公升', want: true },
    { name: 'fill: 0.75 公尺 vs 3/4', type: 'fill', expected: ['3/4'], given: '0.75 公尺', want: true },
    { name: 'fill: 5L vs 5 公升', type: 'fill', expected: ['5 公升'], given: '5L', want: true },
    { name: 'fill: 非數值比較符號 ＜ vs <', type: 'fill', expected: ['<'], given: '＜', want: true },
    // 數值不符、算式、多數字或非法後綴（必判錯）
    { name: 'fill: 15條 vs 5條 (必錯)', type: 'fill', expected: ['5條'], given: '15條', want: false },
    { name: 'math_work: 15條 vs 5條 (必錯)', type: 'math_work', expected: ['5條'], ansUnit: '條', given: '15條', want: false },
    { name: 'fill: 12+3 vs 12 (算式必錯)', type: 'fill', expected: ['12'], given: '12+3', want: false },
    { name: 'math_work: 12+3 vs 15 (未化簡算式必錯)', type: 'math_work', expected: ['15'], ansUnit: '', given: '12+3', want: false },
    { name: 'fill: 12和15 vs 12 (多數字必錯)', type: 'fill', expected: ['12'], given: '12和15', want: false },
    { name: 'math_work: 12,15 vs 1215 (非千分位逗號必錯)', type: 'math_work', expected: ['1215'], ansUnit: '', given: '12,15', want: false },
    { name: 'fill: 120xyz vs 120 (非法單位必錯)', type: 'fill', expected: ['120'], given: '120xyz', want: false }
  ];

  for (const tc of cases) {
    let q;
    let ans;
    if (tc.type === 'fill') {
      q = {
        id: 'ut_fill',
        subject: 'math',
        type: 'fill',
        points: 1,
        blanks: [{ accept: tc.expected }]
      };
      ans = [tc.given];
    } else {
      q = {
        id: 'ut_mw',
        subject: 'math',
        type: 'math_work',
        points: 1,
        ans: tc.expected,
        ansUnit: tc.ansUnit || '',
        steps: ['step']
      };
      ans = { mode: 'draw', strokes: [], textWork: '', finalAns: tc.given };
    }

    const res = grading.gradeQuestion(q, ans);
    const got = res.status === 'correct';
    if (got !== tc.want) {
      fail(`[數學寬容判題失敗] ${tc.name}：預期 ${tc.want ? '答對' : '答錯'}，實際 ${got ? '答對' : '答錯'}`);
    }
  }

  return { totalCases: cases.length };
}

function main() {
  console.log('=== 南陽國小三～六年級五科動態出題引擎 總驗收開始 ===\n');

  checkJsSyntax();
  const sandbox = loadSandbox();
  checkSemesterLock(sandbox);
  const { totalPapersTested, subjectRatioStats } = runMatrixStressTest(sandbox);
  const dedupReport = runDedupTwoRoundTest(sandbox);
  const zeroDupRes = runIntraPaperZeroDupCheck(sandbox);
  const mathGradeRes = runMathGradingUnitTests(sandbox);
  checkSecurityAndPaths();

  console.log(`1. 系統日期鎖定學期驗證：13 個關鍵月份與邊界日期（1月、8~12月 -> s1；2~7月 -> s2）檢核完畢。`);
  console.log(`2. 全矩陣壓力測試：4 年級 × 2 學期 × 3 版本 × 5 科 × 2 情境（全冊＋單單元）＝ 共實測 ${totalPapersTested} 份 100 題考卷（累計 ${totalPapersTested * 100} 題）。`);
  console.log('   各科實測題型配比：');
  for (const subj of SUBJECTS) {
    const stat = subjectRatioStats[subj];
    if (!stat) continue;
    const ratioStr = Object.entries(stat.typeCounts).map(([k, v]) => `${k}:${v}`).join(', ');
    const ttsStr = subj === 'english' ? ` | TTS: ${stat.ttsCount} 題` : '';
    console.log(`   - ${subj.padEnd(8)} => ${ratioStr}${ttsStr}`);
  }

  console.log('3. 連續兩回防重複驗證（第 2 回帶入第 1 回 seen_hashes）：');
  for (const subj of SUBJECTS) {
    const rep = dedupReport[subj] || {};
    const allInfo = rep.all ? `全冊(${rep.all.label}) 不重複率 ${rep.all.uniqueRate}%` : '';
    const singleInfo = rep.single ? `單單元(${rep.single.label}) 不重複率 ${rep.single.uniqueRate}%` : '';
    console.log(`   - ${subj.padEnd(8)} => ${allInfo} ｜ ${singleInfo}`);
  }

  console.log(`4. 單份 100 題卷內零重複強化檢測：實測 ${zeroDupRes.checkedPapers} 份考卷（含單單元／多單元連續 3 回抽題與全部 74 個數學主題），卷內重複數均為 0。`);
  console.log(`5. 數學科單位寬容數值判題單元測試：共 ${mathGradeRes.totalCases} 組（涵蓋 fill 與 math_work 雙向單位、分數小數、贅字、算式與多數字防誤判）檢核完畢。`);
  console.log('6. 安全與規範掃描：零外部 CDN、零個資、全相對路徑（./...）、五科全載入與無待擴充殘留。');

  if (errors.length > 0) {
    console.error(`\n=== 驗收失敗：共發現 ${errors.length} 項錯誤 ===`);
    errors.slice(0, 30).forEach((e) => console.error(`  [FAIL] ${e}`));
    if (errors.length > 30) {
      console.error(`  ... 其餘 ${errors.length - 30} 項錯誤省略`);
    }
    process.exit(1);
  }

  console.log('\n=== ALL PASS：三～六年級全版本五科壓力測驗卷、卷內零重複強化檢測、數學單位寬容判題測試、學期鎖定與安全紅線全數通過！ ===');
}

main();
