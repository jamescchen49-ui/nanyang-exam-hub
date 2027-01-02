#!/usr/bin/env node
/**
 * 南陽國小多元題型平板測驗系統（nanyang-exam-hub）— PR 自動審碼腳本（Gemini AI Code Review）
 * 純原生 Node.js 20+ ESM，零外部套件依賴（僅使用內建 fs、path、child_process、url、fetch）。
 *
 * 執行方式（由 GitHub Actions 呼叫）：
 *   node scripts/ai-review.mjs
 *
 * 環境變數：
 *   GEMINI_API_KEY    — Gemini API 金鑰（透過 x-goog-api-key Header 傳遞，嚴禁印出至 Log）
 *   GITHUB_TOKEN      — GitHub Actions 權杖（用於發表或更新 PR 審查留言）
 *   GITHUB_REPOSITORY — 倉庫名稱（owner/repo）
 *   PR_NUMBER         — Pull Request 編號
 */

import fs from 'node:fs';
import path from 'node:path';
import { execFileSync } from 'node:child_process';
import { fileURLToPath } from 'node:url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const ROOT_DIR = path.resolve(__dirname, '..');

const GEMINI_MODEL = 'gemini-2.5-flash';
const GEMINI_ENDPOINT = `https://generativelanguage.googleapis.com/v1beta/models/${GEMINI_MODEL}:generateContent`;
const MAX_DIFF_CHARS = 25000;
const REVIEW_MARKER = '<!-- gemini-ai-review -->';
const REQUEST_TIMEOUT_MS = 60000;

/**
 * 讀取根目錄 AGENTS.md 規範內容。
 */
function readAgentsGuide() {
  const agentsPath = path.join(ROOT_DIR, 'AGENTS.md');
  if (!fs.existsSync(agentsPath)) {
    throw new Error('找不到根目錄 AGENTS.md');
  }
  return fs.readFileSync(agentsPath, 'utf8').trim();
}

/**
 * 取得本次 PR 與 origin/main 的差異內容；超過 25,000 字元時自動截斷並註明。
 */
function getPrDiff() {
  const rawDiff = execFileSync('git', ['diff', 'origin/main...HEAD'], {
    cwd: ROOT_DIR,
    encoding: 'utf8',
    maxBuffer: 20 * 1024 * 1024,
    stdio: ['ignore', 'pipe', 'pipe']
  });

  const trimmed = rawDiff.trim();
  if (!trimmed) {
    return { diffText: '', truncated: false, originalLength: 0 };
  }

  if (rawDiff.length > MAX_DIFF_CHARS) {
    const notice = `\n\n...（本次 git diff 原始長度為 ${rawDiff.length.toLocaleString('en-US')} 字元，超過 ${MAX_DIFF_CHARS.toLocaleString('en-US')} 字元上限，已自動截斷）`;
    return {
      diffText: rawDiff.slice(0, MAX_DIFF_CHARS) + notice,
      truncated: true,
      originalLength: rawDiff.length
    };
  }

  return {
    diffText: rawDiff,
    truncated: false,
    originalLength: rawDiff.length
  };
}

/**
 * 組合送交 Gemini 的審查 Prompt。
 */
