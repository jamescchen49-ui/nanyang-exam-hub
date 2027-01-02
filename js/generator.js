/* ==========================================================================
   臺中市豐原區南陽國小 三～六年級多元題型平板測驗系統 — 動態出題總調度器＋防重複記憶
   職責：
   1. 管理 nyes_exam_seen_hashes（滾動保留最近 3,000 筆已出題目指紋）
   2. 優先抽未做過的靜態種子題，不足 100 題時由 window.GEN_SUBJECTS[subject] 動態補足
   3. 隨機打亂選項順序並重算正確索引（single / multi / match / order）
   4. 整合國／數／自／社／英五科動態出題引擎掛載點
   ========================================================================== */
(function (global) {
  'use strict';

  // === [SEC-GENERATOR] 100 題組卷、3,000 筆滾動記憶與卷內零重複引擎 ===
  const SEEN_STORAGE_KEY = 'nyes_exam_seen_hashes';
  const MAX_SEEN_HASHES = 3000;

  // 各科動態出題引擎掛載點（國／數／自／社／英五科全就緒）
  global.GEN_SUBJECTS = global.GEN_SUBJECTS || {};
  ['chinese', 'math', 'science', 'social', 'english'].forEach((subj) => {
    if (!(subj in global.GEN_SUBJECTS)) {
      global.GEN_SUBJECTS[subj] = null;
    }
  });

  function cloneQuestion(q) {
    return JSON.parse(JSON.stringify(q));
  }

  function shuffleArray(arr) {
    const copy = arr.slice();
    for (let i = copy.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      const tmp = copy[i];
      copy[i] = copy[j];
      copy[j] = tmp;
    }
    return copy;
  }

  function toHalfWidth(text) {
    return String(text == null ? '' : text)
      .replace(/\u3000/g, ' ')
      .replace(/[\uFF01-\uFF5E]/g, (ch) => String.fromCharCode(ch.charCodeAt(0) - 0xfee0));
  }

  function normalizeStem(text) {
    return toHalfWidth(text)
      .replace(/\s+/g, '')
      .replace(/[，。！？、；：（）()「」『』【】《》〈〉—…‧·.,!?;:'"＂＇]/g, '')
      .toLowerCase();
  }

  // 萃取各題型核心數值／標準答案特徵（不因選項洗牌而改變）
  function extractCoreAnswerSignature(q) {
    if (!q) return '';
    if (q.type === 'fill' && Array.isArray(q.blanks)) {
      return q.blanks.map((b) => normalizeStem((b && b.accept && b.accept[0]) || '')).join(',');
    }
    if (q.type === 'math_work' && Array.isArray(q.ans)) {
      return normalizeStem(q.ans[0] || '');
    }
    if (q.type === 'single' && Array.isArray(q.options) && Number.isInteger(q.ans)) {
      return normalizeStem(q.options[q.ans] || '');
    }
    if (q.type === 'multi' && Array.isArray(q.options) && Array.isArray(q.ans)) {
      return q.ans.map((idx) => normalizeStem(q.options[idx] || '')).sort().join(',');
    }
    if (q.type === 'tf') {
      return String(Boolean(q.ans));
    }
    if (q.type === 'match' && Array.isArray(q.left) && Array.isArray(q.right) && Array.isArray(q.ans)) {
      return q.left
        .map((l, idx) => `${normalizeStem(l)}=${normalizeStem(q.right[q.ans[idx]] || '')}`)
        .sort()
        .join(',');
    }
    if (q.type === 'order' && Array.isArray(q.ans)) {
      return q.ans.map((item) => normalizeStem(item)).join(',');
    }
    if (q.type === 'open') {
      return normalizeStem(String(q.sample || '').slice(0, 30));
    }
    return '';
  }

  // 單份考卷專屬去重指紋：標準化題幹文字＋題型＋核心數值／答案
  function computePaperFingerprint(q) {
    if (!q) return '';
    return [
      q.type || '',
      normalizeStem(q.q || ''),
      extractCoreAnswerSignature(q)
    ].join('|');
  }

  // 雙段 32-bit FNV-1a 雜湊（短小穩定，3,000 筆僅占約 35KB localStorage 空間）
  function fnv1a(str, seed) {
    let h = seed >>> 0;
    for (let i = 0; i < str.length; i++) {
      h ^= str.charCodeAt(i);
      h = Math.imul(h, 0x01000193) >>> 0;
    }
    return h.toString(36);
  }

  function computeQuestionFingerprint(q) {
    if (!q) return '';
    const full = [
      q.grade || '',
      q.semester || '',
      q.subject || '',
      computePaperFingerprint(q)
    ].join('|');
    return `${fnv1a(full, 0x811c9dc5)}_${fnv1a(full + '#2', 0x9e3779b1)}`;
  }

  function loadSeenHashes() {
    try {
      if (!global.localStorage) return [];
      const raw = global.localStorage.getItem(SEEN_STORAGE_KEY);
      if (!raw) return [];
      const parsed = JSON.parse(raw);
      return Array.isArray(parsed) ? parsed.filter((x) => typeof x === 'string' && x) : [];
    } catch (_err) {
      return [];
    }
  }

  function saveSeenHashes(hashList) {
    try {
      if (!global.localStorage) return false;
      const trimmed = hashList.length > MAX_SEEN_HASHES
        ? hashList.slice(hashList.length - MAX_SEEN_HASHES)
        : hashList;
      global.localStorage.setItem(SEEN_STORAGE_KEY, JSON.stringify(trimmed));
      return true;
    } catch (_err) {
      return false;
    }
  }

  function recordSeenQuestions(questions) {
    if (!Array.isArray(questions) || questions.length === 0) return;
    const current = loadSeenHashes();
    const seenMap = new Set(current);
    const next = current.slice();

    questions.forEach((q) => {
      const fp = computeQuestionFingerprint(q);
      if (!fp) return;
      if (seenMap.has(fp)) {
        const idx = next.indexOf(fp);
        if (idx !== -1) next.splice(idx, 1);
      } else {
        seenMap.add(fp);
      }
      next.push(fp);
    });

    saveSeenHashes(next);
  }

  function clearSeenHashes() {
    try {
      if (global.localStorage) {
        global.localStorage.removeItem(SEEN_STORAGE_KEY);
      }
      return true;
    } catch (_err) {
      return false;
    }
  }

  function getSeenHashCount() {
    return loadSeenHashes().length;
  }

  // 隨機打亂選項順序並精準重算正確索引
  function shuffleQuestionOptions(q) {
    const copy = cloneQuestion(q);

    if (copy.type === 'single' && Array.isArray(copy.options) && copy.options.length > 1) {
      const indexed = copy.options.map((text, idx) => ({ text, isAns: idx === copy.ans }));
      const shuffled = shuffleArray(indexed);
      copy.options = shuffled.map((item) => item.text);
      copy.ans = shuffled.findIndex((item) => item.isAns);
      return copy;
    }

    if (copy.type === 'multi' && Array.isArray(copy.options) && Array.isArray(copy.ans)) {
      const ansSet = new Set(copy.ans);
      const indexed = copy.options.map((text, idx) => ({ text, isAns: ansSet.has(idx) }));
      const shuffled = shuffleArray(indexed);
      copy.options = shuffled.map((item) => item.text);
      copy.ans = [];
      shuffled.forEach((item, newIdx) => {
        if (item.isAns) copy.ans.push(newIdx);
      });
      return copy;
    }

    if (copy.type === 'match' && Array.isArray(copy.right) && Array.isArray(copy.ans)) {
      const indexed = copy.right.map((text, oldIdx) => ({ text, oldIdx }));
      const shuffled = shuffleArray(indexed);
      const oldToNew = new Map();
      shuffled.forEach((item, newIdx) => oldToNew.set(item.oldIdx, newIdx));
      copy.right = shuffled.map((item) => item.text);
      copy.ans = copy.ans.map((oldIdx) => oldToNew.get(oldIdx));
      return copy;
    }

    if (copy.type === 'order' && Array.isArray(copy.items) && Array.isArray(copy.ans) && copy.items.length >= 2) {
      let shuffled = shuffleArray(copy.items);
      let tries = 0;
      while (tries < 6 && shuffled.every((v, i) => v === copy.ans[i])) {
        shuffled = shuffleArray(copy.items);
        tries += 1;
      }
      if (shuffled.every((v, i) => v === copy.ans[i])) {
        const tmp = shuffled[0];
        shuffled[0] = shuffled[1];
        shuffled[1] = tmp;
      }
      copy.items = shuffled;
      return copy;
    }

    return copy;
  }

  function hasDynamicGenerator(subject) {
    const mod = global.GEN_SUBJECTS && global.GEN_SUBJECTS[subject];
    return Boolean(mod && typeof mod.generate === 'function');
  }

  function resolveUnitsForRequest(grade, semester, subject, publisher, selectedUnitIds) {
    const allUnits = typeof global.getCurriculumUnits === 'function'
      ? global.getCurriculumUnits(grade, semester, subject, publisher)
      : (global.EXAM_REGISTRY ? global.EXAM_REGISTRY.getBankUnits(`g${grade}_s${semester}_${subject}_${publisher}`) : []);

    if (!Array.isArray(selectedUnitIds) || selectedUnitIds.length === 0) {
      return allUnits.slice();
    }
    const selSet = new Set(selectedUnitIds);
    const matched = allUnits.filter((u) => selSet.has(u.id));
    return matched.length > 0 ? matched : allUnits.slice();
  }

  /**
   * 總調度入口：生成單科指定年級／學期／版本／單元範圍之測驗卷（目標 100 題）
   */
  function generateExamPaper(opts) {
    const grade = Number(opts.grade) || 5;
    const semester = Number(opts.semester) || 1;
    const subject = opts.subject || 'math';
    const publisher = opts.publisher || 'kangxuan';
    const targetCount = Math.max(1, Number(opts.targetCount) || 100);
    const shuffle = opts.shuffle !== false;
    const recordSeen = opts.recordSeen !== false;
    const selectedUnitIds = Array.isArray(opts.selectedUnitIds) ? opts.selectedUnitIds : [];
    const staticSeeds = Array.isArray(opts.staticSeeds) ? opts.staticSeeds : [];

    const selectedUnits = resolveUnitsForRequest(grade, semester, subject, publisher, selectedUnitIds);
    const selUnitSet = new Set(selectedUnits.map((u) => u.id));
    const hasEngine = hasDynamicGenerator(subject);

    const historyHashes = loadSeenHashes();
    const seenSet = new Set(historyHashes);
    // 卷內專屬去重集合：嚴禁任何階段（靜態、動態、seen fallback、保底補題）放入重複題目
    const paperFingerprints = new Set();
    const paperFpSet = new Set();
    const paperStemSet = new Set();
    const paperIdSet = new Set();

    // 過濾符合勾選單元的靜態種子題
    const matchingSeeds = staticSeeds.filter((q) => {
      if (!q || !q.id) return false;
      if (selUnitSet.size === 0) return true;
      return selUnitSet.has(q.unitId);
    });

    const unseenSeeds = [];
    const seenSeeds = [];
    matchingSeeds.forEach((q) => {
      const fp = computeQuestionFingerprint(q);
      if (seenSet.has(fp)) {
        seenSeeds.push(q);
      } else {
        unseenSeeds.push(q);
      }
    });

    const picked = [];
    let seedCount = 0;
    let dynamicCount = 0;
    let reusedSeenCount = 0;

    function tryAcceptQuestion(q, shouldClone) {
      if (!q || !q.id || typeof q.q !== 'string' || !q.q.trim()) return false;
      const paperFp = computePaperFingerprint(q);
      const histFp = computeQuestionFingerprint(q);
      const stemKey = normalizeStem(q.q);
      if (
        !paperFp ||
        !stemKey ||
        paperFingerprints.has(paperFp) ||
        paperFpSet.has(histFp) ||
        paperStemSet.has(stemKey)
      ) {
        return false;
      }
      const item = shouldClone ? cloneQuestion(q) : q;
      if (paperIdSet.has(item.id)) {
        item.id = `${item.id}_u${picked.length + 1}`;
      }
      paperFingerprints.add(paperFp);
      paperFpSet.add(histFp);
      paperStemSet.add(stemKey);
      paperIdSet.add(item.id);
      picked.push(item);
      return true;
    }

    // 1. 優先抽未做過的靜態種子題
    const orderedUnseen = shuffle ? shuffleArray(unseenSeeds) : unseenSeeds.slice();
    for (let i = 0; i < orderedUnseen.length && picked.length < targetCount; i++) {
      if (tryAcceptQuestion(orderedUnseen[i], true)) {
        seedCount += 1;
      }
    }

    // 2. 不足目標題數時，由各科動態生成器補足（傳入複本避免引擎誤改主集合）
    if (picked.length < targetCount && hasEngine) {
      const engine = global.GEN_SUBJECTS[subject];
      const combinedSeen = new Set(seenSet);
      paperFpSet.forEach((fp) => combinedSeen.add(fp));

      const generated = engine.generate({
        grade,
        semester,
        subject,
        publisher,
        units: selectedUnits,
        targetTotal: targetCount,
        needCount: targetCount - picked.length,
        existingQuestions: picked.slice(),
        seenHashes: combinedSeen,
        excludeHashes: combinedSeen,
        paperStemSet: new Set(paperStemSet),
        paperFingerprints: new Set(paperFingerprints),
        computeFingerprint: computeQuestionFingerprint,
        computePaperFingerprint,
        normalizeStem
      });

      if (Array.isArray(generated)) {
        for (let i = 0; i < generated.length && picked.length < targetCount; i++) {
          if (tryAcceptQuestion(generated[i], false)) {
            dynamicCount += 1;
          }
        }
      }
    }

    // 3. 若無動態生成器（或動態補題後仍不足），退回使用已做過的靜態種子題（嚴格遵守卷內零重複）
    if (picked.length < targetCount && seenSeeds.length > 0) {
      const orderedSeen = shuffle ? shuffleArray(seenSeeds) : seenSeeds.slice();
      for (let i = 0; i < orderedSeen.length && picked.length < targetCount; i++) {
        if (tryAcceptQuestion(orderedSeen[i], true)) {
          seedCount += 1;
          reusedSeenCount += 1;
        }
      }
    }

    // 4. 若歷史 seen_hashes 抽盡後仍未滿目標題數，執行最多 2 輪動態補題（僅排除本卷指紋，絕不重複）
    if (picked.length < targetCount && hasEngine) {
      const engine = global.GEN_SUBJECTS[subject];
      for (let topUp = 0; topUp < 2 && picked.length < targetCount; topUp++) {
        const beforeLen = picked.length;
        const generated = engine.generate({
          grade,
          semester,
          subject,
          publisher,
          units: selectedUnits,
          targetTotal: targetCount,
          needCount: targetCount - picked.length,
          existingQuestions: picked.slice(),
          seenHashes: new Set(paperFpSet),
          excludeHashes: new Set(paperFpSet),
          paperStemSet: new Set(paperStemSet),
          paperFingerprints: new Set(paperFingerprints),
          computeFingerprint: computeQuestionFingerprint,
          computePaperFingerprint,
          normalizeStem
        });
        if (Array.isArray(generated)) {
          for (let i = 0; i < generated.length && picked.length < targetCount; i++) {
            if (tryAcceptQuestion(generated[i], false)) {
              dynamicCount += 1;
            }
          }
        }
        if (picked.length === beforeLen) break;
      }
    }

    if (picked.length === 0) {
      return {
        questions: [],
        totalCount: 0,
        seedCount: 0,
        dynamicCount: 0,
        reusedSeenCount: 0,
        hasDynamicEngine: hasEngine,
        status: hasEngine ? 'empty_units' : 'pending_engine',
        message: hasEngine
          ? '所選單元無法產生題目，請重新勾選單元。'
          : '此科目動態出題引擎尚未載入，請重新整理頁面後再試。'
      };
    }

    // 5. 隨機打亂選項順序並重算正確索引
    let finalQuestions = picked.map((q) => shuffleQuestionOptions(q));
    if (shuffle) {
      finalQuestions = shuffleArray(finalQuestions);
    }

    // 6. 寫入防重複指紋記憶（滾動保留 3,000 筆）
    if (recordSeen) {
      recordSeenQuestions(finalQuestions);
    }

    return {
      questions: finalQuestions,
      totalCount: finalQuestions.length,
      seedCount,
      dynamicCount,
      reusedSeenCount,
      hasDynamicEngine: hasEngine,
      status: 'ok',
      message: ''
    };
  }

  global.EXAM_GENERATOR = {
    SEEN_STORAGE_KEY,
    MAX_SEEN_HASHES,
    normalizeStem,
    computePaperFingerprint,
    computeQuestionFingerprint,
    loadSeenHashes,
    saveSeenHashes,
    recordSeenQuestions,
    clearSeenHashes,
    getSeenHashCount,
    shuffleQuestionOptions,
    hasDynamicGenerator,
    generateExamPaper
  };
})(window);
