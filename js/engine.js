/* ==========================================================================
   臺中市豐原區南陽國小 三～五年級多元題型平板測驗系統 — 核心測驗引擎
   純原生 ES6+、零外部框架／CDN、localStorage 前綴統一為 nyes_exam_
   ========================================================================== */
(function (global) {
  'use strict';

  const STORAGE_KEYS = {
    ACTIVE_SESSION: 'nyes_exam_active_session',
    LAST_RESULT: 'nyes_exam_last_result',
    HISTORY: 'nyes_exam_history',
    PREFS: 'nyes_exam_prefs',
    MISTAKES_PREFIX: 'nyes_exam_mistakes_g'
  };

  const INK_COLORS = ['#0f172a', '#1d4ed8', '#dc2626'];
  const CANVAS_VW = 800;
  const CANVAS_VH = 420;
  const POINT_MIN_DIST_SQ = 9; // 虛擬畫布至少移動 3 單位才記點，避免觸控筆高頻點位撐爆容量
  const COUNT_OPTIONS = [10, 20, 50, 100, 'all'];
  const LETTERS = ['A', 'B', 'C', 'D', 'E', 'F'];

  const appState = {
    dispatcher: {
      grade: 3,
      subject: 'chinese',
      count: 10,
      shuffle: true
    },
    currentView: 'home', // 'home' | 'exam' | 'result' | 'mistakes'
    session: null,       // 進行中的測驗狀態
    result: null,        // 交卷後的成績與複核狀態
    resultFilter: 'all', // 'all' | 'wrong' | 'pending'
    mistakeFilter: 'all',
    matchPick: {},       // { [qId]: { side: 'left'|'right', idx: number } }
    canvasRedraws: [],   // 記錄當前畫面的畫布重繪函式，避免視窗縮放重建 DOM 導致鍵盤收起
    questionMap: new Map(),
    toastTimer: null,
    confirmResolve: null
  };

  /* ==================== 本機儲存安全工具 ==================== */
  function safeGetStorage(key, fallback) {
    try {
      const raw = global.localStorage.getItem(key);
      if (raw === null) return fallback;
      return JSON.parse(raw);
    } catch (_err) {
      return fallback;
    }
  }

  function safeSetStorage(key, value) {
    try {
      global.localStorage.setItem(key, JSON.stringify(value));
      return true;
    } catch (_err) {
      showToast('⚠️ 裝置儲存空間不足，請先清空舊紀錄後再試');
      return false;
    }
  }

  function safeRemoveStorage(key) {
    try {
      global.localStorage.removeItem(key);
    } catch (_err) {
      // ignore
    }
  }

  /* ==================== 通用工具 ==================== */
  function $(id) {
    return document.getElementById(id);
  }

  function escapeHtml(str) {
    return String(str == null ? '' : str)
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;')
      .replace(/'/g, '&#39;');
  }

  function showToast(msg, duration) {
    const el = $('toast');
    if (!el) return;
    el.textContent = msg;
    el.classList.remove('hidden');
    if (appState.toastTimer) clearTimeout(appState.toastTimer);
    appState.toastTimer = setTimeout(() => {
      el.classList.add('hidden');
    }, duration || 2800);
  }

  function showConfirm(title, message, okText) {
    return new Promise((resolve) => {
      appState.confirmResolve = resolve;
      $('confirmTitle').textContent = title || '請確認';
      $('confirmMessage').textContent = message || '';
      $('btnConfirmOk').textContent = okText || '確定';
      $('confirmModal').classList.remove('hidden');
    });
  }

  function closeConfirm(accepted) {
    $('confirmModal').classList.add('hidden');
    if (typeof appState.confirmResolve === 'function') {
      const fn = appState.confirmResolve;
      appState.confirmResolve = null;
      fn(Boolean(accepted));
    }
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

  function toHalfWidth(str) {
    return String(str == null ? '' : str)
      .replace(/\u3000/g, ' ')
      .replace(/[\uFF01-\uFF5E]/g, (ch) => String.fromCharCode(ch.charCodeAt(0) - 0xfee0));
  }

  function formatDateTime(ts) {
    const d = new Date(ts);
    const pad = (n) => String(n).padStart(2, '0');
    return `${d.getFullYear()}/${pad(d.getMonth() + 1)}/${pad(d.getDate())} ${pad(d.getHours())}:${pad(d.getMinutes())}`;
  }

  function roundScore(num) {
    return Math.round(num * 10) / 10;
  }

  /* ==================== 題庫載入與查詢 ==================== */
  function buildQuestionIndex() {
    appState.questionMap.clear();
    const reg = global.EXAM_REGISTRY;
    const bank = global.EXAM_BANK || {};
    if (!reg) return;

    [3, 4, 5].forEach((grade) => {
      const gradeCfg = reg.grades[grade];
      if (!gradeCfg) return;
      reg.subjectOrder.forEach((subj) => {
        const meta = gradeCfg.subjects[subj];
        if (!meta) return;
        const list = bank[meta.bankKey];
        if (Array.isArray(list)) {
          list.forEach((q) => {
            appState.questionMap.set(q.id, q);
          });
        }
      });
    });
  }

  function getQuestionsFor(grade, subject) {
    const reg = global.EXAM_REGISTRY;
    const bank = global.EXAM_BANK || {};
    const gradeCfg = reg.grades[grade];
    if (!gradeCfg) return [];

    if (subject === 'all') {
      const merged = [];
      reg.subjectOrder.forEach((subj) => {
        const key = gradeCfg.subjects[subj].bankKey;
        if (Array.isArray(bank[key])) {
          merged.push.apply(merged, bank[key]);
        }
      });
      return merged;
    }

    const meta = gradeCfg.subjects[subject];
    if (!meta) return [];
    return Array.isArray(bank[meta.bankKey]) ? bank[meta.bankKey].slice() : [];
  }

  function getSubjectDisplayName(subject) {
    if (subject === 'all') return '五科綜合';
    const info = global.EXAM_REGISTRY.subjects[subject];
    return info ? info.name : subject;
  }

  function getVersionLabel(grade, subject) {
    const gradeCfg = global.EXAM_REGISTRY.grades[grade];
    if (!gradeCfg) return '';
    if (subject === 'all') {
      return grade === 3 ? '康軒／翰林／南一整合' : '108 課綱通用（待核對版本）';
    }
    const meta = gradeCfg.subjects[subject];
    return meta ? meta.publisher : '';
  }

  /* ==================== 錯題本管理 ==================== */
  function getMistakeKey(grade) {
    return `${STORAGE_KEYS.MISTAKES_PREFIX}${grade}`;
  }

  function getMistakeBook(grade) {
    return safeGetStorage(getMistakeKey(grade), {});
  }

  function saveMistakeBook(grade, book) {
    safeSetStorage(getMistakeKey(grade), book);
  }

  function addMistake(q) {
    if (!q || !q.id) return;
    const book = getMistakeBook(q.grade);
    const prev = book[q.id];
    book[q.id] = {
      id: q.id,
      subject: q.subject,
      wrongCount: prev ? (prev.wrongCount || 1) + 1 : 1,
      lastWrongAt: Date.now()
    };
    saveMistakeBook(q.grade, book);
  }

  function removeMistake(q) {
    if (!q || !q.id) return;
    const book = getMistakeBook(q.grade);
    if (book[q.id]) {
      delete book[q.id];
      saveMistakeBook(q.grade, book);
    }
  }

  /* ==================== 英語離線 TTS 朗讀 ==================== */
  function stopSpeech() {
    try {
      if ('speechSynthesis' in global) {
        global.speechSynthesis.cancel();
      }
    } catch (_err) {
      // ignore
    }
  }

  function speakEnglish(text, rate, btnEl, statusEl, fallbackEl) {
    if (!('speechSynthesis' in global) || typeof global.SpeechSynthesisUtterance === 'undefined') {
      if (fallbackEl) {
        fallbackEl.textContent = `此裝置不支援瀏覽器離線語音朗讀，請改以文字閱讀：${text}`;
        fallbackEl.classList.remove('hidden');
      }
      showToast('此裝置不支援語音合成，已切換文字提示');
      return;
    }

    try {
      global.speechSynthesis.cancel();
      const utter = new global.SpeechSynthesisUtterance(text);
      utter.lang = 'en-US';
      utter.rate = rate;
      const voices = global.speechSynthesis.getVoices ? global.speechSynthesis.getVoices() : [];
      const enVoice = voices.find((v) => v.lang && v.lang.toLowerCase().startsWith('en-us')) ||
                      voices.find((v) => v.lang && v.lang.toLowerCase().startsWith('en'));
      if (enVoice) utter.voice = enVoice;

      document.querySelectorAll('.tts-btn.speaking').forEach((b) => b.classList.remove('speaking'));
      if (btnEl) btnEl.classList.add('speaking');
      if (statusEl) statusEl.textContent = rate < 0.85 ? '🐢 慢速朗讀中…' : '🔊 朗讀中…';

      utter.onend = () => {
        if (btnEl) btnEl.classList.remove('speaking');
        if (statusEl) statusEl.textContent = '可重複點擊播放';
      };
      utter.onerror = () => {
        if (btnEl) btnEl.classList.remove('speaking');
        if (statusEl) statusEl.textContent = '語音播放受限';
        if (fallbackEl) {
          fallbackEl.textContent = `目前裝置無法播放離線語音，文字提示：${text}`;
          fallbackEl.classList.remove('hidden');
        }
      };

      global.speechSynthesis.speak(utter);
    } catch (_err) {
      if (fallbackEl) {
        fallbackEl.textContent = `語音播放失敗，文字提示：${text}`;
        fallbackEl.classList.remove('hidden');
      }
    }
  }

  function createTtsBarElement(ttsText) {
    const bar = document.createElement('div');
    bar.className = 'tts-bar';

    const btnNormal = document.createElement('button');
    btnNormal.type = 'button';
    btnNormal.className = 'tts-btn';
    btnNormal.textContent = '🔊 正常語速';

    const btnSlow = document.createElement('button');
    btnSlow.type = 'button';
    btnSlow.className = 'tts-btn';
    btnSlow.textContent = '🐢 慢速播放';

    const status = document.createElement('span');
    status.className = 'tts-status';
    status.textContent = '點擊按鈕離線朗讀英語（en-US）';

    const fallback = document.createElement('div');
    fallback.className = 'tts-fallback hidden';

    if (!('speechSynthesis' in global) || typeof global.SpeechSynthesisUtterance === 'undefined') {
      fallback.textContent = `此裝置不支援離線語音朗讀，請參考文字：${ttsText}`;
      fallback.classList.remove('hidden');
    }

    btnNormal.addEventListener('click', () => speakEnglish(ttsText, 0.95, btnNormal, status, fallback));
    btnSlow.addEventListener('click', () => speakEnglish(ttsText, 0.68, btnSlow, status, fallback));

    bar.appendChild(btnNormal);
    bar.appendChild(btnSlow);
    bar.appendChild(status);
    bar.appendChild(fallback);
    return bar;
  }

  /* ==================== 輕量化向量手寫畫布元件 ==================== */
  function redrawVectorCanvas(canvas, strokes) {
    if (!canvas) return;
    const rect = canvas.getBoundingClientRect();
    const cssW = Math.max(rect.width || 640, 260);
    const cssH = Math.max(rect.height || 300, 160);
    const dpr = Math.min(global.devicePixelRatio || 1, 2);

    const targetW = Math.round(cssW * dpr);
    const targetH = Math.round(cssH * dpr);
    if (canvas.width !== targetW || canvas.height !== targetH) {
      canvas.width = targetW;
      canvas.height = targetH;
    }

    const ctx = canvas.getContext('2d');
    ctx.setTransform(1, 0, 0, 1, 0, 0);
    ctx.clearRect(0, 0, canvas.width, canvas.height);

    const scaleX = canvas.width / CANVAS_VW;
    const scaleY = canvas.height / CANVAS_VH;
    ctx.lineCap = 'round';
    ctx.lineJoin = 'round';

    if (!Array.isArray(strokes) || strokes.length === 0) return;

    strokes.forEach((stroke) => {
      const pts = stroke && stroke.p;
      if (!Array.isArray(pts) || pts.length < 2) return;
      ctx.strokeStyle = INK_COLORS[stroke.c || 0] || INK_COLORS[0];
      ctx.lineWidth = Math.max(1.5, (stroke.w || 3) * ((scaleX + scaleY) / 2));

      ctx.beginPath();
      const x0 = pts[0] * scaleX;
      const y0 = pts[1] * scaleY;
      ctx.moveTo(x0, y0);

      if (pts.length === 2) {
        ctx.lineTo(x0 + 0.5, y0 + 0.5);
      } else {
        for (let i = 2; i < pts.length; i += 2) {
          const prevX = pts[i - 2] * scaleX;
          const prevY = pts[i - 1] * scaleY;
          const curX = pts[i] * scaleX;
          const curY = pts[i + 1] * scaleY;
          const midX = (prevX + curX) / 2;
          const midY = (prevY + curY) / 2;
          ctx.quadraticCurveTo(prevX, prevY, midX, midY);
        }
        const lastX = pts[pts.length - 2] * scaleX;
        const lastY = pts[pts.length - 1] * scaleY;
        ctx.lineTo(lastX, lastY);
      }
      ctx.stroke();
    });
  }

  function createVectorCanvasWidget(initialStrokes, onStrokesChange) {
    const strokes = Array.isArray(initialStrokes) ? initialStrokes : [];
    let activeColorIdx = 0;
    let drawing = false;
    let currentStroke = null;

    const wrapper = document.createElement('div');
    wrapper.className = 'canvas-wrapper';

    const toolbar = document.createElement('div');
    toolbar.className = 'canvas-toolbar';

    const colorGroup = document.createElement('div');
    colorGroup.className = 'canvas-colors';
    INK_COLORS.forEach((hex, idx) => {
      const inkBtn = document.createElement('button');
      inkBtn.type = 'button';
      inkBtn.className = `ink-btn${idx === 0 ? ' active' : ''}`;
      inkBtn.style.backgroundColor = hex;
      inkBtn.setAttribute('aria-label', idx === 0 ? '黑色筆' : idx === 1 ? '藍色筆' : '紅色筆');
      inkBtn.addEventListener('click', () => {
        activeColorIdx = idx;
        colorGroup.querySelectorAll('.ink-btn').forEach((b, i) => {
          b.classList.toggle('active', i === idx);
        });
      });
      colorGroup.appendChild(inkBtn);
    });

    const toolBtns = document.createElement('div');
    toolBtns.className = 'card-actions-inline';

    const btnUndo = document.createElement('button');
    btnUndo.type = 'button';
    btnUndo.className = 'btn btn-outline btn-sm';
    btnUndo.textContent = '↩️ 復原一步';

    const btnClear = document.createElement('button');
    btnClear.type = 'button';
    btnClear.className = 'btn btn-ghost btn-sm';
    btnClear.textContent = '🗑️ 清除畫布';

    toolBtns.appendChild(btnUndo);
    toolBtns.appendChild(btnClear);
    toolbar.appendChild(colorGroup);
    toolbar.appendChild(toolBtns);

    const stage = document.createElement('div');
    stage.className = 'canvas-stage';
    const canvas = document.createElement('canvas');
    canvas.className = 'draw-canvas';
    stage.appendChild(canvas);

    const caption = document.createElement('div');
    caption.className = 'canvas-caption';
    const captionLeft = document.createElement('span');
    captionLeft.textContent = '支援觸控筆與手指直接書寫，筆跡採輕量化向量座標自動保存';
    const captionRight = document.createElement('span');
    caption.appendChild(captionLeft);
    caption.appendChild(captionRight);

    wrapper.appendChild(toolbar);
    wrapper.appendChild(stage);
    wrapper.appendChild(caption);

    function updateCaption() {
      captionRight.textContent = strokes.length > 0 ? `已記錄 ${strokes.length} 筆畫` : '尚未書寫';
    }

    function toVirtualPoint(ev) {
      const rect = canvas.getBoundingClientRect();
      const nx = ((ev.clientX - rect.left) / Math.max(rect.width, 1)) * CANVAS_VW;
      const ny = ((ev.clientY - rect.top) / Math.max(rect.height, 1)) * CANVAS_VH;
      return [
        Math.max(0, Math.min(CANVAS_VW, Math.round(nx))),
        Math.max(0, Math.min(CANVAS_VH, Math.round(ny)))
      ];
    }

    canvas.addEventListener('pointerdown', (ev) => {
      if (ev.button !== 0 && ev.pointerType === 'mouse') return;
      ev.preventDefault();
      try {
        canvas.setPointerCapture(ev.pointerId);
      } catch (_e) {
        // ignore
      }
      drawing = true;
      const pt = toVirtualPoint(ev);
      currentStroke = { c: activeColorIdx, w: ev.pointerType === 'pen' ? 2.8 : 3.4, p: [pt[0], pt[1]] };
      strokes.push(currentStroke);
      redrawVectorCanvas(canvas, strokes);
    });

    canvas.addEventListener('pointermove', (ev) => {
      if (!drawing || !currentStroke) return;
      ev.preventDefault();
      const pt = toVirtualPoint(ev);
      const pts = currentStroke.p;
      const dx = pt[0] - pts[pts.length - 2];
      const dy = pt[1] - pts[pts.length - 1];
      if (dx * dx + dy * dy >= POINT_MIN_DIST_SQ) {
        pts.push(pt[0], pt[1]);
        redrawVectorCanvas(canvas, strokes);
      }
    });

    function finishStroke(ev) {
      if (!drawing) return;
      drawing = false;
      currentStroke = null;
      try {
        if (ev && canvas.hasPointerCapture && canvas.hasPointerCapture(ev.pointerId)) {
          canvas.releasePointerCapture(ev.pointerId);
        }
      } catch (_e) {
        // ignore
      }
      updateCaption();
      onStrokesChange(strokes);
    }

    canvas.addEventListener('pointerup', finishStroke);
    canvas.addEventListener('pointercancel', finishStroke);

    btnUndo.addEventListener('click', () => {
      if (strokes.length === 0) return;
      strokes.pop();
      redrawVectorCanvas(canvas, strokes);
      updateCaption();
      onStrokesChange(strokes);
    });

    btnClear.addEventListener('click', () => {
      if (strokes.length === 0) return;
      strokes.length = 0;
      redrawVectorCanvas(canvas, strokes);
      updateCaption();
      onStrokesChange(strokes);
    });

    updateCaption();
    const redrawFn = () => redrawVectorCanvas(canvas, strokes);
    appState.canvasRedraws.push(redrawFn);
    requestAnimationFrame(redrawFn);

    return {
      el: wrapper,
      redraw: redrawFn
    };
  }

  /* ==================== 視圖切換與頂部列同步 ==================== */
  function setView(viewName) {
    stopSpeech();
    appState.currentView = viewName;

    $('viewHome').classList.toggle('hidden', viewName !== 'home');
    $('viewExam').classList.toggle('hidden', viewName !== 'exam');
    $('viewResult').classList.toggle('hidden', viewName !== 'result');
    $('viewMistakes').classList.toggle('hidden', viewName !== 'mistakes');
    $('examBottomBar').classList.toggle('hidden', viewName !== 'exam');

    const isLocked = Boolean(
      (viewName === 'exam' && appState.session && appState.session.locked) ||
      (viewName === 'result' && appState.result && appState.result.locked)
    );

    $('lockBadge').classList.toggle('hidden', !isLocked);

    // 鎖定作答模式（lock=1）下於作答期間完全隱藏「回首頁」按鈕
    const showHomeBtn = viewName === 'mistakes' || (viewName === 'exam' && !isLocked) || (viewName === 'result' && !isLocked);
    $('btnHome').classList.toggle('hidden', !showHomeBtn);
    $('btnViewMode').classList.toggle('hidden', viewName !== 'exam');

    if (viewName === 'home') {
      $('topBarTitle').textContent = '南陽國小多元題型平板測驗系統';
      $('topBarSub').textContent = global.EXAM_REGISTRY.schoolName;
      renderHomeView();
    } else if (viewName === 'exam' && appState.session) {
      $('topBarTitle').textContent = `${appState.session.grade}年級 ${getSubjectDisplayName(appState.session.subject)}測驗`;
      $('topBarSub').textContent = appState.session.versionLabel;
    } else if (viewName === 'result' && appState.result) {
      $('topBarTitle').textContent = `成績單與家長複核 — ${appState.result.grade}年級 ${getSubjectDisplayName(appState.result.subject)}`;
      $('topBarSub').textContent = appState.result.versionLabel;
    } else if (viewName === 'mistakes') {
      $('topBarTitle').textContent = `累積錯題本 — ${appState.dispatcher.grade}年級`;
      $('topBarSub').textContent = '答錯自動收錄・重考答對自動移出';
    }

    global.scrollTo({ top: 0, behavior: 'auto' });
  }

  /* ==================== 首頁：家長選科派卷器 ==================== */
  function buildShareUrl() {
    const d = appState.dispatcher;
    const base = `${global.location.origin}${global.location.pathname}`;
    const params = new URLSearchParams();
    params.set('g', String(d.grade));
    params.set('s', d.subject);
    params.set('n', String(d.count));
    params.set('shuffle', d.shuffle ? '1' : '0');
    params.set('lock', '1');
    return `${base}?${params.toString()}`;
  }

  function saveDispatcherPrefs() {
    safeSetStorage(STORAGE_KEYS.PREFS, appState.dispatcher);
  }

  function renderHomeView() {
    const reg = global.EXAM_REGISTRY;
    const d = appState.dispatcher;

    // 總題數統計
    let totalQ = 0;
    let totalBanks = 0;
    [3, 4, 5].forEach((g) => {
      reg.subjectOrder.forEach((s) => {
        const list = getQuestionsFor(g, s);
        if (list.length > 0) {
          totalBanks += 1;
          totalQ += list.length;
        }
      });
    });
    $('statTotalBanks').textContent = String(totalBanks);
    $('statTotalQuestions').textContent = String(totalQ);

    // 檢查未完成作答
    const savedSession = safeGetStorage(STORAGE_KEYS.ACTIVE_SESSION, null);
    if (savedSession && Array.isArray(savedSession.questionIds) && savedSession.questionIds.length > 0) {
      const answeredCount = countAnsweredInSession(savedSession);
      $('resumeBannerDesc').textContent =
        `${savedSession.grade}年級 ${getSubjectDisplayName(savedSession.subject)}（已作答 ${answeredCount} / ${savedSession.questionIds.length} 題），所有選項與手寫算式皆已保留。`;
      $('resumeBanner').classList.remove('hidden');
    } else {
      $('resumeBanner').classList.add('hidden');
    }

    // 1. 年級選擇
    const gradeEl = $('gradeSelector');
    gradeEl.innerHTML = '';
    [3, 4, 5].forEach((g) => {
      const cfg = reg.grades[g];
      const btn = document.createElement('button');
      btn.type = 'button';
      btn.className = `grade-card-btn${d.grade === g ? ' selected' : ''}`;
      btn.setAttribute('role', 'radio');
      btn.setAttribute('aria-checked', String(d.grade === g));
      btn.innerHTML = `<strong>${escapeHtml(cfg.label)}</strong><span>${escapeHtml(cfg.badge)}</span>`;
      btn.addEventListener('click', () => {
        d.grade = g;
        saveDispatcherPrefs();
        renderHomeView();
      });
      gradeEl.appendChild(btn);
    });

    // 2. 科目選擇
    const subjEl = $('subjectSelector');
    subjEl.innerHTML = '';
    const gradeCfg = reg.grades[d.grade];
    const subjectChoices = reg.subjectOrder.concat(['all']);
    subjectChoices.forEach((subjKey) => {
      const isAll = subjKey === 'all';
      const subjInfo = isAll ? { name: '五科綜合', icon: '🎯' } : reg.subjects[subjKey];
      const availableCount = getQuestionsFor(d.grade, subjKey).length;
      const versionText = getVersionLabel(d.grade, subjKey);

      const btn = document.createElement('button');
      btn.type = 'button';
      btn.className = `subject-card-btn${d.subject === subjKey ? ' selected' : ''}`;
      btn.setAttribute('role', 'radio');
      btn.setAttribute('aria-checked', String(d.subject === subjKey));
      btn.innerHTML = `
        <div class="subject-card-top">
          <span class="subject-card-name">${subjInfo.icon} ${escapeHtml(subjInfo.name)}</span>
          <span class="subject-card-count">${availableCount} 題</span>
        </div>
        <span class="subject-card-ver">${escapeHtml(versionText)}</span>
      `;
      btn.addEventListener('click', () => {
        d.subject = subjKey;
        saveDispatcherPrefs();
        renderHomeView();
      });
      subjEl.appendChild(btn);
    });

    // 3. 題數選擇
    const countEl = $('countSelector');
    countEl.innerHTML = '';
    const maxAvail = getQuestionsFor(d.grade, d.subject).length;
    COUNT_OPTIONS.forEach((cnt) => {
      const btn = document.createElement('button');
      btn.type = 'button';
      btn.className = `pill-btn${String(d.count) === String(cnt) ? ' selected' : ''}`;
      btn.textContent = cnt === 'all' ? '全部' : `${cnt} 題`;
      btn.addEventListener('click', () => {
        d.count = cnt;
        saveDispatcherPrefs();
        renderHomeView();
      });
      countEl.appendChild(btn);
    });

    const effectiveCount = d.count === 'all' ? maxAvail : Math.min(Number(d.count) || maxAvail, maxAvail);
    $('countHint').textContent =
      d.count !== 'all' && Number(d.count) > maxAvail
        ? `目前本題庫共有 ${maxAvail} 題示範題，實際派卷將載入全部 ${effectiveCount} 題（日後擴充題庫後即自動補足）。`
        : `本次測驗預計出題 ${effectiveCount} 題（本範圍共 ${maxAvail} 題）。`;

    $('chkShuffle').checked = Boolean(d.shuffle);
    $('shareUrlPreview').textContent = buildShareUrl();
    $('btnNativeShare').classList.toggle('hidden', typeof navigator.share !== 'function');

    // 4. 錯題本摘要
    renderHomeMistakeSummary(d.grade);

    // 5. 最近測驗紀錄
    renderHomeHistory();
  }

  function renderHomeMistakeSummary(grade) {
    const reg = global.EXAM_REGISTRY;
    const book = getMistakeBook(grade);
    const validIds = Object.keys(book).filter((id) => appState.questionMap.has(id));
    $('mistakeGradeLabel').textContent = `${grade}年級`;
    $('mistakeCountBadge').textContent = `${validIds.length} 題`;

    const pillsEl = $('mistakeSubjectPills');
    pillsEl.innerHTML = '';

    if (validIds.length === 0) {
      pillsEl.innerHTML = '<span class="empty-hint">目前沒有待訂正錯題，表現很棒！</span>';
      $('btnPracticeMistakes').disabled = true;
    } else {
      const countsBySubj = {};
      validIds.forEach((id) => {
        const q = appState.questionMap.get(id);
        countsBySubj[q.subject] = (countsBySubj[q.subject] || 0) + 1;
      });
      reg.subjectOrder.forEach((subj) => {
        if (countsBySubj[subj]) {
          const span = document.createElement('span');
          span.className = 'badge badge-neutral';
          span.textContent = `${reg.subjects[subj].icon} ${reg.subjects[subj].name} ${countsBySubj[subj]} 題`;
          pillsEl.appendChild(span);
        }
      });
      $('btnPracticeMistakes').disabled = false;
    }
  }

  function renderHomeHistory() {
    const history = safeGetStorage(STORAGE_KEYS.HISTORY, []);
    const lastResult = safeGetStorage(STORAGE_KEYS.LAST_RESULT, null);
    $('btnOpenLastResult').classList.toggle('hidden', !lastResult);

    const listEl = $('historyList');
    listEl.innerHTML = '';
    if (!Array.isArray(history) || history.length === 0) {
      listEl.innerHTML = '<p class="empty-hint">尚未有交卷紀錄，完成測驗後會自動保存在本機。</p>';
      return;
    }

    history.slice(0, 6).forEach((item) => {
      const row = document.createElement('div');
      row.className = 'history-item';
      const pendingTag = item.pendingCount > 0 ? `<span class="badge badge-purple">待複核 ${item.pendingCount} 題</span>` : '';
      row.innerHTML = `
        <div>
          <strong>${escapeHtml(item.grade)}年級 ${escapeHtml(getSubjectDisplayName(item.subject))}</strong>
          <div class="history-meta">${escapeHtml(formatDateTime(item.at))}・共 ${item.totalCount} 題 ${pendingTag}</div>
        </div>
        <div class="history-score">${item.earned} / ${item.max} 分</div>
      `;
      listEl.appendChild(row);
    });
  }

  /* ==================== 啟動測驗與作答資料初始化 ==================== */
  function createDefaultAnswer(q) {
    switch (q.type) {
      case 'single':
      case 'tf':
        return null;
      case 'multi':
        return [];
      case 'fill':
        return q.blanks.map(() => '');
      case 'match':
        return q.left.map(() => null);
      case 'order':
        return [];
      case 'math_work':
        return { mode: 'draw', strokes: [], textWork: '', finalAns: '' };
      case 'open':
        return { mode: 'text', text: '', strokes: [] };
      default:
        return null;
    }
  }

  function isQuestionAnswered(q, ans) {
    if (ans === null || ans === undefined) return false;
    switch (q.type) {
      case 'single':
        return typeof ans === 'number';
      case 'tf':
        return typeof ans === 'boolean';
      case 'multi':
        return Array.isArray(ans) && ans.length > 0;
      case 'fill':
        return Array.isArray(ans) && ans.length === q.blanks.length &&
               ans.every((v) => String(v || '').trim() !== '');
      case 'match':
        return Array.isArray(ans) && ans.length === q.left.length &&
               ans.every((v) => typeof v === 'number');
      case 'order':
        return Array.isArray(ans) && ans.length === q.items.length;
      case 'math_work':
        return Boolean(ans && String(ans.finalAns || '').trim() !== '');
      case 'open':
        return Boolean(
          ans &&
          (String(ans.text || '').trim() !== '' || (Array.isArray(ans.strokes) && ans.strokes.length > 0))
        );
      default:
        return false;
    }
  }

  function countAnsweredInSession(session) {
    if (!session || !Array.isArray(session.questionIds)) return 0;
    let count = 0;
    session.questionIds.forEach((id) => {
      const q = appState.questionMap.get(id);
      if (q && isQuestionAnswered(q, session.answers[id])) count += 1;
    });
    return count;
  }

  function startNewExam(opts) {
    const grade = Number(opts.grade) || 3;
    const subject = opts.subject || 'chinese';
    const shuffle = opts.shuffle !== false;
    const locked = Boolean(opts.locked);
    const mistakeMode = Boolean(opts.mistakeMode);

    let pool;
    if (Array.isArray(opts.customIds) && opts.customIds.length > 0) {
      pool = opts.customIds.map((id) => appState.questionMap.get(id)).filter(Boolean);
    } else {
      pool = getQuestionsFor(grade, subject);
    }

    if (pool.length === 0) {
      showToast('此範圍目前沒有可用題目');
      return;
    }

    if (shuffle) {
      pool = shuffleArray(pool);
    }

    if (opts.count && opts.count !== 'all') {
      const n = parseInt(opts.count, 10);
      if (n > 0) pool = pool.slice(0, n);
    }

    const answers = {};
    pool.forEach((q) => {
      answers[q.id] = createDefaultAnswer(q);
    });

    appState.matchPick = {};
    appState.session = {
      startedAt: Date.now(),
      grade,
      subject,
      versionLabel: mistakeMode ? '錯題加強複習卷' : getVersionLabel(grade, subject),
      locked,
      mistakeMode,
      viewMode: 'single', // 'single' | 'full'
      currentIndex: 0,
      dispatchSig: opts.dispatchSig || null,
      questionIds: pool.map((q) => q.id),
      answers
    };

    persistActiveSession();
    setView('exam');
    renderExamView();
  }

  function persistActiveSession() {
    if (!appState.session) return;
    safeSetStorage(STORAGE_KEYS.ACTIVE_SESSION, appState.session);
  }

  /* ==================== 測驗作答畫面渲染（100% 防偷看：不輸出任何解答與詳解） ==================== */
  function renderExamView() {
    const session = appState.session;
    if (!session) return;

    $('examSubjectBadge').textContent = `${session.grade}年級・${getSubjectDisplayName(session.subject)}`;
    $('examVersionBadge').textContent = session.versionLabel;
    $('examMistakeModeBadge').classList.toggle('hidden', !session.mistakeMode);

    const isFull = session.viewMode === 'full';
    $('examModeLabel').textContent = isFull ? '整頁試卷模式' : '單題專注模式';
    $('btnViewMode').textContent = isFull ? '🎯 切換單題專注模式' : '📄 切換整頁試卷模式';
    $('singleNavBar').classList.toggle('hidden', isFull);

    const container = $('examQuestionsContainer');
    container.innerHTML = '';
    appState.canvasRedraws = [];

    const questions = session.questionIds.map((id) => appState.questionMap.get(id)).filter(Boolean);
    if (questions.length === 0) return;

    if (isFull) {
      questions.forEach((q, idx) => {
        container.appendChild(createExamQuestionCard(q, idx, questions.length));
      });
    } else {
      const safeIdx = Math.max(0, Math.min(session.currentIndex, questions.length - 1));
      session.currentIndex = safeIdx;
      container.appendChild(createExamQuestionCard(questions[safeIdx], safeIdx, questions.length));

      $('singleQuestionCounter').textContent = `第 ${safeIdx + 1} / ${questions.length} 題`;
      $('btnPrevQ').disabled = safeIdx === 0;
      $('btnNextQ').disabled = safeIdx === questions.length - 1;
    }

    updateExamProgressUI();
  }

  function updateExamProgressUI() {
    const session = appState.session;
    if (!session) return;
    const total = session.questionIds.length;
    const answered = countAnsweredInSession(session);
    const pct = total > 0 ? Math.round((answered / total) * 100) : 0;

    $('progressText').textContent = `已作答 ${answered} / ${total} 題`;
    $('progressPercent').textContent = `${pct}%`;
    $('progressFill').style.width = `${pct}%`;
    const track = $('progressFill').parentElement;
    if (track) track.setAttribute('aria-valuenow', String(pct));
  }

  function createExamQuestionCard(q, index, total) {
    const session = appState.session;
    const typeLabel = global.EXAM_REGISTRY.questionTypeLabels[q.type] || q.type;
    const subjName = getSubjectDisplayName(q.subject);

    const card = document.createElement('article');
    card.className = 'question-card';
    card.id = `q-card-${index}`;

    const header = document.createElement('div');
    header.className = 'question-card-header';
    header.innerHTML = `
      <div class="q-header-left">
        <span class="q-num-badge">第 ${index + 1} / ${total} 題</span>
        <span class="badge badge-primary">${escapeHtml(typeLabel)}</span>
        <span class="badge badge-neutral">${escapeHtml(subjName)}・${escapeHtml(q.unit)}</span>
      </div>
      <span class="q-points">配分 ${q.points || 10} 分</span>
    `;
    card.appendChild(header);

    // 英語語音朗讀列（任何題型只要有 tts 欄位即顯示）
    if (q.tts && String(q.tts).trim() !== '') {
      card.appendChild(createTtsBarElement(q.tts));
    }

    const stem = document.createElement('p');
    stem.className = 'q-stem';
    stem.textContent = q.q;
    card.appendChild(stem);

    const body = document.createElement('div');
    body.className = 'question-interactive-area';

    const onAnswerUpdate = (newAns, shouldRerenderCard) => {
      session.answers[q.id] = newAns;
      persistActiveSession();
      updateExamProgressUI();
      if (shouldRerenderCard) {
        const replacement = createExamQuestionCard(q, index, total);
        card.replaceWith(replacement);
      }
    };

    switch (q.type) {
      case 'single':
        renderSingleInput(body, q, session.answers[q.id], onAnswerUpdate);
        break;
      case 'tf':
        renderTfInput(body, q, session.answers[q.id], onAnswerUpdate);
        break;
      case 'multi':
        renderMultiInput(body, q, session.answers[q.id], onAnswerUpdate);
        break;
      case 'fill':
        renderFillInput(body, q, session.answers[q.id], onAnswerUpdate);
        break;
      case 'match':
        renderMatchInput(body, q, session.answers[q.id], onAnswerUpdate);
        break;
      case 'order':
        renderOrderInput(body, q, session.answers[q.id], onAnswerUpdate);
        break;
      case 'math_work':
        renderMathWorkInput(body, q, session.answers[q.id], onAnswerUpdate);
        break;
      case 'open':
        renderOpenInput(body, q, session.answers[q.id], onAnswerUpdate);
        break;
      default:
        body.textContent = '不支援的題型';
    }

    card.appendChild(body);
    return card;
  }

  /* ---------- 題型 1：單選題 ---------- */
  function renderSingleInput(container, q, currentAns, onUpdate) {
    const list = document.createElement('div');
    list.className = 'options-list';
    q.options.forEach((optText, idx) => {
      const btn = document.createElement('button');
      btn.type = 'button';
      btn.className = `option-btn${currentAns === idx ? ' selected' : ''}`;
      btn.innerHTML = `<span class="option-key">${LETTERS[idx] || idx + 1}</span><span>${escapeHtml(optText)}</span>`;
      btn.addEventListener('click', () => {
        onUpdate(idx, true);
      });
      list.appendChild(btn);
    });
    container.appendChild(list);
  }

  /* ---------- 題型 2：是非題 ---------- */
  function renderTfInput(container, _q, currentAns, onUpdate) {
    const grid = document.createElement('div');
    grid.className = 'tf-grid';

    const btnTrue = document.createElement('button');
    btnTrue.type = 'button';
    btnTrue.className = `tf-btn tf-true${currentAns === true ? ' selected' : ''}`;
    btnTrue.textContent = '○ 正確';
    btnTrue.addEventListener('click', () => onUpdate(true, true));

    const btnFalse = document.createElement('button');
    btnFalse.type = 'button';
    btnFalse.className = `tf-btn tf-false${currentAns === false ? ' selected' : ''}`;
    btnFalse.textContent = '✕ 錯誤';
    btnFalse.addEventListener('click', () => onUpdate(false, true));

    grid.appendChild(btnTrue);
    grid.appendChild(btnFalse);
    container.appendChild(grid);
  }

  /* ---------- 題型 3：複選／勾選題 ---------- */
  function renderMultiInput(container, q, currentAns, onUpdate) {
    const hint = document.createElement('p');
    hint.className = 'helper-text';
    hint.style.marginBottom = '10px';
    hint.textContent = '※ 本題為複選題（可勾選多項，全對才給分）';
    container.appendChild(hint);

    const selected = Array.isArray(currentAns) ? currentAns.slice() : [];
    const list = document.createElement('div');
    list.className = 'options-list';

    q.options.forEach((optText, idx) => {
      const isSelected = selected.includes(idx);
      const btn = document.createElement('button');
      btn.type = 'button';
      btn.className = `option-btn${isSelected ? ' selected' : ''}`;
      btn.innerHTML = `<span class="option-checkbox">${isSelected ? '✓' : ''}</span><span>${escapeHtml(optText)}</span>`;
      btn.addEventListener('click', () => {
        const next = isSelected ? selected.filter((v) => v !== idx) : selected.concat([idx]).sort((a, b) => a - b);
        onUpdate(next, true);
      });
      list.appendChild(btn);
    });
    container.appendChild(list);
  }

  /* ---------- 題型 4：填充／寫國字注音／改錯字／英語拼字 ---------- */
  function renderFillInput(container, q, currentAns, onUpdate) {
    const values = Array.isArray(currentAns) && currentAns.length === q.blanks.length
      ? currentAns.slice()
      : q.blanks.map(() => '');

    const list = document.createElement('div');
    list.className = 'fill-list';

    q.blanks.forEach((blank, idx) => {
      const item = document.createElement('div');
      item.className = 'fill-item';

      const label = document.createElement('label');
      label.className = 'fill-label';
      label.textContent = blank.label || `第 ${idx + 1} 格答案`;

      const input = document.createElement('input');
      input.type = 'text';
      input.className = 'text-input';
      input.value = values[idx] || '';
      input.placeholder = blank.placeholder || '請輸入答案…';
      input.autocomplete = 'off';
      input.spellcheck = false;

      input.addEventListener('input', () => {
        values[idx] = input.value;
        onUpdate(values.slice(), false);
      });

      item.appendChild(label);
      item.appendChild(input);
      list.appendChild(item);
    });

    container.appendChild(list);
  }

  /* ---------- 題型 5：配合題（點選配對，取代紙本連連看） ---------- */
  function renderMatchInput(container, q, currentAns, onUpdate) {
    const pairs = Array.isArray(currentAns) && currentAns.length === q.left.length
      ? currentAns.slice()
      : q.left.map(() => null);

    const pick = appState.matchPick[q.id] || null;

    const hint = document.createElement('p');
    hint.className = 'match-hint';
    hint.textContent = pick
      ? '請再點擊另一欄要配對的項目（再點一次自己可取消選取）'
      : '作答方式：先點左欄任一項目，再點右欄對應選項即可配對；點已配對的左欄項目可取消重配。';
    container.appendChild(hint);

    const grid = document.createElement('div');
    grid.className = 'match-grid';

    const leftCol = document.createElement('div');
    leftCol.className = 'match-col';
    leftCol.innerHTML = '<div class="match-col-title">題目項目（點選）</div>';

    q.left.forEach((leftText, lIdx) => {
      const pairedRightIdx = pairs[lIdx];
      const isPicked = pick && pick.side === 'left' && pick.idx === lIdx;
      const colorCls = pairedRightIdx !== null ? ` match-border-${lIdx % 6}` : '';

      const btn = document.createElement('button');
      btn.type = 'button';
      btn.className = `match-card${colorCls}${isPicked ? ' active-pick' : ''}`;
      const tagHtml = pairedRightIdx !== null
        ? `<span class="match-tag pair-color-${lIdx % 6}">配 ${LETTERS[pairedRightIdx] || pairedRightIdx + 1}</span>`
        : '<span class="badge badge-neutral">未配對</span>';
      btn.innerHTML = `<span><strong>${lIdx + 1}.</strong> ${escapeHtml(leftText)}</span>${tagHtml}`;

      btn.addEventListener('click', () => {
        if (pick && pick.side === 'right') {
          // 右欄已選，完成配對
          const next = pairs.map((r) => (r === pick.idx ? null : r));
          next[lIdx] = pick.idx;
          delete appState.matchPick[q.id];
          onUpdate(next, true);
        } else if (isPicked) {
          delete appState.matchPick[q.id];
          onUpdate(pairs, true);
        } else if (pairedRightIdx !== null && !pick) {
          // 點擊已配對左欄項目 -> 取消該筆配對
          const next = pairs.slice();
          next[lIdx] = null;
          onUpdate(next, true);
        } else {
          appState.matchPick[q.id] = { side: 'left', idx: lIdx };
          onUpdate(pairs, true);
        }
      });

      leftCol.appendChild(btn);
    });

    const rightCol = document.createElement('div');
    rightCol.className = 'match-col';
    rightCol.innerHTML = '<div class="match-col-title">對應選項</div>';

    q.right.forEach((rightText, rIdx) => {
      const matchedLeftIdx = pairs.indexOf(rIdx);
      const isPicked = pick && pick.side === 'right' && pick.idx === rIdx;
      const colorCls = matchedLeftIdx !== -1 ? ` match-border-${matchedLeftIdx % 6}` : '';

      const btn = document.createElement('button');
      btn.type = 'button';
      btn.className = `match-card${colorCls}${isPicked ? ' active-pick' : ''}`;
      const tagHtml = matchedLeftIdx !== -1
        ? `<span class="match-tag pair-color-${matchedLeftIdx % 6}">#${matchedLeftIdx + 1}</span>`
        : '';
      btn.innerHTML = `<span><strong>${LETTERS[rIdx] || rIdx + 1}.</strong> ${escapeHtml(rightText)}</span>${tagHtml}`;

      btn.addEventListener('click', () => {
        if (pick && pick.side === 'left') {
          const next = pairs.map((r) => (r === rIdx ? null : r));
          next[pick.idx] = rIdx;
          delete appState.matchPick[q.id];
          onUpdate(next, true);
        } else if (isPicked) {
          delete appState.matchPick[q.id];
          onUpdate(pairs, true);
        } else {
          appState.matchPick[q.id] = { side: 'right', idx: rIdx };
          onUpdate(pairs, true);
        }
      });

      rightCol.appendChild(btn);
    });

    grid.appendChild(leftCol);
    grid.appendChild(rightCol);
    container.appendChild(grid);

    const clearRow = document.createElement('div');
    clearRow.className = 'match-clear-row';
    const btnReset = document.createElement('button');
    btnReset.type = 'button';
    btnReset.className = 'btn btn-ghost btn-sm';
    btnReset.textContent = '↺ 全部重新配對';
    btnReset.addEventListener('click', () => {
      delete appState.matchPick[q.id];
      onUpdate(q.left.map(() => null), true);
    });
    clearRow.appendChild(btnReset);
    container.appendChild(clearRow);
  }

  /* ---------- 題型 6：排序／句子重組 ---------- */
  function renderOrderInput(container, q, currentAns, onUpdate) {
    const chosen = Array.isArray(currentAns) ? currentAns.slice() : [];

    const zone = document.createElement('div');
    zone.className = 'order-answer-zone';
    if (chosen.length === 0) {
      const ph = document.createElement('span');
      ph.className = 'order-placeholder';
      ph.textContent = '請依序點擊下方詞卡排入這裡（點擊已排好的詞卡可退回）';
      zone.appendChild(ph);
    } else {
      chosen.forEach((itemIdx, pos) => {
        const chip = document.createElement('button');
        chip.type = 'button';
        chip.className = 'order-chip in-answer';
        chip.innerHTML = `<span class="order-chip-num">${pos + 1}</span><span>${escapeHtml(q.items[itemIdx])}</span>`;
        chip.addEventListener('click', () => {
          const next = chosen.slice();
          next.splice(pos, 1);
          onUpdate(next, true);
        });
        zone.appendChild(chip);
      });
    }
    container.appendChild(zone);

    const pool = document.createElement('div');
    pool.className = 'order-pool';
    q.items.forEach((text, idx) => {
      const isUsed = chosen.includes(idx);
      const chip = document.createElement('button');
      chip.type = 'button';
      chip.className = `order-chip${isUsed ? ' used' : ''}`;
      chip.disabled = isUsed;
      chip.textContent = text;
      chip.addEventListener('click', () => {
        if (isUsed) return;
        onUpdate(chosen.concat([idx]), true);
      });
      pool.appendChild(chip);
    });
    container.appendChild(pool);

    const tools = document.createElement('div');
    tools.className = 'order-tools';
    const btnReset = document.createElement('button');
    btnReset.type = 'button';
    btnReset.className = 'btn btn-ghost btn-sm';
    btnReset.textContent = '↺ 全部重排';
    btnReset.disabled = chosen.length === 0;
    btnReset.addEventListener('click', () => onUpdate([], true));
    tools.appendChild(btnReset);
    container.appendChild(tools);
  }

  /* ---------- 題型 7：數學計算題與應用題（手寫算式畫布／文字算式＋最終答案欄） ---------- */
  function renderMathWorkInput(container, q, currentAns, onUpdate) {
    const state = currentAns && typeof currentAns === 'object'
      ? {
          mode: currentAns.mode || 'draw',
          strokes: Array.isArray(currentAns.strokes) ? currentAns.strokes : [],
          textWork: currentAns.textWork || '',
          finalAns: currentAns.finalAns || ''
        }
      : { mode: 'draw', strokes: [], textWork: '', finalAns: '' };

    const tabs = document.createElement('div');
    tabs.className = 'work-mode-tabs';

    const tabDraw = document.createElement('button');
    tabDraw.type = 'button';
    tabDraw.className = `mode-tab-btn${state.mode === 'draw' ? ' active' : ''}`;
    tabDraw.textContent = '✍️ 手寫算式畫布';

    const tabText = document.createElement('button');
    tabText.type = 'button';
    tabText.className = `mode-tab-btn${state.mode === 'text' ? ' active' : ''}`;
    tabText.textContent = '⌨️ 文字算式輸入框';

    tabs.appendChild(tabDraw);
    tabs.appendChild(tabText);
    container.appendChild(tabs);

    const drawPane = document.createElement('div');
    const textPane = document.createElement('div');

    const canvasWidget = createVectorCanvasWidget(state.strokes, (updatedStrokes) => {
      state.strokes = updatedStrokes;
      onUpdate({ ...state }, false);
    });
    drawPane.appendChild(canvasWidget.el);

    const ta = document.createElement('textarea');
    ta.className = 'text-area';
    ta.placeholder = '可在此打字寫下算式步驟，例如：125 × 4 = 500';
    ta.value = state.textWork;
    ta.addEventListener('input', () => {
      state.textWork = ta.value;
      onUpdate({ ...state }, false);
    });
    textPane.appendChild(ta);

    function syncTabs() {
      const isDraw = state.mode === 'draw';
      tabDraw.classList.toggle('active', isDraw);
      tabText.classList.toggle('active', !isDraw);
      drawPane.classList.toggle('hidden', !isDraw);
      textPane.classList.toggle('hidden', isDraw);
      if (isDraw) requestAnimationFrame(() => canvasWidget.redraw());
    }

    tabDraw.addEventListener('click', () => {
      state.mode = 'draw';
      syncTabs();
      onUpdate({ ...state }, false);
    });

    tabText.addEventListener('click', () => {
      state.mode = 'text';
      syncTabs();
      onUpdate({ ...state }, false);
    });

    container.appendChild(drawPane);
    container.appendChild(textPane);
    syncTabs();

    // 最終答案欄
    const finalBox = document.createElement('div');
    finalBox.className = 'math-final-answer-box';
    const finalLabel = document.createElement('label');
    finalLabel.className = 'form-label';
    finalLabel.style.marginBottom = '0';
    finalLabel.textContent = '⭐ 最終答案（系統將自動批改此欄，算式過程會保留給家長檢查）';

    const finalRow = document.createElement('div');
    finalRow.className = 'math-final-row';

    const finalInput = document.createElement('input');
    finalInput.type = 'text';
    finalInput.className = 'text-input';
    finalInput.placeholder = '請填入最終數字或答案';
    finalInput.value = state.finalAns;
    finalInput.autocomplete = 'off';
    finalInput.addEventListener('input', () => {
      state.finalAns = finalInput.value;
      onUpdate({ ...state }, false);
    });

    finalRow.appendChild(finalInput);
    if (q.ansUnit) {
      const unitSpan = document.createElement('span');
      unitSpan.className = 'math-unit-tag';
      unitSpan.textContent = q.ansUnit;
      finalRow.appendChild(unitSpan);
    }

    finalBox.appendChild(finalLabel);
    finalBox.appendChild(finalRow);
    container.appendChild(finalBox);
  }

  /* ---------- 題型 8：開放題（文字輸入框，一鍵切換手寫畫布） ---------- */
  function renderOpenInput(container, _q, currentAns, onUpdate) {
    const state = currentAns && typeof currentAns === 'object'
      ? {
          mode: currentAns.mode || 'text',
          text: currentAns.text || '',
          strokes: Array.isArray(currentAns.strokes) ? currentAns.strokes : []
        }
      : { mode: 'text', text: '', strokes: [] };

    const tabs = document.createElement('div');
    tabs.className = 'work-mode-tabs';

    const tabText = document.createElement('button');
    tabText.type = 'button';
    tabText.className = `mode-tab-btn${state.mode === 'text' ? ' active' : ''}`;
    tabText.textContent = '⌨️ 文字作答';

    const tabDraw = document.createElement('button');
    tabDraw.type = 'button';
    tabDraw.className = `mode-tab-btn${state.mode === 'draw' ? ' active' : ''}`;
    tabDraw.textContent = '✍️ 切換手寫畫布';

    tabs.appendChild(tabText);
    tabs.appendChild(tabDraw);
    container.appendChild(tabs);

    const textPane = document.createElement('div');
    const ta = document.createElement('textarea');
    ta.className = 'text-area';
    ta.placeholder = '請寫下你的造句、短語或完整想法…（交卷後將交由家長人工複核給分）';
    ta.value = state.text;
    ta.addEventListener('input', () => {
      state.text = ta.value;
      onUpdate({ ...state }, false);
    });
    textPane.appendChild(ta);

    const drawPane = document.createElement('div');
    const canvasWidget = createVectorCanvasWidget(state.strokes, (updatedStrokes) => {
      state.strokes = updatedStrokes;
      onUpdate({ ...state }, false);
    });
    drawPane.appendChild(canvasWidget.el);

    function syncTabs() {
      const isText = state.mode === 'text';
      tabText.classList.toggle('active', isText);
      tabDraw.classList.toggle('active', !isText);
      textPane.classList.toggle('hidden', !isText);
      drawPane.classList.toggle('hidden', isText);
      if (!isText) requestAnimationFrame(() => canvasWidget.redraw());
    }

    tabText.addEventListener('click', () => {
      state.mode = 'text';
      syncTabs();
      onUpdate({ ...state }, false);
    });

    tabDraw.addEventListener('click', () => {
      state.mode = 'draw';
      syncTabs();
      onUpdate({ ...state }, false);
    });

    container.appendChild(textPane);
    container.appendChild(drawPane);
    syncTabs();
  }

  /* ==================== 題號總覽彈窗 ==================== */
  function openNavGridModal() {
    const session = appState.session;
    if (!session) return;

    const grid = $('navGridContainer');
    grid.innerHTML = '';

    session.questionIds.forEach((id, idx) => {
      const q = appState.questionMap.get(id);
      const answered = q ? isQuestionAnswered(q, session.answers[id]) : false;
      const isCurrent = session.viewMode === 'single' && session.currentIndex === idx;

      const btn = document.createElement('button');
      btn.type = 'button';
      btn.className = `nav-num-btn${answered ? ' answered' : ''}${isCurrent ? ' current' : ''}`;
      btn.textContent = String(idx + 1);
      btn.addEventListener('click', () => {
        closeNavGridModal();
        session.currentIndex = idx;
        persistActiveSession();
        if (session.viewMode === 'single') {
          renderExamView();
          global.scrollTo({ top: 0, behavior: 'smooth' });
        } else {
          const target = $(`q-card-${idx}`);
          if (target) target.scrollIntoView({ behavior: 'smooth', block: 'start' });
        }
      });
      grid.appendChild(btn);
    });

    $('navGridModal').classList.remove('hidden');
  }

  function closeNavGridModal() {
    $('navGridModal').classList.add('hidden');
  }

  /* ==================== 自動批改核心引擎 ==================== */
  function normalizeFillValue(val, isEnglish) {
    let s = toHalfWidth(val).trim().replace(/\s+/g, ' ');
    if (isEnglish) {
      s = s.toLowerCase().replace(/[.,!?;:。，！？；：]+$/g, '').trim();
    }
    return s;
  }

  function normalizeMathAnswer(val, unit) {
    let s = toHalfWidth(val).trim().replace(/\s+/g, '').replace(/,/g, '');
    if (unit) {
      const u = toHalfWidth(unit).trim();
      if (u && s.endsWith(u)) {
        s = s.slice(0, s.length - u.length).trim();
      }
    }
    // 若為純數字，移除無意義尾端零（如 2.50 -> 2.5）
    if (/^-?\d+(\.\d+)?$/.test(s)) {
      const n = Number(s);
      if (!Number.isNaN(n)) return String(n);
    }
    return s;
  }

  function gradeQuestion(q, ans) {
    const points = typeof q.points === 'number' ? q.points : 10;
    const answered = isQuestionAnswered(q, ans);

    if (q.type === 'open') {
      return {
        status: 'pending', // 'pending' | 'correct' | 'partial' | 'wrong'
        parentDecision: null, // 'full' | 'half' | 'zero'
        earned: 0,
        maxPoints: points,
        answered
      };
    }

    let isCorrect = false;
    if (answered) {
      switch (q.type) {
        case 'single':
        case 'tf':
          isCorrect = ans === q.ans;
          break;
        case 'multi': {
          const target = q.ans.slice().sort((a, b) => a - b);
          const given = ans.slice().sort((a, b) => a - b);
          isCorrect = given.length === target.length && given.every((v, i) => v === target[i]);
          break;
        }
        case 'fill': {
          const isEn = q.subject === 'english';
          isCorrect = q.blanks.every((blank, i) => {
            const targetList = blank.accept || [];
            const treatEn = isEn || targetList.some((a) => /[a-zA-Z]/.test(a));
            const givenNorm = normalizeFillValue(ans[i], treatEn);
            return targetList.some((acc) => normalizeFillValue(acc, treatEn) === givenNorm);
          });
          break;
        }
        case 'match':
          isCorrect = Array.isArray(ans) && ans.length === q.ans.length && ans.every((v, i) => v === q.ans[i]);
          break;
        case 'order': {
          const chosenStrings = ans.map((idx) => q.items[idx]);
          isCorrect = chosenStrings.length === q.ans.length && chosenStrings.every((s, i) => s === q.ans[i]);
          break;
        }
        case 'math_work': {
          const givenNorm = normalizeMathAnswer(ans.finalAns, q.ansUnit);
          isCorrect = (q.ans || []).some((acc) => normalizeMathAnswer(acc, q.ansUnit) === givenNorm);
          break;
        }
        default:
          isCorrect = false;
      }
    }

    return {
      status: isCorrect ? 'correct' : 'wrong',
      earned: isCorrect ? points : 0,
      maxPoints: points,
      answered
    };
  }

  async function handleSubmitExam() {
    const session = appState.session;
    if (!session) return;

    const unansweredNums = [];
    session.questionIds.forEach((id, idx) => {
      const q = appState.questionMap.get(id);
      if (q && !isQuestionAnswered(q, session.answers[id])) {
        unansweredNums.push(idx + 1);
      }
    });

    const msg = unansweredNums.length > 0
      ? `還有 ${unansweredNums.length} 題尚未作答（第 ${unansweredNums.join('、')} 題）。\n確定要現在交卷批改嗎？`
      : '全部題目皆已作答完成！確定要交卷批改嗎？';

    const ok = await showConfirm('確認交卷批改', msg, '✅ 確定交卷');
    if (!ok) return;

    const grades = {};
    session.questionIds.forEach((id) => {
      const q = appState.questionMap.get(id);
      if (!q) return;
      const gRes = gradeQuestion(q, session.answers[id]);
      grades[id] = gRes;

      // 更新錯題本（自動批改題：答錯／未寫入錯題本，答對自動移出）
      if (q.type !== 'open') {
        if (gRes.status === 'correct') {
          removeMistake(q);
        } else {
          addMistake(q);
        }
      }
    });

    appState.result = {
      submittedAt: Date.now(),
      grade: session.grade,
      subject: session.subject,
      versionLabel: session.versionLabel,
      locked: session.locked,
      mistakeMode: session.mistakeMode,
      questionIds: session.questionIds.slice(),
      answers: session.answers,
      grades
    };

    appState.session = null;
    safeRemoveStorage(STORAGE_KEYS.ACTIVE_SESSION);
    saveResultAndHistory(true);

    appState.resultFilter = 'all';
    setView('result');
    renderResultView();
  }

  function computeResultStats(result) {
    let earned = 0;
    let maxPoints = 0;
    let autoTotal = 0;
    let autoCorrect = 0;
    let autoEarned = 0;
    let autoMax = 0;
    let openTotal = 0;
    let pendingCount = 0;
    let wrongOrUnansweredCount = 0;
    const byType = {};

    result.questionIds.forEach((id) => {
      const q = appState.questionMap.get(id);
      const gr = result.grades[id];
      if (!q || !gr) return;

      earned += gr.earned || 0;
      maxPoints += gr.maxPoints || 0;

      if (!byType[q.type]) {
        byType[q.type] = { total: 0, correct: 0, pending: 0 };
      }
      byType[q.type].total += 1;

      if (q.type === 'open') {
        openTotal += 1;
        if (gr.status === 'pending') {
          pendingCount += 1;
          byType[q.type].pending += 1;
        } else if (gr.status === 'correct') {
          byType[q.type].correct += 1;
        } else if (gr.status === 'wrong') {
          wrongOrUnansweredCount += 1;
        }
      } else {
        autoTotal += 1;
        autoEarned += gr.earned || 0;
        autoMax += gr.maxPoints || 0;
        if (gr.status === 'correct') {
          autoCorrect += 1;
          byType[q.type].correct += 1;
        } else {
          wrongOrUnansweredCount += 1;
        }
      }
    });

    return {
      earned: roundScore(earned),
      maxPoints: roundScore(maxPoints),
      autoTotal,
      autoCorrect,
      autoEarned: roundScore(autoEarned),
      autoMax: roundScore(autoMax),
      openTotal,
      pendingCount,
      wrongOrUnansweredCount,
      byType
    };
  }

  function saveResultAndHistory(isNewSubmission) {
    if (!appState.result) return;
    safeSetStorage(STORAGE_KEYS.LAST_RESULT, appState.result);

    const stats = computeResultStats(appState.result);
    const history = safeGetStorage(STORAGE_KEYS.HISTORY, []);
    const entry = {
      at: appState.result.submittedAt,
      grade: appState.result.grade,
      subject: appState.result.subject,
      earned: stats.earned,
      max: stats.maxPoints,
      pendingCount: stats.pendingCount,
      totalCount: appState.result.questionIds.length
    };

    if (isNewSubmission) {
      history.unshift(entry);
    } else if (history.length > 0 && history[0].at === entry.at) {
      history[0] = entry;
    } else {
      history.unshift(entry);
    }
    safeSetStorage(STORAGE_KEYS.HISTORY, history.slice(0, 20));
  }

  /* ==================== 成績單與家長人工複核畫面 ==================== */
  function renderResultView() {
    const result = appState.result;
    if (!result) return;

    const stats = computeResultStats(result);
    const pct = stats.maxPoints > 0 ? Math.round((stats.earned / stats.maxPoints) * 100) : 0;

    // 總覽卡片
    const summaryEl = $('resultSummaryCard');
    const pendingBadge = stats.pendingCount > 0
      ? `<span class="badge badge-purple">📝 待家長複核 ${stats.pendingCount} 題</span>`
      : (stats.openTotal > 0 ? '<span class="badge badge-success">✓ 開放題已全部複核</span>' : '');

    let typeAccHtml = '';
    Object.keys(stats.byType).forEach((typeKey) => {
      const t = stats.byType[typeKey];
      const label = global.EXAM_REGISTRY.questionTypeLabels[typeKey] || typeKey;
      const valText = typeKey === 'open' && t.pending > 0
        ? `待複核 ${t.pending} / ${t.total} 題`
        : `${t.correct} / ${t.total} 題正確（${Math.round((t.correct / t.total) * 100)}%）`;
      typeAccHtml += `
        <div class="type-acc-item">
          <span class="type-acc-name">${escapeHtml(label)}</span>
          <span class="type-acc-val">${escapeHtml(valText)}</span>
        </div>
      `;
    });

    summaryEl.innerHTML = `
      <div class="score-hero">
        <div>
          <p class="card-hint" style="margin-top:0">${escapeHtml(result.grade)}年級・${escapeHtml(getSubjectDisplayName(result.subject))}（${escapeHtml(result.versionLabel)}）｜交卷時間：${escapeHtml(formatDateTime(result.submittedAt))}</p>
          <div class="score-big-block">
            <span class="score-number">${stats.earned}</span>
            <span class="score-max">/ ${stats.maxPoints} 分（得分率 ${pct}%）</span>
          </div>
          <div class="score-breakdown-pills">
            <span class="badge badge-primary">🤖 自動計分：${stats.autoCorrect} / ${stats.autoTotal} 題（得 ${stats.autoEarned} / ${stats.autoMax} 分）</span>
            ${pendingBadge}
            <span class="badge badge-danger">❌ 錯題與未寫：${stats.wrongOrUnansweredCount} 題</span>
          </div>
        </div>
      </div>
      <div class="type-accuracy-grid">${typeAccHtml}</div>
    `;

    // 頁籤數量與重考按鈕
    $('tabCountAll').textContent = String(result.questionIds.length);
    $('tabCountWrong').textContent = String(stats.wrongOrUnansweredCount);
    $('tabCountPending').textContent = String(stats.pendingCount);

    $('btnRetryWrong').classList.toggle('hidden', stats.wrongOrUnansweredCount === 0);

    document.querySelectorAll('#resultFilterTabs .filter-tab').forEach((tab) => {
      const active = tab.dataset.filter === appState.resultFilter;
      tab.classList.toggle('active', active);
      tab.setAttribute('aria-selected', String(active));
    });

    // 題目檢討清單
    const listEl = $('resultReviewList');
    listEl.innerHTML = '';
    appState.canvasRedraws = [];

    let shownCount = 0;
    result.questionIds.forEach((id, idx) => {
      const q = appState.questionMap.get(id);
      const gr = result.grades[id];
      if (!q || !gr) return;

      if (appState.resultFilter === 'wrong' && gr.status !== 'wrong') return;
      if (appState.resultFilter === 'pending' && gr.status !== 'pending') return;

      shownCount += 1;
      listEl.appendChild(createReviewCard(q, idx, result.answers[id], gr));
    });

    if (shownCount === 0) {
      const empty = document.createElement('div');
      empty.className = 'card';
      empty.innerHTML = '<p class="empty-hint" style="text-align:center;font-size:1.05rem;">此篩選分類下沒有題目 🎉</p>';
      listEl.appendChild(empty);
    }
  }

  function createReviewCard(q, idx, userAns, gr) {
    const card = document.createElement('article');
    card.className = `review-card status-${gr.status}`;

    const typeLabel = global.EXAM_REGISTRY.questionTypeLabels[q.type] || q.type;
    const statusMap = {
      correct: { cls: 'badge-success', text: `✓ 答對（+${gr.earned} 分）` },
      wrong: { cls: 'badge-danger', text: gr.answered ? '✕ 答錯（0 分）' : '－ 未作答（0 分）' },
      partial: { cls: 'badge-warning', text: `△ 部分給分（+${gr.earned} 分）` },
      pending: { cls: 'badge-purple', text: '📝 待家長複核' }
    };
    const st = statusMap[gr.status] || statusMap.wrong;

    const header = document.createElement('div');
    header.className = 'question-card-header';
    header.innerHTML = `
      <div class="q-header-left">
        <span class="q-num-badge">第 ${idx + 1} 題</span>
        <span class="badge ${st.cls}">${escapeHtml(st.text)}</span>
        <span class="badge badge-neutral">${escapeHtml(typeLabel)}・${escapeHtml(q.unit)}</span>
      </div>
      <span class="q-points">配分 ${gr.maxPoints} 分</span>
    `;
    card.appendChild(header);

    if (q.tts && String(q.tts).trim() !== '') {
      card.appendChild(createTtsBarElement(q.tts));
    }

    const stem = document.createElement('p');
    stem.className = 'q-stem';
    stem.textContent = q.q;
    card.appendChild(stem);

    // 依題型呈現「孩子作答 vs 標準解答」對照區
    const compare = document.createElement('div');
    compare.className = 'review-compare';

    const leftBox = document.createElement('div');
    leftBox.className = 'review-box';
    leftBox.innerHTML = '<p class="review-box-title">✏️ 孩子的作答</p>';

    const rightBox = document.createElement('div');
    rightBox.className = 'review-box';
    rightBox.innerHTML = `<p class="review-box-title">${q.type === 'open' ? '🌟 參考範例與評分檢核點' : '✅ 標準解答'}</p>`;

    fillReviewComparison(q, userAns, leftBox, rightBox);

    compare.appendChild(leftBox);
    compare.appendChild(rightBox);
    card.appendChild(compare);

    // 若為開放題，附加家長人工複核給分列
    if (q.type === 'open') {
      card.appendChild(createParentGradeBar(q, gr));
    }

    // 詳解區
    const expBox = document.createElement('div');
    expBox.className = 'exp-box';
    expBox.innerHTML = `<strong>💡 詳解：</strong>${escapeHtml(q.exp)}`;
    card.appendChild(expBox);

    return card;
  }

  function fillReviewComparison(q, ans, leftBox, rightBox) {
    const appendText = (box, text) => {
      const p = document.createElement('p');
      p.style.margin = '0';
      p.style.whiteSpace = 'pre-line';
      p.style.fontWeight = '600';
      p.textContent = text;
      box.appendChild(p);
    };

    switch (q.type) {
      case 'single':
        appendText(leftBox, typeof ans === 'number' ? `${LETTERS[ans]}. ${q.options[ans]}` : '（未作答）');
        appendText(rightBox, `${LETTERS[q.ans]}. ${q.options[q.ans]}`);
        break;
      case 'tf':
        appendText(leftBox, typeof ans === 'boolean' ? (ans ? '○ 正確' : '✕ 錯誤') : '（未作答）');
        appendText(rightBox, q.ans ? '○ 正確' : '✕ 錯誤');
        break;
      case 'multi':
        appendText(
          leftBox,
          Array.isArray(ans) && ans.length > 0
            ? ans.map((i) => `${LETTERS[i]}. ${q.options[i]}`).join('\n')
            : '（未作答）'
        );
        appendText(rightBox, q.ans.map((i) => `${LETTERS[i]}. ${q.options[i]}`).join('\n'));
        break;
      case 'fill':
        appendText(
          leftBox,
          q.blanks.map((b, i) => `${b.label || `第 ${i + 1} 格`}：${(ans && ans[i]) ? ans[i] : '（未填）'}`).join('\n')
        );
        appendText(
          rightBox,
          q.blanks.map((b, i) => `${b.label || `第 ${i + 1} 格`}：${b.accept.join(' / ')}`).join('\n')
        );
        break;
      case 'match':
        appendText(
          leftBox,
          q.left.map((lText, i) => {
            const rIdx = Array.isArray(ans) ? ans[i] : null;
            return `${i + 1}. ${lText} ➔ ${typeof rIdx === 'number' ? `${LETTERS[rIdx]}. ${q.right[rIdx]}` : '（未配對）'}`;
          }).join('\n')
        );
        appendText(
          rightBox,
          q.left.map((lText, i) => `${i + 1}. ${lText} ➔ ${LETTERS[q.ans[i]]}. ${q.right[q.ans[i]]}`).join('\n')
        );
        break;
      case 'order': {
        const joiner = q.joiner != null ? q.joiner : (q.subject === 'english' ? ' ' : '');
        const userSeq = Array.isArray(ans) && ans.length > 0 ? ans.map((i) => q.items[i]).join(joiner) : '（未作答）';
        appendText(leftBox, userSeq);
        appendText(rightBox, q.ans.join(joiner));
        break;
      }
      case 'math_work': {
        const finalStr = ans && ans.finalAns ? `${ans.finalAns}${q.ansUnit ? ' ' + q.ansUnit : ''}` : '（未填最終答案）';
        appendText(leftBox, `最終答案：${finalStr}`);
        if (ans && Array.isArray(ans.strokes) && ans.strokes.length > 0) {
          const cap = document.createElement('p');
          cap.className = 'review-box-title';
          cap.style.marginTop = '10px';
          cap.textContent = '手寫算式重繪：';
          leftBox.appendChild(cap);
          const cv = document.createElement('canvas');
          cv.className = 'review-canvas';
          leftBox.appendChild(cv);
          const fn = () => redrawVectorCanvas(cv, ans.strokes);
          appState.canvasRedraws.push(fn);
          requestAnimationFrame(fn);
        }
        if (ans && ans.textWork && ans.textWork.trim() !== '') {
          const p = document.createElement('p');
          p.style.margin = '8px 0 0';
          p.style.whiteSpace = 'pre-line';
          p.textContent = `文字算式：\n${ans.textWork}`;
          leftBox.appendChild(p);
        }

        appendText(rightBox, `正確答案：${q.ans[0]}${q.ansUnit ? ' ' + q.ansUnit : ''}`);
        if (Array.isArray(q.steps) && q.steps.length > 0) {
          const stepTitle = document.createElement('p');
          stepTitle.className = 'review-box-title';
          stepTitle.style.marginTop = '10px';
          stepTitle.textContent = '標準算式解題步驟：';
          rightBox.appendChild(stepTitle);
          const ol = document.createElement('ol');
          ol.className = 'steps-list';
          q.steps.forEach((s) => {
            const li = document.createElement('li');
            li.textContent = s;
            ol.appendChild(li);
          });
          rightBox.appendChild(ol);
        }
        break;
      }
      case 'open': {
        const hasText = ans && ans.text && ans.text.trim() !== '';
        const hasStrokes = ans && Array.isArray(ans.strokes) && ans.strokes.length > 0;
        if (!hasText && !hasStrokes) {
          appendText(leftBox, '（未作答）');
        } else {
          if (hasText) appendText(leftBox, ans.text);
          if (hasStrokes) {
            const cap = document.createElement('p');
            cap.className = 'review-box-title';
            cap.style.marginTop = hasText ? '10px' : '0';
            cap.textContent = '手寫作答重繪：';
            leftBox.appendChild(cap);
            const cv = document.createElement('canvas');
            cv.className = 'review-canvas';
            leftBox.appendChild(cv);
            const fn = () => redrawVectorCanvas(cv, ans.strokes);
            appState.canvasRedraws.push(fn);
            requestAnimationFrame(fn);
          }
        }

        appendText(rightBox, `參考範例：${q.sample}`);
        if (Array.isArray(q.rubric) && q.rubric.length > 0) {
          const rTitle = document.createElement('p');
          rTitle.className = 'review-box-title';
          rTitle.style.marginTop = '10px';
          rTitle.textContent = '家長評分檢核點：';
          rightBox.appendChild(rTitle);
          const ul = document.createElement('ul');
          ul.className = 'rubric-list';
          q.rubric.forEach((r) => {
            const li = document.createElement('li');
            li.textContent = r;
            ul.appendChild(li);
          });
          rightBox.appendChild(ul);
        }
        break;
      }
      default:
        break;
    }
  }

  function createParentGradeBar(q, gr) {
    const bar = document.createElement('div');
    bar.className = 'parent-grade-bar';

    const title = document.createElement('p');
    title.className = 'parent-grade-title';
    title.textContent = '👩‍👧‍👦 家長人工複核給分（點擊後將即時重算總分並保存）：';
    bar.appendChild(title);

    const btnRow = document.createElement('div');
    btnRow.className = 'parent-grade-buttons';

    const halfPts = roundScore(gr.maxPoints / 2);
    const choices = [
      { key: 'full', cls: 'choice-full', label: `✓ 滿分通過（+${gr.maxPoints} 分）`, status: 'correct', pts: gr.maxPoints },
      { key: 'half', cls: 'choice-half', label: `△ 部分給分（+${halfPts} 分）`, status: 'partial', pts: halfPts },
      { key: 'zero', cls: 'choice-zero', label: '✕ 待訂正（0 分）', status: 'wrong', pts: 0 }
    ];

    choices.forEach((ch) => {
      const btn = document.createElement('button');
      btn.type = 'button';
      btn.className = `grade-choice-btn ${ch.cls}${gr.parentDecision === ch.key ? ' active' : ''}`;
      btn.textContent = ch.label;
      btn.addEventListener('click', () => {
        gr.parentDecision = ch.key;
        gr.status = ch.status;
        gr.earned = ch.pts;
        if (ch.key === 'full') {
          removeMistake(q);
        } else if (ch.key === 'zero') {
          addMistake(q);
        }
        saveResultAndHistory(false);
        renderResultView();
        showToast(`已更新複核給分：${ch.label}`);
      });
      btnRow.appendChild(btn);
    });

    bar.appendChild(btnRow);
    return bar;
  }

  function buildScoreSummaryText() {
    const result = appState.result;
    if (!result) return '';
    const stats = computeResultStats(result);
    const pct = stats.maxPoints > 0 ? Math.round((stats.earned / stats.maxPoints) * 100) : 0;

    const lines = [
      `【南陽國小平板測驗成績摘要】`,
      `範圍：${result.grade}年級 ${getSubjectDisplayName(result.subject)}（${result.versionLabel}）`,
      `時間：${formatDateTime(result.submittedAt)}`,
      `總分：${stats.earned} / ${stats.maxPoints} 分（得分率 ${pct}%）`,
      `自動計分：${stats.autoCorrect} / ${stats.autoTotal} 題正確（${stats.autoEarned} / ${stats.autoMax} 分）`,
      `開放題複核：${stats.pendingCount > 0 ? `尚有 ${stats.pendingCount} 題待家長複核` : (stats.openTotal > 0 ? '已全部複核完成' : '本次無開放題')}`,
      `錯題與未寫：${stats.wrongOrUnansweredCount} 題`
    ];

    lines.push('各題型表現：');
    Object.keys(stats.byType).forEach((tk) => {
      const t = stats.byType[tk];
      const lbl = global.EXAM_REGISTRY.questionTypeLabels[tk] || tk;
      lines.push(`- ${lbl}：${tk === 'open' && t.pending > 0 ? `待複核 ${t.pending}/${t.total} 題` : `${t.correct}/${t.total} 題正確`}`);
    });
    return lines.join('\n');
  }

  /* ==================== 累積錯題本檢視畫面 ==================== */
  function renderMistakeView() {
    const grade = appState.dispatcher.grade;
    const reg = global.EXAM_REGISTRY;
    const book = getMistakeBook(grade);
    const allEntries = Object.values(book)
      .filter((e) => appState.questionMap.has(e.id))
      .sort((a, b) => (b.lastWrongAt || 0) - (a.lastWrongAt || 0));

    $('mistakeViewGradeTitle').textContent = `${grade}年級（共 ${allEntries.length} 題）`;

    const filterEl = $('mistakeViewFilter');
    filterEl.innerHTML = '';
    ['all'].concat(reg.subjectOrder).forEach((subjKey) => {
      const cnt = subjKey === 'all'
        ? allEntries.length
        : allEntries.filter((e) => e.subject === subjKey).length;
      const btn = document.createElement('button');
      btn.type = 'button';
      btn.className = `pill-btn${appState.mistakeFilter === subjKey ? ' selected' : ''}`;
      btn.textContent = `${getSubjectDisplayName(subjKey)} (${cnt})`;
      btn.addEventListener('click', () => {
        appState.mistakeFilter = subjKey;
        renderMistakeView();
      });
      filterEl.appendChild(btn);
    });

    const filtered = appState.mistakeFilter === 'all'
      ? allEntries
      : allEntries.filter((e) => e.subject === appState.mistakeFilter);

    $('btnMistakeViewStart').disabled = filtered.length === 0;
    $('btnMistakeViewClear').disabled = allEntries.length === 0;

    const listEl = $('mistakeViewList');
    listEl.innerHTML = '';
    if (filtered.length === 0) {
      listEl.innerHTML = '<p class="empty-hint">目前此分類沒有待複習錯題 🎉</p>';
      return;
    }

    filtered.forEach((entry) => {
      const q = appState.questionMap.get(entry.id);
      const row = document.createElement('div');
      row.className = 'mistake-row';

      const info = document.createElement('div');
      info.style.flex = '1 1 320px';
      info.innerHTML = `
        <div class="q-header-left">
          <span class="badge badge-primary">${escapeHtml(getSubjectDisplayName(q.subject))}</span>
          <span class="badge badge-neutral">${escapeHtml(q.unit)}</span>
          <span class="badge badge-danger">累計答錯 ${entry.wrongCount || 1} 次</span>
        </div>
        <p class="mistake-row-q">${escapeHtml(q.q)}</p>
      `;

      const btnRemove = document.createElement('button');
      btnRemove.type = 'button';
      btnRemove.className = 'btn btn-ghost btn-sm';
      btnRemove.textContent = '移出錯題本';
      btnRemove.addEventListener('click', () => {
        removeMistake(q);
        renderMistakeView();
        showToast('已移出錯題本');
      });

      row.appendChild(info);
      row.appendChild(btnRemove);
      listEl.appendChild(row);
    });
  }

  /* ==================== 剪貼簿複製工具 ==================== */
  async function copyTextToClipboard(text, successMsg) {
    try {
      if (navigator.clipboard && navigator.clipboard.writeText) {
        await navigator.clipboard.writeText(text);
        showToast(successMsg);
        return;
      }
    } catch (_err) {
      // fallback below
    }
    const ta = document.createElement('textarea');
    ta.value = text;
    ta.style.position = 'fixed';
    ta.style.opacity = '0';
    document.body.appendChild(ta);
    ta.select();
    try {
      document.execCommand('copy');
      showToast(successMsg);
    } catch (_err) {
      showToast('無法自動複製，請手動長按選取文字複製');
    }
    document.body.removeChild(ta);
  }

  /* ==================== URL 派卷連結解析 ==================== */
  function parseUrlDispatch() {
    const params = new URLSearchParams(global.location.search);
    const gRaw = params.get('g');
    const sRaw = params.get('s');
    if (!gRaw || !sRaw) return null;

    const grade = parseInt(gRaw, 10);
    if (![3, 4, 5].includes(grade)) return null;

    const validSubjects = global.EXAM_REGISTRY.subjectOrder.concat(['all']);
    const subject = validSubjects.includes(sRaw) ? sRaw : null;
    if (!subject) return null;

    const nRaw = params.get('n') || 'all';
    const count = nRaw === 'all' ? 'all' : Math.max(1, parseInt(nRaw, 10) || 10);
    const shuffle = params.get('shuffle') !== '0';
    const locked = params.get('lock') === '1';
    const dispatchSig = `${grade}|${subject}|${count}|${shuffle ? 1 : 0}|${locked ? 1 : 0}`;

    return { grade, subject, count, shuffle, locked, dispatchSig };
  }

  /* ==================== 事件綁定與啟動 ==================== */
  function bindEvents() {
    $('chkShuffle').addEventListener('change', (ev) => {
      appState.dispatcher.shuffle = ev.target.checked;
      saveDispatcherPrefs();
      $('shareUrlPreview').textContent = buildShareUrl();
    });

    $('btnStartNow').addEventListener('click', () => {
      const d = appState.dispatcher;
      startNewExam({
        grade: d.grade,
        subject: d.subject,
        count: d.count,
        shuffle: d.shuffle,
        locked: false
      });
    });

    $('btnCopyLink').addEventListener('click', () => {
      copyTextToClipboard(buildShareUrl(), '🔗 已複製孩子專用鎖定派卷連結！');
    });

    $('btnNativeShare').addEventListener('click', async () => {
      const d = appState.dispatcher;
      const url = buildShareUrl();
      try {
        await navigator.share({
          title: `南陽國小 ${d.grade}年級${getSubjectDisplayName(d.subject)}線上測驗`,
          text: `請點開連結完成 ${d.grade}年級${getSubjectDisplayName(d.subject)}測驗：`,
          url
        });
      } catch (_err) {
        // 使用者取消分享不需提示錯誤
      }
    });

    $('btnResumeSession').addEventListener('click', () => {
      const saved = safeGetStorage(STORAGE_KEYS.ACTIVE_SESSION, null);
      if (!saved || !Array.isArray(saved.questionIds)) return;
      appState.session = saved;
      setView('exam');
      renderExamView();
    });

    $('btnDiscardSession').addEventListener('click', async () => {
      const ok = await showConfirm('捨棄未完成進度', '確定要清除上次尚未交卷的作答進度與手寫算式嗎？', '確定清除');
      if (!ok) return;
      safeRemoveStorage(STORAGE_KEYS.ACTIVE_SESSION);
      renderHomeView();
      showToast('已清除未完成的測驗進度');
    });

    $('btnPracticeMistakes').addEventListener('click', () => {
      const grade = appState.dispatcher.grade;
      const ids = Object.keys(getMistakeBook(grade)).filter((id) => appState.questionMap.has(id));
      if (ids.length === 0) return;
      startNewExam({
        grade,
        subject: 'all',
        count: 'all',
        shuffle: true,
        locked: false,
        mistakeMode: true,
        customIds: ids
      });
    });

    $('btnOpenMistakeView').addEventListener('click', () => {
      appState.mistakeFilter = 'all';
      setView('mistakes');
      renderMistakeView();
    });

    $('btnMistakeViewStart').addEventListener('click', () => {
      const grade = appState.dispatcher.grade;
      const book = getMistakeBook(grade);
      const ids = Object.values(book)
        .filter((e) => appState.questionMap.has(e.id) && (appState.mistakeFilter === 'all' || e.subject === appState.mistakeFilter))
        .map((e) => e.id);
      if (ids.length === 0) return;
      startNewExam({
        grade,
        subject: appState.mistakeFilter,
        count: 'all',
        shuffle: true,
        locked: false,
        mistakeMode: true,
        customIds: ids
      });
    });

    $('btnMistakeViewClear').addEventListener('click', async () => {
      const grade = appState.dispatcher.grade;
      const ok = await showConfirm('清空錯題本', `確定要清空「${grade}年級」全部累積錯題紀錄嗎？`, '確定清空');
      if (!ok) return;
      saveMistakeBook(grade, {});
      renderMistakeView();
      showToast(`已清空 ${grade}年級錯題本`);
    });

    $('btnOpenLastResult').addEventListener('click', () => {
      const last = safeGetStorage(STORAGE_KEYS.LAST_RESULT, null);
      if (!last) return;
      appState.result = last;
      appState.resultFilter = 'all';
      setView('result');
      renderResultView();
    });

    $('btnHome').addEventListener('click', async () => {
      if (appState.currentView === 'exam' && appState.session) {
        const ok = await showConfirm('返回首頁', '目前作答進度已自動保存，之後可從首頁繼續作答。確定返回首頁嗎？', '返回首頁');
        if (!ok) return;
      }
      setView('home');
    });

    $('btnViewMode').addEventListener('click', () => {
      if (!appState.session) return;
      appState.session.viewMode = appState.session.viewMode === 'single' ? 'full' : 'single';
      persistActiveSession();
      renderExamView();
    });

    $('btnPrevQ').addEventListener('click', () => {
      if (!appState.session || appState.session.currentIndex <= 0) return;
      appState.session.currentIndex -= 1;
      persistActiveSession();
      renderExamView();
      global.scrollTo({ top: 0, behavior: 'smooth' });
    });

    $('btnNextQ').addEventListener('click', () => {
      if (!appState.session) return;
      if (appState.session.currentIndex < appState.session.questionIds.length - 1) {
        appState.session.currentIndex += 1;
        persistActiveSession();
        renderExamView();
        global.scrollTo({ top: 0, behavior: 'smooth' });
      }
    });

    $('btnOpenNavGrid').addEventListener('click', openNavGridModal);
    $('btnCloseNavGrid').addEventListener('click', closeNavGridModal);
    $('navGridModal').addEventListener('click', (ev) => {
      if (ev.target === $('navGridModal')) closeNavGridModal();
    });

    $('btnSubmitExam').addEventListener('click', handleSubmitExam);

    $('btnCopySummary').addEventListener('click', () => {
      copyTextToClipboard(buildScoreSummaryText(), '📋 已複製本次成績摘要，可直接貼到 LINE 分享！');
    });

    $('btnRetryWrong').addEventListener('click', () => {
      if (!appState.result) return;
      const wrongIds = appState.result.questionIds.filter((id) => {
        const gr = appState.result.grades[id];
        return gr && gr.status === 'wrong';
      });
      if (wrongIds.length === 0) return;
      startNewExam({
        grade: appState.result.grade,
        subject: appState.result.subject,
        count: 'all',
        shuffle: true,
        locked: appState.result.locked,
        mistakeMode: true,
        customIds: wrongIds
      });
    });

    $('btnPrintResult').addEventListener('click', () => {
      global.print();
    });

    $('btnResultHome').addEventListener('click', async () => {
      if (appState.result && appState.result.locked) {
        const ok = await showConfirm('離開鎖定派卷模式', '此卷為家長派卷連結，確定要返回派卷首頁嗎？', '確定返回');
        if (!ok) return;
        if (global.history && global.history.replaceState) {
          global.history.replaceState({}, '', global.location.pathname);
        }
      }
      setView('home');
    });

    $('resultFilterTabs').addEventListener('click', (ev) => {
      const btn = ev.target.closest('.filter-tab');
      if (!btn || !btn.dataset.filter) return;
      appState.resultFilter = btn.dataset.filter;
      renderResultView();
    });

    $('btnConfirmOk').addEventListener('click', () => closeConfirm(true));
    $('btnConfirmCancel').addEventListener('click', () => closeConfirm(false));
    $('btnConfirmClose').addEventListener('click', () => closeConfirm(false));
    $('confirmModal').addEventListener('click', (ev) => {
      if (ev.target === $('confirmModal')) closeConfirm(false);
    });

    // 視窗尺寸／平板旋轉時僅重繪畫布，避免虛擬鍵盤彈出重建 DOM 造成失焦
    let resizeTimer = null;
    global.addEventListener('resize', () => {
      if (resizeTimer) clearTimeout(resizeTimer);
      resizeTimer = setTimeout(() => {
        appState.canvasRedraws.forEach((fn) => {
          try {
            fn();
          } catch (_e) {
            // ignore
          }
        });
      }, 180);
    });

    // 線上／離線狀態提示
    const syncNetworkBadge = () => {
      const online = navigator.onLine !== false;
      const badge = $('networkBadge');
      badge.textContent = online ? '● 線上' : '● 離線可用';
      badge.className = `badge ${online ? 'badge-online' : 'badge-offline'}`;
    };
    global.addEventListener('online', syncNetworkBadge);
    global.addEventListener('offline', syncNetworkBadge);
    syncNetworkBadge();
  }

  function registerServiceWorker() {
    if ('serviceWorker' in navigator && (global.location.protocol === 'https:' || global.location.hostname === 'localhost')) {
      navigator.serviceWorker.register('./sw.js', { scope: './' }).catch(() => {
        // 靜默處理，不中斷測驗體驗
      });
    }
  }

  function init() {
    buildQuestionIndex();

    const savedPrefs = safeGetStorage(STORAGE_KEYS.PREFS, null);
    if (savedPrefs && typeof savedPrefs === 'object') {
      if ([3, 4, 5].includes(savedPrefs.grade)) appState.dispatcher.grade = savedPrefs.grade;
      if (savedPrefs.subject) appState.dispatcher.subject = savedPrefs.subject;
      if (savedPrefs.count) appState.dispatcher.count = savedPrefs.count;
      if (typeof savedPrefs.shuffle === 'boolean') appState.dispatcher.shuffle = savedPrefs.shuffle;
    }

    bindEvents();
    registerServiceWorker();

    // 檢查是否從家長派卷連結進入
    const dispatch = parseUrlDispatch();
    if (dispatch) {
      const savedSession = safeGetStorage(STORAGE_KEYS.ACTIVE_SESSION, null);
      if (savedSession && savedSession.dispatchSig === dispatch.dispatchSig && Array.isArray(savedSession.questionIds) && savedSession.questionIds.length > 0) {
        appState.session = savedSession;
        setView('exam');
        renderExamView();
        showToast('已自動續寫先前的作答進度');
      } else {
        startNewExam(dispatch);
      }
    } else {
      setView('home');
    }
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', init);
  } else {
    init();
  }
})(window);
