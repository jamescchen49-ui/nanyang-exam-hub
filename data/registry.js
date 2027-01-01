/* 臺中市豐原區南陽國小三～五年級多元題型平板測驗系統 — 版本解耦題庫註冊表 */
(function (global) {
  'use strict';

  global.EXAM_BANK = global.EXAM_BANK || {};

  const AVAILABLE_BANKS = {
    // 五年級上學期（嚴格對齊 108 課綱各版本五上單元，不超綱）
    g5_s1_chinese_nanyi: {
      key: 'g5_s1_chinese_nanyi',
      grade: 5,
      semester: 1,
      subject: 'chinese',
      publisher: 'nanyi',
      file: './data/g5/s1/chinese_nanyi.js',
      count: 100,
      label: '南一五上國語正式題庫',
      units: [
        { id: 'l1', label: '第 1 課 幸福筆記本', period: 'midterm', count: 9 },
        { id: 'l2', label: '第 2 課 做人做事做長久', period: 'midterm', count: 9 },
        { id: 'l3', label: '第 3 課 孔雀錯了', period: 'midterm', count: 8 },
        { id: 'l4', label: '第 4 課 特別的海', period: 'midterm', count: 8 },
        { id: 'l5', label: '第 5 課 漫遊花東', period: 'midterm', count: 8 },
        { id: 'l6', label: '第 6 課 護送螃蟹過馬路', period: 'midterm', count: 8 },
        { id: 'l7', label: '第 7 課 高第的魔法建築', period: 'final', count: 9 },
        { id: 'l8', label: '第 8 課 嘗嘗我的家鄉味', period: 'final', count: 9 },
        { id: 'l9', label: '第 9 課 小小力量將世界照亮', period: 'final', count: 8 },
        { id: 'l10', label: '第 10 課 男生說，女生說', period: 'final', count: 8 },
        { id: 'l11', label: '第 11 課 耶誕禮物', period: 'final', count: 8 },
        { id: 'l12', label: '第 12 課 漫遊詩情', period: 'final', count: 8 }
      ]
    },
    g5_s1_math_kangxuan: {
      key: 'g5_s1_math_kangxuan',
      grade: 5,
      semester: 1,
      subject: 'math',
      publisher: 'kangxuan',
      file: './data/g5/s1/math_kangxuan.js',
      count: 100,
      label: '康軒五上數學正式題庫',
      units: [
        { id: 'u1', label: '第 1 單元 多位小數的加減', period: 'midterm', count: 10 },
        { id: 'u2', label: '第 2 單元 因數與公因數', period: 'midterm', count: 10 },
        { id: 'u3', label: '第 3 單元 倍數與公倍數', period: 'midterm', count: 10 },
        { id: 'u4', label: '第 4 單元 擴分、約分和通分', period: 'midterm', count: 10 },
        { id: 'u5', label: '第 5 單元 多邊形與扇形', period: 'midterm', count: 10 },
        { id: 'u6', label: '第 6 單元 異分母分數的加減', period: 'final', count: 10 },
        { id: 'u7', label: '第 7 單元 線對稱圖形', period: 'final', count: 10 },
        { id: 'u8', label: '第 8 單元 整數四則運算', period: 'final', count: 10 },
        { id: 'u9', label: '第 9 單元 面積', period: 'final', count: 10 },
        { id: 'u10', label: '第 10 單元 柱體、錐體和球', period: 'final', count: 10 }
      ]
    },
    g5_s1_math_hanlin: {
      key: 'g5_s1_math_hanlin',
      grade: 5,
      semester: 1,
      subject: 'math',
      publisher: 'hanlin',
      file: './data/g5/s1/math_hanlin.js',
      count: 5,
      label: '翰林五上數學對照示範卷',
      units: [
        { id: 'u1', label: '第 1 單元 折線圖', period: 'midterm', count: 1 },
        { id: 'u2', label: '第 2 單元 倍數與因數', period: 'midterm', count: 1 },
        { id: 'u3', label: '第 3 單元 平面圖形', period: 'midterm', count: 0 },
        { id: 'u4', label: '第 4 單元 公倍數與公因數', period: 'midterm', count: 1 },
        { id: 'u5', label: '第 5 單元 立體形體', period: 'midterm', count: 0 },
        { id: 'u6', label: '第 6 單元 整數四則運算', period: 'final', count: 0 },
        { id: 'u7', label: '第 7 單元 擴分、約分和異分母分數加減', period: 'final', count: 1 },
        { id: 'u8', label: '第 8 單元 面積', period: 'final', count: 1 },
        { id: 'u9', label: '第 9 單元 乘以幾分之一', period: 'final', count: 0 },
        { id: 'u10', label: '第 10 單元 扇形', period: 'final', count: 0 }
      ]
    },
    g5_s1_science_kangxuan: {
      key: 'g5_s1_science_kangxuan',
      grade: 5,
      semester: 1,
      subject: 'science',
      publisher: 'kangxuan',
      file: './data/g5/s1/science_kangxuan.js',
      count: 100,
      label: '康軒五上自然正式題庫',
      units: [
        { id: 'u1', label: '第 1 單元 動物世界', period: 'midterm', count: 25 },
        { id: 'u2', label: '第 2 單元 探索聲光世界', period: 'midterm', count: 25 },
        { id: 'u3', label: '第 3 單元 空氣的組成與反應', period: 'final', count: 25 },
        { id: 'u4', label: '第 4 單元 神秘的天空', period: 'final', count: 25 }
      ]
    },
    g5_s1_social_kangxuan: {
      key: 'g5_s1_social_kangxuan',
      grade: 5,
      semester: 1,
      subject: 'social',
      publisher: 'kangxuan',
      file: './data/g5/s1/social_kangxuan.js',
      count: 100,
      label: '康軒五上社會正式題庫',
      units: [
        { id: 'u1', label: '第 1 單元 臺灣我的家', period: 'midterm', count: 25 },
        { id: 'u2', label: '第 2 單元 臺灣的自然環境與生活', period: 'midterm', count: 25 },
        { id: 'u3', label: '第 3 單元 尋根探源話臺灣', period: 'final', count: 25 },
        { id: 'u4', label: '第 4 單元 大航海時代的臺灣', period: 'final', count: 25 }
      ]
    },
    g5_s1_english_kangxuan: {
      key: 'g5_s1_english_kangxuan',
      grade: 5,
      semester: 1,
      subject: 'english',
      publisher: 'kangxuan',
      file: './data/g5/s1/english_kangxuan.js',
      count: 100,
      label: '康軒五上英語正式題庫',
      units: [
        { id: 'u1', label: 'Unit 1', period: 'midterm', count: 20 },
        { id: 'u2', label: 'Unit 2', period: 'midterm', count: 20 },
        { id: 'r1', label: 'Review 1', period: 'midterm', count: 10 },
        { id: 'u3', label: 'Unit 3', period: 'final', count: 20 },
        { id: 'u4', label: 'Unit 4', period: 'final', count: 20 },
        { id: 'r2', label: 'Review 2', period: 'final', count: 10 }
      ]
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
      label: '康軒三上國語示範卷',
      units: [
        { id: 'l1', label: '第 1 課', period: 'midterm', count: 1 },
        { id: 'l2', label: '第 2 課', period: 'midterm', count: 1 },
        { id: 'l3', label: '第 3 課', period: 'midterm', count: 1 },
        { id: 'l4', label: '第 4 課', period: 'midterm', count: 1 },
        { id: 'l5', label: '第 5 課', period: 'midterm', count: 1 },
        { id: 'l6', label: '第 6 課', period: 'midterm', count: 0 },
        { id: 'l7', label: '第 7 課', period: 'final', count: 1 },
        { id: 'l8', label: '第 8 課', period: 'final', count: 1 },
        { id: 'l9', label: '第 9 課', period: 'final', count: 1 },
        { id: 'l10', label: '第 10 課', period: 'final', count: 1 },
        { id: 'l11', label: '第 11 課', period: 'final', count: 1 },
        { id: 'l12', label: '第 12 課', period: 'final', count: 0 }
      ]
    },
    g3_s1_math_hanlin: {
      key: 'g3_s1_math_hanlin',
      grade: 3,
      semester: 1,
      subject: 'math',
      publisher: 'hanlin',
      file: './data/g3/s1/math_hanlin.js',
      count: 10,
      label: '翰林三上數學示範卷',
      units: [
        { id: 'u1', label: '第 1 單元 10000 以內的數', period: 'midterm', count: 1 },
        { id: 'u2', label: '第 2 單元 四位數的加減', period: 'midterm', count: 1 },
        { id: 'u3', label: '第 3 單元 毫米', period: 'midterm', count: 1 },
        { id: 'u4', label: '第 4 單元 乘法', period: 'midterm', count: 2 },
        { id: 'u5', label: '第 5 單元 角', period: 'midterm', count: 1 },
        { id: 'u6', label: '第 6 單元 除法', period: 'final', count: 1 },
        { id: 'u7', label: '第 7 單元 找規律與周長', period: 'final', count: 1 },
        { id: 'u8', label: '第 8 單元 分數與圓', period: 'final', count: 1 },
        { id: 'u9', label: '第 9 單元 公斤與公克', period: 'final', count: 1 }
      ]
    }
  };

  global.AVAILABLE_BANKS = AVAILABLE_BANKS;

  global.EXAM_REGISTRY = {
    schoolName: '臺中市豐原區南陽國小',
    appTitle: '三～六年級多元題型平板測驗系統',
    appVersion: '3.0.0',
    storagePrefix: 'nyes_exam_',
    defaultQuestionCount: 100,

    gradeOrder: [3, 4, 5, 6],
    grades: {
      3: { id: 'g3', grade: 3, label: '三年級' },
      4: { id: 'g4', grade: 4, label: '四年級' },
      5: { id: 'g5', grade: 5, label: '五年級' },
      6: { id: 'g6', grade: 6, label: '六年級' }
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

    periodLabels: {
      midterm: '期中考範圍',
      final: '期末考範圍'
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
      },
      g6_s1: {
        chinese: 'kangxuan',
        math: 'kangxuan',
        science: 'kangxuan',
        social: 'kangxuan',
        english: 'kangxuan'
      },
      g6_s2: {
        chinese: 'kangxuan',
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

    // 依臺灣學制強制鎖定上下學期：
    // 8月1日～隔年1月31日（月份 8,9,10,11,12,1）強制鎖定上學期 s1 (1)
    // 2月1日～7月31日（月份 2,3,4,5,6,7）強制鎖定下學期 s2 (2)
    getCurrentLockedSemester: function (dateObj) {
      const d = (dateObj && typeof dateObj.getMonth === 'function') ? dateObj : new Date();
      const month = d.getMonth() + 1; // 1 ~ 12
      if (month >= 2 && month <= 7) {
        return 2;
      }
      return 1;
    },

    getLockedSemesterInfo: function (dateObj) {
      const d = (dateObj && typeof dateObj.getMonth === 'function') ? dateObj : new Date();
      const semester = this.getCurrentLockedSemester(d);
      const pad = (n) => String(n).padStart(2, '0');
      const dateText = `${d.getFullYear()}/${pad(d.getMonth() + 1)}/${pad(d.getDate())}`;
      const semCfg = this.semesters[semester];
      return {
        semester,
        id: semCfg.id,
        label: semCfg.label,
        short: semCfg.short,
        month: d.getMonth() + 1,
        dateText,
        rangeText: semester === 1 ? '8/1～隔年 1/31 鎖定上學期' : '2/1～7/31 鎖定下學期'
      };
    },

    makeBankKey: function (grade, semester, subject, publisher) {
      return `g${grade}_s${semester}_${subject}_${publisher}`;
    },

    parseBankKey: function (bankKey) {
      const m = String(bankKey || '').match(/^g(\d+)_s(\d+)_([a-z]+)_([a-z]+)$/);
      if (!m) return null;
      return {
        grade: Number(m[1]),
        semester: Number(m[2]),
        subject: m[3],
        publisher: m[4]
      };
    },

    getBankMeta: function (grade, semester, subject, publisher) {
      const key = `g${grade}_s${semester}_${subject}_${publisher}`;
      return AVAILABLE_BANKS[key] || null;
    },

    getCurriculumUnitsFor: function (grade, semester, subject, publisher) {
      const map = global.CURRICULUM_MAP;
      const gKey = `g${grade}`;
      const sKey = `s${semester}`;
      if (
        map &&
        map[gKey] &&
        map[gKey][sKey] &&
        map[gKey][sKey][subject] &&
        Array.isArray(map[gKey][sKey][subject][publisher])
      ) {
        return map[gKey][sKey][subject][publisher];
      }
      return [];
    },

    getBankUnits: function (bankKey) {
      const parsed = this.parseBankKey(bankKey);
      const meta = AVAILABLE_BANKS[bankKey];
      if (parsed) {
        const curUnits = this.getCurriculumUnitsFor(
          parsed.grade,
          parsed.semester,
          parsed.subject,
          parsed.publisher
        );
        if (curUnits.length > 0) {
          const metaMap = {};
          if (meta && Array.isArray(meta.units)) {
            meta.units.forEach((u) => {
              metaMap[u.id] = u;
            });
          }
          return curUnits.map((u) => ({
            id: u.id,
            label: u.label,
            period: u.period,
            topicKeys: Array.isArray(u.topicKeys) ? u.topicKeys.slice() : [],
            count: metaMap[u.id] && typeof metaMap[u.id].count === 'number' ? metaMap[u.id].count : 0
          }));
        }
      }
      return (meta && Array.isArray(meta.units)) ? meta.units : [];
    },

    getUnitMeta: function (bankKey, unitId) {
      const units = this.getBankUnits(bankKey);
      return units.find((u) => u.id === unitId) || null;
    },

    getAvailablePublishersFor: function (grade, semester, subject) {
      return this.publisherOrder.filter((pub) =>
        Boolean(AVAILABLE_BANKS[`g${grade}_s${semester}_${subject}_${pub}`])
      );
    }
  };
})(window);
