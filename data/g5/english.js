/* 五年級 英語（108 課綱通用示範卷，10 題，支援離線 TTS 朗讀） */
(function (global) {
  'use strict';
  global.EXAM_BANK = global.EXAM_BANK || {};
  global.EXAM_BANK.g5_english = [
    {
      id: 'g5_en_001',
      grade: 5,
      subject: 'english',
      unit: 'School Subjects & Days',
      type: 'single',
      tts: 'We have science and music classes on Wednesday.',
      q: '【聽力理解】請點擊語音聆聽句子，請問星期三有哪兩門課？',
      options: [
        '數學與體育',
        '自然與音樂',
        '美術與英語',
        '國語與社會'
      ],
      ans: 1,
      exp: '語音為 "We have science and music classes on Wednesday."（我們星期三有自然課和音樂課）。',
      points: 10
    },
    {
      id: 'g5_en_002',
      grade: 5,
      subject: 'english',
      unit: 'Health & Symptoms',
      type: 'single',
      tts: 'What is wrong with you? I have a headache and a fever.',
      q: '【聽力理解】請聽對話內容，回答這個人身體哪裡不舒服？',
      options: [
        '牙痛與流鼻水',
        '肚子痛與咳嗽',
        '頭痛與發燒',
        '喉嚨痛與腳痛'
      ],
      ans: 2,
      exp: '"a headache" 是頭痛，"a fever" 是發燒。',
      points: 10
    },
    {
      id: 'g5_en_003',
      grade: 5,
      subject: 'english',
      unit: 'Hobbies & Free Time',
      type: 'tf',
      tts: 'My brother likes playing basketball after school.',
      q: '【聽力是非】請聽語音句子，判斷敘述是否正確：「我的兄弟喜歡放學後打籃球。」',
      ans: true,
      exp: '"My brother likes playing basketball after school." 意思是「我的兄弟喜歡放學後打籃球」，敘述完全相符。',
      points: 10
    },
    {
      id: 'g5_en_004',
      grade: 5,
      subject: 'english',
      unit: 'Days of the Week',
      type: 'fill',
      tts: 'Friday. My favorite day of the week is Friday.',
      q: '【聽音拼字】請聽語音，拼出「星期五」的英語單字（大小寫皆可）：',
      blanks: [
        { label: '星期五（英語）', placeholder: '輸入英語單字', accept: ['Friday', 'friday'] }
      ],
      exp: '星期五的英語拼寫為 Friday（正式書寫首字母需大寫）。',
      points: 10
    },
    {
      id: 'g5_en_005',
      grade: 5,
      subject: 'english',
      unit: 'Seasons',
      type: 'fill',
      tts: 'Summer is hot, and winter is cold.',
      q: '【聽音拼字】請聽語音，分別拼出句子裡提到的兩個季節單字：',
      blanks: [
        { label: '1. 夏天（英語）', placeholder: '輸入英語單字', accept: ['summer'] },
        { label: '2. 冬天（英語）', placeholder: '輸入英語單字', accept: ['winter'] }
      ],
      exp: '夏天為 summer，冬天為 winter。',
      points: 10
    },
    {
      id: 'g5_en_006',
      grade: 5,
      subject: 'english',
      unit: 'Daily Q&A',
      type: 'match',
      tts: 'What day is today? What is your favorite subject? How do you go to school?',
      q: '請將左欄的英語問句與右欄最恰當的回答配對起來：',
      left: [
        'What day is today?',
        'What is your favorite subject?',
        'How do you go to school?',
        'Does she like swimming?'
      ],
      right: [
        'I go to school on foot.',
        'Yes, she does.',
        'It is Tuesday.',
        'My favorite subject is math.'
      ],
      ans: [2, 3, 0, 1],
      exp: 'What day 問星期幾；favorite subject 問最愛科目；How do you go to school 問交通方式；Does she... 用 Yes, she does. 簡答。',
      points: 10
    },
    {
      id: 'g5_en_007',
      grade: 5,
      subject: 'english',
      unit: 'School Subjects',
      type: 'match',
      tts: 'science, art, music, math',
      q: '請聽發音，並將英語科目名稱與中文意思配對：',
      left: [
        'science',
        'art',
        'music',
        'math'
      ],
      right: [
        '數學',
        '美術',
        '自然科學',
        '音樂'
      ],
      ans: [2, 1, 3, 0],
      exp: 'science 自然、art 美術、music 音樂、math 數學。',
      points: 10
    },
    {
      id: 'g5_en_008',
      grade: 5,
      subject: 'english',
      unit: 'Simple Present Tense',
      type: 'order',
      q: '請將英文詞卡排成正確句子（意思：他每天騎腳踏車去上學。）：',
      items: ['by', 'goes', 'He', 'bike.', 'to school'],
      ans: ['He', 'goes', 'to school', 'by', 'bike.'],
      joiner: ' ',
      exp: '第三人稱單數現在式動詞加 -es（goes），交通方式用 by bike：He goes to school by bike.',
      points: 10
    },
    {
      id: 'g5_en_009',
      grade: 5,
      subject: 'english',
      unit: 'Asking About Free Time',
      type: 'order',
      q: '請將英文詞卡排成正確問句（意思：你週末通常做什麼？）：',
      items: ['on', 'do', 'What', 'the weekend?', 'you do'],
      ans: ['What', 'do', 'you do', 'on', 'the weekend?'],
      joiner: ' ',
      exp: '疑問詞 What ＋ 助動詞 do ＋ 主詞 you ＋ 原形動詞 do ＋ 時間片語：What do you do on the weekend?',
      points: 10
    },
    {
      id: 'g5_en_010',
      grade: 5,
      subject: 'english',
      unit: 'Weekend Activities',
      type: 'open',
      tts: 'What do you like to do on the weekend?',
      q: '【聽力回覆與造句】請聽上方問句，用完整英文句子寫出你週末喜歡做的活動（句型提示：I like to ____ on the weekend.）：',
      sample: 'I like to ride a bike and read books on the weekend.',
      rubric: [
        '正確運用 I like to + 原形動詞 (或 I like + V-ing) 句型完整作答',
        '活動詞彙拼寫正確且符合邏輯（如 play basketball, read books, listen to music, ride a bike）',
        '句首大寫與句尾標點正確'
      ],
      exp: '問句 "What do you like to do on the weekend?" 詢問週末興趣活動，可用 "I like to ... on the weekend." 完整回答。',
      points: 10
    }
  ];
})(window);
