/* ==========================================================================
   臺中市豐原區南陽國小 三～六年級多元題型平板測驗系統 — 英語動態組合＋離線聽力引擎
   涵蓋 g3～g6 上下學期 × 康軒／翰林／南一全版本（嚴格遵守 108 課綱分級不超綱）
   強制多元題型配比（100 題）：
     - single : 30 題（含聽力理解、日常對話、文法／時態／介系詞單選）
     - fill   : 25 題（含聽音拼字、單字拼寫、動詞變化／介系詞／可數不可數填空，大小寫容錯）
     - match  : 20 題（動態隨機抽 4 組中英單字／日常問答／動詞配對，含語音朗讀配對）
     - order  : 20 題（動態打亂單字卡重組完整英文句，joiner: ' '）
     - tf     :  5 題（含聽力句意與文法正誤是非題）
   離線語音聽力保證：每份 100 題試卷至少 25 題（預設 34～40 題）附帶標準英文 tts 欄位。
   零外部依賴、零個資，搭配 seenHashes / excludeHashes 動態避開近期已出題目。
   ========================================================================== */
(function (global) {
  'use strict';

  global.GEN_SUBJECTS = global.GEN_SUBJECTS || {};

  const TARGET_RATIO = {
    single: 30,
    fill: 25,
    match: 20,
    order: 20,
    tf: 5
  };

  const MIN_TTS_PER_100 = 28; // 高於 25 題紅線，確保任何配額與種子混搭皆 >= 25 題
  const PUB_ABBR = { kangxuan: 'kx', hanlin: 'hl', nanyi: 'ny' };

  const NAMES_M = ['Tom', 'Ben', 'Sam', 'Leo', 'Max', 'Tim'];
  const NAMES_F = ['Amy', 'Mia', 'Lucy', 'Emma', 'Lily', 'Nina'];
  const ALL_NAMES = NAMES_M.concat(NAMES_F);

  /* ==================== 通用工具 ==================== */
  function shuffle(arr) {
    const a = arr.slice();
    for (let i = a.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      const tmp = a[i];
      a[i] = a[j];
      a[j] = tmp;
    }
    return a;
  }

  function pick(arr) {
    return arr[Math.floor(Math.random() * arr.length)];
  }

  function sampleN(arr, n) {
    return shuffle(arr).slice(0, Math.min(n, arr.length));
  }

  function normalizeStem(text) {
    return String(text == null ? '' : text)
      .replace(/\s+/g, '')
      .replace(/[，。！？、；：（）()「」『』]/g, '')
      .toLowerCase();
  }

  function buildExcludeSet(ctx) {
    const set = new Set();
    const addSource = (src) => {
      if (!src) return;
      if (src instanceof Set) src.forEach((v) => set.add(v));
      else if (Array.isArray(src)) src.forEach((v) => set.add(v));
    };
    addSource(ctx.seenHashes);
    addSource(ctx.excludeHashes);
    return set;
  }

  function caseAccepts(word) {
    const s = String(word).trim();
    const set = new Set([s, s.toLowerCase()]);
    if (s.length > 0) {
      set.add(s[0].toUpperCase() + s.slice(1).toLowerCase());
    }
    return Array.from(set);
  }

  function maskWordHint(word) {
    const letters = word.split('');
    if (letters.length <= 3) {
      return `${letters[0]} _ ${letters[letters.length - 1]}`;
    }
    return letters.map((ch, i) => {
      if (ch === ' ') return ' / ';
      if (i === 0 || i === letters.length - 1) return ch;
      if (i % 2 === 1) return '_';
      return ch;
    }).join(' ');
  }

  function articleFor(word) {
    return /^[aeiou]/i.test(String(word).trim()) ? 'an' : 'a';
  }

  /* ==================== 各版本單元主題標籤對照 ==================== */
  const UNIT_TOPICS = {
    g3_s1: {
      kangxuan: { u1: 'Greetings & Names', u2: 'Numbers 1-10 & Age', r1: 'Review 1 (Greetings & Numbers)', u3: 'Colors & Stationery', u4: 'Family & Pets', r2: 'Review 2 (Colors & Family)' },
      hanlin:   { u1: 'Hello & Introductions', u2: 'Colors & School Things', r1: 'Review 1 (Hello & Colors)', u3: 'Numbers & Age', u4: 'My Family & Animals', r2: 'Review 2 (Numbers & Family)' },
      nanyi:    { u1: 'Nice to Meet You', u2: 'My Classroom & Colors', r1: 'Review 1 (Classroom)', u3: 'Family Members', u4: 'Cute Pets & Numbers', r2: 'Review 2 (Family & Pets)' }
    },
    g3_s2: {
      kangxuan: { u1: 'Numbers 11-20', u2: 'Fruits & Snacks', r1: 'Review 1 (Numbers & Food)', u3: 'Body Parts & Adjectives', u4: 'Actions & Abilities (Can)', r2: 'Review 2 (Body & Actions)' },
      hanlin:   { u1: 'Yummy Fruits & Food', u2: 'Look at Me (Body)', r1: 'Review 1 (Food & Body)', u3: 'I Can Swim & Sing', u4: 'Counting 11-20', r2: 'Review 2 (Abilities)' },
      nanyi:    { u1: 'Food We Like', u2: 'Numbers & Toys', r1: 'Review 1 (Food & Toys)', u3: 'My Face & Body', u4: 'What Can You Do?', r2: 'Review 2 (Body & Can)' }
    },
    g4_s1: {
      kangxuan: { u1: 'Time & Daily Routine', u2: 'Weather & Seasons', r1: 'Review 1 (Time & Weather)', u3: 'Rooms & Prepositions', u4: 'What Are You Doing?', r2: 'Review 2 (Places & V-ing)' },
      hanlin:   { u1: 'What Time Is It?', u2: 'Rooms at Home', r1: 'Review 1 (Time & Home)', u3: 'How Is the Weather?', u4: 'Actions in Progress', r2: 'Review 2 (Weather & V-ing)' },
      nanyi:    { u1: 'Sunny & Rainy Days', u2: 'Daily Schedule', r1: 'Review 1 (Weather & Time)', u3: 'Where Is the Cat?', u4: 'Having Fun Now', r2: 'Review 2 (Locations & V-ing)' }
    },
    g4_s2: {
      kangxuan: { u1: 'Meals & Drinks (Want)', u2: 'Clothes & Colors', r1: 'Review 1 (Food & Clothes)', u3: 'Feelings & Health', u4: 'Jobs & Places', r2: 'Review 2 (Feelings & Jobs)' },
      hanlin:   { u1: 'I Want Some Noodles', u2: 'Happy & Tired', r1: 'Review 1 (Food & Feelings)', u3: 'My Jacket & Shoes', u4: 'Community Helpers', r2: 'Review 2 (Clothes & Jobs)' },
      nanyi:    { u1: 'Clothes We Wear', u2: 'Ordering Food', r1: 'Review 1 (Clothes & Food)', u3: 'People & Jobs', u4: 'How Do You Feel?', r2: 'Review 2 (Jobs & Feelings)' }
    },
    g5_s1: {
      kangxuan: { u1: 'Days & School Subjects', u2: 'Meals & Food Preferences', r1: 'Review 1 (Days & Food)', u3: 'Free-Time Activities', u4: 'Countries & Travel', r2: 'Review 2 (Hobbies & World)' },
      hanlin:   { u1: 'My School Schedule', u2: 'Free-Time Hobbies', r1: 'Review 1 (Subjects & Hobbies)', u3: 'Around the World', u4: 'Yummy Meals', r2: 'Review 2 (World & Meals)' },
      nanyi:    { u1: 'Days of the Week', u2: 'Countries & Friends', r1: 'Review 1 (Days & Countries)', u3: 'Breakfast & Lunch', u4: 'After-School Fun', r2: 'Review 2 (Meals & Hobbies)' }
    },
    g5_s2: {
      kangxuan: { u1: 'Months & Festivals', u2: 'Transportation', r1: 'Review 1 (Months & Transport)', u3: 'Health & Illnesses', u4: 'Last Weekend (Past Tense)', r2: 'Review 2 (Health & Past)' },
      hanlin:   { u1: 'How Do You Go to School?', u2: 'Months & Holidays', r1: 'Review 1 (Transport & Months)', u3: 'What Is Wrong?', u4: 'Yesterday Was Fun', r2: 'Review 2 (Health & Past)' },
      nanyi:    { u1: 'Festivals All Year', u2: 'Getting Around Town', r1: 'Review 1 (Festivals & Transport)', u3: 'At the Clinic', u4: 'Past Weekend Stories', r2: 'Review 2 (Clinic & Past)' }
    },
    g6_s1: {
      kangxuan: { u1: 'Past Travel Experiences', u2: 'Places & Asking Directions', r1: 'Review 1 (Past & Directions)', u3: 'Future Plans (Going To)', u4: 'Comparisons & Choices', r2: 'Review 2 (Future & Compare)' },
      hanlin:   { u1: 'Summer Vacation Stories', u2: 'Around the Neighborhood', r1: 'Review 1 (Vacation & Town)', u3: 'Comparing Things', u4: 'Weekend Plans', r2: 'Review 2 (Compare & Plans)' },
      nanyi:    { u1: 'Asking the Way', u2: 'A Great Trip', r1: 'Review 1 (Directions & Trip)', u3: 'Plans for Tomorrow', u4: 'Faster & Bigger', r2: 'Review 2 (Future & Compare)' }
    },
    g6_s2: {
      kangxuan: { u1: 'Green Earth & Recycling', u2: 'Dream Jobs & Future', r1: 'Review 1 (Eco & Dreams)', u3: 'World Cultures & Food', u4: 'Graduation & Tenses Review', r2: 'Review 2 (World & Tenses)' },
      hanlin:   { u1: 'My Dream Job', u2: 'Save Our Planet', r1: 'Review 1 (Jobs & Planet)', u3: 'Global Festivals', u4: 'Looking Back & Ahead', r2: 'Review 2 (Culture & Review)' },
      nanyi:    { u1: 'Love Our Earth', u2: 'World Food & Culture', r1: 'Review 1 (Earth & Culture)', u3: 'What I Want to Be', u4: 'Ready for Junior High', r2: 'Review 2 (Dreams & Review)' }
    }
  };

  /* ==========================================================================
     一、三～六年級上下學期分級單字庫、片語、對話與文法資料庫
     ========================================================================== */
  const LEVEL_DATA = {
    /* -------------------- 三年級上學期 (g3_s1) -------------------- */
    g3_s1: {
      vocab: [
        { en: 'book', zh: '書本', cat: 'school', plural: 'books' },
        { en: 'pen', zh: '原子筆', cat: 'school', plural: 'pens' },
        { en: 'pencil', zh: '鉛筆', cat: 'school', plural: 'pencils' },
        { en: 'ruler', zh: '尺', cat: 'school', plural: 'rulers' },
        { en: 'eraser', zh: '橡皮擦', cat: 'school', plural: 'erasers' },
        { en: 'marker', zh: '彩色筆', cat: 'school', plural: 'markers' },
        { en: 'bag', zh: '書包', cat: 'school', plural: 'bags' },
        { en: 'desk', zh: '書桌', cat: 'school', plural: 'desks' },
        { en: 'chair', zh: '椅子', cat: 'school', plural: 'chairs' },
        { en: 'red', zh: '紅色', cat: 'color' },
        { en: 'blue', zh: '藍色', cat: 'color' },
        { en: 'yellow', zh: '黃色', cat: 'color' },
        { en: 'green', zh: '綠色', cat: 'color' },
        { en: 'pink', zh: '粉紅色', cat: 'color' },
        { en: 'black', zh: '黑色', cat: 'color' },
        { en: 'white', zh: '白色', cat: 'color' },
        { en: 'orange', zh: '橘色', cat: 'color' },
        { en: 'purple', zh: '紫色', cat: 'color' },
        { en: 'father', zh: '爸爸', cat: 'family' },
        { en: 'mother', zh: '媽媽', cat: 'family' },
        { en: 'brother', zh: '兄弟', cat: 'family' },
        { en: 'sister', zh: '姊妹', cat: 'family' },
        { en: 'grandpa', zh: '爺爺', cat: 'family' },
        { en: 'grandma', zh: '奶奶', cat: 'family' },
        { en: 'dog', zh: '狗', cat: 'pet', plural: 'dogs' },
        { en: 'cat', zh: '貓', cat: 'pet', plural: 'cats' },
        { en: 'bird', zh: '鳥', cat: 'pet', plural: 'birds' },
        { en: 'fish', zh: '魚', cat: 'pet', plural: 'fish' },
        { en: 'rabbit', zh: '兔子', cat: 'pet', plural: 'rabbits' },
        { en: 'turtle', zh: '烏龜', cat: 'pet', plural: 'turtles' },
        { en: 'seven', zh: '七', cat: 'number' },
        { en: 'eight', zh: '八', cat: 'number' },
        { en: 'nine', zh: '九', cat: 'number' },
        { en: 'ten', zh: '十', cat: 'number' }
      ],
      dialogues: [
        { q: "What's your name?", a: 'My name is Amy.', zhQ: '你叫什麼名字？', zhA: '我的名字是艾咪。' },
        { q: 'How old are you?', a: 'I am nine years old.', zhQ: '你幾歲？', zhA: '我九歲。' },
        { q: 'How are you today?', a: 'I am fine, thank you.', zhQ: '你今天好嗎？', zhA: '我很好，謝謝你。' },
        { q: 'Nice to meet you!', a: 'Nice to meet you, too!', zhQ: '很高興認識你！', zhA: '我也很高興認識你！' },
        { q: 'What color is your bag?', a: 'It is blue.', zhQ: '你的書包是什麼顏色？', zhA: '它是藍色的。' },
        { q: 'Is it a ruler?', a: 'Yes, it is.', zhQ: '它是一把尺嗎？', zhA: '是的，它是。' },
        { q: 'Is that an eraser?', a: 'No, it is a marker.', zhQ: '那是橡皮擦嗎？', zhA: '不是，它是彩色筆。' },
        { q: 'Who is he?', a: 'He is my father.', zhQ: '他是誰？', zhA: '他是我爸爸。' },
        { q: 'Who is she?', a: 'She is my sister.', zhQ: '她是誰？', zhA: '她是我姊姊。' },
        { q: 'What is this?', a: 'It is a cute rabbit.', zhQ: '這是什麼？', zhA: '它是一隻可愛的兔子。' },
        { q: 'Good morning, class!', a: 'Good morning, teacher!', zhQ: '各位同學早安！', zhA: '老師早安！' },
        { q: 'Goodbye! See you tomorrow.', a: 'See you!', zhQ: '再見！明天見。', zhA: '再見！' }
      ],
      grammarTemplates: [
        (w) => {
          const item = pick(['eraser', 'orange', 'apple', 'umbrella']);
          return { q: `This is ______ ${item}.`, ans: 'an', opts: ['an', 'a', 'am', 'are'], exp: `${item} 以母音開頭，單數不定冠詞須用 an。` };
        },
        () => {
          const item = pick(['book', 'pencil', 'ruler', 'dog', 'cat', 'rabbit']);
          return { q: `Look! It is ______ ${item}.`, ans: 'a', opts: ['a', 'an', 'am', 'are'], exp: `${item} 以子音開頭，單數不定冠詞須用 a。` };
        },
        () => {
          const age = pick(['eight', 'nine', 'ten', 'seven']);
          return { q: `I ______ ${age} years old.`, ans: 'am', opts: ['am', 'is', 'are', 'be'], exp: `主詞 I（我）搭配 Be 動詞 am。` };
        },
        () => {
          const n = pick(NAMES_M);
          return { q: `${n} ______ my good friend.`, ans: 'is', opts: ['is', 'am', 'are', 'do'], exp: `主詞 ${n} 為單數第三人稱，Be 動詞須用 is。` };
        },
        () => {
          const f = pick(['sister', 'mother', 'grandma']);
          return { q: `Who is ______? She is my ${f}.`, ans: 'she', opts: ['she', 'he', 'it', 'you'], exp: `後句回答 She is my ${f}，問句主詞須用女性代名詞 she。` };
        },
        () => {
          const f = pick(['father', 'brother', 'grandpa']);
          return { q: `Who is ______? He is my ${f}.`, ans: 'he', opts: ['he', 'she', 'it', 'they'], exp: `後句回答 He is my ${f}，問句主詞須用男性代名詞 he。` };
        },
        () => {
          const col = pick(['red', 'blue', 'green', 'yellow', 'pink']);
          return { q: `A: What ______ is it?  B: It is ${col}.`, ans: 'color', opts: ['color', 'name', 'old', 'number'], exp: `回答顏色 ${col}，問句應使用 What color is it?` };
        },
        () => {
          const age = pick(['eight', 'nine', 'ten']);
          return { q: `A: How ______ are you?  B: I am ${age}.`, ans: 'old', opts: ['old', 'color', 'name', 'fine'], exp: `詢問年齡固定使用句型 How old are you?` };
        }
      ],
      orderTemplates: [
        () => { const n = pick(ALL_NAMES); return { words: ['My', 'name', 'is', `${n}.`], zh: `我的名字是 ${n}。` }; },
        () => { const a = pick(['eight', 'nine', 'ten', 'seven']); return { words: ['I', 'am', a, 'years', 'old.'], zh: `我${a}歲。` }; },
        () => { const c = pick(['red', 'blue', 'green', 'yellow', 'pink', 'purple']); const obj = pick(['book', 'bag', 'pen', 'ruler', 'desk']); return { words: ['My', obj, 'is', `${c}.`], zh: `我的${obj}是${c}的。` }; },
        () => { const f = pick(['father', 'mother', 'brother', 'sister', 'grandpa', 'grandma']); const pro = (f === 'father' || f === 'brother' || f === 'grandpa') ? 'He' : 'She'; return { words: [pro, 'is', 'my', `${f}.`], zh: `他／她是我的${f}。` }; },
        () => { const pet = pick(['dog', 'cat', 'bird', 'rabbit', 'turtle']); return { words: ['It', 'is', 'a', 'cute', `${pet}.`], zh: `它是一隻可愛的${pet}。` }; },
        () => { const obj = pick(['pencil', 'ruler', 'marker', 'book', 'chair']); return { words: ['Is', 'this', 'your', `${obj}?`], zh: `這是你的${obj}嗎？` }; },
        () => { const obj = pick(['eraser', 'orange']); return { words: ['That', 'is', 'an', `${obj}.`], zh: `那是一個${obj}。` }; },
        () => { const c = pick(['red', 'blue', 'white', 'black', 'green']); const pet = pick(['cat', 'dog', 'bird', 'rabbit']); return { words: ['I', 'see', 'a', c, `${pet}.`], zh: `我看見一隻${c}的${pet}。` }; }
      ]
    },

    /* -------------------- 三年級下學期 (g3_s2) -------------------- */
    g3_s2: {
      vocab: [
        { en: 'apple', zh: '蘋果', cat: 'food', plural: 'apples' },
        { en: 'banana', zh: '香蕉', cat: 'food', plural: 'bananas' },
        { en: 'cake', zh: '蛋糕', cat: 'food', plural: 'cakes' },
        { en: 'milk', zh: '牛奶', cat: 'food', uncountable: true },
        { en: 'juice', zh: '果汁', cat: 'food', uncountable: true },
        { en: 'bread', zh: '麵包', cat: 'food', uncountable: true },
        { en: 'egg', zh: '雞蛋', cat: 'food', plural: 'eggs' },
        { en: 'cookie', zh: '餅乾', cat: 'food', plural: 'cookies' },
        { en: 'eye', zh: '眼睛', cat: 'body', plural: 'eyes' },
        { en: 'ear', zh: '耳朵', cat: 'body', plural: 'ears' },
        { en: 'nose', zh: '鼻子', cat: 'body', plural: 'noses' },
        { en: 'mouth', zh: '嘴巴', cat: 'body', plural: 'mouths' },
        { en: 'hand', zh: '手', cat: 'body', plural: 'hands' },
        { en: 'leg', zh: '腿', cat: 'body', plural: 'legs' },
        { en: 'head', zh: '頭', cat: 'body', plural: 'heads' },
        { en: 'big', zh: '大的', cat: 'adj' },
        { en: 'small', zh: '小的', cat: 'adj' },
        { en: 'tall', zh: '高的', cat: 'adj' },
        { en: 'short', zh: '矮的／短的', cat: 'adj' },
        { en: 'long', zh: '長的', cat: 'adj' },
        { en: 'cute', zh: '可愛的', cat: 'adj' },
        { en: 'run', zh: '跑步', cat: 'action' },
        { en: 'jump', zh: '跳躍', cat: 'action' },
        { en: 'swim', zh: '游泳', cat: 'action' },
        { en: 'sing', zh: '唱歌', cat: 'action' },
        { en: 'dance', zh: '跳舞', cat: 'action' },
        { en: 'draw', zh: '畫畫', cat: 'action' },
        { en: 'fly', zh: '飛翔', cat: 'action' },
        { en: 'twelve', zh: '十二', cat: 'number' },
        { en: 'fifteen', zh: '十五', cat: 'number' },
        { en: 'eighteen', zh: '十八', cat: 'number' },
        { en: 'twenty', zh: '二十', cat: 'number' }
      ],
      dialogues: [
        { q: 'Do you like apples?', a: 'Yes, I do.', zhQ: '你喜歡蘋果嗎？', zhA: '是的，我喜歡。' },
        { q: 'Do you like milk?', a: 'No, I like juice.', zhQ: '你喜歡牛奶嗎？', zhA: '不，我喜歡果汁。' },
        { q: 'Can you swim?', a: 'Yes, I can.', zhQ: '你會游泳嗎？', zhA: '是的，我會。' },
        { q: 'Can a fish fly?', a: 'No, it cannot.', zhQ: '魚會飛嗎？', zhA: '不，它不會。' },
        { q: 'What can you do?', a: 'I can sing and dance.', zhQ: '你會做什麼？', zhA: '我會唱歌和跳舞。' },
        { q: 'Is the elephant big?', a: 'Yes, it is very big.', zhQ: '大象很大嗎？', zhA: '是的，牠非常大。' },
        { q: 'How many cookies do you have?', a: 'I have twelve cookies.', zhQ: '你有幾片餅乾？', zhA: '我有十二片餅乾。' },
        { q: 'Touch your nose, please.', a: 'Okay! Here is my nose.', zhQ: '請摸摸你的鼻子。', zhA: '好的！這是我的鼻子。' },
        { q: 'What do you like to eat?', a: 'I like bananas and cake.', zhQ: '你喜歡吃什麼？', zhA: '我喜歡香蕉和蛋糕。' },
        { q: 'Can your brother draw?', a: 'Yes, he can draw well.', zhQ: '你弟弟會畫畫嗎？', zhA: '會的，他很會畫畫。' }
      ],
      grammarTemplates: [
        () => { const v = pick(['swim', 'sing', 'dance', 'jump', 'run', 'draw']); return { q: `A: Can you ${v}?  B: Yes, I ______.`, ans: 'can', opts: ['can', 'am', 'do', 'is'], exp: `以 Can you... 提問，肯定簡答須用 Yes, I can.` }; },
        () => { const f = pick(['apples', 'bananas', 'cookies', 'cakes']); return { q: `A: Do you like ${f}?  B: Yes, I ______.`, ans: 'do', opts: ['do', 'am', 'can', 'is'], exp: `以 Do you... 提問，肯定簡答須用 Yes, I do.` }; },
        () => { const v = pick(['run', 'swim', 'jump', 'sing', 'dance']); return { q: `My little dog can ______ very fast.`, ans: v, opts: [v, `${v}s`, `${v}ing`, `to ${v}`], exp: `助動詞 can 後面一律接原形動詞 ${v}。` }; },
        () => { const part = pick(['eyes', 'ears', 'hands', 'legs']); return { q: `The cute rabbit has two long ______.`, ans: part, opts: [part, part.slice(0, -1), `a ${part.slice(0, -1)}`, 'an ear'], exp: `前面有數字 two（兩個），名詞須使用複數形式 ${part}。` }; },
        () => { const n = pick(ALL_NAMES); const f = pick(['cake', 'milk', 'juice', 'bread']); return { q: `${n} and I ______ ${f}.`, ans: 'like', opts: ['like', 'likes', 'is', 'am'], exp: `主詞 ${n} and I 為複數，一般動詞用原形 like。` }; },
        () => { const adj = pick(['tall', 'short', 'big', 'small', 'cute']); return { q: `Look at that giraffe! It ______ very ${adj}.`, ans: 'is', opts: ['is', 'are', 'am', 'can'], exp: `主詞 It 為單數，搭配 Be 動詞 is。` }; }
      ],
      orderTemplates: [
        () => { const v1 = pick(['sing', 'swim', 'run', 'draw']); const v2 = pick(['dance', 'jump', 'fly']); return { words: ['I', 'can', v1, 'and', `${v2}.`], zh: `我會${v1}和${v2}。` }; },
        () => { const f = pick(['apples', 'bananas', 'cookies', 'cakes', 'eggs']); const n = pick(ALL_NAMES); return { words: ['Does', n, 'like', `${f}?`], zh: `${n}喜歡${f}嗎？` }; },
        () => { const f = pick(['apples', 'bananas', 'cookies', 'cakes', 'milk', 'juice', 'bread']); return { words: ['Do', 'you', 'like', `${f}?`], zh: `你喜歡${f}嗎？` }; },
        () => { const v = pick(['swim', 'sing', 'dance', 'jump', 'draw', 'run']); const rel = pick(['sister', 'brother', 'friend', 'dog', 'cat']); return { words: ['Can', 'your', rel, `${v}?`], zh: `你的${rel}會${v}嗎？` }; },
        () => { const num = pick(['twelve', 'fifteen', 'eighteen', 'twenty', 'ten']); const f = pick(['apples', 'bananas', 'cookies', 'eggs', 'cakes']); return { words: ['I', 'have', num, `${f}.`], zh: `我有${num}個${f}。` }; },
        () => { const part = pick(['eyes', 'ears', 'hands', 'legs']); const adj = pick(['big', 'small', 'long', 'short', 'cute']); const ani = pick(['rabbit', 'dog', 'cat', 'bird']); return { words: ['The', ani, 'has', adj, `${part}.`], zh: `這隻${ani}有${adj}的${part}。` }; },
        () => { const f = pick(['milk', 'juice', 'cake', 'bread', 'apples', 'bananas']); const n = pick(ALL_NAMES); return { words: [n, 'likes', 'fresh', `${f}.`], zh: `${n}喜歡新鮮的${f}。` }; },
        () => { const n = pick(ALL_NAMES); const v = pick(['swim', 'sing', 'dance', 'jump', 'draw', 'run']); return { words: [n, 'can', v, 'very', 'well.'], zh: `${n}很會${v}。` }; },
        () => { const adj = pick(['big', 'small', 'tall', 'short', 'cute']); const ani = pick(['dog', 'cat', 'rabbit', 'bird']); return { words: ['That', ani, 'is', 'so', `${adj}.`], zh: `那隻${ani}好${adj}。` }; }
      ]
    },

    /* -------------------- 四年級上學期 (g4_s1) -------------------- */
    g4_s1: {
      vocab: [
        { en: 'sunny', zh: '晴朗的', cat: 'weather' },
        { en: 'rainy', zh: '下雨的', cat: 'weather' },
        { en: 'windy', zh: '刮風的', cat: 'weather' },
        { en: 'cloudy', zh: '多雲的', cat: 'weather' },
        { en: 'hot', zh: '炎熱的', cat: 'weather' },
        { en: 'cold', zh: '寒冷的', cat: 'weather' },
        { en: 'warm', zh: '溫暖的', cat: 'weather' },
        { en: 'cool', zh: '涼爽的', cat: 'weather' },
        { en: 'kitchen', zh: '廚房', cat: 'room' },
        { en: 'bedroom', zh: '臥室', cat: 'room' },
        { en: 'bathroom', zh: '浴室', cat: 'room' },
        { en: 'park', zh: '公園', cat: 'place' },
        { en: 'zoo', zh: '動物園', cat: 'place' },
        { en: 'school', zh: '學校', cat: 'place' },
        { en: 'home', zh: '家', cat: 'place' },
        { en: 'under', zh: '在……下面', cat: 'prep' },
        { en: 'behind', zh: '在……後面', cat: 'prep' },
        { en: 'reading', zh: '正在閱讀', cat: 'ving' },
        { en: 'writing', zh: '正在寫字', cat: 'ving' },
        { en: 'eating', zh: '正在吃', cat: 'ving' },
        { en: 'drinking', zh: '正在喝', cat: 'ving' },
        { en: 'sleeping', zh: '正在睡覺', cat: 'ving' },
        { en: 'cooking', zh: '正在煮飯', cat: 'ving' },
        { en: 'running', zh: '正在跑步', cat: 'ving' },
        { en: 'swimming', zh: '正在游泳', cat: 'ving' },
        { en: 'morning', zh: '早上', cat: 'time' },
        { en: 'afternoon', zh: '下午', cat: 'time' },
        { en: 'evening', zh: '傍晚', cat: 'time' },
        { en: 'night', zh: '夜晚', cat: 'time' },
        { en: 'clock', zh: '時鐘', cat: 'thing' },
        { en: 'table', zh: '桌子', cat: 'thing' },
        { en: 'sofa', zh: '沙發', cat: 'thing' }
      ],
      dialogues: [
        { q: 'What time is it?', a: 'It is seven thirty.', zhQ: '現在幾點鐘？', zhA: '現在七點三十分。' },
        { q: 'How is the weather today?', a: 'It is sunny and warm.', zhQ: '今天天氣如何？', zhA: '今天晴朗又溫暖。' },
        { q: 'Where is your cat?', a: 'It is under the sofa.', zhQ: '你的貓在哪裡？', zhA: '牠在沙發下面。' },
        { q: 'Where is Mom?', a: 'She is cooking in the kitchen.', zhQ: '媽媽在哪裡？', zhA: '她正在廚房煮飯。' },
        { q: 'What are you doing?', a: 'I am reading a comic book.', zhQ: '你正在做什麼？', zhA: '我正在看漫畫書。' },
        { q: 'Is Tom sleeping in the bedroom?', a: 'No, he is writing his homework.', zhQ: '湯姆正在臥室睡覺嗎？', zhA: '沒有，他正在寫功課。' },
        { q: 'Is it rainy outside?', a: 'Yes, take an umbrella.', zhQ: '外面在下雨嗎？', zhA: '是的，帶把雨傘吧。' },
        { q: 'What time do you get up?', a: 'I get up at six thirty.', zhQ: '你幾點起床？', zhA: '我六點半起床。' },
        { q: 'Where are the kids playing?', a: 'They are playing in the park.', zhQ: '孩子們在哪裡玩？', zhA: '他們正在公園裡玩。' },
        { q: 'What is Lucy doing now?', a: 'She is drinking warm milk.', zhQ: '露西現在在做什麼？', zhA: '她正在喝溫牛奶。' }
      ],
      grammarTemplates: [
        () => { const n = pick(ALL_NAMES); const v = pick(['reading', 'writing', 'cooking', 'sleeping', 'eating', 'swimming']); return { q: `Look! ${n} ______ ${v} right now.`, ans: 'is', opts: ['is', 'are', 'am', 'do'], exp: `現在進行式結構為 Be 動詞＋V-ing；單數主詞 ${n} 搭配 is。` }; },
        () => { const v = pick(['running', 'playing', 'eating', 'reading', 'swimming']); return { q: `The students are ______ in the park now.`, ans: v, opts: [v, v.replace(/ing$/, ''), 'to run', 'ran'], exp: `Be 動詞 are 後面接現在分詞 V-ing（${v}），表示正在進行的動作。` }; },
        () => { const t = pick(['seven', 'eight', 'six', 'nine']); return { q: `I go to school ______ ${t} o'clock every morning.`, ans: 'at', opts: ['at', 'on', 'in', 'under'], exp: `表示「在幾點鐘」的精確時刻，前面一律用介系詞 at。` }; },
        () => { const r = pick(['kitchen', 'bedroom', 'park', 'zoo']); return { q: `My brother is reading ______ the ${r}.`, ans: 'in', opts: ['in', 'at', 'under', 'to'], exp: `表示「在某空間或場所裡面」使用介系詞 in。` }; },
        () => { const w = pick(['sunny', 'rainy', 'windy', 'cloudy', 'cold']); return { q: `A: ______ is the weather today?  B: It is ${w}.`, ans: 'How', opts: ['How', 'Who', 'Where', 'When'], exp: `詢問天氣固定使用 How is the weather?（或 What's the weather like?）。` }; },
        () => { const p = pick(['under', 'on', 'behind']); return { q: `A: ______ is my book?  B: It is ${p} the table.`, ans: 'Where', opts: ['Where', 'What', 'How', 'Who'], exp: `回答物品的位置，問句須使用疑問詞 Where（在哪裡）。` }; }
      ],
      orderTemplates: [
        () => { const w1 = pick(['sunny', 'windy', 'cloudy', 'rainy']); const w2 = pick(['warm', 'cool', 'hot', 'cold']); return { words: ['It', 'is', w1, 'and', w2, 'today.'], zh: `今天天氣${w1}又${w2}。` }; },
        () => { const n = pick(ALL_NAMES); const v = pick(['reading', 'sleeping', 'writing', 'studying']); const r = pick(['bedroom', 'kitchen', 'park']); return { words: [n, 'is', v, 'in', 'the', `${r}.`], zh: `${n}正在${r}${v}。` }; },
        () => { const obj = pick(['cat', 'dog', 'ball', 'bag', 'ruler']); const prep = pick(['under', 'on', 'behind']); const fur = pick(['table', 'sofa', 'chair', 'desk']); return { words: ['My', obj, 'is', prep, 'the', `${fur}.`], zh: `我的${obj}在${fur}${prep}。` }; },
        () => { const t = pick(['six', 'seven', 'eight']); return { words: ['I', 'get', 'up', 'at', t, 'thirty.'], zh: `我在${t}點半起床。` }; },
        () => { const n = pick(ALL_NAMES); return { words: ['What', 'is', n, 'doing', 'right', 'now?'], zh: `${n}現在正在做什麼？` }; },
        () => { const place = pick(['park', 'zoo', 'school']); return { words: ['They', 'are', 'running', 'in', 'the', `${place}.`], zh: `他們正在${place}跑步。` }; }
      ]
    },

    /* -------------------- 四年級下學期 (g4_s2) -------------------- */
    g4_s2: {
      vocab: [
        { en: 'noodles', zh: '麵條', cat: 'food' },
        { en: 'rice', zh: '米飯', cat: 'food', uncountable: true },
        { en: 'soup', zh: '湯', cat: 'food', uncountable: true },
        { en: 'sandwich', zh: '三明治', cat: 'food', plural: 'sandwiches' },
        { en: 'pizza', zh: '披薩', cat: 'food', uncountable: true },
        { en: 'salad', zh: '沙拉', cat: 'food', uncountable: true },
        { en: 'tea', zh: '茶', cat: 'food', uncountable: true },
        { en: 'water', zh: '水', cat: 'food', uncountable: true },
        { en: 'jacket', zh: '夾克外套', cat: 'clothes', plural: 'jackets' },
        { en: 'shirt', zh: '襯衫', cat: 'clothes', plural: 'shirts' },
        { en: 'dress', zh: '洋裝', cat: 'clothes', plural: 'dresses' },
        { en: 'shoes', zh: '鞋子', cat: 'clothes' },
        { en: 'socks', zh: '襪子', cat: 'clothes' },
        { en: 'hat', zh: '帽子', cat: 'clothes', plural: 'hats' },
        { en: 'coat', zh: '大衣', cat: 'clothes', plural: 'coats' },
        { en: 'happy', zh: '開心的', cat: 'feeling' },
        { en: 'sad', zh: '難過的', cat: 'feeling' },
        { en: 'tired', zh: '疲累的', cat: 'feeling' },
        { en: 'hungry', zh: '飢餓的', cat: 'feeling' },
        { en: 'thirsty', zh: '口渴的', cat: 'feeling' },
        { en: 'angry', zh: '生氣的', cat: 'feeling' },
        { en: 'excited', zh: '興奮的', cat: 'feeling' },
        { en: 'teacher', zh: '老師', cat: 'job' },
        { en: 'doctor', zh: '醫生', cat: 'job' },
        { en: 'nurse', zh: '護理師', cat: 'job' },
        { en: 'cook', zh: '廚師', cat: 'job' },
        { en: 'driver', zh: '司機', cat: 'job' },
        { en: 'farmer', zh: '農夫', cat: 'job' },
        { en: 'singer', zh: '歌手', cat: 'job' },
        { en: 'police', zh: '警察', cat: 'job' },
        { en: 'thirty', zh: '三十', cat: 'number' },
        { en: 'fifty', zh: '五十', cat: 'number' }
      ],
      dialogues: [
        { q: 'What do you want to eat?', a: 'I want some noodles and soup.', zhQ: '你想吃什麼？', zhA: '我想吃一些麵和湯。' },
        { q: 'Are you hungry?', a: 'Yes, I want a sandwich.', zhQ: '你餓了嗎？', zhA: '是的，我想要一個三明治。' },
        { q: 'Are you thirsty?', a: 'Yes, I want some water.', zhQ: '你口渴嗎？', zhA: '是的，我想喝點水。' },
        { q: 'Whose jacket is this?', a: 'It is my sister\'s jacket.', zhQ: '這件夾克是誰的？', zhA: '這是我姊姊的夾克。' },
        { q: 'How do you feel today?', a: 'I feel very happy and excited.', zhQ: '你今天感覺如何？', zhA: '我覺得非常開心又興奮。' },
        { q: 'What does your uncle do?', a: 'He is a kind doctor.', zhQ: '你的叔叔是做什麼工作的？', zhA: '他是一位親切的醫生。' },
        { q: 'Is your aunt a nurse?', a: 'No, she is a teacher.', zhQ: '你的阿姨是護理師嗎？', zhA: '不是，她是一位老師。' },
        { q: 'How many hats are there?', a: 'There are five hats on the bed.', zhQ: '那裡有幾頂帽子？', zhA: '床上有五頂帽子。' },
        { q: 'May I help you?', a: 'Yes, I want a hot pizza, please.', zhQ: '需要我幫忙點餐嗎？', zhA: '是的，我想要一份熱披薩，謝謝。' },
        { q: 'Why is Ben tired?', a: 'He ran for thirty minutes.', zhQ: '班為什麼很累？', zhA: '他跑了三十分鐘。' }
      ],
      grammarTemplates: [
        () => { const f = pick(['noodles', 'rice', 'soup', 'salad', 'water', 'tea']); return { q: `I am hungry. I want ______ ${f}.`, ans: 'some', opts: ['some', 'a', 'an', 'many'], exp: `不可數或複數食物名詞（${f}）前可用 some（一些），不可直接用 a/an。` }; },
        () => { const n = pick(ALL_NAMES); const f = pick(['a sandwich', 'some soup', 'some rice', 'hot tea']); return { q: `${n} ______ ${f} for lunch.`, ans: 'wants', opts: ['wants', 'want', 'wanting', 'are'], exp: `主詞 ${n} 為第三人稱單數，動詞 want 須加 s 變成 wants。` }; },
        () => { const c = pick(['jacket', 'hat', 'coat', 'shirt', 'dress']); return { q: `A: ______ ${c} is this?  B: It is Tom's ${c}.`, ans: 'Whose', opts: ['Whose', 'Who', 'Where', 'How'], exp: `回答為所有格（Tom's），詢問「誰的」應使用疑問詞 Whose。` }; },
        () => { const item = pick(['hats', 'jackets', 'sandwiches', 'shoes']); return { q: `There ______ four ${item} in the box.`, ans: 'are', opts: ['are', 'is', 'am', 'be'], exp: `後面名詞 four ${item} 為複數，There be 句型須使用 There are。` }; },
        () => { const item = pick(['hat', 'jacket', 'sandwich', 'coat']); return { q: `There ______ a red ${item} on the chair.`, ans: 'is', opts: ['is', 'are', 'am', 'have'], exp: `後面名詞 a red ${item} 為單數，須使用 There is。` }; },
        () => { const j = pick(['doctor', 'teacher', 'nurse', 'cook', 'farmer']); return { q: `My uncle is a ${j}. ______ works very hard.`, ans: 'He', opts: ['He', 'She', 'It', 'They'], exp: `uncle（叔叔／舅舅）為男性單數，代名詞使用 He。` }; }
      ],
      orderTemplates: [
        () => { const f = pick(['noodles', 'rice', 'soup', 'pizza', 'salad']); return { words: ['I', 'want', 'some', f, 'for', 'lunch.'], zh: `我午餐想吃一些${f}。` }; },
        () => { const c = pick(['jacket', 'hat', 'coat', 'dress', 'shirt']); return { words: ['Whose', 'blue', c, 'is', 'this?'], zh: `這件藍色的${c}是誰的？` }; },
        () => { const feel = pick(['happy', 'hungry', 'thirsty', 'tired', 'excited']); const n = pick(ALL_NAMES); return { words: [n, 'feels', 'very', feel, 'today.'], zh: `${n}今天覺得很${feel}。` }; },
        () => { const job = pick(['doctor', 'teacher', 'nurse', 'cook', 'driver', 'farmer']); return { words: ['My', 'aunt', 'is', 'a', 'great', `${job}.`], zh: `我的阿姨是一位很棒的${job}。` }; },
        () => { const num = pick(['two', 'three', 'five', 'ten']); const obj = pick(['hats', 'coats', 'jackets', 'sandwiches']); return { words: ['There', 'are', num, obj, 'here.'], zh: `這裡有${num}個${obj}。` }; },
        () => { const drink = pick(['water', 'tea', 'juice', 'milk']); return { words: ['She', 'wants', 'some', 'cold', `${drink}.`], zh: `她想喝一些冰${drink}。` }; }
      ]
    },

    /* -------------------- 五年級上學期 (g5_s1) -------------------- */
    g5_s1: {
      vocab: [
        { en: 'Monday', zh: '星期一', cat: 'day' },
        { en: 'Tuesday', zh: '星期二', cat: 'day' },
        { en: 'Wednesday', zh: '星期三', cat: 'day' },
        { en: 'Thursday', zh: '星期四', cat: 'day' },
        { en: 'Friday', zh: '星期五', cat: 'day' },
        { en: 'Saturday', zh: '星期六', cat: 'day' },
        { en: 'Sunday', zh: '星期日', cat: 'day' },
        { en: 'math', zh: '數學課', cat: 'subject' },
        { en: 'science', zh: '自然科學課', cat: 'subject' },
        { en: 'music', zh: '音樂課', cat: 'subject' },
        { en: 'art', zh: '美術課', cat: 'subject' },
        { en: 'Chinese', zh: '國語課', cat: 'subject' },
        { en: 'English', zh: '英語課', cat: 'subject' },
        { en: 'breakfast', zh: '早餐', cat: 'meal' },
        { en: 'lunch', zh: '午餐', cat: 'meal' },
        { en: 'dinner', zh: '晚餐', cat: 'meal' },
        { en: 'hamburger', zh: '漢堡', cat: 'food', plural: 'hamburgers' },
        { en: 'dumplings', zh: '水餃', cat: 'food' },
        { en: 'toast', zh: '吐司', cat: 'food', uncountable: true },
        { en: 'coffee', zh: '咖啡', cat: 'food', uncountable: true },
        { en: 'basketball', zh: '籃球', cat: 'hobby' },
        { en: 'baseball', zh: '棒球', cat: 'hobby' },
        { en: 'soccer', zh: '足球', cat: 'hobby' },
        { en: 'jogging', zh: '慢跑', cat: 'hobby' },
        { en: 'hiking', zh: '健行', cat: 'hobby' },
        { en: 'always', zh: '總是', cat: 'freq' },
        { en: 'usually', zh: '通常', cat: 'freq' },
        { en: 'sometimes', zh: '有時候', cat: 'freq' },
        { en: 'Taiwan', zh: '臺灣', cat: 'country' },
        { en: 'Japan', zh: '日本', cat: 'country' },
        { en: 'Korea', zh: '韓國', cat: 'country' },
        { en: 'Canada', zh: '加拿大', cat: 'country' }
      ],
      dialogues: [
        { q: 'What day is today?', a: 'It is Wednesday.', zhQ: '今天是星期幾？', zhA: '今天是星期三。' },
        { q: 'Do you have science on Thursday?', a: 'Yes, we do.', zhQ: '你們星期四有自然課嗎？', zhA: '是的，我們有。' },
        { q: 'What is your favorite subject?', a: 'My favorite subject is art.', zhQ: '你最喜歡哪一門科目？', zhA: '我最喜歡的科目是美術課。' },
        { q: 'What would you like for breakfast?', a: 'I would like toast and milk.', zhQ: '你早餐想吃什麼？', zhA: '我想要吐司和牛奶。' },
        { q: 'What does Amy do after school?', a: 'She usually plays basketball.', zhQ: '艾咪放學後做什麼？', zhA: '她通常會打籃球。' },
        { q: 'Where are you from?', a: 'I am from Taiwan.', zhQ: '你來自哪裡？', zhA: '我來自臺灣。' },
        { q: 'Is Ken from Japan?', a: 'No, he is from Korea.', zhQ: '肯是日本人嗎？', zhA: '不是，他來自韓國。' },
        { q: 'How often do you go jogging?', a: 'I go jogging every Sunday morning.', zhQ: '你多久慢跑一次？', zhA: '我每個星期天早上都慢跑。' },
        { q: 'Does Leo like dumplings?', a: 'Yes, he likes dumplings very much.', zhQ: '里歐喜歡水餃嗎？', zhA: '是的，他非常喜歡水餃。' },
        { q: 'What classes do you have on Monday?', a: 'We have math and English.', zhQ: '你星期一有什麼課？', zhA: '我們有數學課和英語課。' }
      ],
      grammarTemplates: [
        () => { const d = pick(['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Sunday']); return { q: `We have music class ______ ${d}.`, ans: 'on', opts: ['on', 'in', 'at', 'to'], exp: `星期名稱（${d}）前面一律使用時間介系詞 on。` }; },
        () => { const n = pick(ALL_NAMES); const s = pick(['science', 'art', 'math', 'music']); return { q: `${n} ______ ${s} class every Tuesday.`, ans: 'has', opts: ['has', 'have', 'having', 'are'], exp: `主詞 ${n} 為第三人稱單數，動詞 have 須改為 has。` }; },
        () => { const n = pick(ALL_NAMES); const sp = pick(['basketball', 'baseball', 'soccer']); return { q: `${n} usually ______ ${sp} after school.`, ans: 'plays', opts: ['plays', 'play', 'playing', 'is play'], exp: `一般現在式且主詞 ${n} 為第三人稱單數，動詞 play 須加 s 變成 plays。` }; },
        () => { const n = pick(ALL_NAMES); return { q: `______ ${n} like dumplings for dinner?`, ans: 'Does', opts: ['Does', 'Do', 'Is', 'Are'], exp: `一般動詞 like 形成疑問句且主詞 ${n} 為三單，須使用助動詞 Does。` }; },
        () => { const c = pick(['Taiwan', 'Japan', 'Korea', 'Canada']); return { q: `A: Where are you ______?  B: I am from ${c}.`, ans: 'from', opts: ['from', 'in', 'on', 'at'], exp: `詢問「來自哪個國家」固定搭配介系詞 from。` }; },
        () => { const uncnt = pick(['milk', 'juice', 'toast', 'coffee', 'soup']); return { q: `How ______ ${uncnt} do you want for breakfast?`, ans: 'much', opts: ['much', 'many', 'old', 'often'], exp: `${uncnt} 為不可數名詞，詢問數量多少須用 How much。` }; },
        () => { const cnt = pick(['hamburgers', 'apples', 'dumplings', 'books']); return { q: `How ______ ${cnt} are on the table?`, ans: 'many', opts: ['many', 'much', 'long', 'old'], exp: `${cnt} 為可數複數名詞，詢問數量須用 How many。` }; },
        () => { const n = pick(ALL_NAMES); return { q: `${n} ______ jogging in the park every Saturday.`, ans: 'goes', opts: ['goes', 'go', 'going', 'is go'], exp: `第三人稱單數主詞搭配動詞 go，字尾加 es 變成 goes。` }; }
      ],
      orderTemplates: [
        () => { const d = pick(['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday']); const s = pick(['science', 'music', 'art', 'math', 'English']); return { words: ['We', 'have', s, 'class', 'on', `${d}.`], zh: `我們星期${d}有${s}課。` }; },
        () => { const n = pick(ALL_NAMES); const freq = pick(['always', 'usually', 'sometimes']); const sp = pick(['basketball', 'soccer', 'baseball']); return { words: [n, freq, 'plays', sp, 'after', 'school.'], zh: `${n}放學後${freq}打${sp}。` }; },
        () => { const c = pick(['Taiwan', 'Japan', 'Korea', 'Canada']); const n = pick(ALL_NAMES); return { words: ['My', 'friend', n, 'is', 'from', `${c}.`], zh: `我的朋友 ${n} 來自${c}。` }; },
        () => { const m = pick(['breakfast', 'lunch', 'dinner']); const f = pick(['dumplings', 'hamburgers', 'noodles', 'sandwiches']); return { words: ['I', 'like', f, 'for', `${m}.`], zh: `我${m}喜歡吃${f}。` }; },
        () => { const s = pick(['science', 'art', 'music', 'math']); return { words: ['My', 'favorite', 'subject', 'is', `${s}.`], zh: `我最喜歡的科目是${s}。` }; },
        () => { const n = pick(ALL_NAMES); const d = pick(['Saturday', 'Sunday']); return { words: [n, 'goes', 'hiking', 'every', `${d}.`], zh: `${n}每個${d}都去健行。` }; }
      ]
    },

    /* -------------------- 五年級下學期 (g5_s2) -------------------- */
    g5_s2: {
      vocab: [
        { en: 'January', zh: '一月', cat: 'month' },
        { en: 'February', zh: '二月', cat: 'month' },
        { en: 'March', zh: '三月', cat: 'month' },
        { en: 'April', zh: '四月', cat: 'month' },
        { en: 'May', zh: '五月', cat: 'month' },
        { en: 'June', zh: '六月', cat: 'month' },
        { en: 'July', zh: '七月', cat: 'month' },
        { en: 'August', zh: '八月', cat: 'month' },
        { en: 'September', zh: '九月', cat: 'month' },
        { en: 'October', zh: '十月', cat: 'month' },
        { en: 'November', zh: '十一月', cat: 'month' },
        { en: 'December', zh: '十二月', cat: 'month' },
        { en: 'bus', zh: '公車', cat: 'transport' },
        { en: 'train', zh: '火車', cat: 'transport' },
        { en: 'bike', zh: '腳踏車', cat: 'transport' },
        { en: 'scooter', zh: '機車', cat: 'transport' },
        { en: 'car', zh: '汽車', cat: 'transport' },
        { en: 'MRT', zh: '捷運', cat: 'transport' },
        { en: 'plane', zh: '飛機', cat: 'transport' },
        { en: 'ship', zh: '輪船', cat: 'transport' },
        { en: 'headache', zh: '頭痛', cat: 'health' },
        { en: 'fever', zh: '發燒', cat: 'health' },
        { en: 'cold', zh: '感冒', cat: 'health' },
        { en: 'cough', zh: '咳嗽', cat: 'health' },
        { en: 'toothache', zh: '牙痛', cat: 'health' },
        { en: 'stomachache', zh: '胃痛／肚子痛', cat: 'health' },
        { en: 'yesterday', zh: '昨天', cat: 'past' },
        { en: 'went', zh: '去（過去式）', cat: 'past' },
        { en: 'ate', zh: '吃（過去式）', cat: 'past' },
        { en: 'played', zh: '玩（過去式）', cat: 'past' },
        { en: 'watched', zh: '觀看（過去式）', cat: 'past' },
        { en: 'holiday', zh: '節日／假日', cat: 'festival' }
      ],
      dialogues: [
        { q: 'When is your birthday?', a: 'My birthday is in October.', zhQ: '你的生日在什麼時候？', zhA: '我的生日在十月。' },
        { q: 'When is Christmas?', a: 'It is in December.', zhQ: '聖誕節在幾月？', zhA: '在十二月。' },
        { q: 'How do you go to school?', a: 'I go to school on foot.', zhQ: '你怎麼去上學？', zhA: '我走路去上學。' },
        { q: 'How does Dad go to work?', a: 'He goes to work by MRT.', zhQ: '爸爸怎麼去上班？', zhA: '他搭捷運去上班。' },
        { q: "What's wrong with you?", a: 'I have a headache and a fever.', zhQ: '你怎麼不舒服了？', zhA: '我頭痛而且發燒了。' },
        { q: 'Does Mia have a toothache?', a: 'Yes, she needs to see a dentist.', zhQ: '米亞牙痛嗎？', zhA: '是的，她需要去看牙醫。' },
        { q: 'Where were you yesterday?', a: 'I was at the library.', zhQ: '你昨天在哪裡？', zhA: '我在圖書館。' },
        { q: 'What did you do last weekend?', a: 'I played soccer with my friends.', zhQ: '你上週末做了什麼？', zhA: '我和朋友一起踢足球。' },
        { q: 'Did Tom go to Taipei by train?', a: 'Yes, he went there by train.', zhQ: '湯姆搭火車去臺北嗎？', zhA: '是的，他搭火車去那裡。' },
        { q: 'Take some rest and drink warm water.', a: 'Thank you very much.', zhQ: '多休息並喝點溫水。', zhA: '非常謝謝你。' }
      ],
      grammarTemplates: [
        () => { const m = pick(['January', 'March', 'May', 'August', 'October', 'December']); return { q: `My sister's birthday is ______ ${m}.`, ans: 'in', opts: ['in', 'on', 'at', 'by'], exp: `表示「在某月份」時，月份名稱前須搭配介系詞 in。` }; },
        () => { const tr = pick(['bus', 'train', 'bike', 'MRT', 'car', 'plane']); return { q: `We go to the museum ______ ${tr}.`, ans: 'by', opts: ['by', 'on', 'in', 'at'], exp: `搭乘交通工具固定使用「by＋交通工具（不加冠詞）」。` }; },
        () => ({ q: `Amy lives near the school, so she walks there ______ foot.`, ans: 'on', opts: ['on', 'by', 'in', 'at'], exp: `「走路／步行」為固定片語 on foot，不用 by。` }),
        () => { const il = pick(['headache', 'fever', 'toothache', 'stomachache', 'cold']); const n = pick(ALL_NAMES); return { q: `${n} is sick today. He ______ a bad ${il}.`, ans: 'has', opts: ['has', 'have', 'is', 'does'], exp: `表達生病症狀用「have/has a＋病症」，三單主詞搭配 has。` }; },
        () => { const p = pick(['park', 'zoo', 'library', 'museum']); return { q: `Tom ______ at the ${p} yesterday afternoon.`, ans: 'was', opts: ['was', 'is', 'were', 'are'], exp: `時間副詞 yesterday 表示過去式，單數主詞 Tom 搭配 Be 動詞過去式 was。` }; },
        () => { const p = pick(['park', 'beach', 'zoo', 'library']); return { q: `We ______ at the ${p} last Sunday.`, ans: 'were', opts: ['were', 'was', 'are', 'is'], exp: `時間副詞 last Sunday 為過去式，複數主詞 We 搭配 were。` }; },
        () => { const n = pick(ALL_NAMES); return { q: `${n} ______ to the zoo with her family yesterday.`, ans: 'went', opts: ['went', 'go', 'goes', 'going'], exp: `yesterday 表示過去時間，動詞 go 的不規則過去式為 went。` }; },
        () => { const n = pick(ALL_NAMES); return { q: `Yesterday evening, ${n} ______ beef noodles for dinner.`, ans: 'ate', opts: ['ate', 'eat', 'eats', 'eating'], exp: `yesterday evening 為過去時間，eat 的過去式為 ate。` }; }
      ],
      orderTemplates: [
        () => { const m = pick(['January', 'April', 'July', 'October', 'December']); return { words: ['My', 'birthday', 'is', 'in', `${m}.`], zh: `我的生日在${m}。` }; },
        () => { const tr = pick(['bus', 'train', 'bike', 'MRT', 'car']); return { words: ['I', 'go', 'to', 'school', 'by', `${tr}.`], zh: `我搭${tr}去上學。` }; },
        () => { const n = pick(ALL_NAMES); const il = pick(['headache', 'fever', 'toothache', 'cold', 'cough']); return { words: [n, 'has', 'a', 'bad', `${il}.`], zh: `${n}嚴重${il}。` }; },
        () => { const p = pick(['library', 'museum', 'park', 'zoo']); return { words: ['She', 'was', 'at', 'the', p, 'yesterday.'], zh: `她昨天在${p}。` }; },
        () => { const sp = pick(['soccer', 'basketball', 'baseball']); const n = pick(ALL_NAMES); return { words: [n, 'played', sp, 'last', 'weekend.'], zh: `${n}上週末打了${sp}。` }; },
        () => { const n = pick(ALL_NAMES); return { words: ['How', 'does', n, 'go', 'home?'], zh: `${n}怎麼回家？` }; }
      ]
    },

    /* -------------------- 六年級上學期 (g6_s1) -------------------- */
    g6_s1: {
      vocab: [
        { en: 'library', zh: '圖書館', cat: 'place' },
        { en: 'hospital', zh: '醫院', cat: 'place' },
        { en: 'bakery', zh: '麵包店', cat: 'place' },
        { en: 'museum', zh: '博物館', cat: 'place' },
        { en: 'bank', zh: '銀行', cat: 'place' },
        { en: 'bookstore', zh: '書店', cat: 'place' },
        { en: 'supermarket', zh: '超級市場', cat: 'place' },
        { en: 'station', zh: '車站', cat: 'place' },
        { en: 'straight', zh: '直走地', cat: 'dir' },
        { en: 'left', zh: '左邊', cat: 'dir' },
        { en: 'right', zh: '右邊', cat: 'dir' },
        { en: 'between', zh: '在兩者之間', cat: 'dir' },
        { en: 'across', zh: '在對面／橫越', cat: 'dir' },
        { en: 'visited', zh: '拜訪／參觀（過去式）', cat: 'pastv' },
        { en: 'bought', zh: '買（過去式）', cat: 'pastv' },
        { en: 'saw', zh: '看見（過去式）', cat: 'pastv' },
        { en: 'took', zh: '拍攝／帶（過去式）', cat: 'pastv' },
        { en: 'had', zh: '有／吃（過去式）', cat: 'pastv' },
        { en: 'taller', zh: '更高的', cat: 'comp' },
        { en: 'faster', zh: '更快的', cat: 'comp' },
        { en: 'bigger', zh: '更大的', cat: 'comp' },
        { en: 'smaller', zh: '更小的', cat: 'comp' },
        { en: 'heavier', zh: '更重的', cat: 'comp' },
        { en: 'cheaper', zh: '更便宜的', cat: 'comp' },
        { en: 'tomorrow', zh: '明天', cat: 'future' },
        { en: 'vacation', zh: '假期', cat: 'travel' },
        { en: 'island', zh: '島嶼', cat: 'travel' },
        { en: 'mountain', zh: '山脈', cat: 'travel' },
        { en: 'camera', zh: '相機', cat: 'travel' },
        { en: 'ticket', zh: '車票／門票', cat: 'travel' },
        { en: 'postcard', zh: '明信片', cat: 'travel' },
        { en: 'souvenir', zh: '紀念品', cat: 'travel' }
      ],
      dialogues: [
        { q: 'Excuse me, how can I get to the museum?', a: 'Go straight and turn left at the bank.', zhQ: '請問博物館怎麼走？', zhA: '直走並在銀行處左轉。' },
        { q: 'Where is the bakery?', a: 'It is between the bank and the bookstore.', zhQ: '麵包店在哪裡？', zhA: '它在銀行和書店之間。' },
        { q: 'What did you do last summer vacation?', a: 'I visited a beautiful island with my family.', zhQ: '你去年暑假做了什麼？', zhA: '我和家人去參觀了一座美麗的小島。' },
        { q: 'Did you buy any souvenirs?', a: 'Yes, I bought three nice postcards.', zhQ: '你有買紀念品嗎？', zhA: '有，我買了三張漂亮的明信片。' },
        { q: 'What are you going to do tomorrow?', a: 'I am going to visit the science museum.', zhQ: '你明天打算做什麼？', zhA: '我打算去參觀科學博物館。' },
        { q: 'Will it rain next Sunday?', a: 'No, it will be sunny and warm.', zhQ: '下星期日會下雨嗎？', zhA: '不會，天氣將會晴朗又溫暖。' },
        { q: 'Which animal is faster, a lion or a turtle?', a: 'A lion is much faster than a turtle.', zhQ: '獅子和烏龜哪一種動物比較快？', zhA: '獅子比烏龜快得多。' },
        { q: 'Who is taller, Ben or Leo?', a: 'Ben is taller than Leo.', zhQ: '班和里歐誰比較高？', zhA: '班比里歐高。' },
        { q: 'Did Emma take pictures on the mountain?', a: 'Yes, she took many great photos.', zhQ: '艾瑪在山上有拍照嗎？', zhA: '有的，她拍了很多很棒的照片。' },
        { q: 'Is the hospital next to the station?', a: 'No, it is across from the supermarket.', zhQ: '醫院在車站旁邊嗎？', zhA: '不是，它在超市對面。' }
      ],
      grammarTemplates: [
        () => { const n = pick(ALL_NAMES); return { q: `Did ${n} ______ a postcard at the museum yesterday?`, ans: 'buy', opts: ['buy', 'bought', 'buys', 'buying'], exp: `過去式疑問句已有助動詞 Did，後面主要動詞必須還原為原形 buy。` }; },
        () => { const n = pick(ALL_NAMES); return { q: `${n} ______ many beautiful photos during the trip last month.`, ans: 'took', opts: ['took', 'take', 'takes', 'taking'], exp: `last month 表示過去時間，take 的不規則過去式為 took。` }; },
        () => { const p = pick(['museum', 'library', 'bakery', 'bookstore']); return { q: `We are going ______ visit the ${p} tomorrow.`, ans: 'to', opts: ['to', 'for', 'at', 'in'], exp: `未來式計畫句型固定為「be going to＋原形動詞」。` }; },
        () => { const n = pick(ALL_NAMES); return { q: `${n} will ______ to Taipei by high-speed rail next week.`, ans: 'go', opts: ['go', 'went', 'goes', 'going'], exp: `未來式助動詞 will 後面一律接原形動詞 go。` }; },
        () => { const adj = pick(['taller', 'faster', 'bigger', 'heavier', 'cheaper']); return { q: `This blue bag is ${adj} ______ that red one.`, ans: 'than', opts: ['than', 'then', 'that', 'to'], exp: `形容詞比較級（${adj}）後面須搭配連接詞 than 表示「比……」。` }; },
        () => { const p1 = pick(['bank', 'library', 'bakery']); const p2 = pick(['hospital', 'bookstore', 'station']); return { q: `The park is ______ the ${p1} and the ${p2}.`, ans: 'between', opts: ['between', 'under', 'on', 'into'], exp: `表示「在兩者之間」固定使用「between A and B」。` }; },
        () => ({ q: `A train is ______ than a bicycle.`, ans: 'faster', opts: ['faster', 'fast', 'fastest', 'more fast'], exp: `兩者比較（火車與腳踏車）須用比較級 faster。` }),
        () => { const n = pick(ALL_NAMES); return { q: `Last summer, ${n} ______ a rare bird in the mountain.`, ans: 'saw', opts: ['saw', 'see', 'sees', 'seeing'], exp: `Last summer 表示過去時間，see 的過去式為 saw。` }; }
      ],
      orderTemplates: [
        () => { const p = pick(['museum', 'library', 'bakery', 'hospital', 'bookstore']); return { words: ['Go', 'straight', 'and', 'turn', 'left', 'at', 'the', `${p}.`], zh: `直走並在${p}處左轉。` }; },
        () => { const n = pick(ALL_NAMES); const p = pick(['island', 'museum', 'mountain', 'library']); return { words: [n, 'visited', 'a', 'famous', p, 'last', 'summer.'], zh: `${n}去年夏天參觀了一座著名的${p}。` }; },
        () => { const p = pick(['museum', 'bookstore', 'bakery', 'supermarket']); return { words: ['We', 'are', 'going', 'to', 'visit', 'the', `${p}.`], zh: `我們打算去參觀${p}。` }; },
        () => { const a = pick(['Ben', 'Tom', 'Max']); const b = pick(['Sam', 'Leo', 'Tim']); const adj = pick(['taller', 'faster', 'stronger']); return { words: [a, 'is', adj, 'than', `${b}.`], zh: `${a}比${b}${adj}。` }; },
        () => { const n = pick(ALL_NAMES); const item = pick(['postcard', 'camera', 'ticket', 'souvenir']); return { words: [n, 'bought', 'a', 'new', item, 'yesterday.'], zh: `${n}昨天買了一個新的${item}。` }; },
        () => { const p1 = pick(['bank', 'bakery']); const p2 = pick(['library', 'hospital', 'station']); return { words: ['The', 'park', 'is', 'between', p1, 'and', `${p2}.`], zh: `公園在${p1}和${p2}之間。` }; }
      ]
    },

    /* -------------------- 六年級下學期 (g6_s2) -------------------- */
    g6_s2: {
      vocab: [
        { en: 'recycle', zh: '回收再利用', cat: 'eco' },
        { en: 'planet', zh: '星球／地球', cat: 'eco' },
        { en: 'earth', zh: '地球', cat: 'eco' },
        { en: 'energy', zh: '能源', cat: 'eco' },
        { en: 'plastic', zh: '塑膠', cat: 'eco' },
        { en: 'bottle', zh: '瓶子', cat: 'eco', plural: 'bottles' },
        { en: 'forest', zh: '森林', cat: 'eco' },
        { en: 'ocean', zh: '海洋', cat: 'eco' },
        { en: 'protect', zh: '保護', cat: 'eco' },
        { en: 'save', zh: '節約／拯救', cat: 'eco' },
        { en: 'plant', zh: '種植／植物', cat: 'eco' },
        { en: 'reuse', zh: '重複使用', cat: 'eco' },
        { en: 'engineer', zh: '工程師', cat: 'dream' },
        { en: 'pilot', zh: '飛行員', cat: 'dream' },
        { en: 'artist', zh: '藝術家', cat: 'dream' },
        { en: 'vet', zh: '獸醫', cat: 'dream' },
        { en: 'baker', zh: '烘焙師', cat: 'dream' },
        { en: 'reporter', zh: '記者', cat: 'dream' },
        { en: 'scientist', zh: '科學家', cat: 'dream' },
        { en: 'chef', zh: '主廚', cat: 'dream' },
        { en: 'festival', zh: '節慶', cat: 'culture' },
        { en: 'lantern', zh: '燈籠', cat: 'culture', plural: 'lanterns' },
        { en: 'culture', zh: '文化', cat: 'culture' },
        { en: 'tradition', zh: '傳統', cat: 'culture' },
        { en: 'bridge', zh: '橋梁', cat: 'culture' },
        { en: 'temple', zh: '廟宇', cat: 'culture' },
        { en: 'memory', zh: '回憶', cat: 'grad' },
        { en: 'future', zh: '未來', cat: 'grad' },
        { en: 'dream', zh: '夢想', cat: 'grad' },
        { en: 'brave', zh: '勇敢的', cat: 'grad' },
        { en: 'helpful', zh: '樂於助人的', cat: 'grad' },
        { en: 'proud', zh: '感到驕傲的', cat: 'grad' }
      ],
      dialogues: [
        { q: 'What should we do to protect the earth?', a: 'We should recycle plastic bottles and save water.', zhQ: '我們應該怎麼做來保護地球？', zhA: '我們應該回收塑膠瓶並節約用水。' },
        { q: 'Should we throw trash into the ocean?', a: 'No, we should never pollute the ocean.', zhQ: '我們可以把垃圾丟進海裡嗎？', zhA: '不可以，我們絕不應該汙染海洋。' },
        { q: 'What do you want to be in the future?', a: 'I want to be a vet because I love animals.', zhQ: '你將來想成為什麼職業？', zhA: '我想當獸醫，因為我喜愛動物。' },
        { q: 'Does Leo want to be an engineer?', a: 'Yes, he loves building robots.', zhQ: '里歐想當工程師嗎？', zhA: '是的，他喜歡組裝機器人。' },
        { q: 'How can we save energy at home?', a: 'Turn off the lights when we leave a room.', zhQ: '我們在家裡要如何節能？', zhA: '離開房間時隨手關燈。' },
        { q: 'What do people do on Lantern Festival?', a: 'They enjoy colorful lanterns and eat tangyuan.', zhQ: '人們在元宵節會做什麼？', zhA: '大家會欣賞五彩燈籠並吃湯圓。' },
        { q: 'Are you ready for junior high school?', a: 'Yes, I am excited about my new journey.', zhQ: '你準備好升上國中了嗎？', zhA: '準備好了，我對新旅程感到很興奮。' },
        { q: 'Why do you bring your own shopping bag?', a: 'Because it helps reduce plastic waste.', zhQ: '你為什麼自備購物袋？', zhA: '因為這有助於減少塑膠垃圾。' },
        { q: 'What is Mia going to do after graduation?', a: 'She is going to learn painting with her aunt.', zhQ: '米亞畢業後打算做什麼？', zhA: '她打算跟阿姨學畫畫。' },
        { q: 'Which country is famous for kimono and sushi?', a: 'Japan is famous for its rich culture and sushi.', zhQ: '哪個國家以和服和壽司聞名？', zhA: '日本以豐富文化和壽司聞名。' }
      ],
      grammarTemplates: [
        () => { const v = pick(['recycle', 'save', 'protect', 'reuse', 'plant']); return { q: `We should ______ more trees and resources to love our earth.`, ans: v === 'plant' ? 'plant' : v, opts: [v, `${v}s`, `${v}ing`, `${v}ed`], exp: `情態助動詞 should 後面一律接原形動詞 ${v}。` }; },
        () => { const j = pick(['engineer', 'artist']); return { q: `My brother wants to be ______ ${j} in the future.`, ans: 'an', opts: ['an', 'a', 'am', 'are'], exp: `${j} 以母音開頭，單數不定冠詞須用 an。` }; },
        () => { const j = pick(['pilot', 'vet', 'baker', 'reporter', 'scientist', 'chef']); return { q: `Lily wants to ______ a ${j} when she grows up.`, ans: 'be', opts: ['be', 'is', 'am', 'are'], exp: `want to 後面接原形動詞，表示「成為……」用 want to be。` }; },
        () => ({ q: `We ______ waste clean water when we brush our teeth.`, ans: "shouldn't", opts: ["shouldn't", 'should', 'are', 'did'], exp: `刷牙時「不應該」浪費乾淨的水，應使用否定助動詞 shouldn't。` }),
        () => { const n = pick(ALL_NAMES); return { q: `${n} ______ plastic bottles into art crafts yesterday.`, ans: 'recycled', opts: ['recycled', 'recycle', 'recycles', 'recycling'], exp: `時間副詞 yesterday 表示過去式，recycle 規則過去式為 recycled。` }; },
        () => { const n = pick(ALL_NAMES); return { q: `${n} is going to ______ a reporter next year.`, ans: 'become', opts: ['become', 'became', 'becomes', 'becoming'], exp: `be going to 後面須接原形動詞 become。` }; },
        () => ({ q: `Bring your own bag ______ you go shopping.`, ans: 'when', opts: ['when', 'where', 'who', 'what'], exp: `表示「當……的時候」連接時間副詞子句，使用連接詞 when。` }),
        () => ({ q: `I want to be a vet ______ I love helping sick animals.`, ans: 'because', opts: ['because', 'but', 'or', 'so'], exp: `後句說明想當獸醫的原因，須使用原因連接詞 because。` })
      ],
      orderTemplates: [
        () => { const obj = pick(['water', 'energy', 'paper']); return { words: ['We', 'should', 'save', obj, 'every', 'day.'], zh: `我們每天都應該節約${obj}。` }; },
        () => { const j = pick(['pilot', 'vet', 'baker', 'scientist', 'reporter', 'chef']); return { words: ['I', 'want', 'to', 'be', 'a', `${j}.`], zh: `我將來想成為一位${j}。` }; },
        () => { const j = pick(['engineer', 'artist']); const n = pick(ALL_NAMES); return { words: [n, 'wants', 'to', 'be', 'an', `${j}.`], zh: `${n}想成為一位${j}。` }; },
        () => { const place = pick(['ocean', 'forest', 'earth', 'planet']); return { words: ['Let', 'us', 'protect', 'our', 'green', `${place}.`], zh: `讓我們一起保護我們的${place}。` }; },
        () => { return { words: ['We', 'should', 'recycle', 'plastic', 'bottles', 'together.'], zh: `我們應該一起回收塑膠瓶。` }; },
        () => { const n = pick(ALL_NAMES); return { words: [n, 'is', 'brave', 'and', 'helpful', 'always.'].slice(0, 5).concat(['today.']), zh: `${n}今天既勇敢又樂於助人。` }; }
      ]
    }
  };

  /* ==========================================================================
     二、五大題型動態生成器（含離線 TTS 聽力自動掛載）
     ========================================================================== */

  function getLevelKey(grade, semester) {
    const g = Math.min(6, Math.max(3, Number(grade) || 5));
    const s = Number(semester) === 2 ? 2 : 1;
    return `g${g}_s${s}`;
  }

  function getUnitTopic(levelKey, publisher, unitId) {
    const byLevel = UNIT_TOPICS[levelKey] || UNIT_TOPICS.g5_s1;
    const byPub = byLevel[publisher] || byLevel.kangxuan;
    return byPub[unitId] || byPub.u1 || 'Core English Practice';
  }

  // ---- 1. SINGLE 題型（含聽力選答、日常對話、文法單選）----
  function buildSingleQuestion(levelData, subKind, unitTag, wantTts) {
    // 1A. 聽力選答（必帶 tts）
    if (subKind === 'listen_word' || (wantTts && subKind === 'listen_fallback')) {
      const picked = sampleN(levelData.vocab, 4);
      if (picked.length < 4) return null;
      const target = picked[0];
      const ttsSentence = target.cat === 'action'
        ? `${target.en}. I can ${target.en}.`
        : target.cat === 'day'
          ? `${target.en}. Today is ${target.en}.`
          : target.cat === 'month'
            ? `${target.en}. My birthday is in ${target.en}.`
            : `${target.en}. Look at the word, ${target.en}.`;
      const shuffledHintList = shuffle(picked.map((w) => w.zh)).join('／');
      return {
        type: 'single',
        tts: ttsSentence,
        q: `【聽力辨字・${unitTag}】請點擊語音聆聽，從「${shuffledHintList}」中選出語音核心單字的正確意思（共 ${target.en.length} 字母）：`,
        options: picked.map((w) => w.zh),
        ans: 0,
        exp: `語音朗讀單字為 "${target.en}"，中文意思為「${target.zh}」。`
      };
    }

    if (subKind === 'listen_dialogue') {
      const picked = sampleN(levelData.dialogues, 4);
      if (picked.length < 4) return null;
      const target = picked[0];
      return {
        type: 'single',
        tts: target.q,
        q: `【聽力回應・${unitTag}】請點擊語音仔細聆聽問句，選出最恰當的英文回應（情境提示：${target.zhQ}）：`,
        options: picked.map((d) => d.a),
        ans: 0,
        exp: `語音問句為 "${target.q}"（${target.zhQ}），最恰當的回應為 "${target.a}"（${target.zhA}）。`
      };
    }

    if (subKind === 'listen_sentence_meaning') {
      const picked = sampleN(levelData.dialogues, 4);
      if (picked.length < 4) return null;
      const target = picked[0];
      const fullLine = `${target.q} ${target.a}`;
      const optPreview = shuffle(picked.map((d) => d.zhA.slice(0, 5))).join('／');
      return {
        type: 'single',
        tts: fullLine,
        q: `【聽力對話理解・${unitTag}】請點擊語音聆聽對話（選項涵蓋：${optPreview}…），請問回答者表達了什麼意思？`,
        options: picked.map((d) => d.zhA),
        ans: 0,
        exp: `語音對話為 "${target.q} ${target.a}"，答句意思為「${target.zhA}」。`
      };
    }

    // 1B. 文法單選
    if (subKind === 'grammar') {
      const fn = pick(levelData.grammarTemplates);
      const res = fn();
      if (!res || !Array.isArray(res.opts) || res.opts.length !== 4) return null;
      const ansIdx = res.opts.indexOf(res.ans);
      if (ansIdx < 0) return null;
      const qObj = {
        type: 'single',
        q: `【文法單選・${unitTag}】請選出最適合填入空格的答案：\n${res.q}`,
        options: res.opts.slice(),
        ans: ansIdx,
        exp: res.exp
      };
      if (wantTts) {
        qObj.tts = res.q.replace(/______/g, res.ans).replace(/^A:\s*|\s*B:\s*/g, ' ');
      }
      return qObj;
    }

    // 1C. 日常對話閱讀回應
    if (subKind === 'dialogue_read') {
      const picked = sampleN(levelData.dialogues, 4);
      if (picked.length < 4) return null;
      const target = picked[0];
      return {
        type: 'single',
        q: `【日常對話・${unitTag}】A: ${target.q}\nB: ____________`,
        options: picked.map((d) => d.a),
        ans: 0,
        exp: `"${target.q}"（${target.zhQ}）最適合回答 "${target.a}"（${target.zhA}）。`
      };
    }

    // 1D. 單字中英辨析
    const picked = sampleN(levelData.vocab, 4);
    if (picked.length < 4) return null;
    const target = picked[0];
    const askEn = Math.random() < 0.5;
    return {
      type: 'single',
      q: askEn
        ? `【單字辨析・${unitTag}】請問「${target.zh}」對應的正確英文單字是哪一個？`
        : `【單字辨析・${unitTag}】請問英文單字「${target.en}」的中文意思是什麼？`,
      options: askEn ? picked.map((w) => w.en) : picked.map((w) => w.zh),
      ans: 0,
      exp: `"${target.en}" 的中文意思為「${target.zh}」。`
    };
  }

  // ---- 2. FILL 題型（聽音拼字 / 字母提示拼字 / 文法動詞介系詞填空，全大小寫容錯）----
  function buildFillQuestion(levelData, subKind, unitTag, wantTts) {
    if (subKind === 'listen_spell' || wantTts) {
      const w = pick(levelData.vocab);
      const ttsLine = w.cat === 'day'
        ? `${w.en}. We have class on ${w.en}.`
        : w.cat === 'month'
          ? `${w.en}. It is in ${w.en}.`
          : `${w.en}. Please spell the word ${w.en}.`;
      return {
        type: 'fill',
        tts: ttsLine,
        q: `【聽音拼字・${unitTag}】請點擊語音聆聽，並依中文提示拼出「${w.zh}」的英文單字（字首提示：${w.en[0]}）：`,
        blanks: [
          {
            label: `${w.zh}（英文拼寫）`,
            placeholder: '輸入英文單字（大小寫皆可）',
            accept: caseAccepts(w.en)
          }
        ],
        exp: `「${w.zh}」的正確英文拼寫為 ${w.en}。`
      };
    }

    if (subKind === 'spell_pair') {
      const pair = sampleN(levelData.vocab, 2);
      if (pair.length < 2) return null;
      const [a, b] = pair;
      return {
        type: 'fill',
        q: `【單字拼寫・${unitTag}】請依中文與字母提示，拼出下列兩個完整英文單字：\n1. ${a.zh}：${maskWordHint(a.en)}\n2. ${b.zh}：${maskWordHint(b.en)}`,
        blanks: [
          { label: `1. ${a.zh}（完整單字）`, placeholder: '輸入英文單字', accept: caseAccepts(a.en) },
          { label: `2. ${b.zh}（完整單字）`, placeholder: '輸入英文單字', accept: caseAccepts(b.en) }
        ],
        exp: `第 1 題為 ${a.en}（${a.zh}）；第 2 題為 ${b.en}（${b.zh}）。`
      };
    }

    // 文法／動詞／介系詞雙格填空
    const fn1 = pick(levelData.grammarTemplates);
    const fn2 = pick(levelData.grammarTemplates);
    const g1 = fn1();
    const g2 = fn2();
    if (!g1 || !g2 || g1.q === g2.q) {
      // 退回單格文法填空
      if (!g1) return null;
      return {
        type: 'fill',
        q: `【文法填空・${unitTag}】請在空格中填入正確的英文詞彙：\n${g1.q}\n（提示選項參考：${shuffle(g1.opts).join(' / ')}）`,
        blanks: [
          { label: '空格正確答案', placeholder: '輸入英文單字', accept: caseAccepts(g1.ans) }
        ],
        exp: g1.exp
      };
    }
    return {
      type: 'fill',
      q: `【文法與詞彙填空・${unitTag}】請在空格中填入正確的英文詞彙（大小寫容錯）：\n1. ${g1.q}（參考：${shuffle(g1.opts).join(' / ')}）\n2. ${g2.q}（參考：${shuffle(g2.opts).join(' / ')}）`,
      blanks: [
        { label: '1. 第一題空格', placeholder: '輸入英文', accept: caseAccepts(g1.ans) },
        { label: '2. 第二題空格', placeholder: '輸入英文', accept: caseAccepts(g2.ans) }
      ],
      exp: `1. ${g1.exp} 2. ${g2.exp}`
    };
  }

  // ---- 3. MATCH 題型（隨機 4 組中英單字／日常問答配對，部分附離線 TTS）----
  function buildMatchQuestion(levelData, subKind, unitTag, wantTts) {
    if (subKind === 'dialogue_match') {
      const chosen = sampleN(levelData.dialogues, 4);
      if (chosen.length < 4) return null;
      const left = chosen.map((d) => d.q);
      const right = chosen.map((d) => d.a);
      const preview = chosen.map((d) => d.q.split(' ').slice(0, 3).join(' ')).join(' / ');
      const qObj = {
        type: 'match',
        q: `【英語問答配對・${unitTag}】請將左欄 4 個英文問句（${preview}…）與右欄最適合的回應配對：`,
        left,
        right,
        ans: [0, 1, 2, 3],
        exp: chosen.map((d) => `${d.q} → ${d.a}`).join('；')
      };
      if (wantTts) {
        qObj.tts = chosen.map((d, i) => `Number ${i + 1}: ${d.q}`).join(' ');
      }
      return qObj;
    }

    // 中英單字配對（可附語音朗讀）
    const chosen = sampleN(levelData.vocab, 4);
    if (chosen.length < 4) return null;
    const left = chosen.map((w) => w.en);
    const right = chosen.map((w) => w.zh);
    const qObj = {
      type: 'match',
      q: wantTts
        ? `【聽音單字配對・${unitTag}】請點擊語音聆聽「${left.join(', ')}」，並將左欄英文與右欄中文配對：`
        : `【中英單字配對・${unitTag}】請將左欄「${left.join(', ')}」與右欄正確的中文意思配對：`,
      left,
      right,
      ans: [0, 1, 2, 3],
      exp: chosen.map((w) => `${w.en}＝${w.zh}`).join('；') + '。'
    };
    if (wantTts) {
      qObj.tts = left.join(', ');
    }
    return qObj;
  }

  // ---- 4. ORDER 題型（動態打亂單字卡重組完整英文句）----
  function buildOrderQuestion(levelData, unitTag, wantTts) {
    const fn = pick(levelData.orderTemplates);
    const built = fn();
    if (!built || !Array.isArray(built.words) || built.words.length < 4) return null;
    // 確保單字卡彼此不重複（大小寫區分亦不重複，避免平板點選混淆）
    const lowerSet = new Set(built.words.map((w) => w.toLowerCase()));
    if (lowerSet.size !== built.words.length) return null;

    const fullSentence = built.words.join(' ');
    const qObj = {
      type: 'order',
      q: wantTts
        ? `【聽音句子重組・${unitTag}】請點擊語音聆聽，並依序點選單字卡排出「${built.zh}」的完整英文句（首字：${built.words[0]}）：`
        : `【英文句子重組・${unitTag}】請依序點選下方單字卡，排出「${built.zh}」的完整英文句子：`,
      items: built.words.slice(),
      ans: built.words.slice(),
      joiner: ' ',
      exp: `正確英文句子為："${fullSentence}"`
    };
    if (wantTts) {
      qObj.tts = fullSentence;
    }
    return qObj;
  }

  // ---- 5. TF 題型（含聽力句意是非與文法正誤是非）----
  function buildTfQuestion(levelData, subKind, unitTag, wantTts) {
    if (subKind === 'listen_tf' || wantTts) {
      const pair = sampleN(levelData.vocab, 2);
      if (pair.length < 2) return null;
      const [spoken, fake] = pair;
      const isTrue = Math.random() < 0.5;
      const shownZh = isTrue ? spoken.zh : fake.zh;
      const ttsSentence = spoken.cat === 'day'
        ? `Today is ${spoken.en}.`
        : spoken.cat === 'month'
          ? `My birthday is in ${spoken.en}.`
          : `The word is ${spoken.en}. ${spoken.en}.`;
      return {
        type: 'tf',
        tts: ttsSentence,
        q: `【聽力是非題・${unitTag}】請點擊語音聆聽，請問語音中唸出的英文單字（字首 ${spoken.en[0]}，共 ${spoken.en.length} 字母）中文意思是否為「${shownZh}」？`,
        ans: isTrue,
        exp: isTrue
          ? `正確！語音唸的是 "${spoken.en}"，中文意思正是「${spoken.zh}」。`
          : `錯誤！語音唸的是 "${spoken.en}"（${spoken.zh}），而不是「${fake.zh}」（${fake.en}）。`
      };
    }

    // 文法正誤判斷
    const fn = pick(levelData.grammarTemplates);
    const g = fn();
    if (!g || !Array.isArray(g.opts) || g.opts.length < 2) return null;
    const isTrue = Math.random() < 0.5;
    const wrongOpt = g.opts.find((o) => o !== g.ans) || g.opts[1];
    const chosenWord = isTrue ? g.ans : wrongOpt;
    const filledSentence = g.q.replace('______', chosenWord);
    return {
      type: 'tf',
      q: `【文法是非判斷・${unitTag}】請判斷下列英文句子的文法是否完全正確：\n「${filledSentence}」`,
      ans: isTrue,
      exp: isTrue
        ? `正確！${g.exp}`
        : `錯誤！句中的 "${chosenWord}" 應改為 "${g.ans}"。${g.exp}`
    };
  }

  /* ==================== 結構校驗與配額計算 ==================== */
  function validateQuestion(q) {
    if (!q || !q.type || !q.q || !q.exp) return false;
    if (q.type === 'tf') {
      return typeof q.ans === 'boolean';
    }
    if (q.type === 'single') {
      if (!Array.isArray(q.options) || q.options.length !== 4) return false;
      const set = new Set(q.options.map((o) => String(o).trim().toLowerCase()));
      return set.size === 4 && typeof q.ans === 'number' && q.ans >= 0 && q.ans < 4;
    }
    if (q.type === 'fill') {
      return (
        Array.isArray(q.blanks) &&
        q.blanks.length >= 1 &&
        q.blanks.every((b) => b && Array.isArray(b.accept) && b.accept.length >= 1)
      );
    }
    if (q.type === 'match') {
      if (!Array.isArray(q.left) || !Array.isArray(q.right) || !Array.isArray(q.ans)) return false;
      return (
        q.left.length === 4 &&
        q.right.length === 4 &&
        q.ans.length === 4 &&
        new Set(q.left.map((x) => String(x).toLowerCase())).size === 4 &&
        new Set(q.right.map((x) => String(x).toLowerCase())).size === 4
      );
    }
    if (q.type === 'order') {
      if (!Array.isArray(q.items) || !Array.isArray(q.ans) || q.items.length < 4) return false;
      return (
        q.items.length === q.ans.length &&
        new Set(q.items.map((x) => String(x).toLowerCase())).size === q.items.length
      );
    }
    return false;
  }

  function computeRemainingQuotas(targetTotal, existingQuestions) {
    const types = ['single', 'fill', 'match', 'order', 'tf'];
    const existingCounts = { single: 0, fill: 0, match: 0, order: 0, tf: 0 };
    (existingQuestions || []).forEach((q) => {
      if (q && existingCounts[q.type] !== undefined) {
        existingCounts[q.type] += 1;
      }
    });

    const scale = targetTotal / 100;
    const desired = {};
    let sumDesired = 0;
    types.forEach((t) => {
      desired[t] = Math.round(TARGET_RATIO[t] * scale);
      sumDesired += desired[t];
    });
    desired.single += targetTotal - sumDesired;

    const quotas = {};
    let curSum = 0;
    types.forEach((t) => {
      quotas[t] = Math.max(0, desired[t] - existingCounts[t]);
      curSum += quotas[t];
    });

    const needTotal = Math.max(0, targetTotal - (existingQuestions ? existingQuestions.length : 0));
    let idx = 0;
    while (curSum < needTotal) {
      quotas[types[idx % types.length]] += 1;
      curSum += 1;
      idx += 1;
    }
    while (curSum > needTotal) {
      const k = types[idx % types.length];
      if (quotas[k] > 0) {
        quotas[k] -= 1;
        curSum -= 1;
      }
      idx += 1;
      if (idx > 300) break;
    }
    return quotas;
  }

  /* ==================== 主生成入口 ==================== */
  function generate(ctx) {
    const grade = Number(ctx.grade) || 5;
    const semester = Number(ctx.semester) || 1;
    const publisher = ctx.publisher || 'kangxuan';
    const units = Array.isArray(ctx.units) && ctx.units.length > 0 ? ctx.units : [];
    const targetTotal = Number(ctx.targetTotal) || 100;
    const existingQuestions = Array.isArray(ctx.existingQuestions) ? ctx.existingQuestions : [];
    const excludeSet = buildExcludeSet(ctx);
    const computeFp = typeof ctx.computeFingerprint === 'function'
      ? ctx.computeFingerprint
      : (q) => `${q.grade}|${q.semester}|${q.subject}|${q.type}|${normalizeStem(q.q)}`;

    if (units.length === 0) return [];

    // 複製本卷題幹集合，不修改傳入的 ctx.paperStemSet
    const localStemSet = new Set();
    if (ctx.paperStemSet instanceof Set) {
      ctx.paperStemSet.forEach((s) => localStemSet.add(s));
    }
    let existingTtsCount = 0;
    existingQuestions.forEach((q) => {
      if (q && q.q) localStemSet.add(normalizeStem(q.q));
      if (q && q.tts && String(q.tts).trim()) existingTtsCount += 1;
    });

    const levelKey = getLevelKey(grade, semester);
    const levelData = LEVEL_DATA[levelKey] || LEVEL_DATA.g5_s1;
    const quotas = computeRemainingQuotas(targetTotal, existingQuestions);

    const typeQueue = [];
    ['single', 'fill', 'match', 'order', 'tf'].forEach((t) => {
      for (let i = 0; i < quotas[t]; i++) typeQueue.push(t);
    });

    const minTtsTarget = Math.ceil((MIN_TTS_PER_100 * targetTotal) / 100);
    let currentTtsCount = existingTtsCount;

    const pubAbbr = PUB_ABBR[publisher] || 'kx';
    const batchStamp = Date.now().toString(36).slice(-5) + Math.floor(Math.random() * 1296).toString(36);
    const results = [];
    const localFpSet = new Set();

    const singleSubKinds = [
      'listen_word', 'grammar', 'listen_dialogue', 'dialogue_read',
      'listen_sentence_meaning', 'vocab_read', 'grammar', 'listen_word'
    ];
    const fillSubKinds = ['listen_spell', 'spell_pair', 'grammar_fill', 'listen_spell', 'spell_pair'];
    const matchSubKinds = ['vocab_match', 'vocab_match', 'dialogue_match'];
    const tfSubKinds = ['listen_tf', 'grammar_tf', 'listen_tf', 'grammar_tf', 'listen_tf'];

    const counters = { single: 0, fill: 0, match: 0, order: 0, tf: 0 };

    function produceRaw(qType, unitTag, attempt, forceTts) {
      const c = counters[qType] || 0;
      if (qType === 'single') {
        const sub = forceTts
          ? (attempt % 3 === 0 ? 'listen_word' : attempt % 3 === 1 ? 'listen_dialogue' : 'listen_sentence_meaning')
          : singleSubKinds[(c + attempt) % singleSubKinds.length];
        return buildSingleQuestion(levelData, sub, unitTag, forceTts);
      }
      if (qType === 'fill') {
        const sub = forceTts ? 'listen_spell' : fillSubKinds[(c + attempt) % fillSubKinds.length];
        return buildFillQuestion(levelData, sub, unitTag, forceTts);
      }
      if (qType === 'match') {
        const sub = matchSubKinds[(c + attempt) % matchSubKinds.length];
        const wantTts = forceTts || ((c % 2) === 0);
        return buildMatchQuestion(levelData, sub, unitTag, wantTts);
      }
      if (qType === 'order') {
        const wantTts = forceTts || ((c % 4) === 0);
        return buildOrderQuestion(levelData, unitTag, wantTts);
      }
      if (qType === 'tf') {
        const sub = forceTts ? 'listen_tf' : tfSubKinds[(c + attempt) % tfSubKinds.length];
        return buildTfQuestion(levelData, sub, unitTag, forceTts);
      }
      return null;
    }

    for (let idx = 0; idx < typeQueue.length; idx++) {
      const qType = typeQueue[idx];
      const unitObj = units[idx % units.length];
      const unitTopic = getUnitTopic(levelKey, publisher, unitObj.id);
      const unitTag = `${unitObj.id.toUpperCase()}`;

      // 動態檢查剩餘題數與尚需 TTS 題數，若快不夠就強制開啟 TTS
      const remainingSlots = typeQueue.length - idx;
      const ttsDeficit = Math.max(0, minTtsTarget - currentTtsCount);
      const forceTts = ttsDeficit > 0 && remainingSlots <= ttsDeficit + 6;

      let accepted = null;

      // 第一輪：嚴格避開歷史 excludeSet 與本卷內重複
      for (let attempt = 0; attempt < 65; attempt++) {
        const raw = produceRaw(qType, unitTag, attempt, forceTts);
        if (!validateQuestion(raw)) continue;

        const q = Object.assign({}, raw, {
          id: `g${grade}_s${semester}_en_${pubAbbr}_d${batchStamp}_${String(idx + 1).padStart(3, '0')}`,
          grade,
          semester,
          subject: 'english',
          publisher,
          unitId: unitObj.id,
          examPeriod: unitObj.period || 'midterm',
          unit: `${unitObj.label} ${unitTopic}`,
          points: 1,
          isDynamic: true
        });

        const fp = computeFp(q);
        const stemKey = normalizeStem(q.q);
        if (excludeSet.has(fp) || localFpSet.has(fp) || localStemSet.has(stemKey)) {
          continue;
        }
        localFpSet.add(fp);
        localStemSet.add(stemKey);
        accepted = q;
        break;
      }

      // 第二輪保底：僅避開本卷內重複，確保 100% 產滿 100 題
      if (!accepted) {
        for (let attempt = 0; attempt < 90; attempt++) {
          const raw = produceRaw(qType, unitTag, attempt + 17, forceTts);
          if (!validateQuestion(raw)) continue;

          const q = Object.assign({}, raw, {
            id: `g${grade}_s${semester}_en_${pubAbbr}_d${batchStamp}_${String(idx + 1).padStart(3, '0')}`,
            grade,
            semester,
            subject: 'english',
            publisher,
            unitId: unitObj.id,
            examPeriod: unitObj.period || 'midterm',
            unit: `${unitObj.label} ${unitTopic}`,
            points: 1,
            isDynamic: true
          });

          const fp = computeFp(q);
          const stemKey = normalizeStem(q.q);
          if (localFpSet.has(fp) || localStemSet.has(stemKey)) {
            continue;
          }
          localFpSet.add(fp);
          localStemSet.add(stemKey);
          accepted = q;
          break;
        }
      }

      counters[qType] = (counters[qType] || 0) + 1;

      if (accepted) {
        if (accepted.tts && String(accepted.tts).trim()) {
          currentTtsCount += 1;
        }
        results.push(accepted);
      }
    }

    return results;
  }

  global.GEN_SUBJECTS.english = {
    subject: 'english',
    targetRatio: TARGET_RATIO,
    minTtsPer100: MIN_TTS_PER_100,
    generate
  };
})(window);
