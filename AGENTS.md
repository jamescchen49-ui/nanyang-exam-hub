# AGENTS.md — 南陽國小三～五年級多元題型平板測驗系統（nanyang-exam-hub）

本文件為 `nanyang-exam-hub` 專案的長期開發與協作總則。任何 AI 代理人或開發者在修改本倉庫前，皆須嚴格遵守以下鐵律與規格。

---

## 1. 語言與回報規範
- **全程繁體中文**：所有對話回報、程式碼註解、UI 介面文字、題庫內容、文件與 Git Commit 訊息，一律使用臺灣繁體中文（符合教育部 108 課綱用語）。
- **精簡條列結案**：每次任務完成後，以精簡條列回報「修改檔案」、「異動摘要」與「驗證結果」。

---

## 2. 防爆額度與單線鐵律
- **嚴禁派出任何 Subagent**：所有分析、修改、驗證與 Git 操作皆須全程單線直接執行，不得呼叫任何 Subagent。
- **檔案定位與局部讀寫**：開新任務先讀 `docs/MAP.md` 定位目標檔案，修改 `js/engine.js` 優先依 `[SEC-*]` 區塊錨點（`[SEC-TTS]`、`[SEC-CANVAS]`、`[SEC-SEMESTER-LOCK]`、`[SEC-EXAM-FLOW]`、`[SEC-QUESTION-RENDER]`、`[SEC-GRADING]`、`[SEC-URL-PARAMS]`）局部讀寫，避免整檔反覆讀取消耗額度。
- 修改程式碼前，先查閱 `docs/MAP.md` 定位 `[SEC-XXX]` 區塊錨點，僅讀取並修改目標區塊以節省 Token。
- **免開瀏覽器沙盒截圖驗證**：為節省額度，修改前端或題庫時不需開啟瀏覽器沙盒截圖驗證，一律以自動化驗證腳本全數 PASS 為準（實機顯示與操作交由開發者於手機／平板測試）。

---

## 3. Git 與資安紅線
- **同步優先**：每次開始修改與執行 `git push` 前，必須先執行 `git fetch origin && git pull`。
- **嚴禁強制推送**：任何情況下皆嚴禁使用 `git push --force` 或 `git push -f`。
- **Issue 派工與分支流程**：若使用者指定依 Issue 編號開發（例如「讀 Issue #N」），必開新分支 `fix/issue-N` 或 `feat/issue-N` 提交並發起 Pull Request，待 CI（`.github/workflows/ci.yml`）綠燈後由使用者審核合併；若未指定分支則維持直推 `main`。
- **公開倉庫零個資**：本倉庫為 **Public 公開倉庫**，嚴禁在任何程式碼、題庫、設定檔、註解、測試資料或 Git Commit 中寫入任何孩子個資或真實姓名（包含班級、座號、學號、電話、電子郵件或其他可識別個人身分的資訊）。

---

