/* 五年級上學期 國語（南一版）108 課綱多元題型示範卷（10 題：期中第 1～6 課、期末第 7～12 課） */
(function (global) {
  'use strict';
  global.EXAM_BANK = global.EXAM_BANK || {};
  global.EXAM_BANK.g5_s1_chinese_nanyi = [
    {
      id: 'g5_s1_ch_ny_001',
      grade: 5,
      semester: 1,
      subject: 'chinese',
      publisher: 'nanyi',
      unitId: 'l1',
      examPeriod: 'midterm',
      unit: '第 1 課 字詞與語境辨析',
      type: 'single',
      q: '【南一五上國語】下列哪一個句子中，成語的使用「最恰當」？',
      options: [
        '他面對突發狀況總能臨危不亂、冷靜應對，表現令人「刮目相看」。',
        '這座新落成的圖書館寬敞明亮，書架排列真是「烏煙瘴氣」。',
        '大家齊心協力完成班級壁報，合作精神真是「各自為政」。',
        '姐姐每天按時複習功課，成績進步真是「畫餅充饑」。'
      ],
      ans: 0,
      exp: '「刮目相看」形容人有顯著進步而令人另眼看待，符合句意；其餘選項皆為貶義或語意不合。',
      points: 10
    },
    {
      id: 'g5_s1_ch_ny_002',
      grade: 5,
      semester: 1,
      subject: 'chinese',
      publisher: 'nanyi',
      unitId: 'l2',
      examPeriod: 'midterm',
      unit: '第 2 課 修辭技巧賞析',
      type: 'single',
      q: '「高山巍峨，低谷幽靜；朝陽燦爛，暮色溫柔。」這句描寫景物的文句主要運用了哪兩種修辭技巧？',
      options: [
        '映襯與排比（對偶）',
        '設問與誇飾',
        '頂真與借代',
        '擬人與回文'
      ],
      ans: 0,
      exp: '以高對低、朝對暮形成鮮明對比屬於「映襯」；字數相等、詞性相對且結構整齊屬於對偶／排比。',
      points: 10
    },
    {
      id: 'g5_s1_ch_ny_003',
      grade: 5,
      semester: 1,
      subject: 'chinese',
      publisher: 'nanyi',
      unitId: 'l3',
      examPeriod: 'midterm',
      unit: '第 3 課 標點與書信格式',
      type: 'tf',
      q: '在文章中引用別人的話或強調特定專有名詞時，通常會使用引號「　」來標示，使讀者一眼看清範圍。',
      ans: true,
      exp: '單引號「　」常用於標示對話、引文或特別強調的詞語；引號中若再引用則使用雙引號『　』。',
      points: 10
    },
    {
      id: 'g5_s1_ch_ny_004',
      grade: 5,
      semester: 1,
      subject: 'chinese',
      publisher: 'nanyi',
      unitId: 'l4',
      examPeriod: 'midterm',
      unit: '第 4 課 國字與注音',
      type: 'fill',
      q: '請依句子提示，在空格中填入正確的國字或注音：\n1. 這件木雕作品的紋理十分細「膩」。\n2. 為了準備演講比賽，他每天在鏡子前反覆練「ㄒㄧˊ」。',
      blanks: [
        { label: '1. 細「膩」（請填注音）', placeholder: '輸入注音符號', accept: ['ㄋㄧˋ'] },
        { label: '2. 練「ㄒㄧˊ」（請填國字）', placeholder: '輸入 1 個國字', accept: ['習'] }
      ],
      exp: '「細膩」的膩讀作 ㄋㄧˋ；「練習」的習寫作「習」。',
      points: 10
    },
    {
      id: 'g5_s1_ch_ny_005',
      grade: 5,
      semester: 1,
      subject: 'chinese',
      publisher: 'nanyi',
      unitId: 'l5',
      examPeriod: 'midterm',
      unit: '第 5 課 成語改錯字',
      type: 'fill',
      q: '下列兩個成語括號內各有一個錯別字，請填入正確的國字：\n1. 按「步」就班（依照順序與步驟做事）\n2. 迫不「急」待（心情非常急切、等不及）',
      blanks: [
        { label: '1. 按「步」就班 → 正確國字', placeholder: '輸入正確國字', accept: ['部'] },
        { label: '2. 迫不「急」待 → 正確國字', placeholder: '輸入正確國字', accept: ['及'] }
      ],
      exp: '正確寫法分別為「按部就班」與「迫不及待」，兩者皆為高年級高頻易錯字。',
      points: 10
    },
    {
      id: 'g5_s1_ch_ny_006',
      grade: 5,
      semester: 1,
      subject: 'chinese',
      publisher: 'nanyi',
      unitId: 'l7',
      examPeriod: 'final',
      unit: '第 7 課 成語與意思配對',
      type: 'match',
      q: '請將左欄的成語與右欄正確的釋義配對起來：',
      left: [
        '水落石出',
        '雪中送炭',
        '錦上添花',
        '杞人憂天'
      ],
      right: [
        '比喻在別人最困難的時候給予即時幫助',
        '比喻事情的真相最後完全顯露出來',
        '比喻為沒有必要的事過度擔憂',
        '比喻好上加好、美上添美'
      ],
      ans: [1, 0, 3, 2],
      exp: '水落石出＝真相大白；雪中送炭＝及時濟困；錦上添花＝好上加好；杞人憂天＝無謂擔憂。',
      points: 10
    },
    {
      id: 'g5_s1_ch_ny_007',
      grade: 5,
      semester: 1,
      subject: 'chinese',
      publisher: 'nanyi',
      unitId: 'l8',
      examPeriod: 'final',
      unit: '第 8 課 關聯句型重組',
      type: 'order',
      q: '請將下列詞卡排成一句通順的「無論……都……」條件複句：',
      items: ['都應該', '我們', '保持冷靜', '無論', '遇到多大的困難，', '勇敢面對。'],
      ans: ['無論', '遇到多大的困難，', '我們', '都應該', '保持冷靜', '勇敢面對。'],
      joiner: '',
      exp: '「無論……都……」表示在任何條件下結果都相同，語序為條件在前、結果在後。',
      points: 10
    },
    {
      id: 'g5_s1_ch_ny_008',
      grade: 5,
      semester: 1,
      subject: 'chinese',
      publisher: 'nanyi',
      unitId: 'l9',
      examPeriod: 'final',
      unit: '第 9 課 段落邏輯排序',
      type: 'order',
      q: '請將下列四句排成「總起 → 舉例 → 省思 → 結語」條理分明的短段：',
      items: [
        '因此，養成多方查證的好習慣，才能做個聰明的數位公民。',
        '網路上的資訊五花八門，並不是每一則消息都正確可靠。',
        '如果我們不加思考就隨意轉傳，可能會讓更多人受到誤導。',
        '例如社群平臺上常流傳誇大不實的飲食偏方或假訊息。'
      ],
      ans: [
        '網路上的資訊五花八門，並不是每一則消息都正確可靠。',
        '例如社群平臺上常流傳誇大不實的飲食偏方或假訊息。',
        '如果我們不加思考就隨意轉傳，可能會讓更多人受到誤導。',
        '因此，養成多方查證的好習慣，才能做個聰明的數位公民。'
      ],
      joiner: '',
      exp: '先提出核心現象，再以「例如」舉證、假設未查證的後果，最後以「因此」總結建議。',
      points: 10
    },
    {
      id: 'g5_s1_ch_ny_009',
      grade: 5,
      semester: 1,
      subject: 'chinese',
      publisher: 'nanyi',
      unitId: 'l10',
      examPeriod: 'final',
      unit: '第 10 課 造句練習',
      type: 'open',
      q: '請使用「寧可……也不……」造一個完整通順的句子（表現做人處事的原則或堅持）。',
      sample: '我寧可多花一點時間自己思考解題，也不願抄襲同學的答案交差。',
      rubric: [
        '正確運用「寧可……也不……」呈現堅定取捨的選擇關係',
        '前後內容合乎常理且語氣自然通順',
        '標點符號完整且無明顯錯別字'
      ],
      exp: '「寧可 A，也不 B」用來表達經過衡量後，願意承受 A 的辛苦也絕不選擇 B。',
      points: 10
    },
    {
      id: 'g5_s1_ch_ny_010',
      grade: 5,
      semester: 1,
      subject: 'chinese',
      publisher: 'nanyi',
      unitId: 'l11',
      examPeriod: 'final',
      unit: '第 11 課 閱讀反思短寫',
      type: 'open',
      q: '【情境短寫】班級要舉辦「二手書交換市集」，請用 2～3 句話推薦一本你喜歡的課外書，說明這本書最吸引你的地方。',
      sample: '我想推薦《小王子》，這本書透過小王子拜訪各個星球的旅程，讓我們反思大人的世界與友誼的珍貴。文字優美又充滿想像力，非常適合和同學一起討論。',
      rubric: [
        '有寫出明確的書名或書籍主題，且內容達 2 句以上',
        '具體說明推薦理由或令自己感動的特色',
        '語句通順、標點符號使用正確'
      ],
      exp: '寫推薦短文時可採「書名＋內容亮點＋閱讀收穫」三步驟，讓讀者產生興趣。',
      points: 10
    }
  ];
})(window);
