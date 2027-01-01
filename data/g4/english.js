/* 四年級 英語（108 課綱通用示範卷，10 題，支援離線 TTS 朗讀） */
(function (global) {
  'use strict';
  global.EXAM_BANK = global.EXAM_BANK || {};
  global.EXAM_BANK.g4_english = [
    {
      id: 'g4_en_001',
      grade: 4,
      subject: 'english',
      unit: 'Weather',
      type: 'single',
      tts: 'How is the weather today? It is rainy and cool.',
      q: '【聽力理解】請先聆聽上方英語對話，選出今天的天氣狀況：',
      options: [
        '晴朗炎熱',
        '下雨又涼爽',
        '多雲又下雪',
        '大風又乾燥'
      ],
      ans: 1,
      exp: '"It is rainy and cool." 意思是「下雨又涼爽」。',
      points: 10
    },
    {
      id: 'g4_en_002',
      grade: 4,
      subject: 'english',
      unit: 'Telling Time',
      type: 'single',
      tts: 'What time is it? It is seven thirty. Time for school!',
      q: '【聽力理解】請聽語音內容，請問現在是幾點幾分？',
      options: [
        '6:30',
        '7:13',
        '7:30',
        '8:30'
      ],
      ans: 2,
      exp: '"seven thirty" 是 7 點 30 分（7:30），到了上學時間。',
      points: 10
    },
    {
      id: 'g4_en_003',
      grade: 4,
      subject: 'english',
      unit: 'Prepositions of Place',
      type: 'tf',
      tts: 'The soccer ball is under the desk.',
      q: '【聽力是非】請聽語音句子，判斷敘述是否相符：「那顆足球在書桌『上面』。」',
      ans: false,
      exp: '語音為 "under the desk"（在書桌「下面」），若在上面應為 "on the desk"，故本題錯誤。',
      points: 10
    },
    {
      id: 'g4_en_004',
      grade: 4,
      subject: 'english',
      unit: 'Weather & Nature Spelling',
      type: 'fill',
      tts: 'Sunny. Today is a sunny day.',
      q: '【聽音拼字】請聽語音並拼出「晴朗的」這個英語形容詞：',
      blanks: [
        { label: '晴朗的（5 個字母）', placeholder: '輸入英語單字', accept: ['sunny'] }
      ],
      exp: '「晴朗的」英語拼作 sunny。',
      points: 10
    },
    {
      id: 'g4_en_005',
      grade: 4,
      subject: 'english',
      unit: 'Food & Drinks',
      type: 'fill',
      tts: 'I want some milk and bread for breakfast.',
      q: '【聽音拼字】請聽語音，拼出早餐想吃的兩種食物單字：',
      blanks: [
        { label: '1. 牛奶（英語）', placeholder: '輸入英語單字', accept: ['milk'] },
        { label: '2. 麵包（英語）', placeholder: '輸入英語單字', accept: ['bread'] }
      ],
      exp: '牛奶是 milk，麵包是 bread。',
      points: 10
    },
    {
      id: 'g4_en_006',
      grade: 4,
      subject: 'english',
      unit: 'Daily Conversation',
      type: 'match',
      tts: 'Where are you going? What are you doing? What do you want?',
      q: '請將左欄的英語問句與右欄最合適的回答配對起來：',
      left: [
        'Where are you going?',
        'What are you doing?',
        'What do you want to eat?',
        'Where is my backpack?'
      ],
      right: [
        'I am reading a comic book.',
        'It is on the chair.',
        'I am going to the library.',
        'I want some noodles.'
      ],
      ans: [2, 0, 3, 1],
      exp: 'Where are you going? 問去哪裡；What are you doing? 問正在做什麼；What do you want to eat? 問想吃什麼；Where is my backpack? 問書包位置。',
      points: 10
    },
    {
      id: 'g4_en_007',
      grade: 4,
      subject: 'english',
      unit: 'Places in Town',
      type: 'match',
      tts: 'park, library, bookstore, supermarket',
      q: '請聽單字發音，並將左欄地點單字與右欄中文配對：',
      left: [
        'park',
        'library',
        'bookstore',
        'supermarket'
      ],
      right: [
        '書店',
        '超級市場',
        '公園',
        '圖書館'
      ],
      ans: [2, 3, 0, 1],
      exp: 'park 公園、library 圖書館、bookstore 書店、supermarket 超級市場。',
      points: 10
    },
    {
      id: 'g4_en_008',
      grade: 4,
      subject: 'english',
      unit: 'Present Continuous',
      type: 'order',
      q: '請將詞卡排成正確的現在進行式句子（意思：她正在廚房煮飯。）：',
      items: ['in', 'cooking', 'She', 'the kitchen.', 'is'],
      ans: ['She', 'is', 'cooking', 'in', 'the kitchen.'],
      joiner: ' ',
      exp: '現在進行式句型：主詞 ＋ be 動詞 ＋ V-ing ＋ 地點片語 → She is cooking in the kitchen.',
      points: 10
    },
    {
      id: 'g4_en_009',
      grade: 4,
      subject: 'english',
      unit: 'Asking Time & Activities',
      type: 'order',
      q: '請將詞卡排成正確的英語句子（意思：現在是吃晚餐的時間了。）：',
      items: ['for', 'time', 'It', 'dinner.', 'is'],
      ans: ['It', 'is', 'time', 'for', 'dinner.'],
      joiner: ' ',
      exp: '表示「到了做某事的時間」固定句型為 It is time for + 名詞：It is time for dinner.',
      points: 10
    },
    {
      id: 'g4_en_010',
      grade: 4,
      subject: 'english',
      unit: 'Food Preferences',
      type: 'open',
      tts: 'What do you want for lunch today?',
      q: '【聽力回覆】請聽上方問句，用完整英文句子寫出你今天午餐想吃什麼（句型提示：I want some ____ for lunch.）：',
      sample: 'I want some rice and soup for lunch.',
      rubric: [
        '正確套用 I want (some) ... 句型完整回應問句',
        '食物單字拼寫正確（如 rice, noodles, chicken, soup, salad, pizza 等）',
        '大小寫與句尾標點正確'
      ],
      exp: '問句 "What do you want for lunch today?" 詢問午餐想吃什麼，回答時可用 "I want some noodles for lunch."。',
      points: 10
    }
  ];
})(window);
