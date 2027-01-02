/* ==========================================================================
   臺中市豐原區南陽國小 三～五年級多元題型平板測驗系統 — 核心測驗引擎（版本解耦版）
   純原生 ES6+、零外部框架／CDN、動態按需載入版本題庫、localStorage 前綴 nyes_exam_
   ========================================================================== */
(function (global) {
  'use strict';

  const STORAGE_KEYS = {
    VERSION_PREFS: 'nyes_exam_version_prefs',
    UNIT_PREFS: 'nyes_exam_unit_prefs',
    PREFS: 'nyes_exam_prefs',
    ACTIVE_SESSION: 'nyes_exam_active_session',
    LAST_RESULT: 'nyes_exam_last_result',
    HISTORY: 'nyes_exam_history',
    SEEN_HASHES: 'nyes_exam_seen_hashes',
    MISTAKES_PREFIX: 'nyes_exam_mistakes_'
  };

  const INK_COLORS = ['#0f172a', '#1d4ed8', '#dc2626'];
  const CANVAS_VW = 800;
  const CANVAS_VH = 420;
  const POINT_MIN_DIST_SQ = 9; // 虛擬畫布至少移動 3 單位才記點，避免觸控筆高頻取樣撐爆容量
  const FIXED_EXAM_COUNT = 100;
  const LETTERS = ['A', 'B', 'C', 'D', 'E', 'F'];

  const appState = {
    dispatcher: {
      grade: 5,
      semester: 1,
      subject: 'math',
      count: FIXED_EXAM_COUNT,
      shuffle: true
    },
    lockedSemInfo: null,   // 依系統時間強制鎖定之學期資訊
    versionPrefs: {},      // { g5_s1: { chinese: 'nanyi', math: 'kangxuan', ... } }
    unitPrefs: {},         // { g5_s1_math_kangxuan: ['u1', 'u2', ...] }
    sharePreviewMode: 'pick', // 'pick' | 'lock'
    pickContext: null,     // 模式 A（pick=1）孩子自選頁面之鎖定參數
    currentView: 'home',   // 'home' | 'pick' | 'exam' | 'result' | 'mistakes'
    session: null,         // 進行中的測驗狀態
    result: null,          // 交卷後的成績與家長複核狀態
    resultFilter: 'all',   // 'all' | 'wrong' | 'pending'
    mistakePubFilter: 'all',
    mistakeSubjFilter: 'all',
    matchPick: {},         // { [qId]: { side: 'left'|'right', idx: number } }
    canvasRedraws: [],     // 記錄當前畫面畫布重繪函式，避免鍵盤彈出重建 DOM 失焦
    questionMap: new Map(),
    bankLoadPromises: {},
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

  function showLoading(text) {
    const overlay = $('loadingOverlay');
    if (!overlay) return;
    $('loadingText').textContent = text || '正在載入指定版本題庫…';
    overlay.classList.remove('hidden');
  }

  function hideLoading() {
    const overlay = $('loadingOverlay');
    if (overlay) overlay.classList.add('hidden');
  }

  function showToast(msg, duration) {
    const el = $('toast');
    if (!el) return;
    el.textContent = msg;
    el.classList.remove('hidden');
    if (appState.toastTimer) clearTimeout(appState.toastTimer);
    appState.toastTimer = setTimeout(() => {
      el.classList.add('hidden');
    }, duration || 3000);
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

  /* ==================== 版本與名稱輔助工具 ==================== */
  function getGradeSemKey(grade, semester) {
    return `g${grade}_s${semester}`;
  }

  function getGradeSemLabel(grade, semester) {
    const reg = global.EXAM_REGISTRY;
    const gLbl = (reg.grades[grade] && reg.grades[grade].label) || `${grade}年級`;
    const sLbl = (reg.semesters[semester] && reg.semesters[semester].label) || `第${semester}學期`;
    return `${gLbl}${sLbl}`;
  }

  function getSubjectName(subject) {
    if (subject === 'all') return '五科綜合';
    const info = global.EXAM_REGISTRY.subjects[subject];
    return info ? info.name : subject;
  }

  function getPublisherName(pubId, withSuffix) {
    const info = global.EXAM_REGISTRY.publishers[pubId];
    if (!info) return pubId || '';
    return withSuffix ? info.label : info.name;
  }

  function getDefaultVersionsFor(grade, semester) {
    const reg = global.EXAM_REGISTRY;
    const gsKey = getGradeSemKey(grade, semester);
    const base = reg.defaultVersions[gsKey] || {};
    const out = {};
    reg.subjectOrder.forEach((subj) => {
      out[subj] = base[subj] || reg.publisherOrder[0];
    });
    return out;
  }

  function getVersionMapFor(grade, semester) {
    const reg = global.EXAM_REGISTRY;
    const gsKey = getGradeSemKey(grade, semester);
    const defaults = getDefaultVersionsFor(grade, semester);
    const saved = appState.versionPrefs[gsKey] || {};
    const out = {};
    reg.subjectOrder.forEach((subj) => {
      const candidate = saved[subj];
      out[subj] = (candidate && reg.publishers[candidate]) ? candidate : defaults[subj];
    });
    return out;
  }

  function setSubjectVersionPref(grade, semester, subject, publisher) {
    const reg = global.EXAM_REGISTRY;
    if (!reg.publishers[publisher]) return;
    const gsKey = getGradeSemKey(grade, semester);
    if (!appState.versionPrefs[gsKey]) {
      appState.versionPrefs[gsKey] = getDefaultVersionsFor(grade, semester);
    }
    appState.versionPrefs[gsKey][subject] = publisher;
    safeSetStorage(STORAGE_KEYS.VERSION_PREFS, appState.versionPrefs);
  }

  function resetVersionsFor(grade, semester) {
    const gsKey = getGradeSemKey(grade, semester);
    appState.versionPrefs[gsKey] = getDefaultVersionsFor(grade, semester);
    safeSetStorage(STORAGE_KEYS.VERSION_PREFS, appState.versionPrefs);
  }

  function formatVersionSummary(subject, versionMap, includedSubjects) {
    const reg = global.EXAM_REGISTRY;
    if (subject !== 'all') {
      return getPublisherName(versionMap[subject], true);
    }
    const list = Array.isArray(includedSubjects) && includedSubjects.length > 0
      ? includedSubjects
      : reg.subjectOrder;
    return list
      .map((s) => `${reg.subjects[s].short}：${getPublisherName(versionMap[s], false)}`)
      .join('／');
  }

  /* ==================== 動態按需載入題庫引擎 ==================== */
  function indexLoadedBank(bankKey) {
    const list = global.EXAM_BANK && global.EXAM_BANK[bankKey];
    if (!Array.isArray(list)) return [];
    list.forEach((q) => {
      if (q && q.id) {
        appState.questionMap.set(q.id, q);
      }
    });
    return list;
  }

  function loadBankByKey(bankKey) {
    const reg = global.EXAM_REGISTRY;
    const meta = reg.AVAILABLE_BANKS[bankKey];
    // 嚴格遵守「絕不偷塞他版替代」原則：若該版本未註冊於 AVAILABLE_BANKS，直接回傳空陣列
    if (!meta) {
      return Promise.resolve([]);
    }

    if (global.EXAM_BANK && Array.isArray(global.EXAM_BANK[bankKey])) {
      return Promise.resolve(indexLoadedBank(bankKey));
    }

    if (appState.bankLoadPromises[bankKey]) {
      return appState.bankLoadPromises[bankKey];
    }

    const promise = new Promise((resolve, reject) => {
      const script = document.createElement('script');
      script.src = meta.file;
      script.async = true;
      script.dataset.bankKey = bankKey;

      script.onload = () => {
        if (global.EXAM_BANK && Array.isArray(global.EXAM_BANK[bankKey])) {
          resolve(indexLoadedBank(bankKey));
        } else {
          delete appState.bankLoadPromises[bankKey];
          reject(new Error(`題庫檔 ${meta.file} 載入後未掛載 ${bankKey}`));
        }
      };

      script.onerror = () => {
        delete appState.bankLoadPromises[bankKey];
        if (script.parentNode) script.parentNode.removeChild(script);
        reject(new Error(`無法載入題庫檔 ${meta.file}，請確認網路連線或離線快取狀態`));
      };

      document.head.appendChild(script);
    });

    appState.bankLoadPromises[bankKey] = promise;
    return promise;
  }

  async function loadBanks(bankKeys) {
    const uniqueKeys = Array.from(new Set((bankKeys || []).filter(Boolean)));
    const reg = global.EXAM_REGISTRY;
    const toFetch = uniqueKeys.filter(
      (k) => reg.AVAILABLE_BANKS[k] && !(global.EXAM_BANK && Array.isArray(global.EXAM_BANK[k]))
    );

    if (toFetch.length > 0) {
      showLoading(`正在載入指定版本題庫（共 ${toFetch.length} 份）…`);
    }

    try {
      const lists = await Promise.all(uniqueKeys.map((k) => loadBankByKey(k)));
      const merged = [];
      lists.forEach((arr) => {
        if (Array.isArray(arr)) merged.push.apply(merged, arr);
      });
      return merged;
    } finally {
      hideLoading();
    }
  }

  function hasDynamicEngine(subject) {
    return Boolean(global.EXAM_GENERATOR && global.EXAM_GENERATOR.hasDynamicGenerator(subject));
  }

  function resolveSubjectCapability(grade, semester, subject, publisher) {
    const reg = global.EXAM_REGISTRY;
    const bankKey = reg.makeBankKey(grade, semester, subject, publisher);
    const staticMeta = reg.AVAILABLE_BANKS[bankKey] || null;
    const dynamicReady = hasDynamicEngine(subject);
    const units = reg.getBankUnits(bankKey);
    const staticCount = staticMeta ? staticMeta.count : 0;
    const canGenerate = units.length > 0 && (dynamicReady || staticCount > 0);
    const expectedCount = dynamicReady ? FIXED_EXAM_COUNT : Math.min(FIXED_EXAM_COUNT, staticCount);

    return {
      bankKey,
      grade,
      semester,
      subject,
      publisher,
      dynamicReady,
      hasStatic: Boolean(staticMeta),
      staticMeta,
      staticCount,
      canGenerate,
      expectedCount,
      units
    };
  }

  function resolveDispatchBanks(grade, semester, subject, versionMap) {
    const pub = versionMap[subject];
    const cap = resolveSubjectCapability(grade, semester, subject, pub);
    return {
      bankKeys: cap.hasStatic ? [cap.bankKey] : [],
      activeBankKey: cap.bankKey,
      capability: cap,
      readySubjects: cap.canGenerate ? [subject] : [],
      missingSubjects: cap.canGenerate ? [] : [subject],
      totalAvailableCount: cap.expectedCount
    };
  }

  /* ==================== 單元目錄篩選、自動記憶與平板大觸控勾選元件 ==================== */
  function getUnitQuestionCount(bankKey, unitId) {
    const loaded = global.EXAM_BANK && global.EXAM_BANK[bankKey];
    if (Array.isArray(loaded)) {
      return loaded.filter((q) => q && q.unitId === unitId).length;
    }
    const uMeta = global.EXAM_REGISTRY.getUnitMeta(bankKey, unitId);
    return uMeta && typeof uMeta.count === 'number' ? uMeta.count : 0;
  }

  function getBankUnitsWithCounts(bankKey) {
    const reg = global.EXAM_REGISTRY;
    const parsed = reg.parseBankKey(bankKey);
    const dynamicReady = parsed ? hasDynamicEngine(parsed.subject) : false;
    const units = reg.getBankUnits(bankKey);
    return units.map((u) => {
      const seedCount = getUnitQuestionCount(bankKey, u.id);
      return {
        id: u.id,
        label: u.label,
        period: u.period,
        topicKeys: Array.isArray(u.topicKeys) ? u.topicKeys : [],
        seedCount,
        dynamicReady,
        selectable: dynamicReady || seedCount > 0,
        count: seedCount
      };
    });
  }

  function getSelectableUnitIdsForBank(bankKey, periodFilter) {
    return getBankUnitsWithCounts(bankKey)
      .filter((u) => u.selectable && (!periodFilter || u.period === periodFilter))
      .map((u) => u.id);
  }

  function getSelectedUnitsForBank(bankKey) {
    const selectableIds = getSelectableUnitIdsForBank(bankKey);
    const selectableSet = new Set(selectableIds);
    const saved = appState.unitPrefs[bankKey];
    if (Array.isArray(saved)) {
      return saved.filter((id) => selectableSet.has(id));
    }
    // 尚未設定過此版本卷時，預設勾選全部可用單元
    return selectableIds.slice();
  }

  function setSelectedUnitsForBank(bankKey, unitIds) {
    const selectableSet = new Set(getSelectableUnitIdsForBank(bankKey));
    const cleaned = Array.from(new Set((unitIds || []).filter((id) => selectableSet.has(id))));
    appState.unitPrefs[bankKey] = cleaned;
    safeSetStorage(STORAGE_KEYS.UNIT_PREFS, appState.unitPrefs);
  }

  function sameIdSet(a, b) {
    if (a.length !== b.length) return false;
    const setB = new Set(b);
    return a.every((id) => setB.has(id));
  }

  function formatShortUnitRange(units, selectedSet) {
    const picked = units.filter((u) => selectedSet.has(u.id));
    if (picked.length === 0) return '';

    const shortToken = (u) => {
      const mLesson = u.label.match(/^第\s*(\d+)\s*課/);
      if (mLesson) return { kind: '課', num: mLesson[1], raw: `第 ${mLesson[1]} 課` };
      const mUnit = u.label.match(/^第\s*(\d+)\s*單元/);
      if (mUnit) return { kind: '單元', num: mUnit[1], raw: `第 ${mUnit[1]} 單元` };
      return { kind: 'other', num: null, raw: u.label };
    };

    const tokens = picked.map(shortToken);
    const allLesson = tokens.every((t) => t.kind === '課');
    const allUnit = tokens.every((t) => t.kind === '單元');

    if (picked.length === 1) {
      return picked[0].label;
    }
    if (allLesson) {
      return `第 ${tokens.map((t) => t.num).join('、')} 課`;
    }
    if (allUnit) {
      return `第 ${tokens.map((t) => t.num).join('、')} 單元`;
    }
    return picked.map((u) => u.label).join('、');
  }

  function formatPeriodRangeLabel(units, period) {
    const group = units.filter((u) => u.period === period);
    if (group.length === 0) return '';
    const first = group[0].label;
    const last = group[group.length - 1].label;
    const mLesson1 = first.match(/^第\s*(\d+)\s*課/);
    const mLesson2 = last.match(/^第\s*(\d+)\s*課/);
    if (mLesson1 && mLesson2) return `第 ${mLesson1[1]}～${mLesson2[1]} 課`;
    const mUnit1 = first.match(/^第\s*(\d+)\s*單元/);
    const mUnit2 = last.match(/^第\s*(\d+)\s*單元/);
    if (mUnit1 && mUnit2) return `第 ${mUnit1[1]}～${mUnit2[1]} 單元`;
    return group.length === 1 ? first : `${first}～${last}`;
  }

  function buildSelectionSummary(grade, semester, subject, versionMap, overrideByBank) {
    const info = resolveDispatchBanks(grade, semester, subject, versionMap);
    const cap = info.capability;
    const bankKey = cap.bankKey;
    const units = getBankUnitsWithCounts(bankKey);
    const selectableAll = units.filter((u) => u.selectable).map((u) => u.id);
    const selectableMid = units.filter((u) => u.selectable && u.period === 'midterm').map((u) => u.id);
    const selectableFin = units.filter((u) => u.selectable && u.period === 'final').map((u) => u.id);

    const selected = overrideByBank && Array.isArray(overrideByBank[bankKey])
      ? overrideByBank[bankKey].filter((id) => selectableAll.includes(id))
      : getSelectedUnitsForBank(bankKey);

    const selectedUnitsByBank = { [bankKey]: selected };
    const selectedUnitCount = selected.length;
    const selSet = new Set(selected);

    let selectedSeedCount = 0;
    units.forEach((u) => {
      if (selSet.has(u.id)) selectedSeedCount += u.seedCount;
    });

    const selectedQuestionCount = selectedUnitCount === 0
      ? 0
      : (cap.dynamicReady ? FIXED_EXAM_COUNT : Math.min(FIXED_EXAM_COUNT, selectedSeedCount));

    let preset = 'custom';
    if (selectedUnitCount === 0) {
      preset = 'none';
    } else if (sameIdSet(selected, selectableAll) && selectableAll.length > 0) {
      preset = 'all';
    } else if (sameIdSet(selected, selectableMid) && selectableMid.length > 0) {
      preset = 'midterm';
    } else if (sameIdSet(selected, selectableFin) && selectableFin.length > 0) {
      preset = 'final';
    }

    let scopeSummary = '';
    if (selectedUnitCount === 0) {
      scopeSummary = '尚未選擇單元';
    } else if (preset === 'midterm') {
      scopeSummary = `期中考範圍｜${formatPeriodRangeLabel(units, 'midterm')}`;
    } else if (preset === 'final') {
      scopeSummary = `期末考範圍｜${formatPeriodRangeLabel(units, 'final')}`;
    } else if (preset === 'all') {
      scopeSummary = '全冊範圍｜全部單元';
    } else {
      scopeSummary = `自選範圍（${selectedUnitCount} 單元）｜${formatShortUnitRange(units, selSet)}`;
    }

    return {
      dispatchInfo: info,
      capability: cap,
      bankKey,
      selectedUnitIds: selected,
      selectedUnitsByBank,
      selectedUnitCount,
      selectedSeedCount,
      selectedQuestionCount,
      preset,
      scopeSummary
    };
  }

  function applyQuickUnitFilter(grade, semester, subject, versionMap, mode) {
    const info = resolveDispatchBanks(grade, semester, subject, versionMap);
    const bankKey = info.activeBankKey;
    if (mode === 'clear') {
      setSelectedUnitsForBank(bankKey, []);
    } else if (mode === 'all') {
      setSelectedUnitsForBank(bankKey, getSelectableUnitIdsForBank(bankKey));
    } else if (mode === 'midterm' || mode === 'final') {
      setSelectedUnitsForBank(bankKey, getSelectableUnitIdsForBank(bankKey, mode));
    }
  }

  function createPeriodGroupsElement(bankKey, onChange) {
    const units = getBankUnitsWithCounts(bankKey);
    const selectedSet = new Set(getSelectedUnitsForBank(bankKey));
    const wrap = document.createElement('div');
    wrap.className = 'unit-periods-wrap';

    const periods = [
      { key: 'midterm', title: '📘 期中範圍（前半冊）' },
      { key: 'final', title: '📕 期末範圍（後半冊）' }
    ];

    periods.forEach((pInfo) => {
      const groupUnits = units.filter((u) => u.period === pInfo.key);
      if (groupUnits.length === 0) return;

      const groupSelCount = groupUnits.filter((u) => selectedSet.has(u.id)).length;
      const groupSeedCount = groupUnits.reduce((sum, u) => sum + (selectedSet.has(u.id) ? u.seedCount : 0), 0);
      const isDyn = groupUnits.some((u) => u.dynamicReady);
      const metaText = isDyn
        ? `已選 ${groupSelCount} / ${groupUnits.length} 單元・動態出題`
        : `已選 ${groupSelCount} 單元・共 ${groupSeedCount} 題`;

      const groupEl = document.createElement('div');
      groupEl.className = 'unit-period-group';

      const header = document.createElement('div');
      header.className = 'unit-period-header';
      header.innerHTML = `
        <span class="unit-period-title">${pInfo.title}</span>
        <span class="unit-period-meta">${escapeHtml(metaText)}</span>
      `;
      groupEl.appendChild(header);

      const grid = document.createElement('div');
      grid.className = 'unit-cards-grid';

      groupUnits.forEach((u) => {
        const isDisabled = !u.selectable;
        const isChecked = !isDisabled && selectedSet.has(u.id);

        const btn = document.createElement('button');
        btn.type = 'button';
        btn.className = `unit-check-card${isChecked ? ' checked' : ''}${isDisabled ? ' disabled-empty' : ''}`;
        btn.setAttribute('role', 'checkbox');
        btn.setAttribute('aria-checked', String(isChecked));
        if (isDisabled) {
          btn.disabled = true;
          btn.title = '此單元目前尚無可用題目';
        }

        let pillText = '';
        if (u.dynamicReady) {
          pillText = u.seedCount > 0 ? `⚡ 動態＋${u.seedCount}種子` : '⚡ 動態出題';
        } else if (u.seedCount > 0) {
          pillText = `${u.seedCount} 題`;
        } else {
          pillText = '尚無題目';
        }

        btn.innerHTML = `
          <span class="unit-check-left">
            <span class="unit-checkbox-box" aria-hidden="true">${isChecked ? '✓' : ''}</span>
            <span class="unit-check-label">${escapeHtml(u.label)}</span>
          </span>
          <span class="unit-count-pill">${escapeHtml(pillText)}</span>
        `;

        if (!isDisabled) {
          btn.addEventListener('click', () => {
            const cur = getSelectedUnitsForBank(bankKey);
            const next = cur.includes(u.id)
              ? cur.filter((id) => id !== u.id)
              : cur.concat([u.id]);
            setSelectedUnitsForBank(bankKey, next);
            onChange();
          });
        }

        grid.appendChild(btn);
      });

      groupEl.appendChild(grid);
      wrap.appendChild(groupEl);
    });

    return wrap;
  }

  function renderUnitPicker(containerEl, cfg) {
    const { grade, semester, subject, versionMap, onChange } = cfg;
    const summary = buildSelectionSummary(grade, semester, subject, versionMap);

    containerEl.innerHTML = '';
    if (!summary.capability.canGenerate) {
      return summary;
    }

    const quickBar = document.createElement('div');
    quickBar.className = 'unit-quick-bar';

    const quickDefs = [
      { key: 'midterm', cls: 'quick-midterm', label: '📘 期中考範圍' },
      { key: 'final', cls: 'quick-final', label: '📕 期末考範圍' },
      { key: 'all', cls: 'quick-all', label: '☑️ 全冊全選' },
      { key: 'clear', cls: 'quick-clear', label: '⬜ 清除重選' }
    ];

    quickDefs.forEach((qd) => {
      const btn = document.createElement('button');
      btn.type = 'button';
      const isActive = (qd.key !== 'clear' && summary.preset === qd.key) || (qd.key === 'clear' && summary.preset === 'none');
      btn.className = `unit-quick-btn ${qd.cls}${isActive ? ' active' : ''}`;
      btn.textContent = qd.label;
      btn.addEventListener('click', () => {
        applyQuickUnitFilter(grade, semester, subject, versionMap, qd.key);
        onChange();
      });
      quickBar.appendChild(btn);
    });
    containerEl.appendChild(quickBar);
    containerEl.appendChild(createPeriodGroupsElement(summary.bankKey, onChange));

    return summary;
  }

  // === [SEC-WRONG-BOOK] ===
  /* ==================== 分年級＋學期＋版本 累積錯題本（含動態題快照支援） ==================== */
  function getMistakeStorageKey(grade, semester, publisher) {
    return `${STORAGE_KEYS.MISTAKES_PREFIX}g${grade}_s${semester}_${publisher}`;
  }

  function getMistakeBook(grade, semester, publisher) {
    return safeGetStorage(getMistakeStorageKey(grade, semester, publisher), {});
  }

  function saveMistakeBook(grade, semester, publisher, book) {
    safeSetStorage(getMistakeStorageKey(grade, semester, publisher), book);
  }

  function addMistake(q) {
    if (!q || !q.id || !q.publisher) return;
    const reg = global.EXAM_REGISTRY;
    const bankKey = reg.makeBankKey(q.grade, q.semester, q.subject, q.publisher);
    const book = getMistakeBook(q.grade, q.semester, q.publisher);
    const prev = book[q.id];
    const entry = {
      id: q.id,
      bankKey,
      grade: q.grade,
      semester: q.semester,
      subject: q.subject,
      publisher: q.publisher,
      unit: q.unit || '',
      stemPreview: String(q.q || '').slice(0, 80),
      wrongCount: prev ? (prev.wrongCount || 1) + 1 : 1,
      lastWrongAt: Date.now()
    };
    // 動態題目無靜態檔可回查，保存題目快照以支援離線錯題重考
    if (q.isDynamic || !reg.AVAILABLE_BANKS[bankKey]) {
      entry.questionSnapshot = q;
    }
    book[q.id] = entry;
    saveMistakeBook(q.grade, q.semester, q.publisher, book);
  }

  function removeMistake(q) {
    if (!q || !q.id || !q.publisher) return;
    const book = getMistakeBook(q.grade, q.semester, q.publisher);
    if (book[q.id]) {
      delete book[q.id];
      saveMistakeBook(q.grade, q.semester, q.publisher, book);
    }
  }

  function getAllMistakeEntriesForScope(grade, semester, publisherFilter) {
    const reg = global.EXAM_REGISTRY;
    const pubs = publisherFilter && publisherFilter !== 'all' ? [publisherFilter] : reg.publisherOrder;
    const entries = [];
    pubs.forEach((pub) => {
      const book = getMistakeBook(grade, semester, pub);
      Object.values(book).forEach((entry) => {
        if (entry && entry.id && (entry.questionSnapshot || reg.AVAILABLE_BANKS[entry.bankKey])) {
          entries.push(entry);
        }
      });
    });
    entries.sort((a, b) => (b.lastWrongAt || 0) - (a.lastWrongAt || 0));
    return entries;
  }

  // === [SEC-TTS] ===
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
        fallbackEl.textContent = `此裝置不支援離線語音朗讀，請參考文字提示：${text}`;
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

  // === [SEC-CANVAS] ===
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
    $('viewChildPick').classList.toggle('hidden', viewName !== 'pick');
    $('viewExam').classList.toggle('hidden', viewName !== 'exam');
    $('viewResult').classList.toggle('hidden', viewName !== 'result');
    $('viewMistakes').classList.toggle('hidden', viewName !== 'mistakes');
    $('examBottomBar').classList.toggle('hidden', viewName !== 'exam');

    const isLocked = Boolean(
      viewName === 'pick' ||
      (viewName === 'exam' && appState.session && appState.session.locked) ||
      (viewName === 'result' && appState.result && appState.result.locked)
    );

    const lockBadge = $('lockBadge');
    lockBadge.classList.toggle('hidden', !isLocked);
    if (viewName === 'pick') {
      lockBadge.textContent = '🎯 孩子自選範圍';
      lockBadge.title = '已鎖定年級、科目與版本，請直接打勾這次要考的單元';
    } else {
      lockBadge.textContent = '🔒 鎖定作答';
      lockBadge.title = '鎖定作答模式：交卷前隱藏回首頁與版本切換';
    }

    // pick=1 與 lock=1 期間隱藏回首頁與版本切換入口
    const showHomeBtn = viewName === 'mistakes' || (viewName === 'exam' && !isLocked) || (viewName === 'result' && !isLocked);
    $('btnHome').classList.toggle('hidden', !showHomeBtn);
    $('btnViewMode').classList.toggle('hidden', viewName !== 'exam');

    if (viewName === 'home') {
      $('topBarTitle').textContent = '南陽國小多元題型平板測驗系統';
      $('topBarSub').textContent = `${global.EXAM_REGISTRY.schoolName}・自由切換康軒／翰林／南一版本`;
      renderHomeView();
    } else if (viewName === 'pick' && appState.pickContext) {
      const p = appState.pickContext;
      const gsLabel = getGradeSemLabel(p.grade, p.semester);
      if (p.subject === 'all') {
        $('topBarTitle').textContent = `${gsLabel}・五科綜合（自選範圍）`;
        $('topBarSub').textContent = formatVersionSummary('all', p.versionMap);
      } else {
        const pubLabel = getPublisherName(p.versionMap[p.subject], true);
        $('topBarTitle').textContent = `${gsLabel}・${getSubjectName(p.subject)}（${pubLabel}）`;
        $('topBarSub').textContent = '請打勾這次要複習的單元範圍';
      }
      renderChildPickView();
    } else if (viewName === 'exam' && appState.session) {
      const s = appState.session;
      const gsLabel = getGradeSemLabel(s.grade, s.semester);
      if (s.subject === 'all') {
        $('topBarTitle').textContent = `${gsLabel}・五科綜合（已依指定版本出題）`;
        $('topBarSub').textContent = s.scopeSummary
          ? `${s.scopeSummary}｜${s.versionSummary}`
          : s.versionSummary;
      } else {
        const pubLabel = getPublisherName(s.versionMap[s.subject], true);
        $('topBarTitle').textContent = `${gsLabel}・${getSubjectName(s.subject)}（${pubLabel}）`;
        $('topBarSub').textContent = s.mistakeMode
          ? '錯題加強重考卷'
          : (s.scopeSummary || `${global.EXAM_REGISTRY.schoolName} 嚴格對齊範圍測驗`);
      }
    } else if (viewName === 'result' && appState.result) {
      const r = appState.result;
      const gsLabel = getGradeSemLabel(r.grade, r.semester);
      $('topBarTitle').textContent = `成績單與家長複核 — ${gsLabel}・${getSubjectName(r.subject)}`;
      $('topBarSub').textContent = r.scopeSummary
        ? `${r.scopeSummary}｜${r.versionSummary}`
        : r.versionSummary;
    } else if (viewName === 'mistakes') {
      const d = appState.dispatcher;
      $('topBarTitle').textContent = `分版本累積錯題本 — ${getGradeSemLabel(d.grade, d.semester)}`;
      $('topBarSub').textContent = '依年級＋學期＋版本分開記錄・重考答對自動移出';
    }

    global.scrollTo({ top: 0, behavior: 'auto' });
  }

  // === [SEC-SEMESTER-LOCK] ===
  // === [SEC-SETUP] ===
  /* ==================== 首頁：四步驟單科動態出題與雙模式派卷器 ==================== */
  function syncLockedSemester() {
    const info = global.EXAM_REGISTRY.getLockedSemesterInfo(new Date());
    appState.lockedSemInfo = info;
    appState.dispatcher.semester = info.semester;
    appState.dispatcher.count = FIXED_EXAM_COUNT;
    return info;
  }

  function encodeUnitsParam(summary) {
    const ids = (summary && Array.isArray(summary.selectedUnitIds)) ? summary.selectedUnitIds : [];
    return ids.join(',');
  }

  function buildShareUrl(mode) {
    const d = appState.dispatcher;
    const semInfo = syncLockedSemester();
    const vMap = getVersionMapFor(d.grade, semInfo.semester);
    const shareMode = mode || appState.sharePreviewMode || 'pick';
    const base = `${global.location.origin}${global.location.pathname}`;
    const params = new URLSearchParams();
    params.set('g', String(d.grade));
    params.set('sem', String(semInfo.semester));
    params.set('s', d.subject);
    params.set('v', vMap[d.subject]);
    params.set('n', String(FIXED_EXAM_COUNT));
    params.set('shuffle', d.shuffle ? '1' : '0');

    if (shareMode === 'pick') {
      params.set('pick', '1');
    } else {
      const summary = buildSelectionSummary(d.grade, semInfo.semester, d.subject, vMap);
      if (summary.preset === 'midterm' || summary.preset === 'final') {
        params.set('period', summary.preset);
      } else if (summary.preset === 'custom') {
        const unitsStr = encodeUnitsParam(summary);
        if (unitsStr) params.set('units', unitsStr);
      }
      params.set('lock', '1');
    }

    return `${base}?${params.toString()}`;
  }

  function updateSharePreviewUI() {
    const isPick = appState.sharePreviewMode !== 'lock';
    $('btnPreviewPickMode').classList.toggle('selected', isPick);
    $('btnPreviewPickMode').setAttribute('aria-selected', String(isPick));
    $('btnPreviewLockMode').classList.toggle('selected', !isPick);
    $('btnPreviewLockMode').setAttribute('aria-selected', String(!isPick));

    $('shareUrlLabel').textContent = isPick
      ? '🔗 模式 A｜孩子自選範圍連結（鎖定年級／當下學期與版本，由孩子打勾選單元再開考）'
      : '🔒 模式 B｜家長鎖定範圍連結（點開直接進入目前勾選之單元考卷，無須再勾選）';
    $('shareUrlPreview').textContent = buildShareUrl(isPick ? 'pick' : 'lock');
  }

  function saveDispatcherPrefs() {
    safeSetStorage(STORAGE_KEYS.PREFS, {
      grade: appState.dispatcher.grade,
      subject: appState.dispatcher.subject,
      shuffle: appState.dispatcher.shuffle
    });
  }

  function renderHomeView() {
    const reg = global.EXAM_REGISTRY;
    const semInfo = syncLockedSemester();
    const d = appState.dispatcher;
    if (!reg.subjects[d.subject]) {
      d.subject = 'math';
    }
    const vMap = getVersionMapFor(d.grade, semInfo.semester);

    // 總統計（來自 AVAILABLE_BANKS 靜態種子庫）
    const bankEntries = Object.values(reg.AVAILABLE_BANKS);
    const totalQuestions = bankEntries.reduce((sum, b) => sum + (b.count || 0), 0);
    $('statTotalBanks').textContent = String(bankEntries.length);
    $('statTotalQuestions').textContent = String(totalQuestions);

    // 未完成作答續寫提示
    const savedSession = safeGetStorage(STORAGE_KEYS.ACTIVE_SESSION, null);
    if (savedSession && Array.isArray(savedSession.questionIds) && savedSession.questionIds.length > 0) {
      const answeredCount = countAnsweredInSessionRaw(savedSession);
      const gsText = getGradeSemLabel(savedSession.grade, savedSession.semester || 1);
      const scopePart = savedSession.scopeSummary ? `・${savedSession.scopeSummary}` : '';
      $('resumeBannerDesc').textContent =
        `${gsText}・${getSubjectName(savedSession.subject)}（${savedSession.versionSummary || ''}${scopePart}），已作答 ${answeredCount} / ${savedSession.questionIds.length} 題，所有選項與手寫算式皆已保留。`;
      $('resumeBanner').classList.remove('hidden');
    } else {
      $('resumeBanner').classList.add('hidden');
    }

    // 步驟 1｜單選年級（g3～g6）
    const gradeEl = $('gradeSelector');
    gradeEl.innerHTML = '';
    reg.gradeOrder.forEach((g) => {
      const cfg = reg.grades[g];
      const btn = document.createElement('button');
      btn.type = 'button';
      btn.className = `grade-card-btn${d.grade === g ? ' selected' : ''}`;
      btn.setAttribute('role', 'radio');
      btn.setAttribute('aria-checked', String(d.grade === g));
      btn.innerHTML = `<strong>${escapeHtml(cfg.label)}</strong><span>${escapeHtml(cfg.id.toUpperCase())}</span>`;
      btn.addEventListener('click', () => {
        d.grade = g;
        saveDispatcherPrefs();
        renderHomeView();
      });
      gradeEl.appendChild(btn);
    });

    // 步驟 2｜依當時系統時間強制鎖定上下學期（無手動切換按鈕）
    $('semesterLockBadge').textContent = `🔒 ${semInfo.label}（${semInfo.id.toUpperCase()}）`;
    $('semesterDateText').textContent = `目前日期：${semInfo.dateText}`;
    $('semesterRuleHint').textContent = `${semInfo.rangeText}｜不開放手動切學期，杜絕跨學期超綱`;

    // 步驟 3｜單獨選擇科別（國／數／自／社／英，移除五科混考）
    const subjEl = $('subjectSelector');
    subjEl.innerHTML = '';
    reg.subjectOrder.forEach((subjKey) => {
      const subjInfo = reg.subjects[subjKey];
      const pub = vMap[subjKey];
      const cap = resolveSubjectCapability(d.grade, semInfo.semester, subjKey, pub);

      let badgeText = '';
      if (cap.dynamicReady) {
        badgeText = '⚡ 即時生成 100 題';
      } else if (cap.staticCount > 0) {
        badgeText = `✅ 種子 ${cap.staticCount} 題`;
      } else {
        badgeText = '尚無題庫';
      }
      const verText = `${getPublisherName(pub, true)}${cap.dynamicReady && cap.staticCount > 0 ? `（含${cap.staticCount}種子）` : ''}`;

      const btn = document.createElement('button');
      btn.type = 'button';
      btn.className = `subject-card-btn${d.subject === subjKey ? ' selected' : ''}${cap.dynamicReady ? ' dynamic-ready' : ''}${!cap.canGenerate ? ' unavailable' : ''}`;
      btn.setAttribute('role', 'radio');
      btn.setAttribute('aria-checked', String(d.subject === subjKey));
      btn.innerHTML = `
        <div class="subject-card-top">
          <span class="subject-card-name">${subjInfo.icon} ${escapeHtml(subjInfo.name)}</span>
          <span class="subject-card-count">${escapeHtml(badgeText)}</span>
        </div>
        <span class="subject-card-ver">${escapeHtml(verText)}</span>
      `;
      btn.addEventListener('click', () => {
        d.subject = subjKey;
        saveDispatcherPrefs();
        renderHomeView();
      });
      subjEl.appendChild(btn);
    });

    // 所選科目的出版社版本自由切換列（康軒／翰林／南一）
    const activeSubjInfo = reg.subjects[d.subject];
    const activePub = vMap[d.subject];
    const activeCap = resolveSubjectCapability(d.grade, semInfo.semester, d.subject, activePub);

    $('activePubSubjectLabel').textContent = `${activeSubjInfo.icon} ${activeSubjInfo.name}（${getGradeSemLabel(d.grade, semInfo.semester)}）版本切換`;
    const statusBadgeEl = $('activePubStatusBadge');
    if (activeCap.dynamicReady) {
      statusBadgeEl.className = 'version-status-pill dynamic';
      statusBadgeEl.textContent = activeCap.staticCount > 0
        ? `⚡ 即時生成 100 題（優先抽 ${activeCap.staticCount} 題靜態種子）`
        : '⚡ 即時生成 100 題';
    } else if (activeCap.staticCount > 0) {
      statusBadgeEl.className = 'version-status-pill ready';
      statusBadgeEl.textContent = `✅ 靜態種子題庫 ${activeCap.staticCount} 題`;
    } else {
      statusBadgeEl.className = 'version-status-pill pending';
      statusBadgeEl.textContent = '⚠️ 此版本尚無可用題庫';
    }

    const pubBtnsEl = $('activePublisherButtons');
    pubBtnsEl.innerHTML = '';
    reg.publisherOrder.forEach((pubId) => {
      const pubInfo = reg.publishers[pubId];
      const pubCap = resolveSubjectCapability(d.grade, semInfo.semester, d.subject, pubId);
      const btn = document.createElement('button');
      btn.type = 'button';
      btn.className = `pub-btn${activePub === pubId ? ' selected' : ''}`;
      btn.setAttribute('role', 'radio');
      btn.setAttribute('aria-checked', String(activePub === pubId));
      btn.innerHTML = `<i class="pub-dot ${pubCap.canGenerate ? 'has-bank' : 'no-bank'}" aria-hidden="true"></i>${escapeHtml(pubInfo.name)}`;
      btn.addEventListener('click', () => {
        setSubjectVersionPref(d.grade, semInfo.semester, d.subject, pubId);
        renderHomeView();
        showToast(
          pubCap.dynamicReady
            ? `已切換 ${activeSubjInfo.name} 為「${pubInfo.label}」（⚡ 即時生成 100 題）`
            : (pubCap.staticCount > 0
                ? `已切換 ${activeSubjInfo.name} 為「${pubInfo.label}」（靜態種子 ${pubCap.staticCount} 題）`
                : `已切換 ${activeSubjInfo.name} 為「${pubInfo.label}」`)
        );
      });
      pubBtnsEl.appendChild(btn);
    });

    // 版本可用狀態友善提示（嚴禁偷換他版）
    const alertEl = $('dispatchStatusAlert');
    if (!activeCap.canGenerate) {
      alertEl.className = 'dispatch-alert';
      alertEl.textContent =
        `⚠️ ${getGradeSemLabel(d.grade, semInfo.semester)}「${activeSubjInfo.name}（${getPublisherName(activePub, true)}）」出題引擎未載入，請重新整理頁面後再試；系統絕不以他版替代。`;
      alertEl.classList.remove('hidden');
    } else if (!activeCap.dynamicReady && activeCap.staticCount < FIXED_EXAM_COUNT) {
      alertEl.className = 'dispatch-alert alert-info';
      alertEl.textContent = `ℹ️ 本版本目前共有 ${activeCap.staticCount} 題靜態種子題，本次將以所勾選範圍內之種子題全數出題。`;
      alertEl.classList.remove('hidden');
    } else {
      alertEl.classList.add('hidden');
    }

    // 步驟 4｜勾選單元並固定生成 100 題
    const pickerSection = $('homeUnitPickerSection');
    const guardAlert = $('homeUnitGuardAlert');
    const subjectRatioHints = {
      chinese: '填充／字音字形 35／單選 30／句序重組 15／配合 10／造句簡答 10',
      math: '是非 15／單選 25／填充 25／手寫算式應用 35',
      science: '是非 20／單選 30／複選 20／配合 15／填充 10／情境簡答 5',
      social: '是非 20／單選 35／複選 15／配合 15／排序時間軸 10／情境簡答 5',
      english: '單選 30／拼字填充 25／配合 20／句序重組 20／是非 5（含 TTS 朗讀 ≥ 25 題）'
    };
    let unitSummary;
    if (activeCap.canGenerate) {
      pickerSection.classList.remove('hidden');
      const ratioDesc = subjectRatioHints[d.subject] || '多元複合題型';
      $('unitPickerHint').textContent = activeCap.dynamicReady
        ? `點整張卡片即可打勾並自動記憶；不論勾選 1 個或多個單元，皆固定生成 100 題防重複多元題型（${ratioDesc}）。`
        : '點整張卡片即可打勾並自動記憶；系統優先抽取未做過的靜態種子題，並隨機重排選項順序。';

      unitSummary = renderUnitPicker($('homeUnitPickerContainer'), {
        grade: d.grade,
        semester: semInfo.semester,
        subject: d.subject,
        versionMap: vMap,
        onChange: () => renderHomeView()
      });

      if (unitSummary.selectedQuestionCount === 0) {
        guardAlert.textContent = '⚠️ 尚未勾選任何可用單元，請點擊上方「期中考／期末考／全冊全選」或勾選任一單元卡片。';
        guardAlert.classList.remove('hidden');
      } else {
        guardAlert.classList.add('hidden');
      }
    } else {
      pickerSection.classList.add('hidden');
      guardAlert.classList.add('hidden');
      unitSummary = buildSelectionSummary(d.grade, semInfo.semester, d.subject, vMap);
    }

    // 出題選項與防重複計數
    $('chkShuffle').checked = Boolean(d.shuffle);
    const seenCount = global.EXAM_GENERATOR ? global.EXAM_GENERATOR.getSeenHashCount() : 0;
    $('seenHashCountLabel').textContent = `已記錄 ${seenCount} 筆近期出題指紋（滾動上限 3,000 筆，不影響錯題本）`;
    $('btnResetSeenHashes').disabled = seenCount === 0;

    updateSharePreviewUI();

    const canStartNow = activeCap.canGenerate && unitSummary.selectedQuestionCount > 0;
    $('btnStartNow').disabled = !canStartNow;
    if (!activeCap.canGenerate) {
      $('btnStartNow').textContent = '⚠️ 此科出題引擎未載入，請重新整理';
    } else if (unitSummary.selectedQuestionCount === 0) {
      $('btnStartNow').textContent = '⚠️ 請先勾選至少 1 個單元';
    } else if (activeCap.dynamicReady) {
      $('btnStartNow').textContent = `🚀 生成 ${FIXED_EXAM_COUNT} 題測驗卷並開始作答（已選 ${unitSummary.selectedUnitCount} 單元）`;
    } else {
      $('btnStartNow').textContent = `🚀 開始作答（已選 ${unitSummary.selectedUnitCount} 單元，共 ${unitSummary.selectedQuestionCount} 題）`;
    }

    $('btnSharePick').disabled = !activeCap.canGenerate;
    $('btnShareLock').disabled = !canStartNow;
    $('btnCopyLink').disabled = appState.sharePreviewMode === 'lock' ? !canStartNow : !activeCap.canGenerate;

    // 錯題本與歷史摘要
    renderHomeMistakeSummary(d.grade, semInfo.semester, vMap);
    renderHomeHistory();
  }

  /* ==================== 畫面一Ｂ：孩子自選範圍專頁（模式 A：pick=1） ==================== */
  function renderChildPickView() {
    const p = appState.pickContext;
    if (!p) return;

    const gsLabel = getGradeSemLabel(p.grade, p.semester);
    const pubLabel = getPublisherName(p.versionMap[p.subject], true);
    const cap = resolveSubjectCapability(p.grade, p.semester, p.subject, p.versionMap[p.subject]);

    $('childPickTitle').textContent = `${gsLabel}・${getSubjectName(p.subject)}（${pubLabel}）`;
    $('childPickVersionDetail').classList.add('hidden');
    $('childPickLimitHint').textContent = cap.dynamicReady
      ? `點整張卡片即可打勾，自動記憶勾選範圍｜開考後將固定生成 ${FIXED_EXAM_COUNT} 題防重複測驗卷。`
      : '點整張卡片即可打勾，自動記憶勾選範圍｜開考後將抽出所選範圍內題目並重排選項。';

    const summary = renderUnitPicker($('childPickUnitContainer'), {
      grade: p.grade,
      semester: p.semester,
      subject: p.subject,
      versionMap: p.versionMap,
      onChange: () => renderChildPickView()
    });

    const selectedAvail = summary.selectedQuestionCount;
    const guardEl = $('childPickGuardAlert');
    const startBtn = $('btnChildPickStart');

    if (selectedAvail === 0) {
      guardEl.textContent = '⚠️ 請至少勾選 1 個可用單元（或點擊上方期中／期末／全冊全選按鈕），才能開始作答喔！';
      guardEl.classList.remove('hidden');
      startBtn.disabled = true;
      startBtn.textContent = '⚠️ 請先勾選至少 1 個單元';
    } else {
      guardEl.classList.add('hidden');
      startBtn.disabled = false;
      startBtn.textContent = `🚀 開始作答（已選 ${summary.selectedUnitCount} 單元，共 ${selectedAvail} 題）`;
    }
  }

  function renderHomeMistakeSummary(grade, semester, vMap) {
    const reg = global.EXAM_REGISTRY;
    const allEntries = getAllMistakeEntriesForScope(grade, semester, 'all');
    // 篩選符合目前各科所選版本的錯題數，同時於總覽呈現全部版本分布
    const currentVerEntries = allEntries.filter((e) => vMap[e.subject] === e.publisher);

    $('mistakeScopeLabel').textContent = getGradeSemLabel(grade, semester);
    $('mistakeCountBadge').textContent = `${allEntries.length} 題`;

    const pillsEl = $('mistakeSubjectPills');
    pillsEl.innerHTML = '';

    if (allEntries.length === 0) {
      pillsEl.innerHTML = '<span class="empty-hint">目前本學期沒有待訂正錯題，表現很棒！</span>';
      $('btnPracticeMistakes').disabled = true;
    } else {
      const grouped = {};
      allEntries.forEach((e) => {
        const k = `${e.subject}|${e.publisher}`;
        grouped[k] = (grouped[k] || 0) + 1;
      });
      Object.keys(grouped).forEach((k) => {
        const [subj, pub] = k.split('|');
        const subjInfo = reg.subjects[subj];
        const span = document.createElement('span');
        span.className = 'badge badge-neutral';
        span.textContent = `${subjInfo.icon} ${subjInfo.name}(${getPublisherName(pub, false)}) ${grouped[k]} 題`;
        pillsEl.appendChild(span);
      });
      $('btnPracticeMistakes').disabled = false;
      $('btnPracticeMistakes').textContent = currentVerEntries.length > 0 && currentVerEntries.length < allEntries.length
        ? `🔁 重考目前版本錯題（${currentVerEntries.length} 題）`
        : `🔁 只重考錯題（${allEntries.length} 題）`;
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
      const gsText = getGradeSemLabel(item.grade, item.semester || 1);
      const scopePart = item.scopeSummary ? `｜${item.scopeSummary}` : '';
      row.innerHTML = `
        <div>
          <strong>${escapeHtml(gsText)}・${escapeHtml(getSubjectName(item.subject))}</strong>
          <div class="history-meta">${escapeHtml(item.versionSummary || '')}${escapeHtml(scopePart)}｜${escapeHtml(formatDateTime(item.at))}・共 ${item.totalCount} 題 ${pendingTag}</div>
        </div>
        <div class="history-score">${item.earned} / ${item.max} 分</div>
      `;
      listEl.appendChild(row);
    });
  }

  // === [SEC-EXAM-FLOW] ===
  /* ==================== 啟動測驗與作答初始化 ==================== */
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

  // 未載入題庫檔前在首頁估算已作答題數用
  function countAnsweredInSessionRaw(session) {
    if (!session || !Array.isArray(session.questionIds)) return 0;
    let count = 0;
    session.questionIds.forEach((id) => {
      const q = appState.questionMap.get(id);
      if (q) {
        if (isQuestionAnswered(q, session.answers[id])) count += 1;
        return;
      }
      const a = session.answers && session.answers[id];
      if (typeof a === 'number' || typeof a === 'boolean') count += 1;
      else if (Array.isArray(a) && a.length > 0 && a.every((v) => v !== null && String(v).trim() !== '')) count += 1;
      else if (a && typeof a === 'object') {
        if (String(a.finalAns || '').trim() !== '' || String(a.text || '').trim() !== '' || (Array.isArray(a.strokes) && a.strokes.length > 0)) {
          count += 1;
        }
      }
    });
    return count;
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

  function restoreQuestionSnapshots(snapshots) {
    if (!snapshots || typeof snapshots !== 'object') return;
    Object.values(snapshots).forEach((q) => {
      if (q && q.id) {
        appState.questionMap.set(q.id, q);
      }
    });
  }

  async function startNewExam(opts) {
    const reg = global.EXAM_REGISTRY;
    const grade = Number(opts.grade) || 5;
    const semester = Number(opts.semester) || reg.getCurrentLockedSemester(new Date());
    const subject = opts.subject || 'math';
    const versionMap = opts.versionMap || getVersionMapFor(grade, semester);
    const shuffle = opts.shuffle !== false;
    const locked = Boolean(opts.locked);
    const mistakeMode = Boolean(opts.mistakeMode);
    const fromPickMode = Boolean(opts.fromPickMode);

    let bankKeys = Array.isArray(opts.bankKeys) ? opts.bankKeys.slice() : [];
    let pool = [];

    if (mistakeMode) {
      // 錯題重考模式：同時支援靜態題庫錯題與動態題目快照
      const staticKeysToLoad = bankKeys.filter((k) => Boolean(reg.AVAILABLE_BANKS[k]));
      let loadedStatic = [];
      try {
        if (staticKeysToLoad.length > 0) {
          loadedStatic = await loadBanks(staticKeysToLoad);
        }
      } catch (err) {
        showToast(`❌ ${err.message || '題庫載入失敗'}`);
        return;
      }

      const byId = new Map();
      loadedStatic.forEach((q) => {
        if (q && q.id) byId.set(q.id, q);
      });
      if (Array.isArray(opts.customQuestions)) {
        opts.customQuestions.forEach((q) => {
          if (q && q.id) byId.set(q.id, q);
        });
      }
      if (Array.isArray(opts.customIds) && opts.customIds.length > 0) {
        opts.customIds.forEach((id) => {
          const found = byId.get(id) || appState.questionMap.get(id);
          if (found) {
            pool.push(
              global.EXAM_GENERATOR
                ? global.EXAM_GENERATOR.shuffleQuestionOptions(found)
                : found
            );
          }
        });
      }
      if (shuffle && pool.length > 1) {
        pool = shuffleArray(pool);
      }
    } else {
      const pub = versionMap[subject] || getDefaultVersionsFor(grade, semester)[subject];
      const cap = resolveSubjectCapability(grade, semester, subject, pub);
      if (!cap.canGenerate) {
        showToast('⚠️ 此科出題引擎未載入，請重新整理頁面後再試');
        return;
      }
      bankKeys = cap.hasStatic ? [cap.bankKey] : [];

      let staticSeeds = [];
      if (bankKeys.length > 0) {
        try {
          staticSeeds = await loadBanks(bankKeys);
        } catch (err) {
          showToast(`❌ ${err.message || '題庫載入失敗'}`);
          return;
        }
      }

      const selectedUnitIds = (opts.selectedUnitsByBank && Array.isArray(opts.selectedUnitsByBank[cap.bankKey]))
        ? opts.selectedUnitsByBank[cap.bankKey]
        : getSelectedUnitsForBank(cap.bankKey);

      if (selectedUnitIds.length === 0) {
        showToast('⚠️ 請至少勾選 1 個可用單元才能開始測驗');
        return;
      }

      showLoading(`正在組裝 ${cap.expectedCount} 題防重複測驗卷…`);
      let genRes;
      try {
        genRes = global.EXAM_GENERATOR.generateExamPaper({
          grade,
          semester,
          subject,
          publisher: pub,
          selectedUnitIds,
          targetCount: FIXED_EXAM_COUNT,
          staticSeeds,
          shuffle,
          recordSeen: true
        });
      } finally {
        hideLoading();
      }

      if (!genRes || !Array.isArray(genRes.questions) || genRes.questions.length === 0) {
        showToast(genRes && genRes.message ? genRes.message : '⚠️ 目前勾選範圍內無法產出題目');
        return;
      }

      pool = genRes.questions;
      if (genRes.dynamicCount > 0) {
        showToast(`⚡ 已生成 ${pool.length} 題防重複試卷（種子 ${genRes.seedCount} 題＋動態 ${genRes.dynamicCount} 題）`, 2600);
      } else if (genRes.reusedSeenCount > 0) {
        showToast(`📘 已抽出 ${pool.length} 題（選項已重新隨機洗牌）`, 2200);
      }
    }

    if (pool.length === 0) {
      showToast('⚠️ 目前範圍內沒有可用題目');
      return;
    }

    const answers = {};
    const questionSnapshots = {};
    pool.forEach((q) => {
      appState.questionMap.set(q.id, q);
      questionSnapshots[q.id] = q;
      answers[q.id] = createDefaultAnswer(q);
    });

    const includedSubjs = Array.from(new Set(pool.map((q) => q.subject)));
    const versionSummary = opts.versionSummary || formatVersionSummary(subject, versionMap, includedSubjs);
    const scopeSummary = opts.scopeSummary || (mistakeMode ? '錯題重考範圍' : '');

    appState.matchPick = {};
    appState.session = {
      startedAt: Date.now(),
      grade,
      semester,
      subject,
      versionMap,
      includedSubjects: includedSubjs,
      versionSummary,
      scopeSummary,
      selectedUnitsByBank: opts.selectedUnitsByBank || null,
      bankKeys,
      locked,
      fromPickMode,
      mistakeMode,
      viewMode: 'single',
      currentIndex: 0,
      dispatchSig: opts.dispatchSig || null,
      questionIds: pool.map((q) => q.id),
      questionSnapshots,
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

  /* ==================== 測驗作答畫面（100% 防偷看：嚴禁渲染解答與詳解） ==================== */
  function renderExamView() {
    const session = appState.session;
    if (!session) return;

    const gsLabel = getGradeSemLabel(session.grade, session.semester);
    $('examSubjectBadge').textContent = `${gsLabel}・${getSubjectName(session.subject)}`;
    $('examVersionBadge').textContent = session.subject === 'all'
      ? '已依指定版本出題'
      : getPublisherName(session.versionMap[session.subject], true);

    const scopeBadge = $('examScopeBadge');
    if (session.scopeSummary) {
      scopeBadge.textContent = `📌 ${session.scopeSummary}`;
      scopeBadge.classList.remove('hidden');
    } else {
      scopeBadge.classList.add('hidden');
    }

    $('examMistakeModeBadge').classList.toggle('hidden', !session.mistakeMode);

    const detailBar = $('examVersionDetailBar');
    if (session.subject === 'all' && Array.isArray(session.includedSubjects) && session.includedSubjects.length > 0) {
      const reg = global.EXAM_REGISTRY;
      detailBar.innerHTML = '<strong>本次各科版本：</strong>' + session.includedSubjects.map((s) => {
        const subjInfo = reg.subjects[s];
        return `<span class="badge badge-neutral">${subjInfo.icon} ${escapeHtml(subjInfo.name)}：${escapeHtml(getPublisherName(session.versionMap[s], true))}</span>`;
      }).join('');
      detailBar.classList.remove('hidden');
    } else {
      detailBar.classList.add('hidden');
    }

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

  // === [SEC-QUESTION-RENDER] ===
  function createExamQuestionCard(q, index, total) {
    const session = appState.session;
    const typeLabel = global.EXAM_REGISTRY.questionTypeLabels[q.type] || q.type;
    const subjName = getSubjectName(q.subject);
    const pubLabel = getPublisherName(q.publisher, true);

    const card = document.createElement('article');
    card.className = 'question-card';
    card.id = `q-card-${index}`;

    const header = document.createElement('div');
    header.className = 'question-card-header';
    header.innerHTML = `
      <div class="q-header-left">
        <span class="q-num-badge">第 ${index + 1} / ${total} 題</span>
        <span class="badge badge-primary">${escapeHtml(typeLabel)}</span>
        <span class="badge badge-neutral">${escapeHtml(subjName)}（${escapeHtml(pubLabel)}）・${escapeHtml(q.unit)}</span>
      </div>
      <span class="q-points">配分 ${q.points || 10} 分</span>
    `;
    card.appendChild(header);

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

  /* ---------- 8 種題型互動渲染 ---------- */
  function renderSingleInput(container, q, currentAns, onUpdate) {
    const list = document.createElement('div');
    list.className = 'options-list';
    q.options.forEach((optText, idx) => {
      const btn = document.createElement('button');
      btn.type = 'button';
      btn.className = `option-btn${currentAns === idx ? ' selected' : ''}`;
      btn.innerHTML = `<span class="option-key">${LETTERS[idx] || idx + 1}</span><span>${escapeHtml(optText)}</span>`;
      btn.addEventListener('click', () => onUpdate(idx, true));
      list.appendChild(btn);
    });
    container.appendChild(list);
  }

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
          const next = pairs.map((r) => (r === pick.idx ? null : r));
          next[lIdx] = pick.idx;
          delete appState.matchPick[q.id];
          onUpdate(next, true);
        } else if (isPicked) {
          delete appState.matchPick[q.id];
          onUpdate(pairs, true);
        } else if (pairedRightIdx !== null && !pick) {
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

  // === [SEC-GRADING] ===
  /* ==================== 自動批改核心引擎 ==================== */
  // 數學科合法中英文單位後綴（依長度由長到短排序，避免短詞搶先截斷）
  const MATH_UNIT_SUFFIXES = [
    '平方公分', '平方公尺', '立方公分', '立方公尺', '條對稱軸',
    '公里/時', '公尺/秒', '公尺/分', '個頂點', '對稱軸', 'c.c.', 'km/h', 'm/s',
    '公分', '公尺', '毫米', '公里', '公克', '公斤', '公升', '毫升', '公頃', '公畝', '公噸',
    '小時', '分鐘', '個面', '條邊', '頂點', '個角', '條線', '萬人',
    'cm²', 'cm2', 'cm³', 'cm3', 'm²', 'm2', 'm³', 'm3', 'cm', 'mm', 'km', 'kg', 'ml', 'dl', 'cc', 'ha',
    '個', '面', '條', '邊', '角', '線', '元', '人', '位', '顆', '枝', '支', '根',
    '本', '張', '片', '塊', '度', '時', '分', '秒', '倍', '段', '日', '天',
    '盒', '袋', '瓶', '包', '隻', '臺', '台', '輛', '間', '排', '組', '箱',
    '桶', '杯', '碗', '盤', '份', '次', '圈', '步', '歲', '年', '月', '週', '周',
    'm', 'g', 'l', 't', '°'
  ].sort((a, b) => b.length - a.length);

  // 常見作答開頭贅字（如「答：」、「共」、「約」）
  const MATH_LEADING_PREFIX_RE = /^(?:答案\s*[:：]?|答\s*[:：]|答(?=\s*[\d\-共約一總大])|一共|總共|大約|共|約)\s*/;

  function gcdBigInt(a, b) {
    let x = a < 0n ? -a : a;
    let y = b < 0n ? -b : b;
    while (y !== 0n) {
      const t = x % y;
      x = y;
      y = t;
    }
    return x === 0n ? 1n : x;
  }

  function buildMathRational(neg, num, den) {
    if (den === 0n) return null;
    if (num === 0n) return { key: '0/1', display: '0' };
    const g = gcdBigInt(num, den);
    const rn = num / g;
    const rd = den / g;
    const prefix = neg ? '-' : '';
    return {
      key: `${prefix}${rn.toString()}/${rd.toString()}`,
      display: rd === 1n ? `${prefix}${rn.toString()}` : `${prefix}${rn.toString()}/${rd.toString()}`
    };
  }

  function cleanMathInput(val) {
    let s = toHalfWidth(val).trim();
    if (!s) return '';
    // 移除常見開頭贅字（支援多層如「答：約 120 公分」）
    for (let i = 0; i < 5 && MATH_LEADING_PREFIX_RE.test(s); i++) {
      s = s.replace(MATH_LEADING_PREFIX_RE, '').trim();
    }
    // 保留帶分數空白格式（如「4 1/12」轉「4又1/12」），避免去空白後誤併為「41/12」
    s = s.replace(/^(-?\d+)\s+(\d+\s*\/\s*\d+)/, '$1又$2');
    // 去除所有前後與中間空白、尾端句號，以及千分位逗號（不誤刪「12,15」雙數分隔）
    s = s.replace(/\s+/g, '').replace(/。+$/, '').replace(/(\d),(?=\d{3}(?!\d))/g, '$1');
    return s;
  }

  function stripMathUnitSuffix(cleaned, ansUnit) {
    if (!cleaned) return '';
    const lower = cleaned.toLowerCase();
    const customUnit = ansUnit ? toHalfWidth(ansUnit).trim().replace(/\s+/g, '') : '';
    const customLower = customUnit.toLowerCase();

    let bestLen = 0;
    if (customLower && cleaned.length > customLower.length && lower.endsWith(customLower)) {
      bestLen = customLower.length;
    }
    for (let i = 0; i < MATH_UNIT_SUFFIXES.length; i++) {
      const u = MATH_UNIT_SUFFIXES[i];
      if (u.length <= bestLen) break;
      if (cleaned.length > u.length && lower.endsWith(u.toLowerCase())) {
        bestLen = u.length;
        break;
      }
    }
    return bestLen > 0 ? cleaned.slice(0, cleaned.length - bestLen) : cleaned;
  }

  // 解析單一有效數值（支援整數、小數、分數、帶分數；拒絕含算式符號或多數字字串）
  function parseMathNumericValue(val, ansUnit) {
    const cleaned = cleanMathInput(val);
    const core = stripMathUnitSuffix(cleaned, ansUnit);
    if (!core || core.length > 64) return null;

    // 1. 整數或小數（如 120、120.0、-3.25）
    let m = core.match(/^(-?)(\d+)(?:\.(\d+))?$/);
    if (m) {
      const neg = m[1] === '-';
      const fracPart = m[3] || '';
      const num = BigInt(m[2] + fracPart);
      const den = BigInt(`1${'0'.repeat(fracPart.length)}`);
      return buildMathRational(neg, num, den);
    }

    // 2. 分數（如 3/4、49/12）
    m = core.match(/^(-?)(\d+)\/(\d+)$/);
    if (m) {
      const neg = m[1] === '-';
      return buildMathRational(neg, BigInt(m[2]), BigInt(m[3]));
    }

    // 3. 帶分數（如 4又1/12）
    m = core.match(/^(-?)(\d+)又(\d+)\/(\d+)$/);
    if (m) {
      const neg = m[1] === '-';
      const whole = BigInt(m[2]);
      const fn = BigInt(m[3]);
      const fd = BigInt(m[4]);
      if (fd === 0n) return null;
      return buildMathRational(neg, whole * fd + fn, fd);
    }

    return null;
  }

  function normalizeFillValue(val, isEnglish) {
    let s = toHalfWidth(val).trim().replace(/\s+/g, ' ');
    if (isEnglish) {
      s = s.toLowerCase().replace(/[.,!?;:。，！？；：]+$/g, '').trim();
    }
    return s;
  }

  function normalizeMathAnswer(val, ansUnit) {
    const parsed = parseMathNumericValue(val, ansUnit);
    if (parsed) return parsed.display;
    const cleaned = cleanMathInput(val);
    return stripMathUnitSuffix(cleaned, ansUnit);
  }

  function isMathAnswerMatch(given, expected, ansUnit) {
    const gNum = parseMathNumericValue(given, ansUnit);
    const eNum = parseMathNumericValue(expected, ansUnit);
    if (gNum && eNum) {
      return gNum.key === eNum.key;
    }
    // 若僅單邊為合法數值（例如作答為「12+3」或「12和15」對上標準答案「12」），絕不誤判為對
    if (gNum || eNum) {
      return false;
    }
    // 非數值數學填空（如比較大小符號 < / = / > 或幾何名詞）採全半形正規化比對
    const gText = toHalfWidth(given).trim().replace(/\s+/g, '');
    const eText = toHalfWidth(expected).trim().replace(/\s+/g, '');
    return gText !== '' && gText === eText;
  }

  function gradeQuestion(q, ans) {
    const points = typeof q.points === 'number' ? q.points : 10;
    const answered = isQuestionAnswered(q, ans);

    if (q.type === 'open') {
      return {
        status: 'pending',
        parentDecision: null,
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
          const isMath = q.subject === 'math';
          isCorrect = q.blanks.every((blank, i) => {
            const targetList = blank.accept || [];
            if (isMath) {
              return targetList.some((acc) => isMathAnswerMatch(ans[i], acc, blank.unit || q.ansUnit));
            }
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
          isCorrect = (q.ans || []).some((acc) => isMathAnswerMatch(ans.finalAns, acc, q.ansUnit));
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
      semester: session.semester,
      subject: session.subject,
      versionMap: session.versionMap,
      versionSummary: session.versionSummary,
      scopeSummary: session.scopeSummary || '',
      bankKeys: session.bankKeys.slice(),
      locked: session.locked,
      fromPickMode: Boolean(session.fromPickMode),
      mistakeMode: session.mistakeMode,
      questionIds: session.questionIds.slice(),
      questionSnapshots: session.questionSnapshots || {},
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
    const reg = global.EXAM_REGISTRY;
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
    const byUnitMap = {};
    const byUnitOrder = [];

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

      const bk = reg.makeBankKey(q.grade, q.semester, q.subject, q.publisher);
      const uMeta = q.unitId ? reg.getUnitMeta(bk, q.unitId) : null;
      const uKey = `${q.subject}|${q.unitId || q.unit || 'unknown'}`;
      if (!byUnitMap[uKey]) {
        const baseLabel = uMeta ? uMeta.label : (q.unit || '未分類單元');
        const displayLabel = result.subject === 'all'
          ? `${getSubjectName(q.subject)}・${baseLabel}`
          : baseLabel;
        byUnitMap[uKey] = {
          key: uKey,
          subject: q.subject,
          unitId: q.unitId || '',
          label: displayLabel,
          total: 0,
          gradedCount: 0,
          correct: 0,
          partial: 0,
          pending: 0,
          earned: 0,
          maxPoints: 0
        };
        byUnitOrder.push(uKey);
      }
      const uStat = byUnitMap[uKey];
      uStat.total += 1;
      uStat.earned += gr.earned || 0;
      uStat.maxPoints += gr.maxPoints || 0;

      if (q.type === 'open') {
        openTotal += 1;
        if (gr.status === 'pending') {
          pendingCount += 1;
          byType[q.type].pending += 1;
          uStat.pending += 1;
        } else if (gr.status === 'correct') {
          byType[q.type].correct += 1;
          uStat.gradedCount += 1;
          uStat.correct += 1;
        } else if (gr.status === 'partial') {
          uStat.gradedCount += 1;
          uStat.partial += 1;
        } else if (gr.status === 'wrong') {
          wrongOrUnansweredCount += 1;
          uStat.gradedCount += 1;
        }
      } else {
        autoTotal += 1;
        autoEarned += gr.earned || 0;
        autoMax += gr.maxPoints || 0;
        uStat.gradedCount += 1;
        if (gr.status === 'correct') {
          autoCorrect += 1;
          byType[q.type].correct += 1;
          uStat.correct += 1;
        } else {
          wrongOrUnansweredCount += 1;
        }
      }
    });

    const byUnit = byUnitOrder.map((k) => byUnitMap[k]);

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
      byType,
      byUnit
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
      semester: appState.result.semester,
      subject: appState.result.subject,
      versionSummary: appState.result.versionSummary,
      scopeSummary: appState.result.scopeSummary || '',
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

  /* ==================== 成績單與家長複核畫面 ==================== */
  function renderResultView() {
    const result = appState.result;
    if (!result) return;

    const stats = computeResultStats(result);
    const pct = stats.maxPoints > 0 ? Math.round((stats.earned / stats.maxPoints) * 100) : 0;
    const gsLabel = getGradeSemLabel(result.grade, result.semester || 1);

    const summaryEl = $('resultSummaryCard');
    const pendingBadge = stats.pendingCount > 0
      ? `<span class="badge badge-purple">📝 待家長複核 ${stats.pendingCount} 題</span>`
      : (stats.openTotal > 0 ? '<span class="badge badge-success">✓ 開放題已全部複核</span>' : '');
    const scopeBadgeHtml = result.scopeSummary
      ? `<span class="badge badge-scope">📌 ${escapeHtml(result.scopeSummary)}</span>`
      : '';

    let unitAccHtml = '';
    stats.byUnit.forEach((u) => {
      let cls = 'acc-mid';
      let valText = '';
      if (u.gradedCount === 0 && u.pending > 0) {
        cls = 'acc-pending';
        valText = `待家長複核 ${u.pending} / ${u.total} 題`;
      } else {
        const rate = u.gradedCount > 0 ? Math.round((u.correct / u.gradedCount) * 100) : 0;
        cls = rate >= 80 ? 'acc-high' : (rate >= 50 ? 'acc-mid' : 'acc-low');
        const pendNote = u.pending > 0 ? `（另有 ${u.pending} 題待複核）` : '';
        valText = `${u.correct} / ${u.gradedCount} 題正確（${rate}%）${pendNote}`;
      }
      unitAccHtml += `
        <div class="unit-acc-item ${cls}">
          <span class="unit-acc-name">${escapeHtml(u.label)}</span>
          <span class="unit-acc-val">${escapeHtml(valText)}</span>
        </div>
      `;
    });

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
          <p class="card-hint" style="margin-top:0">${escapeHtml(gsLabel)}・${escapeHtml(getSubjectName(result.subject))}（${escapeHtml(result.versionSummary)}）｜交卷時間：${escapeHtml(formatDateTime(result.submittedAt))}</p>
          <div class="score-big-block">
            <span class="score-number">${stats.earned}</span>
            <span class="score-max">/ ${stats.maxPoints} 分（得分率 ${pct}%）</span>
          </div>
          <div class="score-breakdown-pills">
            ${scopeBadgeHtml}
            <span class="badge badge-primary">🤖 自動計分：${stats.autoCorrect} / ${stats.autoTotal} 題（得 ${stats.autoEarned} / ${stats.autoMax} 分）</span>
            ${pendingBadge}
            <span class="badge badge-danger">❌ 錯題與未寫：${stats.wrongOrUnansweredCount} 題</span>
          </div>
        </div>
      </div>
      <div class="result-stats-section-title">📊 各單元正確率統計（一眼找出待加強單元）</div>
      <div class="unit-accuracy-grid">${unitAccHtml}</div>
      <div class="result-stats-section-title">📋 各題型表現</div>
      <div class="type-accuracy-grid">${typeAccHtml}</div>
    `;

    $('tabCountAll').textContent = String(result.questionIds.length);
    $('tabCountWrong').textContent = String(stats.wrongOrUnansweredCount);
    $('tabCountPending').textContent = String(stats.pendingCount);
    $('btnRetryWrong').classList.toggle('hidden', stats.wrongOrUnansweredCount === 0);
    $('btnResultRepick').classList.toggle('hidden', !(result.fromPickMode && appState.pickContext));

    document.querySelectorAll('#resultFilterTabs .filter-tab').forEach((tab) => {
      const active = tab.dataset.filter === appState.resultFilter;
      tab.classList.toggle('active', active);
      tab.setAttribute('aria-selected', String(active));
    });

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
        <span class="badge badge-neutral">${escapeHtml(getSubjectName(q.subject))}（${escapeHtml(getPublisherName(q.publisher, true))}）・${escapeHtml(typeLabel)}・${escapeHtml(q.unit)}</span>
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

    if (q.type === 'open') {
      card.appendChild(createParentGradeBar(q, gr));
    }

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
    title.textContent = '👩‍👧‍👦 家長人工複核給分（點擊後即時重算總分並保存）：';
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
    const gsLabel = getGradeSemLabel(result.grade, result.semester || 1);
    const scopeLine = result.scopeSummary ? `單元範圍：${result.scopeSummary}` : '';

    const lines = [
      '【南陽國小平板測驗成績摘要】',
      `科目版本：${gsLabel} ${getSubjectName(result.subject)}（${result.versionSummary}）`
    ];
    if (scopeLine) lines.push(scopeLine);
    lines.push(
      `時間：${formatDateTime(result.submittedAt)}`,
      `總分：${stats.earned} / ${stats.maxPoints} 分（得分率 ${pct}%）`,
      `自動計分：${stats.autoCorrect} / ${stats.autoTotal} 題正確（${stats.autoEarned} / ${stats.autoMax} 分）`,
      `開放題複核：${stats.pendingCount > 0 ? `尚有 ${stats.pendingCount} 題待家長複核` : (stats.openTotal > 0 ? '已全部複核完成' : '本次無開放題')}`,
      `錯題與未寫：${stats.wrongOrUnansweredCount} 題`,
      '各單元正確率：'
    );
    stats.byUnit.forEach((u) => {
      if (u.gradedCount === 0 && u.pending > 0) {
        lines.push(`- ${u.label}：待複核 ${u.pending}/${u.total} 題`);
      } else {
        const rate = u.gradedCount > 0 ? Math.round((u.correct / u.gradedCount) * 100) : 0;
        const pendNote = u.pending > 0 ? `（另有 ${u.pending} 題待複核）` : '';
        lines.push(`- ${u.label}：${u.correct}/${u.gradedCount} 題正確（${rate}%）${pendNote}`);
      }
    });
    lines.push('各題型表現：');
    Object.keys(stats.byType).forEach((tk) => {
      const t = stats.byType[tk];
      const lbl = global.EXAM_REGISTRY.questionTypeLabels[tk] || tk;
      lines.push(`- ${lbl}：${tk === 'open' && t.pending > 0 ? `待複核 ${t.pending}/${t.total} 題` : `${t.correct}/${t.total} 題正確`}`);
    });
    return lines.join('\n');
  }

  // === [SEC-WRONG-BOOK-UI] ===
  /* ==================== 分年級與分版本累積錯題本畫面 ==================== */
  function renderMistakeView() {
    const d = appState.dispatcher;
    const reg = global.EXAM_REGISTRY;
    const allEntries = getAllMistakeEntriesForScope(d.grade, d.semester, 'all');

    $('mistakeViewScopeTitle').textContent = `${getGradeSemLabel(d.grade, d.semester)}（共 ${allEntries.length} 題）`;

    // 版本篩選
    const pubFilterEl = $('mistakePublisherFilter');
    pubFilterEl.innerHTML = '';
    ['all'].concat(reg.publisherOrder).forEach((pubId) => {
      const cnt = pubId === 'all' ? allEntries.length : allEntries.filter((e) => e.publisher === pubId).length;
      const btn = document.createElement('button');
      btn.type = 'button';
      btn.className = `pill-btn${appState.mistakePubFilter === pubId ? ' selected' : ''}`;
      btn.textContent = `${pubId === 'all' ? '全部版本' : getPublisherName(pubId, true)} (${cnt})`;
      btn.addEventListener('click', () => {
        appState.mistakePubFilter = pubId;
        renderMistakeView();
      });
      pubFilterEl.appendChild(btn);
    });

    const pubFiltered = appState.mistakePubFilter === 'all'
      ? allEntries
      : allEntries.filter((e) => e.publisher === appState.mistakePubFilter);

    // 科目篩選
    const subjFilterEl = $('mistakeSubjectFilter');
    subjFilterEl.innerHTML = '';
    ['all'].concat(reg.subjectOrder).forEach((subjKey) => {
      const cnt = subjKey === 'all' ? pubFiltered.length : pubFiltered.filter((e) => e.subject === subjKey).length;
      const btn = document.createElement('button');
      btn.type = 'button';
      btn.className = `pill-btn${appState.mistakeSubjFilter === subjKey ? ' selected' : ''}`;
      btn.textContent = `${getSubjectName(subjKey)} (${cnt})`;
      btn.addEventListener('click', () => {
        appState.mistakeSubjFilter = subjKey;
        renderMistakeView();
      });
      subjFilterEl.appendChild(btn);
    });

    const filtered = appState.mistakeSubjFilter === 'all'
      ? pubFiltered
      : pubFiltered.filter((e) => e.subject === appState.mistakeSubjFilter);

    $('btnMistakeViewStart').disabled = filtered.length === 0;
    $('btnMistakeViewClear').disabled = allEntries.length === 0;

    const listEl = $('mistakeViewList');
    listEl.innerHTML = '';
    if (filtered.length === 0) {
      listEl.innerHTML = '<p class="empty-hint">目前此篩選條件下沒有待複習錯題 🎉</p>';
      return;
    }

    filtered.forEach((entry) => {
      const row = document.createElement('div');
      row.className = 'mistake-row';

      const info = document.createElement('div');
      info.style.flex = '1 1 320px';
      info.innerHTML = `
        <div class="q-header-left">
          <span class="badge badge-primary">${escapeHtml(getSubjectName(entry.subject))}</span>
          <span class="badge badge-neutral">${escapeHtml(getPublisherName(entry.publisher, true))}</span>
          <span class="badge badge-neutral">${escapeHtml(entry.unit || '')}</span>
          <span class="badge badge-danger">累計答錯 ${entry.wrongCount || 1} 次</span>
        </div>
        <p class="mistake-row-q">${escapeHtml(entry.stemPreview || entry.id)}</p>
      `;

      const btnRemove = document.createElement('button');
      btnRemove.type = 'button';
      btnRemove.className = 'btn btn-ghost btn-sm';
      btnRemove.textContent = '移出錯題本';
      btnRemove.addEventListener('click', () => {
        removeMistake(entry);
        renderMistakeView();
        showToast('已移出錯題本');
      });

      row.appendChild(info);
      row.appendChild(btnRemove);
      listEl.appendChild(row);
    });
  }

  /* ==================== 剪貼簿複製與系統分享工具 ==================== */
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

  async function shareDispatchLink(mode) {
    const d = appState.dispatcher;
    const vMap = getVersionMapFor(d.grade, d.semester);
    appState.sharePreviewMode = mode;
    updateSharePreviewUI();

    const summary = buildSelectionSummary(d.grade, d.semester, d.subject, vMap);
    if (mode === 'lock' && summary.selectedQuestionCount === 0) {
      showToast('⚠️ 請先勾選至少 1 個有題目的單元，再分享鎖定範圍連結');
      return;
    }

    const url = buildShareUrl(mode);
    const gsText = getGradeSemLabel(d.grade, d.semester);
    const verText = d.subject === 'all' ? '五科綜合' : `${getSubjectName(d.subject)}（${getPublisherName(vMap[d.subject], true)}）`;
    const shareTitle = mode === 'pick'
      ? `南陽國小 ${gsText} ${verText}（自選單元測驗）`
      : `南陽國小 ${gsText} ${verText}（${summary.scopeSummary}）`;
    const shareText = mode === 'pick'
      ? `請點開連結，自己打勾這次要練習的 ${gsText} ${verText} 單元後開始作答：`
      : `請點開連結完成 ${gsText} ${verText}（${summary.scopeSummary}）測驗：`;

    if (typeof navigator.share === 'function') {
      try {
        await navigator.share({ title: shareTitle, text: shareText, url });
        return;
      } catch (err) {
        if (err && err.name === 'AbortError') {
          return;
        }
        // 非手動取消則退回剪貼簿複製
      }
    }

    const copyMsg = mode === 'pick'
      ? '🔗 已複製「孩子自選單元（pick=1）」派卷連結！'
      : '🔒 已複製「鎖定目前勾選範圍（lock=1）」派卷連結！';
    await copyTextToClipboard(url, copyMsg);
  }

  // === [SEC-URL-PARAMS] ===
  // === [SEC-PARAMS] ===
  /* ==================== URL 雙模式派卷連結解析（模式 A: pick=1｜模式 B: lock=1&units/period） ==================== */
  function resolveLockedUnitsFromUrl(grade, semester, subject, versionMap, periodParam, unitsParam) {
    const info = resolveDispatchBanks(grade, semester, subject, versionMap);
    const bk = info.activeBankKey;
    const byBank = {};

    if (unitsParam) {
      const selectableSet = new Set(getSelectableUnitIdsForBank(bk));
      const requested = unitsParam.split(',').map((s) => s.trim()).filter((id) => selectableSet.has(id));
      byBank[bk] = Array.from(new Set(requested));
      return byBank;
    }

    if (periodParam === 'midterm' || periodParam === 'final') {
      byBank[bk] = getSelectableUnitIdsForBank(bk, periodParam);
      return byBank;
    }

    // 未指定 units 與 period 時，向下相容全冊範圍
    byBank[bk] = getSelectableUnitIdsForBank(bk);
    return byBank;
  }

  function parseUrlDispatch() {
    const reg = global.EXAM_REGISTRY;
    const params = new URLSearchParams(global.location.search);
    const gRaw = params.get('g');
    const sRaw = params.get('s');
    if (!gRaw || !sRaw) return null;

    const grade = parseInt(gRaw, 10);
    if (!reg.gradeOrder.includes(grade)) return null;

    // 依系統時間強制鎖定上下學期（忽略網址手動 sem 參數，杜絕跨學期超綱）
    const semester = reg.getCurrentLockedSemester(new Date());

    // 僅接受單科；舊五科混考參數 s=all 自動轉為預設數學科
    const subject = reg.subjects[sRaw] ? sRaw : (sRaw === 'all' ? 'math' : null);
    if (!subject) return null;

    const versionMap = getDefaultVersionsFor(grade, semester);
    const vRaw = (params.get('v') || '').trim();
    if (vRaw && reg.publishers[vRaw]) {
      versionMap[subject] = vRaw;
    }

    const count = FIXED_EXAM_COUNT;
    const shuffle = params.get('shuffle') !== '0';
    const isPickMode = params.get('pick') === '1';
    const locked = isPickMode || params.get('lock') === '1';
    const periodParam = (params.get('period') || '').trim().toLowerCase();
    const unitsParam = (params.get('units') || '').trim();

    const vmSig = `${subject}:${versionMap[subject]}`;
    const modeTag = isPickMode ? 'pick' : (locked ? 'lock' : 'open');
    const dispatchSig = `${modeTag}|${grade}|${semester}|${subject}|${vmSig}|${periodParam}|${unitsParam}|${count}|${shuffle ? 1 : 0}`;

    return {
      mode: isPickMode ? 'pick' : 'lock',
      grade,
      semester,
      subject,
      versionMap,
      count,
      shuffle,
      locked,
      periodParam,
      unitsParam,
      dispatchSig
    };
  }

  /* ==================== 事件綁定與啟動 ==================== */
  function bindEvents() {
    $('btnResetVersions').addEventListener('click', () => {
      const d = appState.dispatcher;
      resetVersionsFor(d.grade, d.semester);
      renderHomeView();
      showToast(`已重設 ${getGradeSemLabel(d.grade, d.semester)} 為預設版本`);
    });

    $('chkShuffle').addEventListener('change', (ev) => {
      appState.dispatcher.shuffle = ev.target.checked;
      saveDispatcherPrefs();
      updateSharePreviewUI();
    });

    $('btnResetSeenHashes').addEventListener('click', async () => {
      const count = global.EXAM_GENERATOR ? global.EXAM_GENERATOR.getSeenHashCount() : 0;
      if (count === 0) {
        showToast('目前沒有已記錄的防重複指紋');
        return;
      }
      const ok = await showConfirm(
        '重置防重複紀錄',
        `確定要清除近期已記錄的 ${count} 筆出題指紋嗎？\n（此操作只清除防重複記憶，不會影響「累積錯題本」與「最近測驗紀錄」。）`,
        '🧹 確定重置'
      );
      if (!ok) return;
      if (global.EXAM_GENERATOR) {
        global.EXAM_GENERATOR.clearSeenHashes();
      }
      renderHomeView();
      showToast('🧹 已重置防重複紀錄（錯題本完整保留）');
    });

    $('btnPreviewPickMode').addEventListener('click', () => {
      appState.sharePreviewMode = 'pick';
      renderHomeView();
    });

    $('btnPreviewLockMode').addEventListener('click', () => {
      appState.sharePreviewMode = 'lock';
      renderHomeView();
    });

    $('btnStartNow').addEventListener('click', () => {
      const semInfo = syncLockedSemester();
      const d = appState.dispatcher;
      const vMap = getVersionMapFor(d.grade, semInfo.semester);
      const summary = buildSelectionSummary(d.grade, semInfo.semester, d.subject, vMap);
      if (summary.selectedQuestionCount === 0) {
        showToast('⚠️ 請至少勾選 1 個可用單元才能開始測驗');
        return;
      }
      startNewExam({
        grade: d.grade,
        semester: semInfo.semester,
        subject: d.subject,
        versionMap: vMap,
        selectedUnitsByBank: summary.selectedUnitsByBank,
        scopeSummary: summary.scopeSummary,
        count: FIXED_EXAM_COUNT,
        shuffle: d.shuffle,
        locked: false
      });
    });

    $('btnCopyLink').addEventListener('click', () => {
      const mode = appState.sharePreviewMode || 'pick';
      const msg = mode === 'pick'
        ? '🔗 已複製「孩子自選單元（pick=1）」派卷連結！'
        : '🔒 已複製「鎖定目前勾選範圍（lock=1）」派卷連結！';
      copyTextToClipboard(buildShareUrl(mode), msg);
    });

    $('btnSharePick').addEventListener('click', () => {
      shareDispatchLink('pick');
    });

    $('btnShareLock').addEventListener('click', () => {
      shareDispatchLink('lock');
    });

    $('btnChildPickStart').addEventListener('click', () => {
      const p = appState.pickContext;
      if (!p) return;
      const summary = buildSelectionSummary(p.grade, p.semester, p.subject, p.versionMap);
      if (summary.selectedQuestionCount === 0) {
        showToast('⚠️ 請至少勾選 1 個可用單元才能開始作答喔！');
        return;
      }
      startNewExam({
        grade: p.grade,
        semester: p.semester,
        subject: p.subject,
        versionMap: p.versionMap,
        selectedUnitsByBank: summary.selectedUnitsByBank,
        scopeSummary: summary.scopeSummary,
        count: FIXED_EXAM_COUNT,
        shuffle: p.shuffle,
        locked: true,
        fromPickMode: true,
        dispatchSig: p.dispatchSig
      });
    });

    $('btnResumeSession').addEventListener('click', async () => {
      const saved = safeGetStorage(STORAGE_KEYS.ACTIVE_SESSION, null);
      if (!saved || !Array.isArray(saved.questionIds)) return;
      try {
        restoreQuestionSnapshots(saved.questionSnapshots);
        const staticKeys = (saved.bankKeys || []).filter((k) => Boolean(global.EXAM_REGISTRY.AVAILABLE_BANKS[k]));
        if (staticKeys.length > 0) {
          await loadBanks(staticKeys);
          // 再次覆寫快照以保留當次洗牌後之選項順序與動態題目
          restoreQuestionSnapshots(saved.questionSnapshots);
        }
        appState.session = saved;
        setView('exam');
        renderExamView();
      } catch (err) {
        showToast(`❌ 無法續寫：${err.message}`);
      }
    });

    $('btnDiscardSession').addEventListener('click', async () => {
      const ok = await showConfirm('捨棄未完成進度', '確定要清除上次尚未交卷的作答進度與手寫算式嗎？', '確定清除');
      if (!ok) return;
      safeRemoveStorage(STORAGE_KEYS.ACTIVE_SESSION);
      renderHomeView();
      showToast('已清除未完成的測驗進度');
    });

    $('btnPracticeMistakes').addEventListener('click', () => {
      const d = appState.dispatcher;
      const vMap = getVersionMapFor(d.grade, d.semester);
      const allEntries = getAllMistakeEntriesForScope(d.grade, d.semester, 'all');
      const currentVer = allEntries.filter((e) => vMap[e.subject] === e.publisher);
      const target = currentVer.length > 0 ? currentVer : allEntries;
      if (target.length === 0) return;

      const bankKeys = Array.from(new Set(target.map((e) => e.bankKey)));
      const customQuestions = target.map((e) => e.questionSnapshot).filter(Boolean);
      const uniqueSubjs = Array.from(new Set(target.map((e) => e.subject)));
      startNewExam({
        grade: d.grade,
        semester: d.semester,
        subject: uniqueSubjs.length === 1 ? uniqueSubjs[0] : 'all',
        versionMap: vMap,
        bankKeys,
        versionSummary: '分版本錯題重考卷',
        scopeSummary: '累積錯題重考範圍',
        count: 'all',
        shuffle: true,
        locked: false,
        mistakeMode: true,
        customIds: target.map((e) => e.id),
        customQuestions
      });
    });

    $('btnOpenMistakeView').addEventListener('click', () => {
      appState.mistakePubFilter = 'all';
      appState.mistakeSubjFilter = 'all';
      setView('mistakes');
      renderMistakeView();
    });

    $('btnMistakeViewStart').addEventListener('click', () => {
      const d = appState.dispatcher;
      const vMap = getVersionMapFor(d.grade, d.semester);
      const entries = getAllMistakeEntriesForScope(d.grade, d.semester, appState.mistakePubFilter)
        .filter((e) => appState.mistakeSubjFilter === 'all' || e.subject === appState.mistakeSubjFilter);
      if (entries.length === 0) return;

      const bankKeys = Array.from(new Set(entries.map((e) => e.bankKey)));
      const customQuestions = entries.map((e) => e.questionSnapshot).filter(Boolean);
      startNewExam({
        grade: d.grade,
        semester: d.semester,
        subject: appState.mistakeSubjFilter,
        versionMap: vMap,
        bankKeys,
        versionSummary: appState.mistakePubFilter === 'all'
          ? '多版本錯題重考卷'
          : `${getPublisherName(appState.mistakePubFilter, true)}錯題重考卷`,
        scopeSummary: '篩選錯題重考範圍',
        count: 'all',
        shuffle: true,
        locked: false,
        mistakeMode: true,
        customIds: entries.map((e) => e.id),
        customQuestions
      });
    });

    $('btnMistakeViewClear').addEventListener('click', async () => {
      const d = appState.dispatcher;
      const gsText = getGradeSemLabel(d.grade, d.semester);
      const ok = await showConfirm('清空錯題本', `確定要清空「${gsText}」所有出版社版本的累積錯題嗎？`, '確定清空');
      if (!ok) return;
      global.EXAM_REGISTRY.publisherOrder.forEach((pub) => {
        saveMistakeBook(d.grade, d.semester, pub, {});
      });
      renderMistakeView();
      showToast(`已清空 ${gsText} 累積錯題本`);
    });

    $('btnOpenLastResult').addEventListener('click', async () => {
      const last = safeGetStorage(STORAGE_KEYS.LAST_RESULT, null);
      if (!last || !Array.isArray(last.questionIds)) return;
      try {
        restoreQuestionSnapshots(last.questionSnapshots);
        const staticKeys = (last.bankKeys || []).filter((k) => Boolean(global.EXAM_REGISTRY.AVAILABLE_BANKS[k]));
        if (staticKeys.length > 0) {
          await loadBanks(staticKeys);
          restoreQuestionSnapshots(last.questionSnapshots);
        }
        appState.result = last;
        appState.resultFilter = 'all';
        setView('result');
        renderResultView();
      } catch (err) {
        showToast(`❌ 無法開啟成績單：${err.message}`);
      }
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
      const customQuestions = wrongIds
        .map((id) => (appState.result.questionSnapshots && appState.result.questionSnapshots[id]) || appState.questionMap.get(id))
        .filter(Boolean);
      startNewExam({
        grade: appState.result.grade,
        semester: appState.result.semester,
        subject: appState.result.subject,
        versionMap: appState.result.versionMap,
        bankKeys: appState.result.bankKeys,
        versionSummary: `${appState.result.versionSummary}（錯題重考）`,
        scopeSummary: appState.result.scopeSummary ? `${appState.result.scopeSummary}・錯題重考` : '錯題重考',
        count: 'all',
        shuffle: true,
        locked: appState.result.locked,
        fromPickMode: Boolean(appState.result.fromPickMode),
        mistakeMode: true,
        customIds: wrongIds,
        customQuestions
      });
    });

    $('btnResultRepick').addEventListener('click', () => {
      if (appState.pickContext) {
        setView('pick');
      }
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
      appState.pickContext = null;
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

    // 視窗縮放／平板旋轉時僅重繪畫布，避免虛擬鍵盤彈出重建 DOM 導致輸入失焦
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

  async function init() {
    const reg = global.EXAM_REGISTRY;
    appState.versionPrefs = safeGetStorage(STORAGE_KEYS.VERSION_PREFS, {});
    appState.unitPrefs = safeGetStorage(STORAGE_KEYS.UNIT_PREFS, {});

    // 強制依系統時間鎖定當下上下學期
    syncLockedSemester();

    const savedPrefs = safeGetStorage(STORAGE_KEYS.PREFS, null);
    if (savedPrefs && typeof savedPrefs === 'object') {
      if (reg.gradeOrder.includes(savedPrefs.grade)) appState.dispatcher.grade = savedPrefs.grade;
      if (savedPrefs.subject && reg.subjects[savedPrefs.subject]) {
        appState.dispatcher.subject = savedPrefs.subject;
      }
      if (typeof savedPrefs.shuffle === 'boolean') appState.dispatcher.shuffle = savedPrefs.shuffle;
    }

    bindEvents();
    registerServiceWorker();

    // 檢查是否從派卷連結進入（模式 A：pick=1 孩子自選｜模式 B：lock=1 家長鎖定範圍）
    const dispatch = parseUrlDispatch();
    if (dispatch) {
      const info = resolveDispatchBanks(dispatch.grade, dispatch.semester, dispatch.subject, dispatch.versionMap);
      if (!info.capability.canGenerate) {
        appState.dispatcher.grade = dispatch.grade;
        appState.dispatcher.subject = dispatch.subject;
        setView('home');
        showToast('⚠️ 派卷連結指定的科目出題引擎未載入，請重新整理頁面後再試', 4500);
        return;
      }

      const savedSession = safeGetStorage(STORAGE_KEYS.ACTIVE_SESSION, null);
      if (
        savedSession &&
        savedSession.dispatchSig === dispatch.dispatchSig &&
        Array.isArray(savedSession.questionIds) &&
        savedSession.questionIds.length > 0
      ) {
        if (dispatch.mode === 'pick') {
          appState.pickContext = dispatch;
        }
        try {
          restoreQuestionSnapshots(savedSession.questionSnapshots);
          const staticKeys = (savedSession.bankKeys || []).filter((k) => Boolean(reg.AVAILABLE_BANKS[k]));
          if (staticKeys.length > 0) {
            await loadBanks(staticKeys);
            restoreQuestionSnapshots(savedSession.questionSnapshots);
          }
          appState.session = savedSession;
          setView('exam');
          renderExamView();
          showToast('已自動續寫先前的作答進度');
          return;
        } catch (_err) {
          // fallback below
        }
      }

      if (dispatch.mode === 'pick') {
        appState.pickContext = dispatch;
        setView('pick');
        return;
      }

      // 模式 B（lock=1）：解析 period 或 units 範圍並直接開考
      const selectedByBank = resolveLockedUnitsFromUrl(
        dispatch.grade,
        dispatch.semester,
        dispatch.subject,
        dispatch.versionMap,
        dispatch.periodParam,
        dispatch.unitsParam
      );
      const summary = buildSelectionSummary(
        dispatch.grade,
        dispatch.semester,
        dispatch.subject,
        dispatch.versionMap,
        selectedByBank
      );
      if (summary.selectedQuestionCount === 0) {
        appState.pickContext = dispatch;
        setView('pick');
        showToast('⚠️ 派卷連結指定的單元目前尚無題目，已切換為自選單元頁', 4500);
        return;
      }

      await startNewExam({
        ...dispatch,
        selectedUnitsByBank: summary.selectedUnitsByBank,
        scopeSummary: summary.scopeSummary
      });
    } else {
      setView('home');
    }
  }

  // 匯出判題純函式（供自動化驗證腳本與單元測試呼叫，不影響瀏覽器既有行為）
  global.EXAM_GRADING = {
    normalizeFillValue,
    normalizeMathAnswer,
    parseMathNumericValue,
    isMathAnswerMatch,
    gradeQuestion
  };

  if (typeof document !== 'undefined') {
    if (document.readyState === 'loading') {
      document.addEventListener('DOMContentLoaded', init);
    } else {
      init();
    }
  }
})(window);
