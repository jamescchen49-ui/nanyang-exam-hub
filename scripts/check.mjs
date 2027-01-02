#!/usr/bin/env node
/**
 * 南陽國小多元題型平板測驗系統（nanyang-exam-hub）— CI 自動門禁檢查腳本
 * 純原生 Node.js ESM，零外部套件依賴。
 * 執行方式：node scripts/check.mjs
 *
 * 檢查項目：
 * 1. 零外部 CDN 檢查（掃描專案內所有 .html 的 <script src>、<link href> 與外部資源連結）
 * 2. 全相對路徑檢查（掃描 index.html / .html 與 sw.js 資源引用與快取清單，禁止絕對根路徑 /...）
 * 3. sw.js 快取防呆檢查（檢查 CACHE_NAME / CACHE_VERSION 存在，並於 GitHub Actions 比對核心檔異動是否遞增版本）
 * 4. 防個資與建置產物檢查（掃描倉庫排除 .git/，禁止 node_modules/、*.apk、*.jks 等非專案產物）
 */

import fs from 'node:fs';
import path from 'node:path';
import { execFileSync } from 'node:child_process';
import { fileURLToPath } from 'node:url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const ROOT_DIR = path.resolve(__dirname, '..');

const results = [];

function recordPass(name, detail = '') {
  results.push({ ok: true, name, detail });
}

function recordFail(name, detail) {
  results.push({ ok: false, name, detail });
}

function readText(relPath) {
  return fs.readFileSync(path.join(ROOT_DIR, relPath), 'utf8');
}

function toPosix(p) {
  return p.split(path.sep).join('/');
}

function getAttr(attrStr, name) {
  const regex = new RegExp(`\\b${name}\\s*=\\s*(?:"([^"]*)"|'([^']*)'|([^\\s>]+))`, 'i');
  const m = attrStr.match(regex);
  if (!m) return null;
  return m[1] ?? m[2] ?? m[3] ?? '';
}

function isExternalUrl(val) {
  const s = String(val || '').trim();
  return /^(?:https?:)?\/\//i.test(s);
}

function isAllowedSpecialScheme(val) {
  const s = String(val || '').trim();
  return (
    s === '' ||
    s.startsWith('#') ||
    /^data:/i.test(s) ||
    /^blob:/i.test(s) ||
    /^mailto:/i.test(s) ||
    /^tel:/i.test(s) ||
    /^javascript:/i.test(s)
  );
}

function collectFiles(dir, { skipDirs = new Set(['.git']) } = {}) {
  const out = [];
  const entries = fs.readdirSync(dir, { withFileTypes: true });
  for (const entry of entries) {
    const fullPath = path.join(dir, entry.name);
    const relPath = toPosix(path.relative(ROOT_DIR, fullPath));
    if (entry.isDirectory()) {
      if (skipDirs.has(entry.name)) continue;
      out.push({ type: 'dir', name: entry.name, fullPath, relPath });
      out.push(...collectFiles(fullPath, { skipDirs }));
    } else if (entry.isFile()) {
      out.push({ type: 'file', name: entry.name, fullPath, relPath });
    }
  }
  return out;
}

// ============================================================================
// 檢查 1 & 2：零外部 CDN 檢查 + 全相對路徑檢查（HTML 與 sw.js）
// ============================================================================
const allRepoEntries = collectFiles(ROOT_DIR, { skipDirs: new Set(['.git']) });
const htmlFiles = allRepoEntries
  .filter((e) => e.type === 'file' && /\.html?$/i.test(e.name))
  .map((e) => e.relPath);

const externalCdnViolations = [];
const relativePathViolations = [];

if (!htmlFiles.includes('index.html')) {
  externalCdnViolations.push('找不到根目錄 index.html');
  relativePathViolations.push('找不到根目錄 index.html');
}

