# nanyang-exam-hub 精簡檔案地圖（MAP）

修改程式碼前先查閱本檔定位檔案與 `[SEC-XXX]` 錨點，僅局部讀寫目標區塊以節省 Token。

## 1. 檔案職責對照
- `index.html`：單頁應用骨架（5 步驟派卷首頁、`pick=1` 自選頁、測驗頁、成績複核頁、錯題本、導覽彈窗），全相對路徑 `./...`。
- `css/style.css`：純原生平板響應式樣式、8 題型互動元件、向量畫布與列印樣式。
- `js/engine.js`：核心測驗引擎（學期鎖定、版本解耦載入、雙模式派卷、8 題型渲染、向量畫布、離線 TTS、數學單位寬容判題與錯題本）。
- `js/generator.js`：100 題組卷總調度器（`nyes_exam_seen_hashes` 3,000 筆滾動記憶、單卷零重複指紋、選項重排）。
- `js/gen_*.js`：五科動態出題引擎掛載 `window.GEN_SUBJECTS`（`gen_chinese.js`、`gen_math.js`、`gen_science.js`、`gen_social.js`、`gen_english.js` 含 >=25 題 `tts`）。
- `data/curriculum_map.js`：108 課綱全版本單元目錄（`g3`–`g6` × `s1`/`s2` × 五科 × 康軒／翰林／南一）。
- `data/registry.js`：版本解耦題庫註冊表（`AVAILABLE_BANKS`）與系統日期鎖學期函式（8/1–1/31→`s1`、2/1–7/31→`s2`）。
- `data/g5/s1/*.js`、`data/g3/s1/*.js`：審定版靜態種子題庫（掛載 `window.EXAM_BANK["g{grade}_s{semester}_{subject}_{publisher}"]`）。
- `sw.js`：PWA Service Worker（Network-First 離線快取）；**改前端核心檔或題庫必遞增 `CACHE_VERSION`**。
- `scripts/check.mjs`：CI 門禁檢查（零外部 CDN、全 `./` 相對路徑、`sw.js` 版號遞增、禁產物、判題與卷內去重防線）。
- `scripts/verify_generator.mjs`：動態出題總驗收（學期鎖定、100 題壓力與去重率、英語 TTS、五上防超綱、零 CDN／個資）。
- `scripts/verify_bank.py`：靜態題庫與整合驗收（`registry.js` 一致性、`node --check`、8 題型 Schema、DOM ID、SW 路徑、五上防超綱）。

## 2. `[SEC-XXX]` 區塊錨點索引
### `index.html`
- `<!-- === [SEC-SETUP] ... === -->`（L39）：5 步驟選單、學期鎖定與雙模式派卷連結（`#viewHome`）。
- `<!-- === [SEC-PARAMS] ... === -->`（L235）：模式 A 孩子自選單元專頁（`pick=1`，`#viewChildPick`）。
- `<!-- === [SEC-EXAM-FLOW] ... === -->`（L269）：測驗作答區（`#viewExam`）。
- `<!-- === [SEC-GRADING] ... === -->`（L297）：交卷批改與家長複核成績單（`#viewResult`）。
- `<!-- === [SEC-WRONG-BOOK] ... === -->`（L337）：分年級與分版本累積錯題本（`#viewMistakes`）。

### `js/generator.js`
- `// === [SEC-GENERATOR] ... ===`（L12）：100 題組卷調度器、3,000 筆滾動記憶與卷內零重複指紋（`computePaperFingerprint` / `generateExamPaper`）。

### `js/engine.js`
- `// === [SEC-WRONG-BOOK] ===`（L668）：分年級／學期／版本錯題本存取層（含動態題快照）。
- `// === [SEC-TTS] ===`（L733）：英語離線語音朗讀（`window.speechSynthesis`、`en-US`、正常／慢速）。
- `// === [SEC-CANVAS] ===`（L827）：`math_work` 輕量向量筆畫畫布（`800×420` 整數座標抽稀，禁存 PNG Base64）。
- `// === [SEC-SEMESTER-LOCK] ===` / `// === [SEC-SETUP] ===`（L1117–L1118）：系統日期鎖定學期、首頁派卷選單與分享連結生成。
- `// === [SEC-EXAM-FLOW] ===`（L1505）：作答初始化、動態組卷 `startNewExam` 與測驗頁渲染（作答中 100% 隱藏解答）。
- `// === [SEC-QUESTION-RENDER] ===`（L1835）：8 種題型渲染與題號導覽彈窗。
- `// === [SEC-GRADING] ===`（L2390）：自動批改、數學單位寬容比對（`MATH_UNIT_SUFFIXES` / `isMathAnswerMatch`）、成績統計與詳解複核。
- `// === [SEC-WRONG-BOOK-UI] ===`（L3201）：分年級／版本錯題本畫面渲染與篩選重考。
- `// === [SEC-URL-PARAMS] ===` / `// === [SEC-PARAMS] ===`（L3358–L3359）：家長雙模式派卷參數解析（`pick=1` 與 `lock=1&units=...` / `period=...`）。

## 3. 主要 `localStorage` 鍵名（統一前綴 `nyes_exam_`）
- `nyes_exam_version_prefs`：各年級學期之單科出版社版本偏好（如 `{ g5_s1: { math: 'kangxuan' } }`）。
- `nyes_exam_unit_prefs`：各題庫鍵之勾選單元清單（如 `{ g5_s1_math_kangxuan: ['u1', 'u2'] }`）。
- `nyes_exam_seen_hashes`：已出題目指紋滾動佇列（上限 3,000 筆，防連續出題重複）。
- `nyes_exam_mistakes_{grade}_{sem}_{publisher}`：分年級／學期／版本錯題本（如 `nyes_exam_mistakes_g5_s1_kangxuan`）。
- 其餘狀態鍵：`nyes_exam_prefs`、`nyes_exam_active_session`、`nyes_exam_last_result`、`nyes_exam_history`。

## 4. 派卷 URL 規則與預設驗證指令
- 模式 A：`?g=5&s=math&v=kangxuan&pick=1`（鎖年級／系統學期／版本，由孩子勾單元）；模式 B：`?g=5&s=math&v=kangxuan&lock=1&units=u1,u2`（或 `period=midterm|final`）。
- 推送前門禁：`node scripts/check.mjs && node scripts/verify_generator.mjs && python3 scripts/verify_bank.py`
