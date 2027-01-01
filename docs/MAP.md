# nanyang-exam-hub 精簡檔案地圖（MAP）

開新對話先讀本檔定位目標檔案，修改 `js/engine.js` 時優先依 `[SEC-*]` 區塊錨點局部讀寫。

## 1. 核心檔案職責對照
- `index.html`：單頁應用骨架（五步驟派卷首頁、孩子自選頁、測驗頁、成績複核頁、錯題本、導覽題號彈窗），全相對路徑 `./...`。
- `css/style.css`：純原生響應式平板樣式、8 種題型互動元件、向量畫布與列印／高對比樣式。
- `sw.js`：PWA Service Worker（Network-First 策略），快取核心檔與題庫；**改碼或改題庫必遞增 `CACHE_VERSION`**。
- `js/engine.js`：核心測驗引擎（日期鎖學期、版本解耦載入、雙模式派卷、8 題型渲染、向量畫布、離線 TTS、自動批改與錯題本）。
- `js/generator.js`：動態出題總調度器，維護 `nyes_exam_seen_hashes` 3,000 筆滾動去重、優先抽靜態種子題並補足至 100 題、選項重排。
- `js/gen_*.js`：五科動態出題引擎掛載於 `window.GEN_SUBJECTS`：
  - `js/gen_chinese.js`（國語）、`js/gen_math.js`（數學）、`js/gen_science.js`（自然）、`js/gen_social.js`（社會）、`js/gen_english.js`（英語，每回 `tts` >= 25 題）。
- `data/curriculum_map.js`：108 課綱全版本單元對照表（`g3`–`g6` × `s1`/`s2` × 五科 × 康軒／翰林／南一，含期中／期末劃分）。
- `data/registry.js`：版本解耦題庫註冊表（`AVAILABLE_BANKS`）、預設版本設定與系統日期鎖學期函式（8/1–1/31→`s1`、2/1–7/31→`s2`）。
- `data/g5/s1/*.js`：五上審定版靜態種子題庫（掛載至 `window.EXAM_BANK["g5_s1_{subject}_{publisher}"]`）：
  - `chinese_nanyi.js`、`math_kangxuan.js`、`math_hanlin.js`、`science_kangxuan.js`、`social_kangxuan.js`、`english_kangxuan.js`（另有 `data/g3/s1/*.js`）。
- `scripts/verify_generator.mjs`：動態出題總驗收（日期鎖學期、全組合 100 題壓力測試、去重率、英語 TTS、五上防超綱、零 CDN／零個資）。
- `scripts/verify_bank.py`：靜態題庫與整合驗收（`registry.js` 一致性、`node --check`、8 題型 Schema、DOM ID、SW 路徑、五上防超綱、零個資）。

## 2. `js/engine.js` 區塊錨點索引
- `// === [SEC-TTS] ===`：英語離線語音朗讀（`window.speechSynthesis`、`en-US`、正常／慢速）。
- `// === [SEC-CANVAS] ===`：輕量化向量手寫畫布（虛擬座標 `800×420` 筆畫陣列與點抽稀，禁存 PNG Base64）。
- `// === [SEC-SEMESTER-LOCK] ===`：系統時間強制鎖定上下學期、首頁派卷器與分享連結生成。
- `// === [SEC-EXAM-FLOW] ===`：作答初始化、動態組卷 `startNewExam`、進度保存與測驗頁渲染（作答中 100% 隱藏解答）。
- `// === [SEC-QUESTION-RENDER] ===`：題目卡片與 8 種題型渲染（`single`/`tf`/`multi`/`fill`/`match`/`order`/`math_work`/`open`）及題號導覽。
- `// === [SEC-GRADING] ===`：答案正規化、自動批改、成績統計、詳解複核、家長批改列與錯題本頁。
- `// === [SEC-URL-PARAMS] ===`：URL 雙模式派卷連結解析（`pick=1` 與 `lock=1&units=...` / `period=...`）。

## 3. 主要 `localStorage` 鍵名（統一前綴 `nyes_exam_`）
- `nyes_exam_version_prefs`：各年級學期之單科出版社版本偏好（如 `{ g5_s1: { math: 'kangxuan' } }`）。
- `nyes_exam_unit_prefs`：各題庫鍵之勾選單元清單（如 `{ g5_s1_math_kangxuan: ['u1', 'u2'] }`）。
- `nyes_exam_seen_hashes`：已出題目指紋滾動佇列（上限 3,000 筆，防連續出題重複）。
- `nyes_exam_mistakes_{grade}_{sem}_{publisher}`：分年級／學期／版本錯題本（例：`nyes_exam_mistakes_g5_s1_kangxuan`）。
- 其餘狀態鍵：`nyes_exam_prefs`（首頁偏好）、`nyes_exam_active_session`（作答中進度）、`nyes_exam_last_result`（最近成績）、`nyes_exam_history`（歷史紀錄）。

## 4. 派卷 URL 參數規則
- 共通參數：`g`（年級 `3`–`5`）、`s`（單科 `chinese`/`math`/`science`/`social`/`english`）、`v`（版本 `kangxuan`/`hanlin`/`nanyi`）、`n=100`、`shuffle=1|0`。
- 學期防超綱：即使 URL 帶 `sem`，`parseUrlDispatch()` 一律依系統日期強制鎖定學期。
- 模式 A（孩子自選單元）：`?g=5&s=math&v=kangxuan&pick=1` → 鎖定年級／學期／版本，由孩子勾選單元再開考。
- 模式 B（家長鎖定範圍）：`?g=5&s=math&v=kangxuan&lock=1&units=u1,u2`（或 `period=midterm|final`）→ 點開直接進入鎖定範圍考卷。

## 5. 推送前預設驗證指令
- `node scripts/verify_generator.mjs && python3 scripts/verify_bank.py`