function buildReviewPrompt(agentsMd, diffText) {
  return [
    '你是一位嚴謹的資深前端與軟體工程審碼專家，請依據下方專案的 `AGENTS.md` 開發總則，審查本次 Pull Request 的 `git diff`。',
    '請全程使用「臺灣繁體中文」精簡條列回覆，直接切入重點，勿輸出多餘開場白。',
    '',
    '請務必依序輸出以下三個區塊（使用 Markdown 標題）：',
    '',
    '### 1. AGENTS.md 紅線檢核',
    '請逐項精簡檢核本次異動是否違反下列紅線（無異常請簡述通過，有疑慮請指出檔案與具體原因）：',
    '- 純原生零依賴與零外部 CDN（嚴禁框架、打包器、外部 JS/CSS/字型/圖檔/音檔）',
    '- 全 `./...` 相對路徑（禁止絕對根路徑 `/...`，確保 GitHub Pages 子路徑與離線正常運作）',
    '- 改動前端核心檔（HTML/CSS/JS/題庫等）是否同步遞增 `sw.js` 的 `CACHE_NAME`（實作變數為 `CACHE_VERSION`）',
    '- `localStorage` 鍵名（`nyes_exam_*`）與既有資料格式向下相容',
    '- 108 課綱審定目錄範圍防超綱（尤其 `g5_s1` 數學／自然／社會／英語紅線與出版社版本解耦）',
    '- `math_work`（及 `open`）手寫畫布維持向量筆畫座標陣列，嚴禁存 PNG Base64 進 `localStorage`',
    '- 極簡實作三鐵律（原生優先、最小改動範圍、簡化解法不減防呆）',
    '- 公開倉庫資安紅線（嚴禁寫入任何孩子個資、真實姓名、座號、學號、聯絡方式或金鑰密鑰）',
    '',
    '### 2. 潛在 Bug 或相容性風險',
    '- 條列邏輯錯誤、邊界條件遺漏、平板離線／PWA 快取問題、語法或迴歸風險；若無明顯風險請寫「未發現明顯風險」。',
    '',
    '### 3. 審查結論',
    '- 明確標示 **建議合併** 或 **建議修正**，並以 1～2 句總結理由或必要修正項目。',
    '',
    '---',
    '## 專案規範（AGENTS.md）',
    agentsMd,
    '',
    '---',
    '## 本次 PR 差異（git diff origin/main...HEAD）',
    '```diff',
    diffText,
    '```'
  ].join('\n');
}

/**
 * 呼叫 Gemini API 產生審查意見（金鑰僅放於 x-goog-api-key Header，絕不記錄）。
 */
async function requestGeminiReview(apiKey, prompt) {
  const response = await fetch(GEMINI_ENDPOINT, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      'x-goog-api-key': apiKey
    },
    body: JSON.stringify({
      contents: [
        {
          role: 'user',
          parts: [{ text: prompt }]
        }
      ],
      generationConfig: {
        temperature: 0.2
      }
    }),
    signal: AbortSignal.timeout(REQUEST_TIMEOUT_MS)
  });

  if (!response.ok) {
    let errMsg = `HTTP ${response.status}`;
    try {
      const errJson = await response.json();
      if (errJson?.error?.message) {
        errMsg += `：${String(errJson.error.message).slice(0, 200)}`;
      }
    } catch {
      // 忽略錯誤回應解析失敗
    }
    throw new Error(`Gemini API 呼叫失敗（${errMsg}）`);
  }

  const data = await response.json();
  const parts = data?.candidates?.[0]?.content?.parts;
  const text = Array.isArray(parts)
    ? parts.map((p) => (typeof p?.text === 'string' ? p.text : '')).join('').trim()
    : '';

  if (!text) {
    throw new Error('Gemini API 回傳內容為空');
  }

  return text;
}

/**
 * 呼叫 GitHub REST API 的共用封裝。
 */
async function githubApiRequest(url, token, options = {}) {
  const response = await fetch(url, {
    method: options.method || 'GET',
    headers: {
      Authorization: `Bearer ${token}`,
      Accept: 'application/vnd.github+json',
      'X-GitHub-Api-Version': '2022-11-28',
      'User-Agent': 'nanyang-exam-hub-ai-review',
      ...(options.body ? { 'Content-Type': 'application/json' } : {})
    },
    body: options.body ? JSON.stringify(options.body) : undefined,
    signal: AbortSignal.timeout(REQUEST_TIMEOUT_MS)
  });

  if (!response.ok) {
    throw new Error(`GitHub API 呼叫失敗（HTTP ${response.status}）`);
  }

  return response;
}

/**
 * 查詢 PR 上是否已存在含隱藏標記的自動審碼留言（支援分頁）。
 */
