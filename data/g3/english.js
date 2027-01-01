/* 三年級 英語（翰林）108 課綱多元題型示範卷（10 題，支援離線 TTS 朗讀） */
(function (global) {
  'use strict';
  global.EXAM_BANK = global.EXAM_BANK || {};
  global.EXAM_BANK.g3_english = [
    {
      id: 'g3_en_001',
      grade: 3,
      subject: 'english',
      unit: 'Greetings & Daily Talk',
      type: 'single',
      tts: 'Good morning! How are you today?',
      q: '【聽力理解】請先點擊上方語音按鈕聆聽問候語，選出最適合的英語回答：',
      options: [
        'I am fine, thank you.',
        'It is a red pen.',
        'I am nine years old.',
        'Good night!'
      ],
      ans: 0,
      exp: '語音說的是 "Good morning! How are you today?"（早安！你今天好嗎？），最適合回答 "I am fine, thank you."。',
      points: 10
    },
    {
      id: 'g3_en_002',
      grade: 3,
      subject: 'english',
      unit: 'Colors & Classroom Objects',
      type: 'single',
      tts: 'My pencil case is blue.',
      q: '【聽力理解】請聽語音句子，選出這句話描述的物品與顏色：',
      options: [
        '紅色的書包',
        '藍色的鉛筆盒',
        '黃色的橡皮擦',
        '綠色的尺'
      ],
      ans: 1,
      exp: '"My pencil case is blue." 意思是「我的鉛筆盒是藍色的」。',
      points: 10
    },
    {
      id: 'g3_en_003',
      grade: 3,
      subject: 'english',
      unit: 'Animals',
      type: 'tf',
      tts: 'Look! It is a big elephant.',
      q: '【聽力是非】請聽語音句子，判斷下列中文翻譯是否正確：「看！那是一隻小小隻的老鼠。」',
      ans: false,
      exp: '語音說的是 "Look! It is a big elephant."，意思是「看！那是一隻大象」，而非小老鼠，故為錯誤。',
      points: 10
    },
    {
      id: 'g3_en_004',
      grade: 3,
      subject: 'english',
      unit: 'Phonics & Spelling',
      type: 'fill',
      tts: 'apple. I like to eat an apple.',
      q: '【聽音拼字】請聽語音並依中文提示拼出正確的英語單字（大小寫皆可）：',
      blanks: [
        { label: '蘋果（5 個字母）', placeholder: '輸入英語單字', accept: ['apple'] }
      ],
      exp: '「蘋果」的英語拼法為 apple。',
      points: 10
    },
    {
      id: 'g3_en_005',
      grade: 3,
      subject: 'english',
      unit: 'Numbers & Colors',
      type: 'fill',
      tts: 'Seven. Green. I have seven green books.',
      q: '【聽音拼字】請聽語音，分別拼出句子裡的「數字」與「顏色」兩個單字：',
      blanks: [
        { label: '1. 數字 7（英語）', placeholder: '輸入英語單字', accept: ['seven'] },
        { label: '2. 綠色（英語）', placeholder: '輸入英語單字', accept: ['green'] }
      ],
      exp: '數字 7 是 seven，綠色是 green。',
      points: 10
    },
    {
      id: 'g3_en_006',
      grade: 3,
      subject: 'english',
      unit: 'Everyday Q&A',
      type: 'match',
      tts: 'What is your name? How old are you? What color is it?',
      q: '請將左欄的英語問句與右欄最恰當的答句配對起來：',
      left: [
        'What is your name?',
        'How old are you?',
        'What is this?',
        'Thank you very much.'
      ],
      right: [
        'It is a ruler.',
        'You are welcome.',
        'My name is Kevin.',
        'I am nine years old.'
      ],
      ans: [2, 3, 0, 1],
      exp: '問名字答 My name is...；問年齡答 I am nine years old.；問物品答 It is a ruler.；道謝回應 You are welcome.。',
      points: 10
    },
    {
      id: 'g3_en_007',
      grade: 3,
      subject: 'english',
      unit: 'Family Members',
      type: 'match',
      tts: 'father, mother, brother, sister',
      q: '請點擊語音聽發音，並將英語家庭稱謂與中文意思配對：',
      left: [
        'father',
        'mother',
        'brother',
        'sister'
      ],
      right: [
        '媽媽',
        '哥哥／弟弟',
        '姐姐／妹妹',
        '爸爸'
      ],
      ans: [3, 0, 1, 2],
      exp: 'father 爸爸、mother 媽媽、brother 兄弟、sister 姐妹。',
      points: 10
    },
    {
      id: 'g3_en_008',
      grade: 3,
      subject: 'english',
      unit: 'Sentence Order',
      type: 'order',
      q: '請將英文詞卡依序排成正確句子（意思：這是一隻可愛的貓。）：',
      items: ['cat.', 'is', 'This', 'cute', 'a'],
      ans: ['This', 'is', 'a', 'cute', 'cat.'],
      joiner: ' ',
      exp: '英文介紹物品句型為 This is a + 形容詞 + 名詞：This is a cute cat.',
      points: 10
    },
    {
      id: 'g3_en_009',
      grade: 3,
      subject: 'english',
      unit: 'Sentence Order',
      type: 'order',
      q: '請將英文詞卡排成正確的問句（意思：你會游泳嗎？）：',
      items: ['swim?', 'you', 'Can'],
      ans: ['Can', 'you', 'swim?'],
      joiner: ' ',
      exp: '詢問能力使用助動詞 Can 開頭：Can you swim?',
      points: 10
    },
    {
      id: 'g3_en_010',
      grade: 3,
      subject: 'english',
      unit: 'Self Introduction',
      type: 'open',
      tts: 'Hello! What color do you like?',
      q: '【聽力回覆與造句】請聽上方問句，用英文完整句子回答你最喜歡的顏色（句型提示：I like ____.）：',
      sample: 'I like blue.',
      rubric: [
        '有使用完整英文句型「I like + 顏色單字.」作答',
        '顏色單字拼寫正確（例如 red, blue, yellow, green, pink, purple 等）',
        '句首 I 有大寫且句尾有加上句點'
      ],
      exp: '問句 "What color do you like?" 詢問你喜歡什麼顏色，可用 "I like blue." 或 "I like green." 回答。',
      points: 10
    }
  ];
})(window);