## 4. 架構、快取與儲存規範
- **純原生零依賴**：全程採用純原生 HTML / CSS / JavaScript（ES6+），**零框架**（嚴禁引入 React、Vue、Tailwind、Bootstrap、jQuery 等）、**零打包工具**（嚴禁 Webpack/Vite）、**零外部 CDN**（含 JS/CSS CDN、Google Fonts 字型、外部圖檔與外部音檔），直接部署於 GitHub Pages 並確保平板離線時 100% 正常運作。
- **全相對路徑**：所有 HTML、CSS、JS、JSON、`sw.js` 與動態載入之題庫路徑一律使用 `./...` 相對路徑，避免部署於 GitHub Pages 子路徑（`/nanyang-exam-hub/`）時發生 404。
- **PWA 快取版本遞增**：`sw.js` 採 **Network-First（網路優先、離線退回快取）** 策略；**每次修改程式碼或題庫，必遞增 `sw.js` 的 `CACHE_NAME`（實作變數為 `CACHE_VERSION`）**，並同步確認 `CORE_ASSETS` 快取清單及 `./data/registry.js` 的 `AVAILABLE_BANKS` 與 `./data/curriculum_map.js` 保持一致。
- **保留既有 `localStorage` 鍵名與向下相容**：所有鍵名固定以 `nyes_exam_` 為前綴，必須完整保留：
  - `nyes_exam_version_prefs`（各科出版社版本偏好）
  - `nyes_exam_unit_prefs`（各科單元勾選偏好）
  - `nyes_exam_seen_hashes`（已出題目滾動去重雜湊）
  - 分年級／版本錯題本（`nyes_exam_mistakes_*`，如 `nyes_exam_mistakes_g5_s1_kangxuan`）
  - 其餘作答狀態鍵名（如 `nyes_exam_prefs`、`nyes_exam_active_session`、`nyes_exam_last_result`、`nyes_exam_history`）
  - 擴充題庫或資料 Schema 時，新欄位必須具備安全預設值，不得破壞既有作答進度與偏好設定。
- **極簡實作三鐵律**：
  1. **原生優先**：優先使用瀏覽器原生 HTML 元素與原生 JS API（例如日期輸入優先用 `<input type="date">`），嚴禁為了簡單功能手刻上百行複雜元件或過度抽象。
  2. **最小改動範圍**：只修改與本次任務直接相關的區塊，嚴禁順手重構無關程式碼。
  3. **簡化解法不減防呆**：追求最簡實作，但嚴禁刪減輸入驗證、錯誤處理、資料向下相容與資安檢查。

---

## 5. 專屬保護清單（嚴禁破壞既有行為）

- **【預設驗證指令】**：`node scripts/check.mjs && node scripts/verify_generator.mjs && python3 scripts/verify_bank.py`
- **【嚴禁刪除或破壞】**：5 步驟流程與依系統時間鎖定上下學期、每回固定 100 題與 8 種題型配比、`math_work` 向量筆畫座標陣列（嚴禁存 PNG Base64 進 `localStorage`）、家長雙派卷連結（`pick=1` 與 `lock=1&units=...`）、分年級錯題本與既有 `nyes_exam_*` 儲存鍵、108 課綱審定目錄範圍防超綱紅線。

### 5.1 五步驟鎖定流程
- **依系統日期強制鎖定上下學期**：依 `new Date()` 自動鎖定學期——**8/1～1/31 鎖定 `s1`（上學期）**、**2/1～7/31 鎖定 `s2`（下學期）**，**嚴禁恢復手動切換學期按鈕**。
- **單科測驗模式**：維持單科測驗，**嚴禁加回五科混考**。
- **各科獨立版本解耦**：各科獨立切換康軒（`kangxuan`）／翰林（`hanlin`）／南一（`nanyi`），按需載入對應題庫（路徑格式 `./data/g{grade}/s{semester}/{subject}_{publisher}.js`，掛載至 `window.EXAM_BANK["g{grade}_s{semester}_{subject}_{publisher}"]`），**嚴禁偷偷以其他出版社版本替代缺題**。
- **題數與滾動去重**：固定生成 **100 題**，並以 `nyes_exam_seen_hashes` 維持 **3,000 筆** 滾動去重。
- **雙派卷連結與隱藏解答**：完整保留 `pick=1` 與 `lock=1&units=...` 雙派卷連結機制，且**作答期間 100% 隱藏解答**。

### 5.2 八種題型與防爆容量規格
- **保留全部 8 種題型**：`single`、`tf`、`multi`、`fill`、`match`、`order`、`math_work`、`open`。
- **手寫畫布防爆容量**：`math_work`（及 `open`）手寫畫布**嚴禁存 PNG Base64**，必須維持壓縮後的虛擬畫布整數座標**向量筆畫座標陣列**（含筆點抽稀），避免撐爆瀏覽器 `localStorage` 5MB 上限。
- **英語離線聽力**：採用瀏覽器原生 `window.speechSynthesis`（`en-US`），**每回至少 25 題附 `tts` 欄位**。

