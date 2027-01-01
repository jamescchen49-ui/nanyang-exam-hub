/* 三年級上學期 國語（康軒版）108 課綱多元題型示範卷（10 題：期中第 1～6 課、期末第 7～12 課） */
(function (global) {
  'use strict';
  global.EXAM_BANK = global.EXAM_BANK || {};
  global.EXAM_BANK.g3_s1_chinese_kangxuan = [
    {
      id: 'g3_s1_ch_kx_001',
      grade: 3,
      semester: 1,
      subject: 'chinese',
      publisher: 'kangxuan',
      unitId: 'l1',
      examPeriod: 'midterm',
      unit: '第 1 課 字詞與語義辨析',
      type: 'single',
      q: '【康軒三上國語】下列哪一個句子中的「精神」一詞，意思和「他今天看起來很有精神」相同？',
      options: [
        '運動員展現了永不放棄的運動精神。',
        '睡飽之後，妹妹整個人精神百倍。',
        '這座紀念館保存了先民努力的精神。',
        '團隊合作是這場比賽最重要的精神。'
      ],
      ans: 1,
      exp: '題幹的「精神」指精力與活力；選項 B「精神百倍」同樣形容精力充沛。',
      points: 10
    },
    {
      id: 'g3_s1_ch_kx_002',
      grade: 3,
      semester: 1,
      subject: 'chinese',
      publisher: 'kangxuan',
      unitId: 'l2',
      examPeriod: 'midterm',
      unit: '第 2 課 修辭與句意理解',
      type: 'single',
      q: '「秋風輕輕走過稻田，金黃的稻穗開心地點頭微笑。」這句話主要運用了哪一種修辭技巧？',
      options: [
        '譬喻法',
        '擬人法',
        '設問法',
        '誇飾法'
      ],
      ans: 1,
      exp: '將秋風與稻穗描寫成會走路、會微笑點頭，是賦予自然物人的動作與情感的「擬人法」。',
      points: 10
    },
    {
      id: 'g3_s1_ch_kx_003',
      grade: 3,
      semester: 1,
      subject: 'chinese',
      publisher: 'kangxuan',
      unitId: 'l3',
      examPeriod: 'midterm',
      unit: '第 3 課 成語觀念判斷',
      type: 'tf',
      q: '成語「畫蛇添足」常用來比喻多此一舉，做了多餘的事反而弄巧成拙。',
      ans: true,
      exp: '「畫蛇添足」比喻做多餘的事反而壞事，敘述正確。',
      points: 10
    },
    {
      id: 'g3_s1_ch_kx_004',
      grade: 3,
      semester: 1,
      subject: 'chinese',
      publisher: 'kangxuan',
      unitId: 'l4',
      examPeriod: 'midterm',
      unit: '第 4 課 國字與注音',
      type: 'fill',
      q: '請依句子提示，在空格中填入正確的國字或注音：\n1. 下課鐘響，同學們在操場上開心地「ㄅㄣ」跑。\n2. 我們要「珍」惜每一滴水資源。',
      blanks: [
        { label: '1.「ㄅㄣ」跑（請填國字）', placeholder: '輸入 1 個國字', accept: ['奔'] },
        { label: '2.「珍」惜（請填注音）', placeholder: '輸入注音符號', accept: ['ㄓㄣ'] }
      ],
      exp: '「奔跑」的奔讀作 ㄅㄣ；「珍惜」的珍讀作 ㄓㄣ。',
      points: 10
    },
    {
      id: 'g3_s1_ch_kx_005',
      grade: 3,
      semester: 1,
      subject: 'chinese',
      publisher: 'kangxuan',
      unitId: 'l5',
      examPeriod: 'midterm',
      unit: '第 5 課 改錯字練習',
      type: 'fill',
      q: '下列兩個句子括號內各有一個錯別字，請填入正確的國字：\n1. 他寫了一張感「射」卡，謝謝同學的熱心幫忙。\n2. 假日時，我最喜歡「培」著奶奶一起去公園散步。',
      blanks: [
        { label: '1. 感「射」卡 → 正確國字', placeholder: '輸入正確國字', accept: ['謝'] },
        { label: '2.「培」著奶奶 → 正確國字', placeholder: '輸入正確國字', accept: ['陪'] }
      ],
      exp: '感謝卡片應作「謝」；陪伴長輩應作阜部的「陪」。',
      points: 10
    },
    {
      id: 'g3_s1_ch_kx_006',
      grade: 3,
      semester: 1,
      subject: 'chinese',
      publisher: 'kangxuan',
      unitId: 'l7',
      examPeriod: 'final',
      unit: '第 7 課 成語與意思配對',
      type: 'match',
      q: '請將左欄成語與右欄正確意思配對起來：',
      left: [
        '守株待兔',
        '井底之蛙',
        '一舉兩得',
        '狐假虎威'
      ],
      right: [
        '比喻見識短淺的人',
        '比喻倚靠別人勢力來嚇唬人',
        '做一件事同時獲得兩種好處',
        '比喻不知變通、妄想不勞而獲'
      ],
      ans: [3, 0, 2, 1],
      exp: '守株待兔＝妄想不勞而獲；井底之蛙＝見識短淺；一舉兩得＝一次得兩種好處；狐假虎威＝倚勢欺人。',
      points: 10
    },
    {
      id: 'g3_s1_ch_kx_007',
      grade: 3,
      semester: 1,
      subject: 'chinese',
      publisher: 'kangxuan',
      unitId: 'l8',
      examPeriod: 'final',
      unit: '第 8 課 句子重組',
      type: 'order',
      q: '請將下列詞卡排成一句通順完整的句子：',
      items: ['一起去看', '和家人', '假日的時候，', '盛開的櫻花。', '我最喜歡'],
      ans: ['假日的時候，', '我最喜歡', '和家人', '一起去看', '盛開的櫻花。'],
      joiner: '',
      exp: '依「時間 → 主詞與動作 → 對象 → 具體活動」排序最通順自然。',
      points: 10
    },
    {
      id: 'g3_s1_ch_kx_008',
      grade: 3,
      semester: 1,
      subject: 'chinese',
      publisher: 'kangxuan',
      unitId: 'l9',
      examPeriod: 'final',
      unit: '第 9 課 轉折複句重組',
      type: 'order',
      q: '請運用「雖然……但是……」將下列詞卡排成完整句子：',
      items: ['但是', '這道數學題', '我還是', '雖然', '很困難，', '把它算出來了。'],
      ans: ['雖然', '這道數學題', '很困難，', '但是', '我還是', '把它算出來了。'],
      joiner: '',
      exp: '「雖然……但是……」前半說明挑戰，後半表達克服困難的結果。',
      points: 10
    },
    {
      id: 'g3_s1_ch_kx_009',
      grade: 3,
      semester: 1,
      subject: 'chinese',
      publisher: 'kangxuan',
      unitId: 'l10',
      examPeriod: 'final',
      unit: '第 10 課 照樣寫短語',
      type: 'open',
      q: '照樣寫短語：\n例句：「（金黃）的（稻穗）在風中（輕輕搖擺）」\n請仿照結構寫出一個新的短語。',
      sample: '雪白的白雲在天空中慢慢飄動。',
      rubric: [
        '有使用恰當形容詞修飾名詞（例如：雪白的白雲、翠綠的小草）',
        '有交代清楚地點與疊字副詞修飾動作，語意通順',
        '錯別字少於 1 個且標點符號正確'
      ],
      exp: '掌握「形容詞＋的＋名詞＋在地點＋副詞＋動詞」詞性結構即可寫出優美短語。',
      points: 10
    },
    {
      id: 'g3_s1_ch_kx_010',
      grade: 3,
      semester: 1,
      subject: 'chinese',
      publisher: 'kangxuan',
      unitId: 'l11',
      examPeriod: 'final',
      unit: '第 11 課 造句練習',
      type: 'open',
      q: '請用「不但……而且……」造一個完整句子（描寫校園學習或家庭生活）。',
      sample: '姐姐不但字寫得很工整，而且還會主動幫忙整理客廳。',
      rubric: [
        '正確運用「不但……而且……」表達同一方向的遞進關係',
        '前後句主語連貫、語意完整合理',
        '字跡或輸入內容清楚，有加句尾標點'
      ],
      exp: '「不但……而且……」屬於遞進複句，後句補充更進一步的優點或特徵。',
      points: 10
    }
  ];
})(window);
