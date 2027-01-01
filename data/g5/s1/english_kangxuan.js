/* 五年級上學期 英語（康軒版）108 課綱多元題型示範卷（10 題：期中 U1~R1、期末 U3~R2，支援離線 TTS 朗讀） */
(function (global) {
  'use strict';
  global.EXAM_BANK = global.EXAM_BANK || {};
  global.EXAM_BANK.g5_s1_english_kangxuan = [
    {
      id: 'g5_s1_en_kx_001',
      grade: 5,
      semester: 1,
      subject: 'english',
      publisher: 'kangxuan',
      unitId: 'u1',
      examPeriod: 'midterm',
      unit: 'Unit 1 Days of the Week & Classes',
      type: 'single',
      tts: 'We have science and art classes on Thursday.',
      q: '【康軒五上英語・聽力理解】請先點擊上方語音按鈕，請問星期四有哪兩門課？',
      options: [
        '數學與體育',
        '自然與美術',
        '音樂與社會',
        '國語與英語'
      ],
      ans: 1,
      exp: '語音為 "We have science and art classes on Thursday."（我們星期四有自然課與美術課）。',
      points: 10
    },
    {
      id: 'g5_s1_en_kx_002',
      grade: 5,
      semester: 1,
      subject: 'english',
      publisher: 'kangxuan',
      unitId: 'u2',
      examPeriod: 'midterm',
      unit: 'Unit 2 Daily Routines & Time',
      type: 'single',
      tts: 'I get up at six thirty and go to school at seven twenty.',
      q: '【聽力理解】請聽語音內容，這個人每天早上幾點起床？',
      options: [
        '6:13',
        '6:30',
        '7:20',
        '7:30'
      ],
      ans: 1,
      exp: '"get up at six thirty" 是指早上 6 點 30 分起床；7:20 是去上學的時間。',
      points: 10
    },
    {
      id: 'g5_s1_en_kx_003',
      grade: 5,
      semester: 1,
      subject: 'english',
      publisher: 'kangxuan',
      unitId: 'u4',
      examPeriod: 'final',
      unit: 'Unit 4 Free-Time Activities',
      type: 'tf',
      tts: 'My sister likes listening to music on Sunday.',
      q: '【聽力是非】請聽語音句子，判斷下列中文翻譯是否正確：「我的姐妹喜歡在星期日聽音樂。」',
      ans: true,
      exp: '"My sister likes listening to music on Sunday." 意思即為「我的姐妹喜歡在星期日聽音樂」，敘述正確。',
      points: 10
    },
    {
      id: 'g5_s1_en_kx_004',
      grade: 5,
      semester: 1,
      subject: 'english',
      publisher: 'kangxuan',
      unitId: 'u1',
      examPeriod: 'midterm',
      unit: 'Unit 1 Days of the Week Spelling',
      type: 'fill',
      tts: 'Wednesday. Today is Wednesday.',
      q: '【聽音拼字】請聽語音並拼出「星期三」的英語單字（大小寫皆可）：',
      blanks: [
        { label: '星期三（英語）', placeholder: '輸入英語單字', accept: ['Wednesday', 'wednesday'] }
      ],
      exp: '星期三的英語拼寫為 Wednesday（注意中間不發音的 d）。',
      points: 10
    },
    {
      id: 'g5_s1_en_kx_005',
      grade: 5,
      semester: 1,
      subject: 'english',
      publisher: 'kangxuan',
      unitId: 'u3',
      examPeriod: 'final',
      unit: 'Unit 3 School Subjects Spelling',
      type: 'fill',
      tts: 'Math and music. I like math and music.',
      q: '【聽音拼字】請聽語音，分別拼出句子裡的兩個科目英語單字：',
      blanks: [
        { label: '1. 數學（英語）', placeholder: '輸入英語單字', accept: ['math'] },
        { label: '2. 音樂（英語）', placeholder: '輸入英語單字', accept: ['music'] }
      ],
      exp: '數學拼作 math，音樂拼作 music。',
      points: 10
    },
    {
      id: 'g5_s1_en_kx_006',
      grade: 5,
      semester: 1,
      subject: 'english',
      publisher: 'kangxuan',
      unitId: 'r2',
      examPeriod: 'final',
      unit: 'Review 2 Everyday Q&A',
      type: 'match',
      tts: 'What day is today? What time do you go to bed? What subject do you like?',
      q: '請將左欄的英語問句與右欄最恰當的回答配對起來：',
      left: [
        'What day is today?',
        'What subject do you like?',
        'What time do you go to bed?',
        'Does he play basketball?'
      ],
      right: [
        'I go to bed at nine thirty.',
        'Yes, he does.',
        'It is Friday.',
        'I like science.'
      ],
      ans: [2, 3, 0, 1],
      exp: 'What day 問星期幾；What subject 問科目；What time 問時間；Does he... 以 Yes, he does. 簡答。',
      points: 10
    },
    {
      id: 'g5_s1_en_kx_007',
      grade: 5,
      semester: 1,
      subject: 'english',
      publisher: 'kangxuan',
      unitId: 'u2',
      examPeriod: 'midterm',
      unit: 'Unit 2 Daily Actions',
      type: 'match',
      tts: 'get up, brush my teeth, do my homework, go to bed',
      q: '請點擊語音聽發音，並將英語日常作息片語與中文意思配對：',
      left: [
        'get up',
        'brush my teeth',
        'do my homework',
        'go to bed'
      ],
      right: [
        '寫我的功課',
        '上床睡覺',
        '起床',
        '刷牙'
      ],
      ans: [2, 3, 0, 1],
      exp: 'get up 起床、brush my teeth 刷牙、do my homework 寫功課、go to bed 上床睡覺。',
      points: 10
    },
    {
      id: 'g5_s1_en_kx_008',
      grade: 5,
      semester: 1,
      subject: 'english',
      publisher: 'kangxuan',
      unitId: 'r1',
      examPeriod: 'midterm',
      unit: 'Review 1 Sentence Order',
      type: 'order',
      q: '請將英文詞卡依序排成正確句子（意思：我們星期二有英語課。）：',
      items: ['on', 'have', 'We', 'Tuesday.', 'English class'],
      ans: ['We', 'have', 'English class', 'on', 'Tuesday.'],
      joiner: ' ',
      exp: '星期前介系詞用 on：We have English class on Tuesday.',
      points: 10
    },
    {
      id: 'g5_s1_en_kx_009',
      grade: 5,
      semester: 1,
      subject: 'english',
      publisher: 'kangxuan',
      unitId: 'u4',
      examPeriod: 'final',
      unit: 'Unit 4 Sentence Order',
      type: 'order',
      q: '請將英文詞卡排成正確問句（意思：你週末通常做什麼？）：',
      items: ['on', 'do', 'What', 'the weekend?', 'you do'],
      ans: ['What', 'do', 'you do', 'on', 'the weekend?'],
      joiner: ' ',
      exp: '疑問詞 What ＋ 助動詞 do ＋ 主詞 you ＋ 原形動詞 do ＋ 時間片語：What do you do on the weekend?',
      points: 10
    },
    {
      id: 'g5_s1_en_kx_010',
      grade: 5,
      semester: 1,
      subject: 'english',
      publisher: 'kangxuan',
      unitId: 'u3',
      examPeriod: 'final',
      unit: 'Unit 3 Favorite Subject & Reason',
      type: 'open',
      tts: 'What is your favorite subject at school?',
      q: '【聽力回覆與造句】請聽上方問句，用完整英文句子回答你最喜歡的學校科目（句型提示：My favorite subject is ____.）：',
      sample: 'My favorite subject is science.',
      rubric: [
        '正確運用 My favorite subject is ... 或 I like ... 句型完整回應',
        '科目單字拼寫正確（如 math, science, English, music, art, PE 等）',
        '句首大寫與句尾標點正確'
      ],
      exp: '問句 "What is your favorite subject at school?" 詢問最喜歡的科目，可用 "My favorite subject is art." 回答。',
      points: 10
    }
  ];
})(window);
