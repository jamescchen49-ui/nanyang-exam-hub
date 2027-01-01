/* 臺中市豐原區南陽國小三～五年級題庫註冊表 */
(function (global) {
  'use strict';

  global.EXAM_BANK = global.EXAM_BANK || {};

  global.EXAM_REGISTRY = {
    schoolName: '臺中市豐原區南陽國小',
    appTitle: '三～五年級多元題型平板測驗系統',
    appVersion: '1.0.0',
    storagePrefix: 'nyes_exam_',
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
    subjectOrder: ['chinese', 'math', 'science', 'social', 'english'],
    subjects: {
      chinese: { id: 'chinese', name: '國語', icon: '📖', color: '#dc2626' },
      math: { id: 'math', name: '數學', icon: '📐', color: '#2563eb' },
      science: { id: 'science', name: '自然', icon: '🔬', color: '#16a34a' },
      social: { id: 'social', name: '社會', icon: '🗺️', color: '#d97706' },
      english: { id: 'english', name: '英語', icon: '🔤', color: '#7c3aed' }
    },
    grades: {
      3: {
        grade: 3,
        label: '三年級',
        badge: '三年級（已核對版本）',
        subjects: {
          chinese: {
            bankKey: 'g3_chinese',
            file: './data/g3/chinese.js',
            publisher: '康軒',
            publisherVerified: true,
            note: '三年級康軒版 108 課綱示範卷'
          },
          math: {
            bankKey: 'g3_math',
            file: './data/g3/math.js',
            publisher: '翰林',
            publisherVerified: true,
            note: '三年級翰林版 108 課綱示範卷'
          },
          science: {
            bankKey: 'g3_science',
            file: './data/g3/science.js',
            publisher: '康軒',
            publisherVerified: true,
            note: '三年級康軒版 108 課綱示範卷'
          },
          social: {
            bankKey: 'g3_social',
            file: './data/g3/social.js',
            publisher: '南一',
            publisherVerified: true,
            note: '三年級南一版 108 課綱示範卷'
          },
          english: {
            bankKey: 'g3_english',
            file: './data/g3/english.js',
            publisher: '翰林',
            publisherVerified: true,
            note: '三年級翰林版 108 課綱示範卷（支援離線語音朗讀）'
          }
        }
      },
      4: {
        grade: 4,
        label: '四年級',
        badge: '四年級（108 課綱通用）',
        subjects: {
          chinese: {
            bankKey: 'g4_chinese',
            file: './data/g4/chinese.js',
            publisher: '108 課綱通用（待核對版本）',
            publisherVerified: false,
            note: '四年級 108 課綱通用示範卷，日後可一鍵更新版本'
          },
          math: {
            bankKey: 'g4_math',
            file: './data/g4/math.js',
            publisher: '108 課綱通用（待核對版本）',
            publisherVerified: false,
            note: '四年級 108 課綱通用示範卷，日後可一鍵更新版本'
          },
          science: {
            bankKey: 'g4_science',
            file: './data/g4/science.js',
            publisher: '108 課綱通用（待核對版本）',
            publisherVerified: false,
            note: '四年級 108 課綱通用示範卷，日後可一鍵更新版本'
          },
          social: {
            bankKey: 'g4_social',
            file: './data/g4/social.js',
            publisher: '108 課綱通用（待核對版本）',
            publisherVerified: false,
            note: '四年級 108 課綱通用示範卷，日後可一鍵更新版本'
          },
          english: {
            bankKey: 'g4_english',
            file: './data/g4/english.js',
            publisher: '108 課綱通用（待核對版本）',
            publisherVerified: false,
            note: '四年級 108 課綱通用示範卷（支援離線語音朗讀）'
          }
        }
      },
      5: {
        grade: 5,
        label: '五年級',
        badge: '五年級（108 課綱通用）',
        subjects: {
          chinese: {
            bankKey: 'g5_chinese',
            file: './data/g5/chinese.js',
            publisher: '108 課綱通用（待核對版本）',
            publisherVerified: false,
            note: '五年級 108 課綱通用示範卷，日後可一鍵更新版本'
          },
          math: {
            bankKey: 'g5_math',
            file: './data/g5/math.js',
            publisher: '108 課綱通用（待核對版本）',
            publisherVerified: false,
            note: '五年級 108 課綱通用示範卷，日後可一鍵更新版本'
          },
          science: {
            bankKey: 'g5_science',
            file: './data/g5/science.js',
            publisher: '108 課綱通用（待核對版本）',
            publisherVerified: false,
            note: '五年級 108 課綱通用示範卷，日後可一鍵更新版本'
          },
          social: {
            bankKey: 'g5_social',
            file: './data/g5/social.js',
            publisher: '108 課綱通用（待核對版本）',
            publisherVerified: false,
            note: '五年級 108 課綱通用示範卷，日後可一鍵更新版本'
          },
          english: {
            bankKey: 'g5_english',
            file: './data/g5/english.js',
            publisher: '108 課綱通用（待核對版本）',
            publisherVerified: false,
            note: '五年級 108 課綱通用示範卷（支援離線語音朗讀）'
          }
        }
      }
    }
  };
})(window);