#### 統一題庫 8 種題型 Schema
每題共通必填欄位：`id`（含版本前綴且全域唯一，如 `g5_s1_ch_ny_001`）、`grade`（3/4/5）、`semester`（1/2）、`subject`、`publisher`（`kangxuan`/`hanlin`/`nanyi`）、`unit`、`type`、`q`、`exp`、`points`；可選欄位：`tts`（英語離線朗讀句）。

| `type` | 題型名稱 | 專屬必填欄位 |
| :--- | :--- | :--- |
| `single` | 單選題 | `options`（4 項陣列）、`ans`（0–3 整數索引） |
| `tf` | 是非題 | `ans`（布林值 `true` / `false`） |
| `multi` | 複選／勾選題 | `options`（陣列）、`ans`（正確索引陣列） |
| `fill` | 填充／國字注音／拼字 | `blanks`（物件陣列，每項含非空 `accept` 字串陣列，可選 `label` / `placeholder`） |
| `match` | 配合題 | `left`（左欄陣列）、`right`（右欄陣列）、`ans`（對應右欄索引陣列） |
| `order` | 排序／句子重組 | `items`（打散詞卡陣列）、`ans`（正確順序字串陣列），可選 `joiner` |
| `math_work` | 數學計算／應用題 | `ans`（可接受最終答案字串陣列）、`steps`（標準解題步驟陣列），可選 `ansUnit`（答案單位） |
| `open` | 造句／短語／情境簡答 | `sample`（參考範例字串）、`rubric`（2–4 項評分檢核點陣列） |

### 5.3 五上審定版防超綱紅線（`g5_s1`）
每個題庫與題目生成器皆須嚴守該年級、該學期與對應出版社之審定版單元範圍，絕不可混入下學期或跨年級超綱內容：
- **數學（康軒 112014）**：嚴禁表面積、體積公式、比例尺、小數乘除。
- **自然（康軒 112030）**：嚴禁植物繁殖、酸鹼、力與運動，且嚴守 **U1～U4** 單元順序。
- **社會（康軒 112033）**：嚴禁超綱至清帝國／日治／戰後臺灣。
- **英語（康軒 Wonder World 5 / 112024）**：嚴禁混入 `Countries & Travel` 與 `hiking` / `baseball` / `hamburger` / `usually`。

---

## 6. 預設驗證指令
往後凡修改程式碼或題庫，**推送前必跑以下三道門禁指令且須全數 PASS**（搭配必要之 `node --check` JS 語法檢查）：

```bash
node scripts/check.mjs && node scripts/verify_generator.mjs && python3 scripts/verify_bank.py
```

---

## 實作正例（Write this）與驗證迴圈
- **Inner loop**：先查 `docs/MAP.md` 定位 `[SEC-XXX]`；改完先跑 `node scripts/check.mjs && node scripts/verify_generator.mjs`。
- **Finish**：結案必跑 `node scripts/check.mjs && node scripts/verify_generator.mjs && python3 scripts/verify_bank.py`；異動前端核心檔必遞增 `sw.js` 的 `CACHE_NAME`。
- **單卷 100 題零重複**：組卷以 `const paperFingerprints = new Set()`（標準化題幹＋題型＋核心答案）把關，靜態／動態／fallback 重抽皆嚴禁重複。
- **數學單位寬容比對**：`fill`／`math_work` 先去空白、全形轉半形、剝除開頭贅字（答：／共／約）與合法中英文單位後綴，再比對單一有效數值（含算式符號仍判錯）。
- **儲存與路徑紅線**：`math_work` 手寫筆跡僅存向量座標陣列（禁存 PNG Base64 進 `localStorage`）；全相對路徑 `./...`、零外部 CDN、嚴禁超綱。