for (const htmlRel of htmlFiles) {
  const html = readText(htmlRel);
  const htmlDir = path.dirname(path.join(ROOT_DIR, htmlRel));

  // 檢查 <script ...>
  const scriptRegex = /<script\b([^>]*)>/gi;
  let mScript;
  while ((mScript = scriptRegex.exec(html)) !== null) {
    const src = getAttr(mScript[1], 'src');
    if (src === null) continue;
    const trimmed = src.trim();
    if (!trimmed) continue;

    if (isExternalUrl(trimmed)) {
      externalCdnViolations.push(`${htmlRel} 含外部 <script src="${trimmed}">`);
    } else if (trimmed.startsWith('/')) {
      relativePathViolations.push(`${htmlRel} <script src="${trimmed}"> 不可使用絕對根路徑，請改用 ./ 相對路徑`);
    } else if (!isAllowedSpecialScheme(trimmed)) {
      const cleanRel = trimmed.split('?')[0].split('#')[0];
      const target = path.resolve(htmlDir, cleanRel);
      if (!fs.existsSync(target)) {
        relativePathViolations.push(`${htmlRel} 引用的腳本檔案不存在：${trimmed}`);
      }
    }
  }

  // 檢查 <link ...>
  const linkRegex = /<link\b([^>]*)>/gi;
  let mLink;
  while ((mLink = linkRegex.exec(html)) !== null) {
    const href = getAttr(mLink[1], 'href');
    if (href === null) continue;
    const trimmed = href.trim();
    if (!trimmed) continue;

    if (isExternalUrl(trimmed)) {
      externalCdnViolations.push(`${htmlRel} 含外部 <link href="${trimmed}">`);
    } else if (trimmed.startsWith('/')) {
      relativePathViolations.push(`${htmlRel} <link href="${trimmed}"> 不可使用絕對根路徑，請改用 ./ 相對路徑`);
    } else if (!isAllowedSpecialScheme(trimmed)) {
      const cleanRel = trimmed.split('?')[0].split('#')[0];
      const target = path.resolve(htmlDir, cleanRel);
      if (!fs.existsSync(target)) {
        relativePathViolations.push(`${htmlRel} 引用的樣式／資源檔案不存在：${trimmed}`);
      }
    }
  }

  // 掃描所有 src= / href= 屬性（避免誤用絕對根路徑 /... 或引入其他外部資源）
  const attrRegex = /\b(src|href)\s*=\s*(?:"([^"]*)"|'([^']*)')/gi;
  let mAttr;
  while ((mAttr = attrRegex.exec(html)) !== null) {
    const attrName = mAttr[1].toLowerCase();
    const val = (mAttr[2] ?? mAttr[3] ?? '').trim();
    if (!val || isAllowedSpecialScheme(val)) continue;

    if (val.startsWith('/') && !val.startsWith('//')) {
      const msg = `${htmlRel} 含絕對根路徑屬性 ${attrName}="${val}"，請改用 ./ 相對路徑`;
      if (!relativePathViolations.includes(msg)) {
        relativePathViolations.push(msg);
      }
    }
  }
}

// 掃描 sw.js 資源引用與快取清單
const swPath = path.join(ROOT_DIR, 'sw.js');
const swExists = fs.existsSync(swPath);
let swText = '';