async function findExistingReviewComment(repo, prNumber, token) {
  let nextUrl = `https://api.github.com/repos/${repo}/issues/${prNumber}/comments?per_page=100`;

  while (nextUrl) {
    const res = await githubApiRequest(nextUrl, token);
    const comments = await res.json();
    if (Array.isArray(comments)) {
      const matched = comments.find(
        (c) => typeof c?.body === 'string' && c.body.includes(REVIEW_MARKER)
      );
      if (matched) return matched;
    }

    const linkHeader = res.headers.get('link') || '';
    const nextMatch = linkHeader.match(/<([^>]+)>;\s*rel="next"/);
    nextUrl = nextMatch ? nextMatch[1] : null;
  }

  return null;
}

/**
 * 發表或更新 PR 審查留言，避免重複洗版。
 */
async function upsertPrComment(repo, prNumber, token, body) {
  const existing = await findExistingReviewComment(repo, prNumber, token);

  if (existing?.id) {
    const updateUrl = `https://api.github.com/repos/${repo}/issues/comments/${existing.id}`;
    await githubApiRequest(updateUrl, token, {
      method: 'PATCH',
      body: { body }
    });
    console.log(`[ai-review] 已更新既有 PR #${prNumber} 審查留言（comment id: ${existing.id}）。`);
    return;
  }

  const createUrl = `https://api.github.com/repos/${repo}/issues/${prNumber}/comments`;
  await githubApiRequest(createUrl, token, {
    method: 'POST',
    body: { body }
  });
  console.log(`[ai-review] 已於 PR #${prNumber} 發表新的審查留言。`);
}

/**
 * 主流程：任一外部條件不足或 API 暫時異常時皆印出警告並正常結束（exit 0），不阻斷開發。
 */
async function main() {
  const apiKey = (process.env.GEMINI_API_KEY || '').trim();
  if (!apiKey) {
    console.warn('[ai-review] 未設定 GEMINI_API_KEY，略過本次 AI 自動審碼。');
    process.exit(0);
  }

  const githubToken = (process.env.GITHUB_TOKEN || '').trim();
  const repo = (process.env.GITHUB_REPOSITORY || '').trim();
  const prNumber = String(process.env.PR_NUMBER || '').trim();

  if (!githubToken || !/^[^/\s]+\/[^/\s]+$/.test(repo) || !/^\d+$/.test(prNumber)) {
    console.warn('[ai-review] 缺少有效的 GitHub PR 環境變數（GITHUB_TOKEN / GITHUB_REPOSITORY / PR_NUMBER），略過自動留言。');
    process.exit(0);
  }

  const agentsMd = readAgentsGuide();
  const { diffText, truncated, originalLength } = getPrDiff();

  if (!diffText) {
    console.log('[ai-review] 本次 PR 與 origin/main 無檔案差異，略過審碼。');
    process.exit(0);
  }

  const prompt = buildReviewPrompt(agentsMd, diffText);
  const reviewContent = await requestGeminiReview(apiKey, prompt);

  const footerNote = truncated
    ? `> ℹ️ 本次審查由 \`${GEMINI_MODEL}\` 自動產生（原始 diff 共 ${originalLength.toLocaleString('en-US')} 字元，已截斷前 ${MAX_DIFF_CHARS.toLocaleString('en-US')} 字元供審查）。`
    : `> ℹ️ 本次審查由 \`${GEMINI_MODEL}\` 自動產生，請搭配 CI 門禁結果一併確認。`;

  const commentBody = [
    REVIEW_MARKER,
    '## 🤖 Gemini AI 自動審碼報告（對照 `AGENTS.md`）',
    '',
    reviewContent,
    '',
    '---',
    footerNote
  ].join('\n');

  await upsertPrComment(repo, prNumber, githubToken, commentBody);
}

main().catch((err) => {
  const message = err instanceof Error ? err.message : String(err);
  console.warn(`[ai-review] AI 自動審碼暫時無法完成，已略過以免阻斷流程：${message}`);
  process.exit(0);
});
