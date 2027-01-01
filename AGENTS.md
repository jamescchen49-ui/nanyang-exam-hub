# AGENTS.md — 南陽國小三～五年級多元題型平板測驗系統（nanyang-exam-hub）

本文件為 `nanyang-exam-hub` 專案的長期開發與協作總則。任何 AI 代理人或開發者在修改本倉庫前，皆須遵守以下規範。

---

## 1. 溝通與文件規範
- **全面繁體中文**：所有對話回報、程式碼註解、UI 介面文字、題庫內容、文件與 Git Commit 訊息一律使用臺灣繁體中文（符合教育部 108 課綱用語）。
- **簡潔明確**：回報重點包含修改檔案、版本對齊確認、驗收結果與平板實測注意事項。

## 2. 架構與技術紅線
- **純原生零依賴**：全程採用純原生 HTML / CSS / JavaScript（ES6+）。嚴禁引入 React、Vue、Tailwind、Bootstrap、jQuery 等前端框架，嚴禁打包工具（Webpack/Vite），直接部署於 GitHub Pages。
- **零外部 CDN**：嚴禁引用任何外部 CDN（含 JS/CSS CDN、Google Fonts 字型 CDN、外部圖檔或外部音檔連結），確保平板離線時 100% 正常運作。
- **一律使用相對路徑**：所有 HTML、JS、JSON、`sw.js` 與動態載入之題庫路徑皆須使用 `./...` 相對路徑，避免部署於 GitHub Pages 子路徑（`/nanyang-exam-hub/`）時發生 404。
- **版本解耦與動態按需載入**：`index.html` 僅載入 `./data/registry.js` 與 `./js/engine.js`，測驗引擎依家長選定之「年級＋學期＋科目＋出版社版本」動態插入 `<script>` 按需載入題庫，**嚴禁偷偷以其他出版社版本替代缺題**。
- **最小改動與向下相容**：擴充題庫或修改 Schema 時，新欄位必須具備安全預設值，不得破壞既有作答進度、版本偏好與錯題本資料。

## 3. 公開倉庫隱私紅線（零個資）
- 本倉庫為 **Public 公開倉庫**。
- **嚴禁**在任何程式碼、題庫、設定檔、註解、測試資料或 Git Commit 中寫入真實姓名、班級、座號、學號、電話、電子郵件或其他可識別個人身分的資訊。
- 所有 `localStorage` 鍵名一律固定以 **`nyes_exam_`** 為前綴（例如：`nyes_exam_version_prefs`、`nyes_exam_prefs`、`nyes_exam_active_session`、`nyes_exam_last_result`、`nyes_exam_history`、`nyes_exam_mistakes_g5_s1_kangxuan`）。

## 4. 嚴格依版本與學期出題（不可超綱）
- 每個題庫檔案必須明確綁定「年級（`g3`/`g4`/`g5`）＋學期（`s1`/`s2`）＋科目＋出版社版本（`kangxuan` 康軒／`hanlin` 翰林／`nanyi` 南一）」，路徑格式為 `./data/g{grade}/s{semester}/{subject}_{publisher}.js`，並掛載至 `window.EXAM_BANK["g{grade}_s{semester}_{subject}_{publisher}"]`。
- 嚴格遵守該年級該學期對應出版社之單元範圍，**絕不可混入下學期或跨年級超綱題**（例如：五上社會嚴禁出現五下臺灣史；五上數學嚴禁出現五下表面積、容積或百分率）。
- 新增或增減題庫題目時，必須同步更新 `./data/registry.js` 中的 `AVAILABLE_BANKS` 與 `./sw.js` 中的快取清單及 `CACHE_VERSION`。

## 5. 手寫算式與離線快取規範
- **輕量化向量筆跡**：數學計算題（`math_work`）與開放題（`open`）的手寫畫布嚴禁以 PNG Base64 寫入 `localStorage`；必須以壓縮後的虛擬畫布整數座標向量筆畫陣列保存（含筆點抽稀），避免撐爆瀏覽器 5MB 儲存上限。
- **Network-First PWA 快取**：`sw.js` 必須採用 **Network-First（網路優先、離線退回快取）** 策略並搭配明確版本號 `CACHE_VERSION`，避免平板改版後卡住舊快取。

## 6. 統一題庫 8 種題型 Schema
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

## 7. 驗收與 Git 工作流規範
- **省額度驗收**：前端與題庫改動以執行 `node --check` 語法檢查與 `python3 scripts/verify_bank.py` 全數 PASS 為主，**不需開啟瀏覽器沙盒截圖驗證**，由開發者於手機與平板實機測試。
- **Git 推送前必做同步**：每次 `git push` 前，必須先執行 `git fetch origin && git pull`。
- **嚴禁強制推送**：任何情況下皆嚴禁使用 `git push --force` 或 `git push -f`。