if (swExists) {
  swText = readText('sw.js');

  // 檢查 CORE_ASSETS（或任何快取陣列）中的字串路徑
  const assetsArrayMatch = swText.match(/\b(?:CORE_ASSETS|PRECACHE_URLS|CACHE_ASSETS|STATIC_ASSETS)\s*=\s*\[([\s\S]*?)\]/);
  if (assetsArrayMatch) {
    const arrayBody = assetsArrayMatch[1];
    const strRegex = /['"`]([^'"`]+)['"`]/g;
    let mStr;
    while ((mStr = strRegex.exec(arrayBody)) !== null) {
      const asset = mStr[1].trim();
      if (isExternalUrl(asset)) {
        externalCdnViolations.push(`sw.js 快取清單含外部連結：${asset}`);
      } else if (asset.startsWith('/')) {
        relativePathViolations.push(`sw.js 快取清單含絕對根路徑 "${asset}"，請改用 ./ 相對路徑`);
      } else if (!asset.startsWith('./')) {
        relativePathViolations.push(`sw.js 快取清單路徑 "${asset}" 建議統一以 ./ 開頭`);
      } else if (asset !== './') {
        const cleanRel = asset.split('?')[0].split('#')[0];
        const target = path.resolve(ROOT_DIR, cleanRel);
        if (!fs.existsSync(target)) {
          relativePathViolations.push(`sw.js 快取清單指向不存在的檔案：${asset}`);
        }
      }
    }
  }

  // 檢查 caches.match('...') / cache.add('...') 字串路徑
  const swCacheCallRegex = /\b(?:caches\.match|cache\.add|cache\.put)\s*\(\s*['"`]([^'"`]+)['"`]/g;
  let mCall;
  while ((mCall = swCacheCallRegex.exec(swText)) !== null) {
    const refPath = mCall[1].trim();
    if (isExternalUrl(refPath)) {
      externalCdnViolations.push(`sw.js 快取呼叫含外部連結：${refPath}`);
    } else if (refPath.startsWith('/')) {
      relativePathViolations.push(`sw.js 快取呼叫含絕對根路徑 "${refPath}"，請改用 ./ 相對路徑`);
    }
  }
}

if (externalCdnViolations.length === 0) {
  recordPass('零外部 CDN 檢查', `已掃描 ${htmlFiles.length} 個 HTML 檔與 sw.js，無外部 CDN 引用`);
} else {
  recordFail('零外部 CDN 檢查', externalCdnViolations.join('；'));
}

if (relativePathViolations.length === 0) {
  recordPass('全相對路徑檢查', 'HTML 資源引用與 sw.js 快取清單皆為 ./ 相對路徑且檔案存在');
} else {
  recordFail('全相對路徑檢查', relativePathViolations.join('；'));
}

// ============================================================================
// 檢查 3：sw.js 快取防呆檢查（CACHE_NAME / CACHE_VERSION 存在與 CI 版本遞增比對）
// ============================================================================
function extractSwCacheVersion(source) {
  // 同時支援 CACHE_NAME 與現行實作變數 CACHE_VERSION
  const match = source.match(/\b(CACHE_NAME|CACHE_VERSION)\s*=\s*['"`]([^'"`]+)['"`]/);
  if (!match) return null;
  return { varName: match[1], value: match[2] };
}

function runGit(args) {
  try {
    return execFileSync('git', args, {
      cwd: ROOT_DIR,
      encoding: 'utf8',
      stdio: ['ignore', 'pipe', 'pipe']
    }).trim();
  } catch {
    return null;
  }
}

function isFrontendCoreFile(relPath) {
  const normalized = toPosix(relPath);
  if (normalized === 'sw.js') return false;
  if (
    normalized.startsWith('scripts/') ||
    normalized.startsWith('.github/') ||
    normalized.startsWith('docs/')
  ) {
    return false;
  }
  const base = path.basename(normalized);
  if (['AGENTS.md', 'README.md', 'LICENSE', '.gitignore'].includes(base)) {
    return false;
  }
  return /\.(?:html?|css|m?js|json|svg)$/i.test(normalized);
}

function resolveCiBaseRef() {
  const eventName = process.env.GITHUB_EVENT_NAME || '';
  const baseRef = process.env.GITHUB_BASE_REF || '';
  const beforeSha = process.env.GITHUB_EVENT_BEFORE || '';

  if (eventName === 'pull_request' && baseRef) {
    const mergeBase = runGit(['merge-base', `origin/${baseRef}`, 'HEAD']);
    if (mergeBase) return mergeBase;
    if (runGit(['rev-parse', '--verify', `origin/${baseRef}`])) {
      return `origin/${baseRef}`;
    }
  }

  if (beforeSha && !/^0+$/.test(beforeSha)) {
    if (runGit(['cat-file', '-e', `${beforeSha}^{commit}`]) !== null) {
      return beforeSha;
    }
  }

  if (runGit(['rev-parse', '--verify', 'HEAD~1'])) {
    return 'HEAD~1';
  }
  return null;
}

if (!swExists) {
  recordFail('sw.js 快取防呆檢查', '找不到根目錄 sw.js');
} else {
  const currentCache = extractSwCacheVersion(swText);
  if (!currentCache) {
    recordFail('sw.js 快取防呆檢查', 'sw.js 未定義 CACHE_NAME（或 CACHE_VERSION）字串常數');
  } else if (process.env.GITHUB_ACTIONS === 'true') {
    const baseRef = resolveCiBaseRef();
    if (!baseRef) {
      recordPass(
        'sw.js 快取防呆檢查',
        `已定義 ${currentCache.varName} = "${currentCache.value}"（無基準提交可比對 diff，略過遞增檢查）`
      );
    } else {
      const diffOutput = runGit(['diff', '--name-only', baseRef, 'HEAD']);
      const changedFiles = diffOutput
        ? diffOutput.split(/\r?\n/).map((s) => s.trim()).filter(Boolean)
        : [];
      const changedCoreFiles = changedFiles.filter(isFrontendCoreFile);

      if (changedCoreFiles.length === 0) {
        recordPass(
          'sw.js 快取防呆檢查',
          `已定義 ${currentCache.varName} = "${currentCache.value}"（本次未異動前端核心檔，無須遞增快取）`
        );
      } else {
        const baseSwText = runGit(['show', `${baseRef}:sw.js`]);
        const baseCache = baseSwText ? extractSwCacheVersion(baseSwText) : null;

        if (baseCache && baseCache.value === currentCache.value) {
          recordFail(
            'sw.js 快取防呆檢查',
            `本次異動了前端核心檔（${changedCoreFiles.join(', ')}），但未同步遞增 sw.js 的 ${currentCache.varName}（目前仍為 "${currentCache.value}"），請更新版本號避免平板離線快取殘留舊版`
          );
        } else {
          const prevLabel = baseCache ? `"${baseCache.value}"` : '（無舊版）';
          recordPass(
            'sw.js 快取防呆檢查',
            `核心檔異動且已遞增 ${currentCache.varName}：${prevLabel} → "${currentCache.value}"`
          );
        }
      }
    }
  } else {
    recordPass(
      'sw.js 快取防呆檢查',
      `已定義 ${currentCache.varName} = "${currentCache.value}"（本機模式；CI 環境會自動比對核心檔異動是否遞增版本）`
    );
  }
}

// ============================================================================
// 檢查 4：防個資與建置產物檢查（排除 .git/）
// ============================================================================
const FORBIDDEN_DIR_NAMES = new Set(['node_modules', 'dist', 'build', '.next', '.vite']);
const FORBIDDEN_FILE_NAMES = new Set([
  'package.json',
  'package-lock.json',
  'yarn.lock',
  'pnpm-lock.yaml',
  '.env',
  '.env.local',
  '.env.production'
]);
const FORBIDDEN_EXTS = new Set([
  '.apk', '.aab', '.jks', '.keystore', '.p12', '.ipa',
  '.exe', '.dll', '.so', '.dylib',
  '.zip', '.rar', '.7z', '.tar', '.gz',
  '.pdf', '.doc', '.docx', '.xls', '.xlsx', '.csv',
  '.pem', '.key'
]);

const artifactViolations = [];

for (const entry of allRepoEntries) {
  if (entry.type === 'dir') {
    if (FORBIDDEN_DIR_NAMES.has(entry.name)) {
      artifactViolations.push(`禁止存在目錄：${entry.relPath}/`);
    }
    continue;
  }

  const lowerName = entry.name.toLowerCase();
  const ext = path.extname(lowerName);

  if (FORBIDDEN_FILE_NAMES.has(lowerName)) {
    artifactViolations.push(`禁止存在套件設定或環境密鑰檔：${entry.relPath}`);
  } else if (FORBIDDEN_EXTS.has(ext)) {
    artifactViolations.push(`禁止存在建置產物或非專案檔案：${entry.relPath}（副檔名 ${ext}）`);
  }
}

if (artifactViolations.length === 0) {
  recordPass('防個資與建置產物檢查', '未發現 node_modules/、*.apk、*.jks、package.json 或其他非專案產物');
} else {
  recordFail('防個資與建置產物檢查', artifactViolations.join('；'));
}

// ============================================================================
// 檢查 5：核心品質防線檢查（數學單位寬容比對＋單份考卷卷內零重複指紋）
// ============================================================================
const engineSrc = fs.existsSync(path.join(ROOT_DIR, 'js/engine.js')) ? readText('js/engine.js') : '';
const generatorSrc = fs.existsSync(path.join(ROOT_DIR, 'js/generator.js')) ? readText('js/generator.js') : '';
const coreGuardViolations = [];

if (
  !engineSrc.includes('MATH_UNIT_SUFFIXES') ||
  !engineSrc.includes('parseMathNumericValue') ||
  !engineSrc.includes('isMathAnswerMatch')
) {
  coreGuardViolations.push('js/engine.js 缺少數學單位寬容數值比對核心函式');
}
if (
  !generatorSrc.includes('paperFingerprints') ||
  !generatorSrc.includes('computePaperFingerprint')
) {
  coreGuardViolations.push('js/generator.js 缺少單份考卷卷內零重複指紋去重機制');
}

if (coreGuardViolations.length === 0) {
  recordPass('核心判題與卷內去重防線檢查', '已確認 js/engine.js 數學單位寬容比對與 js/generator.js 卷內零重複指紋機制就緒');
} else {
  recordFail('核心判題與卷內去重防線檢查', coreGuardViolations.join('；'));
}

// ============================================================================
// 輸出報告與回傳結束碼
// ============================================================================
console.log('=== nanyang-exam-hub CI 門禁自檢報告 ===');
for (const r of results) {
  const tag = r.ok ? '[PASS]' : '[FAIL]';
  console.log(`${tag} ${r.name}${r.detail ? ` — ${r.detail}` : ''}`);
}

const failures = results.filter((r) => !r.ok);
console.log('----------------------------------------');
if (failures.length === 0) {
  console.log(`PASS（共 ${results.length} 項全數通過）`);
  process.exit(0);
} else {
  console.error(`FAIL（共 ${failures.length} 項失敗）：`);
  for (const f of failures) {
    console.error(`  - ${f.name}：${f.detail}`);
  }
  process.exit(1);
}
