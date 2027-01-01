/* 臺中市豐原區南陽國小三～五年級多元題型平板測驗系統 — 版本解耦題庫註冊表 */
(function (global) {
  'use strict';

  global.EXAM_BANK = global.EXAM_BANK || {};

  const AVAILABLE_BANKS = {
    // 五年級上學期（對齊指定版本五上單元，不超綱）
    g5_s1_chinese_nanyi: {
      key: 'g5_s1_chinese_nanyi',
      grade: 5,
      semester: 1,
      subject: 'chinese',
      publisher: 'nanyi',
      file: './data/g5/s1/chinese_nanyi.js',
      count: 10,
      label: '南一五上國語示範卷'
    },
    g5_s1_math_kangxuan: {
      key: 'g5_s1_math_kangxuan',
      grade: 5,
      semester: 1,
      subject: 'math',
      publisher: 'kangxuan',
      file: './data/g5/s1/math_kangxuan.js',
      count: 10,
      label: '康軒五上數學示範卷'
    },
    g5_s1_math_hanlin: {
      key: 'g5_s1_math_hanlin',
      grade: 5,
      semester: 1,
      subject: 'math',
      publisher: 'hanlin',
      file: './data/g5/s1/math_hanlin.js',
      count: 5,
      label: '翰林五上數學對照示範卷'
    },
    g5_s1_science_kangxuan: {
      key: 'g5_s1_science_kangxuan',
      grade: 5,
      semester: 1,
      subject: 'science',
      publisher: 'kangxuan',
      file: './data/g5/s1/science_kangxuan.js',
      count: 10,
      label: '康軒五上自然示範卷'
    },
    g5_s1_social_kangxuan: {
      key: 'g5_s1_social_kangxuan',
      grade: 5,
      semester: 1,
      subject: 'social',
      publisher: 'kangxuan',
      file: './data/g5/s1/social_kangxuan.js',
      count: 10,
      label: '康軒五上社會示範卷'
    },
    g5_s1_english_kangxuan: {
      key: 'g5_s1_english_kangxuan',
      grade: 5,
      semester: 1,
      subject: 'english',
      publisher: 'kangxuan',
      file: './data/g5/s1/english_kangxuan.js',
      count: 10,
      label: '康軒五上英語示範卷'
    },

    // 三年級上學期示範驗證檔
    g3_s1_chinese_kangxuan: {
      key: 'g3_s1_chinese_kangxuan',
      grade: 3,
      semester: 1,
      subject: 'chinese',
      publisher: 'kangxuan',
      file: './data/g3/s1/chinese_kangxuan.js',
      count: 10,
      label: '康軒三上國語示範卷'
    },
    g3_s1_math_hanlin: {
      key: 'g3_s1_math_hanlin',
      grade: 3,
      semester: 1,
      subject: 'math',
      publisher: 'hanlin',
      file: './data/g3/s1/math_hanlin.js',
      count: 10,
      label: '翰林三上數學示範卷'
    }
  };

  global.AVAILABLE_BANKS = AVAILABLE_BANKS;

  global.EXAM_REGISTRY = {
    schoolName: '臺中市豐原區南陽國小',
    appTitle: '三～五年級多元題型平板測驗系統',
    appVersion: '2.0.0',
    storagePrefix: 'nyes_exam_',

    gradeOrder: [3, 4, 5],
    grades: {
      3: { id: 'g3', grade: 3, label: '三年級' },
      4: { id: 'g4', grade: 4, label: '四年級' },
      5: { id: 'g5', grade: 5, label: '五年級' }
    },

    semesterOrder: [1, 2],
    semesters: {
      1: { id: 's1', semester: 1, label: '上學期', short: '上' },
      2: { id: 's2', semester: 2, label: '下學期', short: '下' }
    },

    subjectOrder: ['chinese', 'math', 'science', 'social', 'english'],
    subjects: {
      chinese: { id: 'chinese', name: '國語', short: '國', icon: '📖', color: '#dc2626' },
      math: { id: 'math', name: '數學', short: '數', icon: '📐', color: '#2563eb' },
      science: { id: 'science', name: '自然', short: '自', icon: '🔬', color: '#16a34a' },
      social: { id: 'social', name: '社會', short: '社', icon: '🗺️', color: '#d97706' },
      english: { id: 'english', name: '英語', short: '英', icon: '🔤', color: '#7c3aed' }
    },

    publisherOrder: ['kangxuan', 'hanlin', 'nanyi'],
    publishers: {
      kangxuan: { id: 'kangxuan', name: '康軒', label: '康軒版', abbr: 'kx' },
      hanlin: { id: 'hanlin', name: '翰林', label: '翰林版', abbr: 'hl' },
      nanyi: { id: 'nanyi', name: '南一', label: '南一版', abbr: 'ny' }
    },

    // 各年級學期初始預設版本（家長於首頁切換後自動存入 localStorage: nyes_exam_version_prefs）
    defaultVersions: {
      g3_s1: {
        chinese: 'kangxuan',
        math: 'hanlin',
        science: 'kangxuan',
        social: 'nanyi',
        english: 'hanlin'
      },
      g3_s2: {
        chinese: 'kangxuan',
        math: 'hanlin',
        science: 'kangxuan',
        social: 'nanyi',
        english: 'hanlin'
      },
      g4_s1: {
        chinese: 'kangxuan',
        math: 'kangxuan',
        science: 'kangxuan',
        social: 'kangxuan',
        english: 'kangxuan'
      },
      g4_s2: {
        chinese: 'kangxuan',
        math: 'kangxuan',
        science: 'kangxuan',
        social: 'kangxuan',
        english: 'kangxuan'
      },
      g5_s1: {
        chinese: 'nanyi',
        math: 'kangxuan',
        science: 'kangxuan',
        social: 'kangxuan',
        english: 'kangxuan'
      },
      g5_s2: {
        chinese: 'nanyi',
        math: 'kangxuan',
        science: 'kangxuan',
        social: 'kangxuan',
        english: 'kangxuan'
      }
    },

    questionTypeLabels: {
      single: '單選題',
      tf: '是非題',
      multi: '複選／勾選題',
      fill: '填充／字音字形／拼字',
      match: '配合題',
      order: '排序／句子重組',
      math_work: '數學計算與應用題',
      open: '造句／短語／情境簡答'
    },

    AVAILABLE_BANKS: AVAILABLE_BANKS,

    makeBankKey: function (grade, semester, subject, publisher) {
      return `g${grade}_s${semester}_${subject}_${publisher}`;
    },

    getBankMeta: function (grade, semester, subject, publisher) {
      const key = `g${grade}_s${semester}_${subject}_${publisher}`;
      return AVAILABLE_BANKS[key] || null;
    },

    getAvailablePublishersFor: function (grade, semester, subject) {
      return this.publisherOrder.filter((pub) =>
        Boolean(AVAILABLE_BANKS[`g${grade}_s${semester}_${subject}_${pub}`])
      );
    }
  };
})(window);
