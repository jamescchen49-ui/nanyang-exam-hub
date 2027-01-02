/* ==========================================================================
   臺中市豐原區南陽國小 三～六年級多元題型平板測驗系統 — 純演算法數學動態出題引擎
   涵蓋 g3～g6 上下學期 108 課綱所有數學主題（康軒／翰林／南一全版本對齊）
   強制多元題型配比：tf 15 題、single 25 題、fill 25 題、math_work 35 題（合計 100 題）
   零外部依賴、程式自動驗算答案與解題步驟、絕不產生 NaN 或跨學期超綱題。
   ========================================================================== */
(function (global) {
  'use strict';

  global.GEN_SUBJECTS = global.GEN_SUBJECTS || {};

  const TARGET_RATIO = {
    tf: 15,
    single: 25,
    fill: 25,
    math_work: 35
  };

  const PUB_ABBR = { kangxuan: 'kx', hanlin: 'hl', nanyi: 'ny' };

  // 虛構常見生活情境代稱（絕不含真實個資）
  const NAMES = ['小明', '小華', '小美', '阿傑', '小安', '小晴', '佩佩', '阿翔', '小宇', '小萱', '家豪', '心怡', '冠宇', '品妍'];
  const SHOPS = ['文具店', '麵包坊', '水果攤', '書局', '超市', '烘焙坊', '便利商店', '雜貨店'];
  const ITEMS = [
    { name: '原子筆', unit: '枝', unitPrice: [12, 35] },
    { name: '筆記本', unit: '本', unitPrice: [25, 65] },
    { name: '蘋果', unit: '顆', unitPrice: [18, 45] },
    { name: '麵包', unit: '個', unitPrice: [22, 55] },
    { name: '果汁', unit: '瓶', unitPrice: [24, 48] },
    { name: '貼紙包', unit: '包', unitPrice: [15, 39] },
    { name: '餅乾', unit: '盒', unitPrice: [35, 88] },
    { name: '故事書', unit: '本', unitPrice: [95, 240] }
  ];
  const RIBBON_COLORS = ['紅色', '藍色', '黃色', '綠色', '紫色', '橘色'];
  const PLACES = ['學校', '圖書館', '公園', '運動場', '車站', '文化中心', '美術館'];

  /* ==================== 基礎數學與隨機工具 ==================== */
  function randInt(min, max) {
    return Math.floor(Math.random() * (max - min + 1)) + min;
  }

  function pick(arr) {
    return arr[Math.floor(Math.random() * arr.length)];
  }

  function pickTwo(arr) {
    const a = pick(arr);
    let b = pick(arr);
    let guard = 0;
    while (b === a && guard < 10) {
      b = pick(arr);
      guard += 1;
    }
    return [a, b];
  }

  function gcd(a, b) {
    let x = Math.abs(Math.round(a));
    let y = Math.abs(Math.round(b));
    while (y !== 0) {
      const t = x % y;
      x = y;
      y = t;
    }
    return x || 1;
  }

  function lcm(a, b) {
    return Math.abs(Math.round(a * b)) / gcd(a, b);
  }

  function isPrime(n) {
    if (n < 2) return false;
    for (let i = 2; i * i <= n; i++) {
      if (n % i === 0) return false;
    }
    return true;
  }

  function primeFactorize(n) {
    let x = n;
    const factors = [];
    for (let d = 2; d * d <= x; d++) {
      while (x % d === 0) {
        factors.push(d);
        x /= d;
      }
    }
    if (x > 1) factors.push(x);
    return factors;
  }

  // 消除二進位浮點誤差並格式化為乾淨數字字串
  function cleanNum(n, digits) {
    const d = digits != null ? digits : 4;
    const factor = Math.pow(10, d);
    const rounded = Math.round((Number(n) + Number.EPSILON) * factor) / factor;
    return Object.is(rounded, -0) ? 0 : rounded;
  }

  function fmtNum(n, digits) {
    const v = cleanNum(n, digits);
    if (!Number.isFinite(v)) return '0';
    return String(v);
  }

  function fracSimplify(num, den) {
    if (den === 0) return { n: 0, d: 1 };
    const sign = (num < 0) !== (den < 0) ? -1 : 1;
    const an = Math.abs(Math.round(num));
    const ad = Math.abs(Math.round(den));
    const g = gcd(an, ad);
    return { n: sign * (an / g), d: ad / g };
  }

  function fracToString(num, den) {
    const f = fracSimplify(num, den);
    if (f.d === 1) return String(f.n);
    return `${f.n}/${f.d}`;
  }

  function fracAccepts(num, den) {
    const f = fracSimplify(num, den);
    const list = [];
    if (f.d === 1) {
      list.push(String(f.n));
      return list;
    }
    list.push(`${f.n}/${f.d}`);
    if (f.n > f.d) {
      const whole = Math.floor(f.n / f.d);
      const rem = f.n % f.d;
      list.push(`${whole}又${rem}/${f.d}`);
      list.push(`${whole} ${rem}/${f.d}`);
    }
    // 若可整除成有限小數（分母僅含 2、5 質因數），也加入小數接受值
    let tmpD = f.d;
    while (tmpD % 2 === 0) tmpD /= 2;
    while (tmpD % 5 === 0) tmpD /= 5;
    if (tmpD === 1) {
      const dec = fmtNum(f.n / f.d, 4);
      if (!list.includes(dec)) list.push(dec);
    }
    return list;
  }

  function decAccepts(num, digits) {
    const s = fmtNum(num, digits != null ? digits : 4);
    const set = new Set([s]);
    if (!s.includes('.')) {
      set.add(`${s}.0`);
    }
    return Array.from(set);
  }

  // 建立 4 個不重複選項（將正確答案放在 index 0，後續調度器會隨機洗牌）
  function buildNumberOptions(correctNum, candidates, unit, digits) {
    const u = unit || '';
    const fmt = (v) => `${fmtNum(v, digits)}${u}`;
    const ansStr = fmt(correctNum);
    const opts = [ansStr];
    const used = new Set([ansStr]);

    (candidates || []).forEach((cand) => {
      if (opts.length >= 4) return;
      if (!Number.isFinite(cand)) return;
      if (correctNum >= 0 && cand < 0) return;
      const s = fmt(cand);
      if (!used.has(s)) {
        used.add(s);
        opts.push(s);
      }
    });

    const stepBase = Number.isInteger(correctNum)
      ? Math.max(1, Math.round(Math.abs(correctNum) * 0.1) || 1)
      : (digits === 3 ? 0.01 : 0.1);
    let offset = 1;
    while (opts.length < 4 && offset < 50) {
      const delta = cleanNum(stepBase * offset, digits || 3);
      const tryVals = [cleanNum(correctNum + delta, digits || 3), cleanNum(correctNum - delta, digits || 3)];
      for (let i = 0; i < tryVals.length && opts.length < 4; i++) {
        const tv = tryVals[i];
        if (correctNum >= 0 && tv < 0) continue;
        const s = fmt(tv);
        if (!used.has(s)) {
          used.add(s);
          opts.push(s);
        }
      }
      offset += 1;
    }

    while (opts.length < 4) {
      const fallback = `${fmtNum(correctNum + opts.length + 1, digits)}${u}`;
      if (!used.has(fallback)) {
        used.add(fallback);
        opts.push(fallback);
      }
    }

    return { options: opts.slice(0, 4), ans: 0 };
  }

  function buildTextOptions(correctText, wrongTexts) {
    const opts = [String(correctText)];
    const used = new Set([String(correctText).replace(/\s+/g, '')]);
    (wrongTexts || []).forEach((w) => {
      if (opts.length >= 4) return;
      const norm = String(w).replace(/\s+/g, '');
      if (norm && !used.has(norm)) {
        used.add(norm);
        opts.push(String(w));
      }
    });
    let padIdx = 1;
    while (opts.length < 4) {
      const alt = `${correctText}（選項${padIdx}）`;
      const norm = alt.replace(/\s+/g, '');
      if (!used.has(norm)) {
        used.add(norm);
        opts.push(alt);
      }
      padIdx += 1;
    }
    return { options: opts.slice(0, 4), ans: 0 };
  }

  /* ==================== 通用題型封裝器 ==================== */
  function makeTF(q, ans, exp) {
    return { type: 'tf', q, ans: Boolean(ans), exp, points: 1 };
  }

  function makeSingle(q, options, ansIdx, exp) {
    return { type: 'single', q, options, ans: ansIdx, exp, points: 1 };
  }

  function makeFill(q, blanks, exp) {
    return { type: 'fill', q, blanks, exp, points: 1 };
  }

  function makeMathWork(q, ansArr, ansUnit, steps, exp) {
    const res = {
      type: 'math_work',
      q,
      ans: Array.isArray(ansArr) ? ansArr : [String(ansArr)],
      steps,
      exp,
      points: 1
    };
    if (ansUnit) res.ansUnit = ansUnit;
    return res;
  }

  // 快速由單一數值運算情境產出四種題型之一
  function fromNumericProblem(qType, cfg) {
    const {
      stem,
      tfTrueStmt,
      tfFalseStmt,
      tfTrueExp,
      tfFalseExp,
      ansNum,
      ansUnit,
      distractors,
      steps,
      exp,
      digits,
      fillLabel,
      fillPlaceholder
    } = cfg;

    const u = ansUnit || '';
    const d = digits != null ? digits : 3;
    const ansClean = cleanNum(ansNum, d);
    const ansText = fmtNum(ansClean, d);

    if (qType === 'tf') {
      const makeTrue = Math.random() < 0.5;
      if (makeTrue) {
        const stmt = tfTrueStmt || `「${stem}」這題計算出來的正確答案是 ${ansText}${u}。`;
        return makeTF(stmt, true, tfTrueExp || `驗算正確：${exp}`);
      }
      const wrongPool = (distractors || []).filter((x) => Number.isFinite(x) && fmtNum(x, d) !== ansText && (ansClean < 0 || x >= 0));
      const wrongVal = wrongPool.length > 0 ? pick(wrongPool) : cleanNum(ansClean + (Number.isInteger(ansClean) ? randInt(1, 5) : 0.2), d);
      const stmt = tfFalseStmt || `「${stem}」這題計算出來的答案是 ${fmtNum(wrongVal, d)}${u}。`;
      return makeTF(stmt, false, tfFalseExp || `敘述錯誤！正確答案應為 ${ansText}${u}，不是 ${fmtNum(wrongVal, d)}${u}。${exp}`);
    }

    if (qType === 'single') {
      const optObj = buildNumberOptions(ansClean, distractors, u, d);
      return makeSingle(stem, optObj.options, optObj.ans, exp);
    }

    if (qType === 'fill') {
      return makeFill(
        stem,
        [
          {
            label: fillLabel || (u ? `答案（單位：${u}）` : '請填入正確答案'),
            placeholder: fillPlaceholder || '輸入數字',
            accept: decAccepts(ansClean, d)
          }
        ],
        exp
      );
    }

    return makeMathWork(
      stem,
      decAccepts(ansClean, d),
      u,
      steps && steps.length >= 2 ? steps : [`依題意列出算式計算`, `答：${ansText}${u}`],
      exp
    );
  }

  /* ==========================================================================
     各年級 108 課綱數學主題生成器（依 topicKey 分派）
     ========================================================================== */
  const TOPIC_GENERATORS = {};

  /* -------------------- 三年級上學期 (g3_s1) -------------------- */
  TOPIC_GENERATORS.g3_num_10000 = function (qType) {
    const th = randInt(1, 9);
    const hu = randInt(0, 9);
    const te = randInt(0, 9);
    const on = randInt(1, 9);
    const num = th * 1000 + hu * 100 + te * 10 + on;
    const mode = randInt(0, 2);

    if (mode === 0) {
      const addH = randInt(1, 9);
      const ans = num + addH * 100;
      return fromNumericProblem(qType, {
        stem: `有一個數是 ${num}，再加上 ${addH} 個百（${addH * 100}），合起來是多少？`,
        ansNum: ans,
        distractors: [num + addH * 10, num + addH * 1000, num - addH * 100],
        steps: [`${addH} 個百是 ${addH * 100}`, `${num} ＋ ${addH * 100} ＝ ${ans}`],
        exp: `${addH} 個百等於 ${addH * 100}，所以 ${num} ＋ ${addH * 100} ＝ ${ans}。`
      });
    }
    if (mode === 1) {
      const k1 = randInt(1, 8);
      const k2 = randInt(1, 9);
      const k3 = randInt(1, 9);
      const ans = k1 * 1000 + k2 * 100 + k3 * 10;
      return fromNumericProblem(qType, {
        stem: `${k1} 個千、${k2} 個百和 ${k3} 個十合起來是多少？`,
        ansNum: ans,
        distractors: [k1 * 1000 + k2 * 10 + k3, k1 * 1000 + k3 * 100 + k2 * 10, ans + 100],
        steps: [`${k1} 個千 ＝ ${k1 * 1000}，${k2} 個百 ＝ ${k2 * 100}，${k3} 個十 ＝ ${k3 * 10}`, `${k1 * 1000} ＋ ${k2 * 100} ＋ ${k3 * 10} ＝ ${ans}`],
        exp: `依千位、百位、十位、個位排列，合起來是 ${ans}。`
      });
    }
    const diff = randInt(10, 800);
    const num2 = Math.min(9999, num + diff);
    return fromNumericProblem(qType, {
      stem: `數線上甲數是 ${num}，乙數比甲數多 ${num2 - num}，乙數是多少？`,
      ansNum: num2,
      distractors: [num2 + 10, num2 - 10, Math.abs(num - (num2 - num))],
      steps: [`乙數比甲數多 ${num2 - num}，用加法計算`, `${num} ＋ ${num2 - num} ＝ ${num2}`],
      exp: `${num} ＋ ${num2 - num} ＝ ${num2}。`
    });
  };

  TOPIC_GENERATORS.g3_add_sub_4digit = function (qType) {
    const [p1, p2] = pickTwo(NAMES);
    const shop = pick(SHOPS);
    const isAdd = Math.random() < 0.5;
    if (isAdd) {
      const a = randInt(1250, 5890);
      const b = randInt(1120, 3980);
      const ans = a + b;
      return fromNumericProblem(qType, {
        stem: `${p1}到${shop}採買，上午花了 ${a} 元，下午又花了 ${b} 元，今天一共花了多少元？`,
        ansNum: ans,
        ansUnit: '元',
        distractors: [ans - 100, ans + 100, ans - 10, Math.abs(a - b)],
        steps: [`把上午和下午花的錢加起來`, `${a} ＋ ${b} ＝ ${ans}（元）`],
        exp: `四位數加法注意進位：${a} ＋ ${b} ＝ ${ans} 元。`
      });
    }
    const total = randInt(4500, 9600);
    const spent = randInt(1250, total - 800);
    const ans = total - spent;
    return fromNumericProblem(qType, {
      stem: `${p2}存了 ${total} 元，買學習用品花掉 ${spent} 元，還剩下多少元？`,
      ansNum: ans,
      ansUnit: '元',
      distractors: [ans + 100, ans - 100, ans + 10, total + spent],
      steps: [`用原有的錢減去花掉的錢`, `${total} － ${spent} ＝ ${ans}（元）`],
      exp: `四位數減法注意退位：${total} － ${spent} ＝ ${ans} 元。`
    });
  };

  TOPIC_GENERATORS.g3_length_mm = function (qType) {
    const mode = randInt(0, 2);
    const color = pick(RIBBON_COLORS);
    if (mode === 0) {
      const cm = randInt(3, 28);
      const mm = randInt(1, 9);
      const ans = cm * 10 + mm;
      return fromNumericProblem(qType, {
        stem: `一條${color}緞帶長 ${cm} 公分 ${mm} 毫米，換算成毫米是多少毫米？`,
        ansNum: ans,
        ansUnit: '毫米',
        distractors: [cm * 100 + mm, cm + mm, cm * 10 + mm + 10],
        steps: [`1 公分 ＝ 10 毫米，所以 ${cm} 公分 ＝ ${cm * 10} 毫米`, `${cm * 10} ＋ ${mm} ＝ ${ans}（毫米）`],
        exp: `因為 1 公分 ＝ 10 毫米，${cm} 公分 ${mm} 毫米 ＝ ${ans} 毫米。`
      });
    }
    if (mode === 1) {
      const a = randInt(25, 145);
      const b = randInt(15, 95);
      const ans = a + b;
      return fromNumericProblem(qType, {
        stem: `甲鉛筆長 ${a} 毫米，乙鉛筆長 ${b} 毫米，兩枝鉛筆接起來共長多少毫米？`,
        ansNum: ans,
        ansUnit: '毫米',
        distractors: [Math.abs(a - b), ans + 10, ans - 10],
        steps: [`把兩枝鉛筆的長度相加`, `${a} ＋ ${b} ＝ ${ans}（毫米）`],
        exp: `${a} 毫米 ＋ ${b} 毫米 ＝ ${ans} 毫米。`
      });
    }
    const len1 = randInt(80, 220);
    const cut = randInt(18, len1 - 20);
    const ans = len1 - cut;
    return fromNumericProblem(qType, {
      stem: `一根木條原本長 ${len1} 毫米，鋸掉 ${cut} 毫米後，還剩下多少毫米？`,
      ansNum: ans,
      ansUnit: '毫米',
      distractors: [len1 + cut, ans + 10, ans - 10],
      steps: [`用原本的長度減去鋸掉的長度`, `${len1} － ${cut} ＝ ${ans}（毫米）`],
      exp: `${len1} － ${cut} ＝ ${ans} 毫米。`
    });
  };

  TOPIC_GENERATORS.g3_mul_basic = function (qType) {
    const item = pick(ITEMS);
    const name = pick(NAMES);
    const a = randInt(14, 385);
    const b = randInt(3, 9);
    const ans = a * b;
    return fromNumericProblem(qType, {
      stem: `${name}買了 ${b} 份禮盒，每份有 ${a} 元（或 ${a} 顆糖果），總共是多少？`,
      ansNum: ans,
      distractors: [a * (b + 1), a * (b - 1), ans + 10, a + b],
      steps: [`每份 ${a}，共有 ${b} 份，用乘法計算`, `${a} × ${b} ＝ ${ans}`],
      exp: `直式乘法計算：${a} × ${b} ＝ ${ans}。`
    });
  };

  TOPIC_GENERATORS.g3_angle_basic = function (qType) {
    const mode = randInt(0, 2);
    if (mode === 0) {
      const deg = pick([25, 35, 40, 50, 60, 75, 85, 90, 100, 115, 125, 135, 150, 165]);
      const kind = deg < 90 ? '銳角' : (deg === 90 ? '直角' : '鈍角');
      if (qType === 'tf') {
        const makeTrue = Math.random() < 0.5;
        const shown = makeTrue ? kind : pick(['銳角', '直角', '鈍角'].filter((k) => k !== kind));
        return makeTF(
          `一個張開 ${deg} 度的角，比直角${deg < 90 ? '小' : (deg === 90 ? '一樣大' : '大')}，屬於「${shown}」。`,
          makeTrue,
          `${deg} 度${deg < 90 ? '小於 90 度是銳角' : (deg === 90 ? '等於 90 度是直角' : '大於 90 度且小於 180 度是鈍角')}。`
        );
      }
      if (qType === 'single') {
        const optObj = buildTextOptions(kind, ['銳角', '直角', '鈍角', '平角'].filter((k) => k !== kind));
        return makeSingle(`角 A 的大小是 ${deg} 度，請問角 A 是哪一種角？`, optObj.options, optObj.ans, `${deg} 度屬於${kind}。`);
      }
    }
    const a1 = randInt(25, 85);
    const a2 = randInt(15, 75);
    const ans = a1 + a2;
    return fromNumericProblem(qType, {
      stem: `把一個 ${a1} 度的角和一個 ${a2} 度的角緊靠拼在一起，合成的大角是多少度？`,
      ansNum: ans,
      ansUnit: '度',
      distractors: [Math.abs(a1 - a2), ans + 10, 180 - a1],
      steps: [`兩個角拼在一起，角度直接相加`, `${a1} ＋ ${a2} ＝ ${ans}（度）`],
      exp: `合成角的角度等於兩角之和：${a1} ＋ ${a2} ＝ ${ans} 度。`
    });
  };

  TOPIC_GENERATORS.g3_div_basic = function (qType) {
    const name = pick(NAMES);
    const item = pick(ITEMS);
    const divisor = randInt(3, 9);
    const quot = randInt(12, 95);
    const dividend = divisor * quot;
    return fromNumericProblem(qType, {
      stem: `${name}有 ${dividend} ${item.unit}${item.name}，要平分裝成 ${divisor} 袋，每袋可以裝幾${item.unit}？`,
      ansNum: quot,
      ansUnit: item.unit,
      distractors: [quot + 1, quot - 1, quot + 10, dividend - divisor],
      steps: [`平分問題用除法計算`, `${dividend} ÷ ${divisor} ＝ ${quot}（${item.unit}）`],
      exp: `${dividend} ÷ ${divisor} ＝ ${quot}，每袋可裝 ${quot} ${item.unit}。`
    });
  };

  TOPIC_GENERATORS.g3_perimeter_pattern = function (qType) {
    const mode = randInt(0, 2);
    if (mode === 0) {
      const side = randInt(6, 45);
      const ans = side * 4;
      return fromNumericProblem(qType, {
        stem: `一張正方形色紙的邊長是 ${side} 公分，這張色紙的周長是多少公分？`,
        ansNum: ans,
        ansUnit: '公分',
        distractors: [side * 2, side * side, ans + 4],
        steps: [`正方形 4 條邊等長，周長 ＝ 邊長 × 4`, `${side} × 4 ＝ ${ans}（公分）`],
        exp: `正方形周長 ＝ ${side} × 4 ＝ ${ans} 公分。`
      });
    }
    if (mode === 1) {
      const w = randInt(8, 35);
      const h = randInt(5, 25);
      const ans = (w + h) * 2;
      return fromNumericProblem(qType, {
        stem: `一個長方形花圃長 ${w} 公尺、寬 ${h} 公尺，沿著花圃圍一圈籬笆，周長是多少公尺？`,
        ansNum: ans,
        ansUnit: '公尺',
        distractors: [w + h, w * h, ans + 2],
        steps: [`長方形周長 ＝（長 ＋ 寬）× 2`, `（${w} ＋ ${h}）× 2 ＝ ${w + h} × 2 ＝ ${ans}（公尺）`],
        exp: `長方形周長 ＝（${w} ＋ ${h}）× 2 ＝ ${ans} 公尺。`
      });
    }
    const start = randInt(5, 40);
    const step = randInt(3, 12);
    const seq = [start, start + step, start + step * 2, start + step * 3];
    const ans = start + step * 4;
    return fromNumericProblem(qType, {
      stem: `觀察數列規律：${seq.join('、')}、（　），請問括號裡應該填入哪一個數？`,
      ansNum: ans,
      distractors: [ans + step, ans - 1, ans + 1],
      steps: [`相鄰兩數每次增加 ${step}`, `${seq[3]} ＋ ${step} ＝ ${ans}`],
      exp: `此數列公差為 ${step}，下一項是 ${seq[3]} ＋ ${step} ＝ ${ans}。`
    });
  };

  TOPIC_GENERATORS.g3_frac_circle = function (qType) {
    const mode = randInt(0, 1);
    if (mode === 0) {
      const r = randInt(3, 35);
      const askDia = Math.random() < 0.5;
      if (askDia) {
        return fromNumericProblem(qType, {
          stem: `用圓規畫一個半徑為 ${r} 公分的圓，這個圓的直徑是多少公分？`,
          ansNum: r * 2,
          ansUnit: '公分',
          distractors: [r, r * 4, r + 2],
          steps: [`直徑是半徑的 2 倍`, `${r} × 2 ＝ ${r * 2}（公分）`],
          exp: `同一個圓內，直徑 ＝ 半徑 × 2 ＝ ${r * 2} 公分。`
        });
      }
      const d = r * 2;
      return fromNumericProblem(qType, {
        stem: `一個圓形盤子的直徑是 ${d} 公分，它的半徑是多少公分？`,
        ansNum: r,
        ansUnit: '公分',
        distractors: [d * 2, d - 2, r + 2],
        steps: [`半徑是直徑的一半`, `${d} ÷ 2 ＝ ${r}（公分）`],
        exp: `半徑 ＝ 直徑 ÷ 2 ＝ ${d} ÷ 2 ＝ ${r} 公分。`
      });
    }
    const den = randInt(5, 12);
    const a = randInt(1, Math.floor(den / 2));
    const b = randInt(1, den - a);
    const sumN = a + b;
    const ansStr = sumN === den ? '1' : `${sumN}/${den}`;
    if (qType === 'tf') {
      const makeTrue = Math.random() < 0.5;
      const shown = makeTrue ? `${sumN}/${den}` : `${sumN}/${den * 2}`;
      return makeTF(
        `一盒披薩平分成 ${den} 片，先吃 ${a}/${den} 盒，再吃 ${b}/${den} 盒，共吃了 ${shown} 盒。`,
        makeTrue,
        `同分母分數相加，分母不變、分子相加：${a}/${den} ＋ ${b}/${den} ＝ ${sumN}/${den}。`
      );
    }
    if (qType === 'single') {
      const optObj = buildTextOptions(`${sumN}/${den}`, [`${sumN}/${den * 2}`, `${Math.abs(a - b) || 1}/${den}`, `${sumN + 1}/${den}`]);
      return makeSingle(`計算同分母分數加法：${a}/${den} ＋ ${b}/${den} ＝？`, optObj.options, optObj.ans, `分母不變、分子相加：(${a} ＋ ${b}) / ${den} ＝ ${sumN}/${den}。`);
    }
    if (qType === 'fill') {
      const accepts = sumN === den ? ['1', `${den}/${den}`] : fracAccepts(sumN, den).concat([`${sumN}/${den}`]);
      return makeFill(`一塊蛋糕平分成 ${den} 等分，哥哥吃 ${a}/${den} 塊，妹妹吃 ${b}/${den} 塊，兩人共吃幾塊？（請填分數，如 3/8）`, [{ label: '共吃幾塊', placeholder: '例如 5/8', accept: Array.from(new Set(accepts)) }], `分子相加：${a} ＋ ${b} ＝ ${sumN}，答案為 ${ansStr}。`);
    }
    return makeMathWork(
      `一瓶牛奶平分成 ${den} 杯，早餐喝了 ${a}/${den} 瓶，下午又喝了 ${b}/${den} 瓶，一共喝了幾瓶？`,
      Array.from(new Set(sumN === den ? ['1', `${den}/${den}`] : [`${sumN}/${den}`].concat(fracAccepts(sumN, den)))),
      '瓶',
      [`同分母分數相加，分母維持 ${den}，分子相加`, `${a}/${den} ＋ ${b}/${den} ＝ ${sumN}/${den}${sumN === den ? ' ＝ 1' : ''}（瓶）`],
      `共喝了 ${ansStr} 瓶。`
    );
  };

  TOPIC_GENERATORS.g3_weight_kg_g = function (qType) {
    const kg = randInt(1, 9);
    const g = randInt(50, 950);
    const ans = kg * 1000 + g;
    return fromNumericProblem(qType, {
      stem: `一箱水果重 ${kg} 公斤 ${g} 公克，換算成公克是多少公克？`,
      ansNum: ans,
      ansUnit: '公克',
      distractors: [kg * 100 + g, kg * 1000 + g + 100, kg + g],
      steps: [`1 公斤 ＝ 1000 公克，${kg} 公斤 ＝ ${kg * 1000} 公克`, `${kg * 1000} ＋ ${g} ＝ ${ans}（公克）`],
      exp: `${kg} 公斤 ${g} 公克 ＝ ${ans} 公克。`
    });
  };

  /* -------------------- 三年級下學期 (g3_s2) -------------------- */
  TOPIC_GENERATORS.g3_div_ext = function (qType) {
    const d = randInt(4, 9);
    const q = randInt(18, 125);
    const r = randInt(1, d - 1);
    const dividend = d * q + r;
    const askRem = Math.random() < 0.35;
    if (askRem) {
      return fromNumericProblem(qType, {
        stem: `把 ${dividend} 顆糖果每 ${d} 顆裝成一包，最多可以裝滿幾包後，還「剩下」幾顆？`,
        ansNum: r,
        ansUnit: '顆',
        distractors: [q, r + 1, Math.max(0, r - 1)],
        steps: [`${dividend} ÷ ${d} ＝ ${q} … ${r}`, `裝滿 ${q} 包，剩下 ${r} 顆`],
        exp: `${dividend} ＝ ${d} × ${q} ＋ ${r}，餘數為 ${r} 顆。`
      });
    }
    return fromNumericProblem(qType, {
      stem: `工廠把 ${dividend} 塊餅乾每 ${d} 塊裝成一盒，最多可以裝滿幾盒？`,
      ansNum: q,
      ansUnit: '盒',
      distractors: [q + 1, q - 1, r],
      steps: [`${dividend} ÷ ${d} ＝ ${q} … ${r}`, `剩下的 ${r} 塊不夠裝滿 1 盒，所以最多裝滿 ${q} 盒`],
      exp: `${dividend} ÷ ${d} ＝ ${q} 餘 ${r}，最多裝滿 ${q} 盒。`
    });
  };

  TOPIC_GENERATORS.g3_liter_ml = function (qType) {
    const mode = randInt(0, 1);
    if (mode === 0) {
      const l = randInt(1, 8);
      const ml = randInt(50, 950);
      const ans = l * 1000 + ml;
      return fromNumericProblem(qType, {
        stem: `大水壺裝了 ${l} 公升 ${ml} 毫升的開水，合起來是多少毫升？`,
        ansNum: ans,
        ansUnit: '毫升',
        distractors: [l * 100 + ml, ans + 100, ans - 100],
        steps: [`1 公升 ＝ 1000 毫升，${l} 公升 ＝ ${l * 1000} 毫升`, `${l * 1000} ＋ ${ml} ＝ ${ans}（毫升）`],
        exp: `${l} 公升 ${ml} 毫升 ＝ ${ans} 毫升。`
      });
    }
    const a = randInt(1200, 3500);
    const b = randInt(350, 950);
    const ans = a - b;
    return fromNumericProblem(qType, {
      stem: `水桶裡有 ${a} 毫升的水，倒出 ${b} 毫升澆花後，還剩下多少毫升？`,
      ansNum: ans,
      ansUnit: '毫升',
      distractors: [a + b, ans + 100, ans - 100],
      steps: [`原本水量減去倒出水量`, `${a} － ${b} ＝ ${ans}（毫升）`],
      exp: `${a} － ${b} ＝ ${ans} 毫升。`
    });
  };

  TOPIC_GENERATORS.g3_time_24h = function (qType) {
    const mode = randInt(0, 1);
    if (mode === 0) {
      const pmH = randInt(1, 11);
      const ans = pmH + 12;
      return fromNumericProblem(qType, {
        stem: `下午 ${pmH} 時改用 24 時制來表示，是幾時？`,
        ansNum: ans,
        ansUnit: '時',
        distractors: [pmH, ans + 1, ans - 2],
        steps: [`下午時間改為 24 時制需加 12 小時`, `${pmH} ＋ 12 ＝ ${ans}（時）`],
        exp: `下午 ${pmH} 時 ＝ ${ans} 時。`
      });
    }
    const h1 = randInt(8, 15);
    const m1 = randInt(10, 45);
    const dur = randInt(25, 110);
    const totalM = h1 * 60 + m1 + dur;
    const h2 = Math.floor(totalM / 60);
    const m2 = totalM % 60;
    return fromNumericProblem(qType, {
      stem: `電影從 ${h1} 時 ${m1} 分開始播放，到 ${h2} 時 ${m2} 分結束，這場電影共播放了幾分鐘？`,
      ansNum: dur,
      ansUnit: '分鐘',
      distractors: [dur + 10, dur - 10, dur + 60],
      steps: [`結束時刻減去開始時刻`, `(${h2} × 60 ＋ ${m2}) － (${h1} × 60 ＋ ${m1}) ＝ ${dur}（分鐘）`],
      exp: `經過時間為 ${dur} 分鐘。`
    });
  };

  TOPIC_GENERATORS.g3_mul_div_2step = function (qType) {
    const name = pick(NAMES);
    const item = pick(ITEMS);
    const price = randInt(item.unitPrice[0], item.unitPrice[1]);
    const qty = randInt(3, 8);
    const extra = randInt(20, 150);
    const ans = price * qty + extra;
    return fromNumericProblem(qType, {
      stem: `${name}買了 ${qty} ${item.unit}每${item.unit} ${price} 元的${item.name}，又買了一個 ${extra} 元的筆袋，一共花了多少元？`,
      ansNum: ans,
      ansUnit: '元',
      distractors: [price * qty, (price + extra) * qty, ans - 10],
      steps: [`先算 ${qty} ${item.unit}${item.name}的錢：${price} × ${qty} ＝ ${price * qty}（元）`, `再加上筆袋的錢：${price * qty} ＋ ${extra} ＝ ${ans}（元）`],
      exp: `${price} × ${qty} ＋ ${extra} ＝ ${ans} 元。`
    });
  };

  TOPIC_GENERATORS.g3_area_sqcm = function (qType) {
    const l = randInt(4, 24);
    const w = randInt(3, 18);
    const ans = l * w;
    return fromNumericProblem(qType, {
      stem: `一張長方形卡片長 ${l} 公分、寬 ${w} 公分，面積是多少平方公分？`,
      ansNum: ans,
      ansUnit: '平方公分',
      distractors: [(l + w) * 2, l + w, ans + l],
      steps: [`長方形面積 ＝ 長 × 寬`, `${l} × ${w} ＝ ${ans}（平方公分）`],
      exp: `長方形面積 ＝ ${l} × ${w} ＝ ${ans} 平方公分。`
    });
  };

  TOPIC_GENERATORS.g3_weight_calc = function (qType) {
    const a = randInt(1200, 4800);
    const b = randInt(400, 1900);
    const ans = a + b;
    return fromNumericProblem(qType, {
      stem: `一袋蘋果重 ${a} 公克，一袋橘子重 ${b} 公克，兩袋水果合起來共重多少公克？`,
      ansNum: ans,
      ansUnit: '公克',
      distractors: [Math.abs(a - b), ans + 100, ans - 100],
      steps: [`將兩袋水果重量相加`, `${a} ＋ ${b} ＝ ${ans}（公克）`],
      exp: `${a} ＋ ${b} ＝ ${ans} 公克。`
    });
  };

  TOPIC_GENERATORS.g3_frac_add_sub = function (qType) {
    const den = randInt(6, 16);
    const treat = pick([
      { name: '巧克力', unit: '顆' },
      { name: '餅乾', unit: '片' },
      { name: '草莓', unit: '顆' },
      { name: '軟糖', unit: '顆' },
      { name: '蘋果派', unit: '塊' }
    ]);
    const isSub = Math.random() < 0.6;
    if (isSub) {
      const a = randInt(3, den - 1);
      const b = randInt(1, a - 1);
      const diff = a - b;
      return fromNumericProblem(qType, {
        stem: `一盒${treat.name}有 ${den} ${treat.unit}，小安原本有 ${a}/${den} 盒，吃掉 ${b}/${den} 盒後，還剩下幾${treat.unit}？（提示：${den} ${treat.unit}為 1 盒）`,
        ansNum: diff,
        ansUnit: treat.unit,
        distractors: [a + b, den - diff, diff + 1],
        steps: [`${a}/${den} － ${b}/${den} ＝ ${diff}/${den}（盒）`, `${diff}/${den} 盒等於 ${diff} ${treat.unit}`],
        exp: `剩下 ${diff}/${den} 盒，也就是 ${diff} ${treat.unit}。`
      });
    }
    const a = randInt(1, Math.floor(den / 2));
    const b = randInt(1, den - a);
    const sum = a + b;
    return fromNumericProblem(qType, {
      stem: `一盒${treat.name}有 ${den} ${treat.unit}，小明有 ${a}/${den} 盒，小華又給他 ${b}/${den} 盒，合起來共有幾${treat.unit}？（提示：${den} ${treat.unit}為 1 盒）`,
      ansNum: sum,
      ansUnit: treat.unit,
      distractors: [Math.abs(a - b) || 1, sum + 1, Math.max(1, sum - 1)],
      steps: [`${a}/${den} ＋ ${b}/${den} ＝ ${sum}/${den}（盒）`, `${sum}/${den} 盒等於 ${sum} ${treat.unit}`],
      exp: `合起來有 ${sum}/${den} 盒，也就是 ${sum} ${treat.unit}。`
    });
  };

  TOPIC_GENERATORS.g3_decimal_1dp = function (qType) {
    const a = randInt(12, 89) / 10;
    const b = randInt(11, 69) / 10;
    const isAdd = Math.random() < 0.5;
    const big = Math.max(a, b);
    const small = Math.min(a, b);
    const ans = isAdd ? cleanNum(a + b, 1) : cleanNum(big - small, 1);
    const sym = isAdd ? '＋' : '－';
    const x = isAdd ? a : big;
    const y = isAdd ? b : small;
    return fromNumericProblem(qType, {
      stem: `計算一位小數：${fmtNum(x, 1)} ${sym} ${fmtNum(y, 1)} ＝？`,
      ansNum: ans,
      digits: 1,
      distractors: [cleanNum(ans + 0.1, 1), cleanNum(ans + 1, 1), cleanNum(Math.abs(ans - 0.1), 1)],
      steps: [`小數點對齊，先算十分位再算個位`, `${fmtNum(x, 1)} ${sym} ${fmtNum(y, 1)} ＝ ${fmtNum(ans, 1)}`],
      exp: `小數點對齊計算得 ${fmtNum(ans, 1)}。`
    });
  };

  TOPIC_GENERATORS.g3_table_data = function (qType) {
    const a = randInt(12, 35);
    const b = randInt(14, 38);
    const c = randInt(10, 32);
    const ans = a + b + c;
    return fromNumericProblem(qType, {
      stem: `班級投票統計表顯示：喜歡籃球的有 ${a} 人、羽毛球有 ${b} 人、桌球有 ${c} 人（每人限投 1 票），共有多少人參與投票？`,
      ansNum: ans,
      ansUnit: '人',
      distractors: [a + b, ans + 2, ans - 2],
      steps: [`把三種球類的人數全部相加`, `${a} ＋ ${b} ＋ ${c} ＝ ${ans}（人）`],
      exp: `${a} ＋ ${b} ＋ ${c} ＝ ${ans} 人。`
    });
  };

  /* -------------------- 四年級上學期 (g4_s1) -------------------- */
  TOPIC_GENERATORS.g4_big_num = function (qType) {
    const a = randInt(12, 85);
    const b = randInt(11, 74);
    const isAdd = Math.random() < 0.5;
    const big = Math.max(a, b);
    const small = Math.min(a, b);
    const ans = isAdd ? a + b : big - small;
    return fromNumericProblem(qType, {
      stem: `某城市甲區人口約 ${isAdd ? a : big} 萬人，乙區人口約 ${isAdd ? b : small} 萬人，兩區人口${isAdd ? '合起來大約有多少' : '大約相差多少'}萬人？`,
      ansNum: ans,
      ansUnit: '萬人',
      distractors: [ans + 10, Math.abs(ans - 10), isAdd ? Math.abs(a - b) : a + b],
      steps: [`以「萬」為單位進行加減計算`, `${isAdd ? a : big} ${isAdd ? '＋' : '－'} ${isAdd ? b : small} ＝ ${ans}（萬人）`],
      exp: `答案為 ${ans} 萬人。`
    });
  };

  TOPIC_GENERATORS.g4_mul_big = function (qType) {
    const a = randInt(115, 485);
    const b = randInt(12, 48);
    const ans = a * b;
    return fromNumericProblem(qType, {
      stem: `校外教學每人費用為 ${a} 元，共有 ${b} 位同學參加，總共需要收費多少元？`,
      ansNum: ans,
      ansUnit: '元',
      distractors: [a * (b + 1), a * (b - 1), ans + 100],
      steps: [`每人 ${a} 元，共 ${b} 人，用乘法計算`, `${a} × ${b} ＝ ${ans}（元）`],
      exp: `${a} × ${b} ＝ ${ans} 元。`
    });
  };

  TOPIC_GENERATORS.g4_angle_deg = function (qType) {
    const mode = randInt(0, 2);
    if (mode === 0) {
      const a = randInt(15, 165);
      const ans = 180 - a;
      return fromNumericProblem(qType, {
        stem: `角 1 和角 2 排在一直線上合成一個平角（180 度），已知角 1 是 ${a} 度，角 2 是多少度？`,
        ansNum: ans,
        ansUnit: '度',
        distractors: [Math.abs(90 - a) || 10, 360 - a, ans + 10],
        steps: [`平角是 180 度`, `180 － ${a} ＝ ${ans}（度）`],
        exp: `平角為 180 度，故角 2 ＝ 180 － ${a} ＝ ${ans} 度。`
      });
    }
    if (mode === 1) {
      const a = randInt(12, 78);
      const ans = 90 - a;
      return fromNumericProblem(qType, {
        stem: `角 1 和角 2 合起來剛好是一個直角（90 度），已知角 1 是 ${a} 度，角 2 是多少度？`,
        ansNum: ans,
        ansUnit: '度',
        distractors: [180 - a, ans + 10, Math.max(1, ans - 10)],
        steps: [`直角是 90 度`, `90 － ${a} ＝ ${ans}（度）`],
        exp: `直角為 90 度，故角 2 ＝ 90 － ${a} ＝ ${ans} 度。`
      });
    }
    const startHr = randInt(1, 12);
    const step = randInt(1, 10);
    const endHr = ((startHr - 1 + step) % 12) + 1;
    const ans = step * 30;
    return fromNumericProblem(qType, {
      stem: `時鐘的指針從 ${startHr} 順時針旋轉到 ${endHr}，一共旋轉了多少度？`,
      ansNum: ans,
      ansUnit: '度',
      distractors: [step * 15, step * 60, Math.abs(360 - ans) || 180],
      steps: [`鐘面一圈 360 度平分成 12 大格，每大格是 360 ÷ 12 ＝ 30 度`, `共轉了 ${step} 大格 ＝ 30 × ${step} ＝ ${ans}（度）`],
      exp: `每大格 30 度，共旋轉 30 × ${step} ＝ ${ans} 度。`
    });
  };

  TOPIC_GENERATORS.g4_div_big = function (qType) {
    const d = randInt(12, 45);
    const q = randInt(11, 68);
    const dividend = d * q;
    return fromNumericProblem(qType, {
      stem: `圖書館新進 ${dividend} 本書，平均放進 ${d} 個書櫃，每個書櫃可以放幾本書？`,
      ansNum: q,
      ansUnit: '本',
      distractors: [q + 1, q - 1, q + 10],
      steps: [`總書本數除以書櫃數`, `${dividend} ÷ ${d} ＝ ${q}（本）`],
      exp: `${dividend} ÷ ${d} ＝ ${q} 本。`
    });
  };

  TOPIC_GENERATORS.g4_triangle = function (qType) {
    const mode = randInt(0, 1);
    if (mode === 0) {
      const a = randInt(35, 85);
      const b = randInt(30, 140 - a);
      const c = 180 - a - b;
      return fromNumericProblem(qType, {
        stem: `一個三角形的其中兩個內角分別是 ${a} 度和 ${b} 度，請問第三個內角是多少度？`,
        ansNum: c,
        ansUnit: '度',
        distractors: [180 - a, c + 10, Math.abs(a - b)],
        steps: [`三角形內角和為 180 度`, `180 － ${a} － ${b} ＝ ${c}（度）`],
        exp: `180 － (${a} ＋ ${b}) ＝ ${c} 度。`
      });
    }
    const leg = randInt(9, 42);
    const base = randInt(6, leg * 2 - 2);
    const peri = leg * 2 + base;
    return fromNumericProblem(qType, {
      stem: `一個等腰三角形的腰長是 ${leg} 公分，底邊長是 ${base} 公分，這個三角形的周長是多少公分？`,
      ansNum: peri,
      ansUnit: '公分',
      distractors: [leg + base, base * 2 + leg, peri + 2],
      steps: [`等腰三角形有兩條等長的腰，各長 ${leg} 公分`, `${leg} × 2 ＋ ${base} ＝ ${peri}（公分）`],
      exp: `周長 ＝ ${leg} ＋ ${leg} ＋ ${base} ＝ ${peri} 公分。`
    });
  };

  TOPIC_GENERATORS.g4_frac_mixed = function (qType) {
    const den = randInt(3, 12);
    const whole = randInt(2, 9);
    const rem = randInt(1, den - 1);
    const imp = whole * den + rem;
    return fromNumericProblem(qType, {
      stem: `把帶分數「${whole} 又 ${rem}/${den}」換算成假分數時，分子應該是多少？`,
      ansNum: imp,
      distractors: [whole * rem + den, whole + rem, imp + den],
      steps: [`假分數分子 ＝ 整數 × 分母 ＋ 原分子`, `${whole} × ${den} ＋ ${rem} ＝ ${imp}`],
      exp: `${whole} × ${den} ＋ ${rem} ＝ ${imp}，假分數為 ${imp}/${den}。`
    });
  };

  TOPIC_GENERATORS.g4_km_m = function (qType) {
    const km = randInt(2, 18);
    const m = randInt(50, 950);
    const ans = km * 1000 + m;
    return fromNumericProblem(qType, {
      stem: `腳踏車步道全長 ${km} 公里 ${m} 公尺，換算成公尺是多少公尺？`,
      ansNum: ans,
      ansUnit: '公尺',
      distractors: [km * 100 + m, ans + 1000, ans - 100],
      steps: [`1 公里 ＝ 1000 公尺，${km} 公里 ＝ ${km * 1000} 公尺`, `${km * 1000} ＋ ${m} ＝ ${ans}（公尺）`],
      exp: `${km} 公里 ${m} 公尺 ＝ ${ans} 公尺。`
    });
  };

  TOPIC_GENERATORS.g4_four_ops_2step = function (qType) {
    const a = randInt(12, 45);
    const b = randInt(4, 15);
    const c = randInt(20, 180);
    const mode = randInt(0, 1);
    if (mode === 0) {
      const ans = c + a * b;
      return fromNumericProblem(qType, {
        stem: `計算整數四則運算：${c} ＋ ${a} × ${b} ＝？`,
        ansNum: ans,
        distractors: [(c + a) * b, ans + 10, c + a + b],
        steps: [`先乘除後加減：先算 ${a} × ${b} ＝ ${a * b}`, `再算 ${c} ＋ ${a * b} ＝ ${ans}`],
        exp: `依先乘除後加減規則，${c} ＋ ${a * b} ＝ ${ans}。`
      });
    }
    const ans = (a + b) * randInt(3, 9);
    const k = ans / (a + b);
    return fromNumericProblem(qType, {
      stem: `計算含括號的四則運算：（${a} ＋ ${b}）× ${k} ＝？`,
      ansNum: ans,
      distractors: [a + b * k, ans + k, ans - k],
      steps: [`有括號先算括號內：${a} ＋ ${b} ＝ ${a + b}`, `再乘以 ${k}：${a + b} × ${k} ＝ ${ans}`],
      exp: `括號優先計算：(${a} ＋ ${b}) × ${k} ＝ ${ans}。`
    });
  };

  TOPIC_GENERATORS.g4_decimal_2dp = function (qType) {
    const a = randInt(105, 895) / 100;
    const b = randInt(105, 695) / 100;
    const isAdd = Math.random() < 0.5;
    const x = isAdd ? a : Math.max(a, b);
    const y = isAdd ? b : Math.min(a, b);
    const ans = cleanNum(isAdd ? x + y : x - y, 2);
    const sym = isAdd ? '＋' : '－';
    return fromNumericProblem(qType, {
      stem: `計算二位小數：${fmtNum(x, 2)} ${sym} ${fmtNum(y, 2)} ＝？`,
      ansNum: ans,
      digits: 2,
      distractors: [cleanNum(ans + 0.1, 2), cleanNum(ans + 0.01, 2), cleanNum(Math.abs(ans - 0.1), 2)],
      steps: [`將小數點對齊（百分位對百分位、十分位對十分位）`, `${fmtNum(x, 2)} ${sym} ${fmtNum(y, 2)} ＝ ${fmtNum(ans, 2)}`],
      exp: `計算結果為 ${fmtNum(ans, 2)}。`
    });
  };

  /* -------------------- 四年級下學期 (g4_s2) -------------------- */
  TOPIC_GENERATORS.g4_approx_round = function (qType) {
    const num = randInt(1251, 9879);
    const mode = pick(['round', 'floor', 'ceil']);
    const unit = pick([100, 1000]);
    const unitLabel = unit === 100 ? '百位' : '千位';
    let ans;
    let methodLabel;
    if (mode === 'round') {
      ans = Math.round(num / unit) * unit;
      methodLabel = '四捨五入法';
    } else if (mode === 'floor') {
      ans = Math.floor(num / unit) * unit;
      methodLabel = '無條件捨去法';
    } else {
      ans = Math.ceil(num / unit) * unit;
      methodLabel = '無條件進入法';
    }
    return fromNumericProblem(qType, {
      stem: `用「${methodLabel}」將 ${num} 取概數到「${unitLabel}」，結果是多少？`,
      ansNum: ans,
      distractors: [Math.floor(num / unit) * unit, Math.ceil(num / unit) * unit, ans + unit, Math.max(0, ans - unit)],
      steps: [`取概數到${unitLabel}，觀察下一位數字`, `依${methodLabel}規則得到 ${ans}`],
      exp: `${num} 用${methodLabel}取概數到${unitLabel}為 ${ans}。`
    });
  };

  TOPIC_GENERATORS.g4_quadrilateral = function (qType) {
    const mode = randInt(0, 1);
    if (mode === 0) {
      const a = randInt(12, 38);
      const b = randInt(8, 28);
      const peri = (a + b) * 2;
      return fromNumericProblem(qType, {
        stem: `一個平行四邊形的相鄰兩邊長分別為 ${a} 公分與 ${b} 公分，請問它的周長是多少公分？`,
        ansNum: peri,
        ansUnit: '公分',
        distractors: [a + b, a * b, peri + 4],
        steps: [`平行四邊形兩雙對邊分別等長`, `（${a} ＋ ${b}）× 2 ＝ ${peri}（公分）`],
        exp: `平行四邊形周長 ＝（${a} ＋ ${b}）× 2 ＝ ${peri} 公分。`
      });
    }
    const side = randInt(7, 36);
    const peri = side * 4;
    return fromNumericProblem(qType, {
      stem: `一個菱形的每條邊長都是 ${side} 公分，這個菱形的周長是多少公分？`,
      ansNum: peri,
      ansUnit: '公分',
      distractors: [side * 2, side * side, peri + side],
      steps: [`菱形的 4 條邊都一樣長`, `${side} × 4 ＝ ${peri}（公分）`],
      exp: `菱形周長 ＝ ${side} × 4 ＝ ${peri} 公分。`
    });
  };

  TOPIC_GENERATORS.g4_frac_mul_int = function (qType) {
    const den = randInt(5, 12);
    const num = randInt(1, den - 1);
    const mul = randInt(2, 8);
    const resN = num * mul;
    const f = fracSimplify(resN, den);
    const ansStr = fracToString(resN, den);
    if (qType === 'tf') {
      const makeTrue = Math.random() < 0.5;
      const shown = makeTrue ? ansStr : fracToString(num, den * mul);
      return makeTF(
        `分數乘以整數：${num}/${den} × ${mul} ＝ ${shown}。`,
        makeTrue,
        `分數乘以整數時分母不變、分子乘以整數：(${num} × ${mul})/${den} ＝ ${resN}/${den}${ansStr !== `${resN}/${den}` ? ` ＝ ${ansStr}` : ''}。`
      );
    }
    if (qType === 'single') {
      const optObj = buildTextOptions(ansStr, [
        fracToString(num, den * mul),
        fracToString(resN + 1, den),
        fracToString(Math.max(1, resN - 1), den)
      ]);
      return makeSingle(`每瓶飲料有 ${num}/${den} 公升，買 ${mul} 瓶共有多少公升？`, optObj.options, optObj.ans, `${num}/${den} × ${mul} ＝ ${resN}/${den} ＝ ${ansStr} 公升。`);
    }
    const accepts = Array.from(new Set(fracAccepts(resN, den).concat([`${resN}/${den}`])));
    if (qType === 'fill') {
      return makeFill(`計算：${num}/${den} × ${mul} ＝（　　）（請填最簡分數或整數）`, [{ label: '計算結果', placeholder: '例如 6/5', accept: accepts }], `分子相乘得 ${resN}/${den}，化簡為 ${ansStr}。`);
    }
    return makeMathWork(
      `每包麵粉重 ${num}/${den} 公斤，烘焙課買了 ${mul} 包，一共重多少公斤？`,
      accepts,
      '公斤',
      [`分數乘以整數：分母不變，分子乘以整數`, `${num}/${den} × ${mul} ＝ ${resN}/${den}${ansStr !== `${resN}/${den}` ? ` ＝ ${ansStr}` : ''}（公斤）`],
      `共重 ${ansStr} 公斤。`
    );
  };

  TOPIC_GENERATORS.g4_area_perimeter_sqm = function (qType) {
    const mode = randInt(0, 1);
    if (mode === 0) {
      const sqm = randInt(2, 18);
      const ans = sqm * 10000;
      return fromNumericProblem(qType, {
        stem: `一間教室的地板面積是 ${sqm} 平方公尺，換算成平方公分是多少平方公分？`,
        ansNum: ans,
        ansUnit: '平方公分',
        distractors: [sqm * 100, sqm * 1000, ans + 1000],
        steps: [`1 平方公尺 ＝ 100 公分 × 100 公分 ＝ 10000 平方公分`, `${sqm} × 10000 ＝ ${ans}（平方公分）`],
        exp: `${sqm} 平方公尺 ＝ ${ans} 平方公分。`
      });
    }
    const l = randInt(8, 28);
    const w = randInt(5, 19);
    const ans = l * w;
    return fromNumericProblem(qType, {
      stem: `一座長方形籃球場長 ${l} 公尺、寬 ${w} 公尺，面積是多少平方公尺？`,
      ansNum: ans,
      ansUnit: '平方公尺',
      distractors: [(l + w) * 2, l + w, ans + w],
      steps: [`長方形面積 ＝ 長 × 寬`, `${l} × ${w} ＝ ${ans}（平方公尺）`],
      exp: `面積 ＝ ${l} × ${w} ＝ ${ans} 平方公尺。`
    });
  };

  TOPIC_GENERATORS.g4_decimal_mul_int = function (qType) {
    const a = randInt(12, 95) / 10;
    const b = randInt(3, 18);
    const ans = cleanNum(a * b, 2);
    return fromNumericProblem(qType, {
      stem: `每條彩帶長 ${fmtNum(a, 1)} 公尺，布置教室需要 ${b} 條，一共需要多少公尺彩帶？`,
      ansNum: ans,
      ansUnit: '公尺',
      digits: 2,
      distractors: [cleanNum(ans * 10, 2), cleanNum(ans / 10, 2), cleanNum(ans + a, 2)],
      steps: [`每條 ${fmtNum(a, 1)} 公尺，乘以 ${b} 條`, `${fmtNum(a, 1)} × ${b} ＝ ${fmtNum(ans, 2)}（公尺）`],
      exp: `${fmtNum(a, 1)} × ${b} ＝ ${fmtNum(ans, 2)} 公尺。`
    });
  };

  TOPIC_GENERATORS.g4_time_add_sub = function (qType) {
    const h1 = randInt(1, 5);
    const m1 = randInt(15, 50);
    const h2 = randInt(1, 4);
    const m2 = randInt(20, 55);
    const totalMin = (h1 + h2) * 60 + m1 + m2;
    return fromNumericProblem(qType, {
      stem: `登山行程上山花了 ${h1} 小時 ${m1} 分鐘，下山花了 ${h2} 小時 ${m2} 分鐘，全程一共花了多少分鐘？`,
      ansNum: totalMin,
      ansUnit: '分鐘',
      distractors: [totalMin - 60, totalMin + 60, (h1 + h2) * 100 + m1 + m2],
      steps: [`1 小時 ＝ 60 分鐘`, `上山 ${h1 * 60 + m1} 分鐘，下山 ${h2 * 60 + m2} 分鐘`, `合計 ${h1 * 60 + m1} ＋ ${h2 * 60 + m2} ＝ ${totalMin}（分鐘）`],
      exp: `全程共 ${totalMin} 分鐘。`
    });
  };

  TOPIC_GENERATORS.g4_volume_cube = function (qType) {
    const l = randInt(3, 12);
    const w = randInt(2, 9);
    const h = randInt(2, 8);
    const ans = l * w * h;
    return fromNumericProblem(qType, {
      stem: `用 1 立方公分的白色積木堆疊成長 ${l} 個、寬 ${w} 個、高 ${h} 層的長方體，體積是多少立方公分？`,
      ansNum: ans,
      ansUnit: '立方公分',
      distractors: [l * w, (l + w + h) * 2, ans + l * w],
      steps: [`每層有 ${l} × ${w} ＝ ${l * w} 個積木`, `共有 ${h} 層：${l * w} × ${h} ＝ ${ans}（立方公分）`],
      exp: `體積 ＝ ${l} × ${w} × ${h} ＝ ${ans} 立方公分。`
    });
  };

  TOPIC_GENERATORS.g4_bar_line_stat = function (qType) {
    const vals = [randInt(18, 45), randInt(22, 65), randInt(15, 55), randInt(25, 75)];
    const maxV = Math.max.apply(null, vals);
    const minV = Math.min.apply(null, vals);
    const askDiff = Math.random() < 0.5;
    if (askDiff) {
      const ans = maxV - minV;
      return fromNumericProblem(qType, {
        stem: `長條圖記錄 1 到 4 月借書量分別為 ${vals[0]}、${vals[1]}、${vals[2]}、${vals[3]} 本，借書最多與最少的月份相差幾本？`,
        ansNum: ans,
        ansUnit: '本',
        distractors: [maxV + minV, ans + 5, Math.abs(vals[3] - vals[0]) || ans + 2],
        steps: [`找出最大值 ${maxV} 本與最小值 ${minV} 本`, `${maxV} － ${minV} ＝ ${ans}（本）`],
        exp: `相差 ${maxV} － ${minV} ＝ ${ans} 本。`
      });
    }
    const sum = vals.reduce((s, x) => s + x, 0);
    return fromNumericProblem(qType, {
      stem: `統計圖顯示四週的資源回收量分別是 ${vals.join('、')} 公斤，這四週合計回收多少公斤？`,
      ansNum: sum,
      ansUnit: '公斤',
      distractors: [sum - vals[0], sum + 10, sum - 10],
      steps: [`將四週數據全部相加`, `${vals.join(' ＋ ')} ＝ ${sum}（公斤）`],
      exp: `合計 ${sum} 公斤。`
    });
  };

  /* -------------------- 五年級上學期 (g5_s1) — 嚴格不超綱 -------------------- */
  TOPIC_GENERATORS.g5_decimal_add_sub = function (qType) {
    const a = randInt(1005, 9895) / 1000;
    const b = randInt(1005, 8595) / 1000;
    const isAdd = Math.random() < 0.5;
    const x = isAdd ? a : Math.max(a, b);
    const y = isAdd ? b : Math.min(a, b);
    const ans = cleanNum(isAdd ? x + y : x - y, 3);
    const sym = isAdd ? '＋' : '－';
    return fromNumericProblem(qType, {
      stem: `計算多位小數：${fmtNum(x, 3)} ${sym} ${fmtNum(y, 3)} ＝？`,
      ansNum: ans,
      digits: 3,
      distractors: [cleanNum(ans + 0.01, 3), cleanNum(ans + 0.1, 3), cleanNum(Math.abs(ans - 0.01), 3)],
      steps: [`將小數點對齊至千分位，逐位進行加減`, `${fmtNum(x, 3)} ${sym} ${fmtNum(y, 3)} ＝ ${fmtNum(ans, 3)}`],
      exp: `對齊小數點計算得 ${fmtNum(ans, 3)}。`
    });
  };

  TOPIC_GENERATORS.g5_factors_gcd = function (qType) {
    const g = pick([4, 6, 8, 9, 10, 12, 14, 15, 16, 18, 20, 24]);
    const coprimePairs = [[2, 3], [2, 5], [3, 4], [3, 5], [4, 5], [3, 7], [5, 7], [2, 7]];
    const [m1, m2] = pick(coprimePairs);
    const a = g * m1;
    const b = g * m2;
    const item1 = pick(['蘋果', '橘子', '糖果', '餅乾', '鉛筆']);
    const item2 = pick(['水梨', '葡萄', '巧克力', '果凍', '橡皮擦']);
    return fromNumericProblem(qType, {
      stem: `老師把 ${a} 個${item1}和 ${b} 個${item2}平均分給小朋友，每人分到的數量都要一樣多且剛好分完，最多可以分給幾位小朋友？`,
      ansNum: g,
      ansUnit: '位',
      distractors: [Math.max(2, Math.floor(g / 2)), g * 2, Math.abs(b - a)],
      steps: [`求 ${a} 和 ${b} 的最大公因數`, `${a} ＝ ${g} × ${m1}，${b} ＝ ${g} × ${m2}`, `最大公因數為 ${g}，最多可分給 ${g} 位小朋友`],
      exp: `${a} 和 ${b} 的最大公因數是 ${g}。`
    });
  };

  TOPIC_GENERATORS.g5_multiples_lcm = function (qType) {
    const mode = randInt(0, 3);
    if (mode === 0) {
      const a = randInt(3, 18);
      let b = randInt(4, 24);
      while (b === a) b = randInt(4, 24);
      const L = lcm(a, b);
      const ctx = pick([
        `甲公車每 ${a} 分鐘發一班，乙公車每 ${b} 分鐘發一班，兩車同時發車後，最快幾分鐘後會再次同時發車？`,
        `紅燈每 ${a} 秒閃一次，綠燈每 ${b} 秒閃一次，兩燈同時亮起後，最快幾秒後會再次同時亮起？`,
        `${pick(NAMES)}每 ${a} 天去一次圖書館，${pick(NAMES)}每 ${b} 天去一次，今天相遇後，最少幾天後會再次相遇？`
      ]);
      const unit = ctx.includes('秒') ? '秒' : (ctx.includes('天') ? '天' : '分鐘');
      return fromNumericProblem(qType, {
        stem: ctx,
        ansNum: L,
        ansUnit: unit,
        distractors: [a * b, gcd(a, b), L * 2, L + a],
        steps: [`求 ${a} 與 ${b} 的最小公倍數`, `${a} 和 ${b} 的最小公倍數為 ${L}`],
        exp: `${a} 與 ${b} 的最小公倍數是 ${L}。`
      });
    }
    if (mode === 1) {
      const base = randInt(6, 25);
      const k = randInt(3, 19);
      const upper = base * k + randInt(1, base - 1);
      const ans = base * k;
      return fromNumericProblem(qType, {
        stem: `在小於 ${upper} 的正整數中，${base} 的「最大」倍數是多少？`,
        ansNum: ans,
        distractors: [ans - base, ans + base, upper - 1],
        steps: [`用 ${upper} ÷ ${base} ＝ ${k} … ${upper - ans}`, `${base} × ${k} ＝ ${ans}`],
        exp: `${base} × ${k} ＝ ${ans} 是小於 ${upper} 的最大倍數。`
      });
    }
    if (mode === 2) {
      const a = randInt(3, 14);
      let b = randInt(4, 16);
      while (b === a) b = randInt(4, 16);
      const L = lcm(a, b);
      const k = randInt(2, 6);
      const ans = L * k;
      return fromNumericProblem(qType, {
        stem: `求 ${a} 和 ${b} 的第 ${k} 小正公倍數是多少？`,
        ansNum: ans,
        distractors: [L, L * (k + 1), ans + a, ans - b],
        steps: [`先求最小公倍數：${a} 與 ${b} 的最小公倍數是 ${L}`, `第 ${k} 小正公倍數 ＝ ${L} × ${k} ＝ ${ans}`],
        exp: `最小公倍數為 ${L}，乘以 ${k} 得 ${ans}。`
      });
    }
    const base = pick([6, 8, 9, 12, 15, 18, 20, 24]);
    const low = randInt(30, 120);
    const high = low + randInt(40, 120);
    const first = Math.ceil(low / base) * base;
    const count = first <= high ? Math.floor((high - first) / base) + 1 : 0;
    return fromNumericProblem(qType, {
      stem: `從 ${low} 到 ${high}（含兩端）的整數中，一共有幾個是 ${base} 的倍數？`,
      ansNum: count,
      ansUnit: '個',
      distractors: [count + 1, Math.max(0, count - 1), count + 2],
      steps: [`找出區間內最小的 ${base} 的倍數為 ${first}，最大為 ${first + Math.max(0, count - 1) * base}`, `共有 ${count} 個`],
      exp: `在 ${low}～${high} 之間共有 ${count} 個 ${base} 的倍數。`
    });
  };

  TOPIC_GENERATORS.g5_fraction_equiv = function (qType) {
    const baseD = pick([3, 4, 5, 6, 7, 8, 9, 10, 12, 15]);
    const baseN = randInt(1, baseD - 1);
    const f = fracSimplify(baseN, baseD);
    const mul = randInt(2, 14);
    const newD = f.d * mul;
    const newN = f.n * mul;
    const askDen = Math.random() < 0.45;
    if (askDen) {
      return fromNumericProblem(qType, {
        stem: `利用擴分概念：${f.n}/${f.d} ＝ ${newN}/（　），請問括號中的分母應該填入多少？`,
        ansNum: newD,
        distractors: [f.d + (newN - f.n), newD + f.d, Math.max(2, newD - f.d)],
        steps: [`分子從 ${f.n} 變成 ${newN}，放大了 ${newN} ÷ ${f.n} ＝ ${mul} 倍`, `分母同乘 ${mul}：${f.d} × ${mul} ＝ ${newD}`],
        exp: `分子分母同乘 ${mul}，分母為 ${newD}。`
      });
    }
    return fromNumericProblem(qType, {
      stem: `利用擴分概念：${f.n}/${f.d} ＝ （　）/${newD}，請問括號中的分子應該填入多少？`,
      ansNum: newN,
      distractors: [f.n + (newD - f.d), newN + 1, Math.max(1, newN - 1)],
      steps: [`分母從 ${f.d} 變成 ${newD}，放大了 ${newD} ÷ ${f.d} ＝ ${mul} 倍`, `分子也要同乘 ${mul}：${f.n} × ${mul} ＝ ${newN}`],
      exp: `分子分母同乘 ${mul}，得 ${newN}/${newD}。`
    });
  };

  TOPIC_GENERATORS.g5_polygon_sector = function (qType) {
    const mode = randInt(0, 3);
    if (mode === 0) {
      const sides = randInt(4, 24);
      const ans = (sides - 2) * 180;
      return fromNumericProblem(qType, {
        stem: `一個 ${sides} 邊形的內角和一共是多少度？`,
        ansNum: ans,
        ansUnit: '度',
        distractors: [sides * 180, (sides - 1) * 180, (sides - 3) * 180],
        steps: [`${sides} 邊形可分割成 ${sides} － 2 ＝ ${sides - 2} 個三角形`, `內角和 ＝ ${sides - 2} × 180 ＝ ${ans}（度）`],
        exp: `多邊形內角和公式為 (邊數 － 2) × 180° ＝ ${ans}°。`
      });
    }
    if (mode === 1) {
      const den = pick([3, 4, 5, 6, 8, 9, 10, 12, 15, 18, 20, 24, 30, 36]);
      const num = randInt(1, den - 1);
      const f = fracSimplify(num, den);
      const angle = cleanNum((360 / f.d) * f.n, 1);
      const obj = pick(['扇形披薩', '扇形蛋糕', '圓形時鐘扇區', '彩繪扇形', '花圃扇形區域']);
      return fromNumericProblem(qType, {
        stem: `一個占了「${f.n}/${f.d} 圓」的${obj}，它的圓心角是多少度？`,
        ansNum: angle,
        ansUnit: '度',
        distractors: [cleanNum(180 * f.n / f.d, 1), cleanNum(360 - angle, 1), cleanNum(angle + 15, 1)],
        steps: [`一整個周角是 360 度`, `360 ÷ ${f.d} × ${f.n} ＝ ${fmtNum(angle, 1)}（度）`],
        exp: `${f.n}/${f.d} 圓的圓心角 ＝ 360° × ${f.n}/${f.d} ＝ ${fmtNum(angle, 1)}°。`
      });
    }
    if (mode === 2) {
      // 四邊形已知三個內角求第四個角
      const a = randInt(55, 115);
      const b = randInt(60, 110);
      const c = randInt(50, 105);
      const d = 360 - a - b - c;
      if (d > 25 && d < 165) {
        return fromNumericProblem(qType, {
          stem: `一個四邊形的其中三個內角分別是 ${a} 度、${b} 度和 ${c} 度，請問第四個內角是多少度？`,
          ansNum: d,
          ansUnit: '度',
          distractors: [Math.abs(180 - a), d + 10, Math.max(10, d - 10)],
          steps: [`四邊形內角和為 360 度`, `360 － ${a} － ${b} － ${c} ＝ ${d}（度）`],
          exp: `第四個角 ＝ 360 － (${a} ＋ ${b} ＋ ${c}) ＝ ${d} 度。`
        });
      }
    }
    // 兩個扇形拼起來的圓心角
    const a1 = randInt(25, 145);
    const a2 = randInt(25, 165);
    const total = a1 + a2;
    return fromNumericProblem(qType, {
      stem: `把圓心角 ${a1} 度的扇形與圓心角 ${a2} 度的同半徑扇形拼在一起，合成的大扇形圓心角是多少度？`,
      ansNum: total,
      ansUnit: '度',
      distractors: [Math.abs(a1 - a2), 360 - total, total + 15],
      steps: [`兩個同半徑扇形拼接，圓心角直接相加`, `${a1} ＋ ${a2} ＝ ${total}（度）`],
      exp: `${a1} ＋ ${a2} ＝ ${total} 度。`
    });
  };

  TOPIC_GENERATORS.g5_frac_diff_add_sub = function (qType) {
    const denPairs = [[2, 3], [2, 5], [3, 4], [3, 5], [4, 5], [4, 6], [3, 6], [2, 7], [3, 8], [4, 10], [5, 6], [6, 8], [3, 7], [4, 9], [5, 8]];
    const [d1, d2] = pick(denPairs);
    const n1 = randInt(1, d1 - 1);
    const n2 = randInt(1, d2 - 1);
    const isAdd = Math.random() < 0.6;
    const L = lcm(d1, d2);
    const c1 = n1 * (L / d1);
    const c2 = n2 * (L / d2);

    let resN, sym, leftStr, rightStr;
    if (isAdd) {
      resN = c1 + c2;
      sym = '＋';
      leftStr = `${n1}/${d1}`;
      rightStr = `${n2}/${d2}`;
    } else if (c1 > c2) {
      resN = c1 - c2;
      sym = '－';
      leftStr = `${n1}/${d1}`;
      rightStr = `${n2}/${d2}`;
    } else if (c2 > c1) {
      resN = c2 - c1;
      sym = '－';
      leftStr = `${n2}/${d2}`;
      rightStr = `${n1}/${d1}`;
    } else {
      resN = c1 + c2;
      sym = '＋';
      leftStr = `${n1}/${d1}`;
      rightStr = `${n2}/${d2}`;
    }

    const ansStr = fracToString(resN, L);
    const accepts = Array.from(new Set(fracAccepts(resN, L).concat([`${resN}/${L}`])));

    if (qType === 'tf') {
      const makeTrue = Math.random() < 0.5;
      const shown = makeTrue ? ansStr : fracToString(n1 + n2, d1 + d2);
      return makeTF(
        `異分母分數計算：${leftStr} ${sym} ${rightStr} ＝ ${shown}。`,
        makeTrue,
        `先通分成同分母 ${L} 再加減，結果化簡為 ${ansStr}。`
      );
    }
    if (qType === 'single') {
      const optObj = buildTextOptions(ansStr, [
        fracToString(n1 + n2, d1 + d2),
        fracToString(resN + 1, L),
        fracToString(Math.max(1, resN - 1), L)
      ]);
      return makeSingle(`計算異分母分數：${leftStr} ${sym} ${rightStr} ＝？（以最簡分數表示）`, optObj.options, optObj.ans, `通分分母為 ${L}，計算得 ${resN}/${L} ＝ ${ansStr}。`);
    }
    if (qType === 'fill') {
      return makeFill(`計算：${leftStr} ${sym} ${rightStr} ＝（　　）（請填最簡分數）`, [{ label: '計算答案', placeholder: '例如 5/6', accept: accepts }], `通分為分母 ${L} 後加減，結果為 ${ansStr}。`);
    }
    return makeMathWork(
      `一條彩帶，美勞課剪下 ${leftStr} 公尺，另一段長 ${rightStr} 公尺，請問 ${leftStr} ${sym} ${rightStr} 是多少公尺？`,
      accepts,
      '公尺',
      [`先找分母 ${d1} 與 ${d2} 的最小公倍數 ${L} 進行通分`, `通分後分子做${sym === '＋' ? '加' : '減'}法得 ${resN}/${L}`, `約分簡化為 ${ansStr} 公尺`],
      `答案為 ${ansStr} 公尺。`
    );
  };

  TOPIC_GENERATORS.g5_symmetry = function (qType) {
    const mode = randInt(0, 3);
    if (mode === 0) {
      const n = randInt(3, 24);
      return fromNumericProblem(qType, {
        stem: `一個正 ${n} 邊形（每條邊等長、每個內角相等）一共可以畫出幾條對稱軸？`,
        ansNum: n,
        ansUnit: '條',
        distractors: [n * 2, Math.max(1, Math.floor(n / 2)), n - 1],
        steps: [`正多邊形的對稱軸數量與邊數相等`, `正 ${n} 邊形共有 ${n} 條對稱軸`],
        exp: `正 n 邊形有 n 條對稱軸，故正 ${n} 邊形有 ${n} 條。`
      });
    }
    if (mode === 1) {
      const side = randInt(3, 85);
      const total = side * 2;
      const pts = pick([['A', 'B'], ['C', 'D'], ['P', 'Q'], ['M', 'N'], ['E', 'F']]);
      return fromNumericProblem(qType, {
        stem: `在線對稱圖形中，點 ${pts[0]} 與點 ${pts[1]} 互為對稱點，點 ${pts[0]} 到對稱軸的垂直距離是 ${side} 公分，請問線段 ${pts[0]}${pts[1]} 的長度是多少公分？`,
        ansNum: total,
        ansUnit: '公分',
        distractors: [side, side * 4, total + 2],
        steps: [`對稱點連線會被對稱軸垂直平分，兩側距離相等`, `${side} × 2 ＝ ${total}（公分）`],
        exp: `兩對稱點距離為 ${side} × 2 ＝ ${total} 公分。`
      });
    }
    if (mode === 2) {
      // 線對稱圖形左半邊折線總長，求整個對稱圖形周長
      const a = randInt(4, 25);
      const b = randInt(5, 28);
      const c = randInt(3, 20);
      const half = a + b + c;
      const peri = half * 2;
      return fromNumericProblem(qType, {
        stem: `一個線對稱圖形被對稱軸分成左右全等的兩半，左半邊的外圍邊長依序是 ${a} 公分、${b} 公分和 ${c} 公分（都不在對稱軸上），整個對稱圖形的周長是多少公分？`,
        ansNum: peri,
        ansUnit: '公分',
        distractors: [half, peri + a, Math.max(2, peri - c)],
        steps: [`先算左半邊外圍總長：${a} ＋ ${b} ＋ ${c} ＝ ${half}（公分）`, `右半邊對應邊長相等，總周長 ＝ ${half} × 2 ＝ ${peri}（公分）`],
        exp: `線對稱圖形左右對稱邊等長，周長 ＝ (${a} ＋ ${b} ＋ ${c}) × 2 ＝ ${peri} 公分。`
      });
    }
    const deg = randInt(22, 158);
    const sumDeg = deg * 2;
    return fromNumericProblem(qType, {
      stem: `在線對稱圖形中，角 1 與角 2 互為對稱角，已知角 1 是 ${deg} 度，請問角 1 和角 2 的度數加起來一共是多少度？`,
      ansNum: sumDeg,
      ansUnit: '度',
      distractors: [deg, 180 - deg, sumDeg + 10],
      steps: [`線對稱圖形的對稱角大小完全相等，所以角 2 也是 ${deg} 度`, `角 1 ＋ 角 2 ＝ ${deg} × 2 ＝ ${sumDeg}（度）`],
      exp: `兩對稱角皆為 ${deg} 度，合計 ${sumDeg} 度。`
    });
  };

  TOPIC_GENERATORS.g5_int_four_ops = function (qType) {
    const mode = randInt(0, 1);
    if (mode === 0) {
      const k = randInt(12, 65);
      const a = randInt(15, 75);
      const b = 100 - a;
      const ans = k * 100;
      return fromNumericProblem(qType, {
        stem: `運用分配律簡化計算：${k} × ${a} ＋ ${k} × ${b} ＝？`,
        ansNum: ans,
        distractors: [k * (a + b + 10), k * a + b, ans + k],
        steps: [`提出公因數 ${k}：${k} × (${a} ＋ ${b})`, `＝ ${k} × 100 ＝ ${ans}`],
        exp: `利用分配律 ${k} × (${a} ＋ ${b}) ＝ ${k} × 100 ＝ ${ans}。`
      });
    }
    const a = randInt(120, 450);
    const b = randInt(12, 36);
    const c = randInt(3, 9);
    const ans = a - b * c;
    if (ans > 0) {
      return fromNumericProblem(qType, {
        stem: `計算整數四則運算：${a} － ${b} × ${c} ＝？`,
        ansNum: ans,
        distractors: [(a - b) * c, a + b * c, ans + 10],
        steps: [`先算乘法：${b} × ${c} ＝ ${b * c}`, `再算減法：${a} － ${b * c} ＝ ${ans}`],
        exp: `先乘除後加減，結果為 ${ans}。`
      });
    }
    const sum = a + b * c;
    return fromNumericProblem(qType, {
      stem: `計算整數四則運算：${a} ＋ ${b} × ${c} ＝？`,
      ansNum: sum,
      distractors: [(a + b) * c, sum + 10, sum - 10],
      steps: [`先算乘法：${b} × ${c} ＝ ${b * c}`, `再算加法：${a} ＋ ${b * c} ＝ ${sum}`],
      exp: `先乘除後加減，結果為 ${sum}。`
    });
  };

  TOPIC_GENERATORS.g5_area_shapes = function (qType) {
    const shape = pick(['para', 'tri', 'trap']);
    if (shape === 'para') {
      const b = randInt(6, 32);
      const h = randInt(4, 24);
      const ans = b * h;
      return fromNumericProblem(qType, {
        stem: `一塊平行四邊形木板，底是 ${b} 公分、高是 ${h} 公分，面積是多少平方公分？`,
        ansNum: ans,
        ansUnit: '平方公分',
        distractors: [ans / 2, (b + h) * 2, ans + b],
        steps: [`平行四邊形面積 ＝ 底 × 高`, `${b} × ${h} ＝ ${ans}（平方公分）`],
        exp: `平行四邊形面積 ＝ ${b} × ${h} ＝ ${ans} 平方公分。`
      });
    }
    if (shape === 'tri') {
      const b = randInt(4, 25) * 2;
      const h = randInt(5, 24);
      const ans = (b * h) / 2;
      return fromNumericProblem(qType, {
        stem: `一個三角形旗幟的底是 ${b} 公分、高是 ${h} 公分，面積是多少平方公分？`,
        ansNum: ans,
        ansUnit: '平方公分',
        distractors: [b * h, b + h, ans + h],
        steps: [`三角形面積 ＝ 底 × 高 ÷ 2`, `${b} × ${h} ÷ 2 ＝ ${ans}（平方公分）`],
        exp: `三角形面積 ＝ ${b} × ${h} ÷ 2 ＝ ${ans} 平方公分。`
      });
    }
    const top = randInt(4, 18);
    const bot = randInt(top + 2, 32);
    const h = randInt(3, 12) * 2;
    const ans = ((top + bot) * h) / 2;
    return fromNumericProblem(qType, {
      stem: `一塊梯形草坪的上底是 ${top} 公尺、下底是 ${bot} 公尺、高是 ${h} 公尺，面積是多少平方公尺？`,
      ansNum: ans,
      ansUnit: '平方公尺',
      distractors: [(top + bot) * h, top * bot, ans + h],
      steps: [`梯形面積 ＝（上底 ＋ 下底）× 高 ÷ 2`, `（${top} ＋ ${bot}）× ${h} ÷ 2 ＝ ${top + bot} × ${h} ÷ 2 ＝ ${ans}（平方公尺）`],
      exp: `梯形面積 ＝ (${top} ＋ ${bot}) × ${h} ÷ 2 ＝ ${ans} 平方公尺。`
    });
  };

  TOPIC_GENERATORS.g5_solid_shapes = function (qType) {
    const mode = randInt(0, 3);
    if (mode === 0) {
      const n = randInt(3, 18);
      const isPrism = Math.random() < 0.5;
      const prop = pick(['faces', 'edges', 'verts']);
      const name = isPrism ? `${n} 角柱` : `${n} 角錐`;
      let ans, propLabel, formula;
      if (isPrism) {
        if (prop === 'faces') { ans = n + 2; propLabel = '個面'; formula = `${n} ＋ 2 ＝ ${ans}`; }
        else if (prop === 'edges') { ans = n * 3; propLabel = '條邊'; formula = `${n} × 3 ＝ ${ans}`; }
        else { ans = n * 2; propLabel = '個頂點'; formula = `${n} × 2 ＝ ${ans}`; }
      } else {
        if (prop === 'faces') { ans = n + 1; propLabel = '個面'; formula = `${n} ＋ 1 ＝ ${ans}`; }
        else if (prop === 'edges') { ans = n * 2; propLabel = '條邊'; formula = `${n} × 2 ＝ ${ans}`; }
        else { ans = n + 1; propLabel = '個頂點'; formula = `${n} ＋ 1 ＝ ${ans}`; }
      }
      return fromNumericProblem(qType, {
        stem: `一個「${name}」一共有幾${propLabel}？`,
        ansNum: ans,
        distractors: [n * 2, n * 3, n + 2, n + 1, n],
        steps: [`${name}的底面是 ${n} 邊形`, `依立體形體性質計算：${formula}`],
        exp: `${name}共有 ${ans} ${propLabel}。`
      });
    }
    if (mode === 1) {
      // 製作正角柱骨架所需吸管總長（不含表面積，完全符合五上課綱）
      const n = randInt(3, 8);
      const baseEdge = randInt(4, 18);
      const height = randInt(6, 25);
      const ans = n * 2 * baseEdge + n * height;
      return fromNumericProblem(qType, {
        stem: `用吸管做一個正 ${n} 角柱的骨架，上下底面每條邊長 ${baseEdge} 公分，側邊每條高 ${height} 公分，一共需要多少公分的吸管？`,
        ansNum: ans,
        ansUnit: '公分',
        distractors: [n * baseEdge + n * height, ans + baseEdge, ans - height],
        steps: [`上下底面共有 ${n} × 2 ＝ ${n * 2} 條邊，共長 ${n * 2} × ${baseEdge} ＝ ${n * 2 * baseEdge} 公分`, `側邊共有 ${n} 條，共長 ${n} × ${height} ＝ ${n * height} 公分`, `總長 ＝ ${n * 2 * baseEdge} ＋ ${n * height} ＝ ${ans}（公分）`],
        exp: `共需吸管 ${ans} 公分。`
      });
    }
    if (mode === 2) {
      const n1 = randInt(3, 10);
      const n2 = randInt(3, 10);
      const f1 = n1 + 2;
      const f2 = n2 + 1;
      const ans = f1 + f2;
      return fromNumericProblem(qType, {
        stem: `一個 ${n1} 角柱和一個 ${n2} 角錐，兩者「面」的數量加起來一共有幾個面？`,
        ansNum: ans,
        ansUnit: '個',
        distractors: [n1 + n2, ans + 1, ans - 1],
        steps: [`${n1} 角柱有 ${n1} ＋ 2 ＝ ${f1} 個面`, `${n2} 角錐有 ${n2} ＋ 1 ＝ ${f2} 個面`, `合計 ${f1} ＋ ${f2} ＝ ${ans}（個）`],
        exp: `共有 ${f1} ＋ ${f2} ＝ ${ans} 個面。`
      });
    }
    const n = randInt(3, 14);
    const e1 = n * 3;
    const e2 = n * 2;
    const ans = e1 - e2;
    return fromNumericProblem(qType, {
      stem: `一個 ${n} 角柱的邊數比一個 ${n} 角錐的邊數多幾條？`,
      ansNum: ans,
      ansUnit: '條',
      distractors: [e1 + e2, n * 2, n + 1],
      steps: [`${n} 角柱有 ${n} × 3 ＝ ${e1} 條邊`, `${n} 角錐有 ${n} × 2 ＝ ${e2} 條邊`, `${e1} － ${e2} ＝ ${ans}（條）`],
      exp: `多 ${ans} 條邊。`
    });
  };

  TOPIC_GENERATORS.g5_line_graph = function (qType) {
    const t1 = randInt(16, 26);
    const t2 = randInt(24, 35);
    const t3 = randInt(18, 29);
    const maxT = Math.max(t1, t2, t3);
    const minT = Math.min(t1, t2, t3);
    const ans = maxT - minT;
    return fromNumericProblem(qType, {
      stem: `折線圖顯示某日 8 時、12 時、16 時氣溫分別為 ${t1}℃、${t2}℃、${t3}℃，這三個時段的最高溫與最低溫相差幾度？`,
      ansNum: ans,
      ansUnit: '度',
      distractors: [maxT + minT, Math.abs(t2 - t1) || ans + 1, ans + 2],
      steps: [`最高溫為 ${maxT}℃，最低溫為 ${minT}℃`, `${maxT} － ${minT} ＝ ${ans}（度）`],
      exp: `溫差為 ${maxT} － ${minT} ＝ ${ans} 度。`
    });
  };

  TOPIC_GENERATORS.g5_big_mul_div = function (qType) {
    const a = randInt(12, 85) * 10;
    const b = randInt(2, 9) * 10;
    const ans = a * b;
    return fromNumericProblem(qType, {
      stem: `末位有 0 的乘法簡化計算：${a} × ${b} ＝？`,
      ansNum: ans,
      distractors: [ans / 10, ans * 10, ans + 100],
      steps: [`先算非 0 數字相乘：${a / 10} × ${b / 10} ＝ ${(a / 10) * (b / 10)}`, `後面補上兩個 0，得 ${ans}`],
      exp: `${a} × ${b} ＝ ${ans}。`
    });
  };

  TOPIC_GENERATORS.g5_frac_unit_mul = function (qType) {
    const den = randInt(3, 15);
    const k = randInt(2, 24);
    const whole = den * k;
    const item = pick([
      { box: '一盒餅乾', unit: '片', action: '吃掉了' },
      { box: '一包貼紙', unit: '張', action: '用掉了' },
      { box: '一袋彈珠', unit: '顆', action: '分出了' },
      { box: '一疊色紙', unit: '張', action: '剪用了' },
      { box: '一箱蘋果', unit: '顆', action: '送出了' }
    ]);
    return fromNumericProblem(qType, {
      stem: `${item.box}有 ${whole} ${item.unit}，${item.action}其中的 1/${den}，請問共${item.action}幾${item.unit}？`,
      ansNum: k,
      ansUnit: item.unit,
      distractors: [whole - k, k + 1, den],
      steps: [`乘以 1/${den} 相當於除以 ${den}`, `${whole} × 1/${den} ＝ ${whole} ÷ ${den} ＝ ${k}（${item.unit}）`],
      exp: `${whole} × 1/${den} ＝ ${k} ${item.unit}。`
    });
  };

  TOPIC_GENERATORS.g5_time_mul_div = function (qType) {
    const mins = randInt(12, 55);
    const times = randInt(3, 12);
    const total = mins * times;
    const isMul = Math.random() < 0.6;
    if (isMul) {
      const task = pick(['做一份模型', '練一首鋼琴曲', '跑完一圈操場', '完成一篇閱讀筆記', '組裝一個積木']);
      return fromNumericProblem(qType, {
        stem: `${task}需要 ${mins} 分鐘，連續進行 ${times} 次一共需要多少分鐘？`,
        ansNum: total,
        ansUnit: '分鐘',
        distractors: [total + 10, Math.max(1, total - 10), mins + times],
        steps: [`每次 ${mins} 分鐘，進行 ${times} 次用乘法`, `${mins} × ${times} ＝ ${total}（分鐘）`],
        exp: `${mins} × ${times} ＝ ${total} 分鐘。`
      });
    }
    return fromNumericProblem(qType, {
      stem: `製作 ${times} 份相同的美勞作品一共花了 ${total} 分鐘，平均製作 1 份需要多少分鐘？`,
      ansNum: mins,
      ansUnit: '分鐘',
      distractors: [mins + 5, Math.max(1, mins - 5), times],
      steps: [`總時間除以份數`, `${total} ÷ ${times} ＝ ${mins}（分鐘）`],
      exp: `${total} ÷ ${times} ＝ ${mins} 分鐘。`
    });
  };

  /* -------------------- 五年級下學期 (g5_s2) -------------------- */
  TOPIC_GENERATORS.g5_volume_prism = function (qType) {
    const l = randInt(5, 22);
    const w = randInt(4, 16);
    const h = randInt(3, 14);
    const ans = l * w * h;
    return fromNumericProblem(qType, {
      stem: `一個長方體紙箱長 ${l} 公分、寬 ${w} 公分、高 ${h} 公分，體積是多少立方公分？`,
      ansNum: ans,
      ansUnit: '立方公分',
      distractors: [l * w, (l * w + w * h + l * h) * 2, ans + l * w],
      steps: [`長方體體積 ＝ 長 × 寬 × 高`, `${l} × ${w} × ${h} ＝ ${ans}（立方公分）`],
      exp: `體積 ＝ ${l} × ${w} × ${h} ＝ ${ans} 立方公分。`
    });
  };

  TOPIC_GENERATORS.g5_frac_mul = function (qType) {
    const d1 = pick([3, 4, 5, 6, 7, 8, 9]);
    const n1 = randInt(1, d1 - 1);
    const d2 = pick([2, 3, 4, 5, 6, 8]);
    const n2 = randInt(1, d2 - 1);
    const ansStr = fracToString(n1 * n2, d1 * d2);
    const accepts = fracAccepts(n1 * n2, d1 * d2);
    if (qType === 'tf') {
      const makeTrue = Math.random() < 0.5;
      const shown = makeTrue ? ansStr : fracToString(n1 + n2, d1 * d2);
      return makeTF(`分數乘法：${n1}/${d1} × ${n2}/${d2} ＝ ${shown}。`, makeTrue, `分子乘分子、分母乘分母：(${n1}×${n2})/(${d1}×${d2}) ＝ ${ansStr}。`);
    }
    if (qType === 'single') {
      const optObj = buildTextOptions(ansStr, [fracToString(n1 + n2, d1 * d2), fracToString(n1 * d2, d1 * n2), fracToString(n1 * n2 + 1, d1 * d2)]);
      return makeSingle(`計算分數乘法：${n1}/${d1} × ${n2}/${d2} ＝？（最簡分數）`, optObj.options, optObj.ans, `分子分母各自相乘再約分得 ${ansStr}。`);
    }
    if (qType === 'fill') {
      return makeFill(`計算：${n1}/${d1} × ${n2}/${d2} ＝（　　）（請填最簡分數）`, [{ label: '答案', placeholder: '例如 3/8', accept: accepts }], `結果約分為 ${ansStr}。`);
    }
    return makeMathWork(
      `一塊菜園面積為 ${n1}/${d1} 平方公尺，其中 ${n2}/${d2} 種青菜，種青菜的面積是多少平方公尺？`,
      accepts,
      '平方公尺',
      [`分數乘法：分子乘分子，分母乘分母`, `${n1}/${d1} × ${n2}/${d2} ＝ ${n1 * n2}/${d1 * d2} ＝ ${ansStr}（平方公尺）`],
      `答案為 ${ansStr} 平方公尺。`
    );
  };

  TOPIC_GENERATORS.g5_capacity = function (qType) {
    const l = randInt(10, 30);
    const w = randInt(10, 25);
    const h = randInt(8, 20);
    const vol = l * w * h;
    const liters = cleanNum(vol / 1000, 3);
    return fromNumericProblem(qType, {
      stem: `一個長方體魚缸內部量得長 ${l} 公分、寬 ${w} 公分、高 ${h} 公分，裝滿水時容量是多少公升？（1 公升 ＝ 1000 立方公分）`,
      ansNum: liters,
      ansUnit: '公升',
      digits: 3,
      distractors: [vol, cleanNum(vol / 100, 2), cleanNum(liters + 1, 3)],
      steps: [`先算內部容積：${l} × ${w} × ${h} ＝ ${vol}（立方公分）`, `換算成公升：${vol} ÷ 1000 ＝ ${fmtNum(liters, 3)}（公升）`],
      exp: `容積 ${vol} 立方公分 ＝ ${fmtNum(liters, 3)} 公升。`
    });
  };

  TOPIC_GENERATORS.g5_decimal_mul = function (qType) {
    const a = randInt(12, 85) / 10;
    const b = randInt(11, 49) / 10;
    const ans = cleanNum(a * b, 2);
    return fromNumericProblem(qType, {
      stem: `計算小數乘法：${fmtNum(a, 1)} × ${fmtNum(b, 1)} ＝？`,
      ansNum: ans,
      digits: 2,
      distractors: [cleanNum(ans * 10, 2), cleanNum(ans / 10, 3), cleanNum(ans + 0.1, 2)],
      steps: [`先當作整數相乘：${Math.round(a * 10)} × ${Math.round(b * 10)} ＝ ${Math.round(a * 10) * Math.round(b * 10)}`, `因兩數各有 1 位小數，積點出 2 位小數得 ${fmtNum(ans, 2)}`],
      exp: `${fmtNum(a, 1)} × ${fmtNum(b, 1)} ＝ ${fmtNum(ans, 2)}。`
    });
  };

  TOPIC_GENERATORS.g5_decimal_div_int = function (qType) {
    const d = pick([2, 4, 5, 8]);
    const q = randInt(12, 95) / 10;
    const dividend = cleanNum(d * q, 2);
    return fromNumericProblem(qType, {
      stem: `把 ${fmtNum(dividend, 2)} 公升的果汁平均分裝到 ${d} 個瓶子，每瓶有多少公升？`,
      ansNum: q,
      ansUnit: '公升',
      digits: 2,
      distractors: [cleanNum(q * 10, 2), cleanNum(q / 10, 3), cleanNum(q + 0.5, 2)],
      steps: [`用總容量除以瓶數`, `${fmtNum(dividend, 2)} ÷ ${d} ＝ ${fmtNum(q, 2)}（公升）`],
      exp: `${fmtNum(dividend, 2)} ÷ ${d} ＝ ${fmtNum(q, 2)} 公升。`
    });
  };

  TOPIC_GENERATORS.g5_surface_area = function (qType) {
    const mode = randInt(0, 1);
    if (mode === 0) {
      const s = randInt(3, 18);
      const ans = s * s * 6;
      return fromNumericProblem(qType, {
        stem: `一個正方體禮盒的邊長是 ${s} 公分，它的表面積是多少平方公分？`,
        ansNum: ans,
        ansUnit: '平方公分',
        distractors: [s * s * s, s * s * 4, ans + s * s],
        steps: [`正方體有 6 個全等正方形面，每個面面積為 ${s} × ${s} ＝ ${s * s}`, `表面積 ＝ ${s * s} × 6 ＝ ${ans}（平方公分）`],
        exp: `正方體表面積 ＝ ${s} × ${s} × 6 ＝ ${ans} 平方公分。`
      });
    }
    const l = randInt(5, 16);
    const w = randInt(4, 12);
    const h = randInt(3, 10);
    const ans = (l * w + w * h + l * h) * 2;
    return fromNumericProblem(qType, {
      stem: `一個長方體木盒長 ${l} 公分、寬 ${w} 公分、高 ${h} 公分，表面積是多少平方公分？`,
      ansNum: ans,
      ansUnit: '平方公分',
      distractors: [l * w * h, l * w + w * h + l * h, ans + 10],
      steps: [`先算三個不同面的面積和：${l}×${w} ＋ ${w}×${h} ＋ ${l}×${h} ＝ ${l * w + w * h + l * h}`, `乘以 2 得表面積：${l * w + w * h + l * h} × 2 ＝ ${ans}（平方公分）`],
      exp: `長方體表面積 ＝ (${l * w} ＋ ${w * h} ＋ ${l * h}) × 2 ＝ ${ans} 平方公分。`
    });
  };

  TOPIC_GENERATORS.g5_percent_ratio = function (qType) {
    const price = randInt(2, 35) * 100;
    const disc = pick([60, 65, 70, 75, 80, 85, 90, 95]);
    const item = pick(['外套', '運動鞋', '後背包', '桌燈', '羽毛球拍', '手錶']);
    const ans = cleanNum((price * disc) / 100, 1);
    const label = disc % 10 === 0 ? `${disc / 10} 折` : `${disc} 折`;
    return fromNumericProblem(qType, {
      stem: `一件定價 ${price} 元的${item}週年慶打 ${label}（即售價為定價的 ${disc}%），特價是多少元？`,
      ansNum: ans,
      ansUnit: '元',
      distractors: [price - ans, price - disc, cleanNum(ans + 100, 1)],
      steps: [`${disc}% ＝ ${disc / 100}`, `${price} × ${disc / 100} ＝ ${ans}（元）`],
      exp: `特價 ＝ ${price} × ${disc}% ＝ ${ans} 元。`
    });
  };

  TOPIC_GENERATORS.g5_area_units = function (qType) {
    const mode = randInt(0, 3);
    if (mode === 0) {
      const ha = randInt(12, 350) / 10;
      const ans = cleanNum(ha * 100, 1);
      return fromNumericProblem(qType, {
        stem: `一座農場面積是 ${fmtNum(ha, 1)} 公頃，換算成公畝是多少公畝？（1 公頃 ＝ 100 公畝）`,
        ansNum: ans,
        ansUnit: '公畝',
        distractors: [cleanNum(ha * 10, 1), cleanNum(ha * 1000, 1), cleanNum(ans + 10, 1)],
        steps: [`1 公頃 ＝ 100 公畝`, `${fmtNum(ha, 1)} × 100 ＝ ${fmtNum(ans, 1)}（公畝）`],
        exp: `${fmtNum(ha, 1)} 公頃 ＝ ${fmtNum(ans, 1)} 公畝。`
      });
    }
    if (mode === 1) {
      const are = randInt(15, 250);
      const ans = are * 100;
      return fromNumericProblem(qType, {
        stem: `一塊果園面積是 ${are} 公畝，換算成平方公尺是多少平方公尺？（1 公畝 ＝ 100 平方公尺）`,
        ansNum: ans,
        ansUnit: '平方公尺',
        distractors: [are * 10, are * 1000, are * 10000],
        steps: [`1 公畝 ＝ 100 平方公尺`, `${are} × 100 ＝ ${ans}（平方公尺）`],
        exp: `${are} 公畝 ＝ ${ans} 平方公尺。`
      });
    }
    if (mode === 2) {
      const l = randInt(4, 25) * 10;
      const w = randInt(3, 20) * 10;
      const sqm = l * w;
      const are = cleanNum(sqm / 100, 2);
      return fromNumericProblem(qType, {
        stem: `一塊長方形農地長 ${l} 公尺、寬 ${w} 公尺，它的面積是多少「公畝」？（1 公畝 ＝ 100 平方公尺）`,
        ansNum: are,
        ansUnit: '公畝',
        digits: 2,
        distractors: [sqm, cleanNum(sqm / 10000, 2), cleanNum(are * 10, 2)],
        steps: [`先算平方公尺：${l} × ${w} ＝ ${sqm} 平方公尺`, `換算成公畝：${sqm} ÷ 100 ＝ ${fmtNum(are, 2)}（公畝）`],
        exp: `面積為 ${fmtNum(are, 2)} 公畝。`
      });
    }
    const km2 = randInt(12, 185) / 10;
    const ans = cleanNum(km2 * 100, 1);
    return fromNumericProblem(qType, {
      stem: `一座森林公園的面積是 ${fmtNum(km2, 1)} 平方公里，換算成公頃是多少公頃？（1 平方公里 ＝ 100 公頃）`,
      ansNum: ans,
      ansUnit: '公頃',
      distractors: [cleanNum(km2 * 10, 1), cleanNum(km2 * 1000, 1), cleanNum(ans + 100, 1)],
      steps: [`1 平方公里 ＝ 100 公頃`, `${fmtNum(km2, 1)} × 100 ＝ ${fmtNum(ans, 1)}（公頃）`],
      exp: `${fmtNum(km2, 1)} 平方公里 ＝ ${fmtNum(ans, 1)} 公頃。`
    });
  };

  TOPIC_GENERATORS.g5_weight_ton = function (qType) {
    const mode = randInt(0, 2);
    if (mode === 0) {
      const ton = randInt(105, 985) / 100;
      const ans = cleanNum(ton * 1000, 0);
      return fromNumericProblem(qType, {
        stem: `一輛貨車載重 ${fmtNum(ton, 2)} 公噸，換算成公斤是多少公斤？（1 公噸 ＝ 1000 公斤）`,
        ansNum: ans,
        ansUnit: '公斤',
        distractors: [cleanNum(ton * 100, 0), cleanNum(ton * 10000, 0), ans + 100],
        steps: [`1 公噸 ＝ 1000 公斤`, `${fmtNum(ton, 2)} × 1000 ＝ ${ans}（公斤）`],
        exp: `${fmtNum(ton, 2)} 公噸 ＝ ${ans} 公斤。`
      });
    }
    if (mode === 1) {
      const kg = randInt(125, 985) * 10;
      const ans = cleanNum(kg / 1000, 2);
      return fromNumericProblem(qType, {
        stem: `果園本週採收 ${kg} 公斤的水果，換算成公噸是多少公噸？（1 公噸 ＝ 1000 公斤）`,
        ansNum: ans,
        ansUnit: '公噸',
        digits: 2,
        distractors: [cleanNum(kg / 100, 2), cleanNum(kg / 10000, 3), cleanNum(ans + 1, 2)],
        steps: [`公斤換算成公噸要除以 1000`, `${kg} ÷ 1000 ＝ ${fmtNum(ans, 2)}（公噸）`],
        exp: `${kg} 公斤 ＝ ${fmtNum(ans, 2)} 公噸。`
      });
    }
    const perTrip = randInt(15, 65) / 10;
    const trips = randInt(3, 9);
    const ans = cleanNum(perTrip * trips * 1000, 0);
    return fromNumericProblem(qType, {
      stem: `貨車每趟載運 ${fmtNum(perTrip, 1)} 公噸砂石，共載了 ${trips} 趟，合計載運多少公斤？`,
      ansNum: ans,
      ansUnit: '公斤',
      distractors: [cleanNum(perTrip * trips, 1), cleanNum(ans / 10, 0), ans + 1000],
      steps: [`先算總公噸數：${fmtNum(perTrip, 1)} × ${trips} ＝ ${fmtNum(perTrip * trips, 1)} 公噸`, `換算成公斤：${fmtNum(perTrip * trips, 1)} × 1000 ＝ ${ans}（公斤）`],
      exp: `共載運 ${ans} 公斤。`
    });
  };

  TOPIC_GENERATORS.g5_unknown_x = function (qType) {
    const x = randInt(8, 65);
    const a = randInt(15, 95);
    const mode = randInt(0, 1);
    if (mode === 0) {
      const sum = x + a;
      return fromNumericProblem(qType, {
        stem: `解未知數：x ＋ ${a} ＝ ${sum}，請問 x 是多少？`,
        ansNum: x,
        distractors: [sum + a, x + 10, Math.max(1, x - 10)],
        steps: [`等量減法：兩邊同時減去 ${a}`, `x ＝ ${sum} － ${a} ＝ ${x}`],
        exp: `x ＝ ${sum} － ${a} ＝ ${x}。`
      });
    }
    const k = randInt(3, 12);
    const prod = x * k;
    return fromNumericProblem(qType, {
      stem: `解未知數：${k} × y ＝ ${prod}，請問 y 是多少？`,
      ansNum: x,
      distractors: [prod - k, prod + k, x + 1],
      steps: [`等量除法：兩邊同時除以 ${k}`, `y ＝ ${prod} ÷ ${k} ＝ ${x}`],
      exp: `y ＝ ${prod} ÷ ${k} ＝ ${x}。`
    });
  };

  /* -------------------- 六年級上學期 (g6_s1) -------------------- */
  TOPIC_GENERATORS.g6_prime_gcd_lcm = function (qType) {
    const mode = randInt(0, 2);
    if (mode === 0) {
      const g = pick([4, 6, 8, 9, 10, 12, 14, 15, 16, 18, 20, 21, 24, 25]);
      const [m1, m2] = pick([[2, 3], [3, 4], [2, 5], [3, 5], [4, 5], [5, 7], [3, 7], [2, 7], [4, 7]]);
      const a = g * m1;
      const b = g * m2;
      const L = lcm(a, b);
      return fromNumericProblem(qType, {
        stem: `利用短除法求 ${a} 和 ${b} 的最小公倍數是多少？`,
        ansNum: L,
        distractors: [g, a * b, L + g],
        steps: [`最大公因數為 ${g}，剩餘互質數為 ${m1} 與 ${m2}`, `最小公倍數 ＝ ${g} × ${m1} × ${m2} ＝ ${L}`],
        exp: `${a} 和 ${b} 的最小公倍數是 ${L}。`
      });
    }
    if (mode === 1) {
      const g = pick([4, 6, 8, 9, 12, 14, 15, 16, 18, 21, 24, 28, 30]);
      const [m1, m2] = pick([[2, 3], [3, 4], [2, 5], [3, 5], [4, 5], [5, 7], [3, 8], [5, 6]]);
      const a = g * m1;
      const b = g * m2;
      return fromNumericProblem(qType, {
        stem: `用短除法求 ${a} 和 ${b} 的「最大公因數」是多少？`,
        ansNum: g,
        distractors: [lcm(a, b), g * 2, Math.max(1, Math.floor(g / 2))],
        steps: [`將 ${a} 與 ${b} 同時除以公因數直到兩商互質（${m1}、${m2}）`, `左側所有公因數相乘得最大公因數 ＝ ${g}`],
        exp: `${a} 和 ${b} 的最大公因數為 ${g}。`
      });
    }
    const primes = [2, 3, 5, 7, 11, 13, 17, 19, 23, 29, 31, 37, 41, 43, 47];
    const p1 = pick(primes.slice(0, 6));
    const p2 = pick(primes.slice(2, 12));
    const k = pick([1, 2, 3]);
    const num = p1 * p2 * k;
    const facs = primeFactorize(num);
    const maxP = facs[facs.length - 1];
    return fromNumericProblem(qType, {
      stem: `將正整數 ${num} 做質因數分解後，它「最大」的質因數是多少？`,
      ansNum: maxP,
      distractors: [facs[0], num, maxP + 2],
      steps: [`${num} ＝ ${facs.join(' × ')}`, `最大的質因數是 ${maxP}`],
      exp: `${num} ＝ ${facs.join(' × ')}，最大質因數為 ${maxP}。`
    });
  };

  TOPIC_GENERATORS.g6_frac_div = function (qType) {
    const d1 = pick([3, 4, 5, 6, 8]);
    const n1 = randInt(1, d1 - 1);
    const d2 = pick([2, 3, 4, 5, 6]);
    const n2 = randInt(1, d2 - 1);
    const ansStr = fracToString(n1 * d2, d1 * n2);
    const accepts = fracAccepts(n1 * d2, d1 * n2);
    if (qType === 'tf') {
      const makeTrue = Math.random() < 0.5;
      const shown = makeTrue ? ansStr : fracToString(n1 * n2, d1 * d2);
      return makeTF(`分數除法：${n1}/${d1} ÷ ${n2}/${d2} ＝ ${shown}。`, makeTrue, `除以分數等於乘以倒數：${n1}/${d1} × ${d2}/${n2} ＝ ${ansStr}。`);
    }
    if (qType === 'single') {
      const optObj = buildTextOptions(ansStr, [fracToString(n1 * n2, d1 * d2), fracToString(d1 * n2, n1 * d2), fracToString(n1 * d2 + 1, d1 * n2)]);
      return makeSingle(`計算分數除法：${n1}/${d1} ÷ ${n2}/${d2} ＝？（最簡分數）`, optObj.options, optObj.ans, `乘以倒數得 ${n1 * d2}/${d1 * n2} ＝ ${ansStr}。`);
    }
    if (qType === 'fill') {
      return makeFill(`計算：${n1}/${d1} ÷ ${n2}/${d2} ＝（　　）（最簡分數）`, [{ label: '答案', placeholder: '例如 3/2', accept: accepts }], `乘以倒數化簡得 ${ansStr}。`);
    }
    return makeMathWork(
      `有 ${n1}/${d1} 公升的蜂蜜，每 ${n2}/${d2} 公升裝成一小瓶，可以裝成幾小瓶？`,
      accepts,
      '瓶',
      [`除以分數等於乘以該分數的倒數`, `${n1}/${d1} ÷ ${n2}/${d2} ＝ ${n1}/${d1} × ${d2}/${n2} ＝ ${ansStr}（瓶）`],
      `答案為 ${ansStr} 瓶。`
    );
  };

  TOPIC_GENERATORS.g6_decimal_div = function (qType) {
    const divisor = randInt(2, 25) / 10;
    const quot = randInt(12, 65) / 10;
    const dividend = cleanNum(divisor * quot, 2);
    return fromNumericProblem(qType, {
      stem: `計算小數除法：${fmtNum(dividend, 2)} ÷ ${fmtNum(divisor, 1)} ＝？`,
      ansNum: quot,
      digits: 2,
      distractors: [cleanNum(quot * 10, 2), cleanNum(quot / 10, 3), cleanNum(quot + 0.5, 2)],
      steps: [`被除數與除數同乘 10，把除數化為整數 ${Math.round(divisor * 10)}`, `${fmtNum(dividend * 10, 1)} ÷ ${Math.round(divisor * 10)} ＝ ${fmtNum(quot, 2)}`],
      exp: `商為 ${fmtNum(quot, 2)}。`
    });
  };

  TOPIC_GENERATORS.g6_ratio_prop = function (qType) {
    const a = randInt(2, 9);
    const b = randInt(2, 9);
    const g = gcd(a, b);
    const sa = a / g;
    const sb = b / g;
    const k = randInt(3, 15);
    const givenA = sa * k;
    const ansB = sb * k;
    return fromNumericProblem(qType, {
      stem: `調製果汁時，濃縮汁與開水的比例是 ${sa} ： ${sb}，如果用了 ${givenA} 毫升濃縮汁，需要搭配多少毫升開水？`,
      ansNum: ansB,
      ansUnit: '毫升',
      distractors: [givenA + sb, sa * sb * k, ansB + sb],
      steps: [`濃縮汁放大了 ${givenA} ÷ ${sa} ＝ ${k} 倍`, `開水也放大 ${k} 倍：${sb} × ${k} ＝ ${ansB}（毫升）`],
      exp: `依等比關係 ${sa}：${sb} ＝ ${givenA}：${ansB}，需 ${ansB} 毫升開水。`
    });
  };

  TOPIC_GENERATORS.g6_circle_circum = function (qType) {
    const mode = randInt(0, 3);
    if (mode === 0) {
      const r = randInt(3, 65);
      const d = r * 2;
      const ans = cleanNum(d * 3.14, 2);
      const obj = pick(['圓形花壇', '圓形水池', '圓形餐桌', '圓形操場內圈', '圓形噴泉']);
      return fromNumericProblem(qType, {
        stem: `一個${obj}的半徑是 ${r} 公尺，圓周率以 3.14 計算，它的圓周長是多少公尺？`,
        ansNum: ans,
        ansUnit: '公尺',
        digits: 2,
        distractors: [cleanNum(r * 3.14, 2), cleanNum(r * r * 3.14, 2), cleanNum(ans + 3.14, 2)],
        steps: [`直徑 ＝ 半徑 × 2 ＝ ${r} × 2 ＝ ${d}（公尺）`, `圓周長 ＝ 直徑 × 3.14 ＝ ${d} × 3.14 ＝ ${fmtNum(ans, 2)}（公尺）`],
        exp: `圓周長 ＝ ${d} × 3.14 ＝ ${fmtNum(ans, 2)} 公尺。`
      });
    }
    if (mode === 1) {
      const d = randInt(6, 95);
      const ans = cleanNum(d * 3.14, 2);
      return fromNumericProblem(qType, {
        stem: `一個圓形輪胎的直徑是 ${d} 公分，滾動 1 圈前進的距離是多少公分？（圓周率以 3.14 計）`,
        ansNum: ans,
        ansUnit: '公分',
        digits: 2,
        distractors: [cleanNum(d * 2 * 3.14, 2), cleanNum((d / 2) * 3.14, 2), cleanNum(ans + 6.28, 2)],
        steps: [`滾動 1 圈距離等於圓周長`, `圓周長 ＝ 直徑 × 3.14 ＝ ${d} × 3.14 ＝ ${fmtNum(ans, 2)}（公分）`],
        exp: `前進距離為 ${fmtNum(ans, 2)} 公分。`
      });
    }
    if (mode === 2) {
      const d = randInt(10, 60);
      const turns = randInt(2, 9);
      const ans = cleanNum(d * 3.14 * turns, 2);
      return fromNumericProblem(qType, {
        stem: `腳踏車輪子直徑是 ${d} 公分，輪子轉動 ${turns} 圈一共前進了多少公分？（圓周率以 3.14 計）`,
        ansNum: ans,
        ansUnit: '公分',
        digits: 2,
        distractors: [cleanNum(d * 3.14, 2), cleanNum(d * turns, 2), cleanNum(ans + 3.14, 2)],
        steps: [`轉 1 圈前進：${d} × 3.14 ＝ ${fmtNum(d * 3.14, 2)} 公分`, `轉 ${turns} 圈前進：${fmtNum(d * 3.14, 2)} × ${turns} ＝ ${fmtNum(ans, 2)}（公分）`],
        exp: `共前進 ${fmtNum(ans, 2)} 公分。`
      });
    }
    // 扇形周長（圓弧長 ＋ 2 倍半徑）
    const r = randInt(4, 30);
    const den = pick([2, 4, 8]);
    const arc = cleanNum((r * 2 * 3.14) / den, 2);
    const ans = cleanNum(arc + r * 2, 2);
    return fromNumericProblem(qType, {
      stem: `一個半徑 ${r} 公分的 1/${den} 圓扇形，它的「周長」（圓弧加兩條半徑）是多少公分？（圓周率以 3.14 計）`,
      ansNum: ans,
      ansUnit: '公分',
      digits: 2,
      distractors: [arc, cleanNum(arc + r, 2), cleanNum(r * 2 * 3.14, 2)],
      steps: [`圓弧長 ＝ ${r} × 2 × 3.14 ÷ ${den} ＝ ${fmtNum(arc, 2)} 公分`, `加上兩條半徑：${fmtNum(arc, 2)} ＋ ${r * 2} ＝ ${fmtNum(ans, 2)}（公分）`],
      exp: `扇形周長為 ${fmtNum(ans, 2)} 公分。`
    });
  };

  TOPIC_GENERATORS.g6_circle_area = function (qType) {
    const mode = randInt(0, 3);
    if (mode === 0) {
      const r = randInt(2, 45);
      const ans = cleanNum(r * r * 3.14, 2);
      const obj = pick(['圓形披薩', '圓形地毯', '圓形廣場', '圓形草皮', '圓形桌面']);
      return fromNumericProblem(qType, {
        stem: `一個${obj}的半徑是 ${r} 公分，圓周率以 3.14 計算，它的面積是多少平方公分？`,
        ansNum: ans,
        ansUnit: '平方公分',
        digits: 2,
        distractors: [cleanNum(r * 2 * 3.14, 2), cleanNum(r * 3.14, 2), cleanNum(ans + 3.14, 2)],
        steps: [`圓面積 ＝ 半徑 × 半徑 × 3.14`, `${r} × ${r} × 3.14 ＝ ${r * r} × 3.14 ＝ ${fmtNum(ans, 2)}（平方公分）`],
        exp: `圓面積 ＝ ${r} × ${r} × 3.14 ＝ ${fmtNum(ans, 2)} 平方公分。`
      });
    }
    if (mode === 1) {
      const r = randInt(3, 30);
      const d = r * 2;
      const ans = cleanNum(r * r * 3.14, 2);
      return fromNumericProblem(qType, {
        stem: `一個圓形盤子的「直徑」是 ${d} 公分，圓周率以 3.14 計算，它的面積是多少平方公分？`,
        ansNum: ans,
        ansUnit: '平方公分',
        digits: 2,
        distractors: [cleanNum(d * d * 3.14, 2), cleanNum(d * 3.14, 2), cleanNum(ans + 3.14, 2)],
        steps: [`先求半徑：${d} ÷ 2 ＝ ${r}（公分）`, `圓面積 ＝ ${r} × ${r} × 3.14 ＝ ${fmtNum(ans, 2)}（平方公分）`],
        exp: `半徑為 ${r} 公分，圓面積為 ${fmtNum(ans, 2)} 平方公分。`
      });
    }
    if (mode === 2) {
      const den = pick([2, 4, 8]);
      const r = randInt(2, 20) * 2;
      const ans = cleanNum((r * r * 3.14) / den, 2);
      return fromNumericProblem(qType, {
        stem: `一個半徑 ${r} 公分的 1/${den} 圓扇形，它的面積是多少平方公分？（圓周率以 3.14 計）`,
        ansNum: ans,
        ansUnit: '平方公分',
        digits: 2,
        distractors: [cleanNum(r * r * 3.14, 2), cleanNum((r * 2 * 3.14) / den, 2), cleanNum(ans + 3.14, 2)],
        steps: [`先算整圓面積：${r} × ${r} × 3.14 ＝ ${fmtNum(r * r * 3.14, 2)} 平方公分`, `乘以 1/${den}：${fmtNum(r * r * 3.14, 2)} ÷ ${den} ＝ ${fmtNum(ans, 2)}（平方公分）`],
        exp: `扇形面積為 ${fmtNum(ans, 2)} 平方公分。`
      });
    }
    // 圓環面積（大圓減小圓）
    const rSmall = randInt(2, 12);
    const rBig = rSmall + randInt(2, 10);
    const ans = cleanNum((rBig * rBig - rSmall * rSmall) * 3.14, 2);
    return fromNumericProblem(qType, {
      stem: `一個同心圓環，外圓半徑 ${rBig} 公分、內圓半徑 ${rSmall} 公分，請問圓環面積是多少平方公分？（圓周率以 3.14 計）`,
      ansNum: ans,
      ansUnit: '平方公分',
      digits: 2,
      distractors: [cleanNum((rBig - rSmall) * (rBig - rSmall) * 3.14, 2), cleanNum(rBig * rBig * 3.14, 2), cleanNum(ans + 3.14, 2)],
      steps: [`圓環面積 ＝ 大圓面積 － 小圓面積 ＝ (${rBig}×${rBig} － ${rSmall}×${rSmall}) × 3.14`, `＝ ${rBig * rBig - rSmall * rSmall} × 3.14 ＝ ${fmtNum(ans, 2)}（平方公分）`],
      exp: `圓環面積為 ${fmtNum(ans, 2)} 平方公分。`
    });
  };

  TOPIC_GENERATORS.g6_scale_map = function (qType) {
    const scale = pick([200, 500, 1000, 2000, 2500, 4000, 5000, 10000, 20000, 25000, 50000]);
    const mapCm = randInt(2, 24);
    const realM = cleanNum((mapCm * scale) / 100, 1);
    const askReal = Math.random() < 0.65;
    if (askReal) {
      return fromNumericProblem(qType, {
        stem: `在比例尺 1 ： ${scale} 的地圖上，兩地相距 ${mapCm} 公分，請問實際距離是多少公尺？`,
        ansNum: realM,
        ansUnit: '公尺',
        distractors: [mapCm * scale, cleanNum(realM / 10, 1), cleanNum(realM * 10, 1)],
        steps: [`實際公分數 ＝ ${mapCm} × ${scale} ＝ ${mapCm * scale} 公分`, `換算成公尺（除以 100）：${mapCm * scale} ÷ 100 ＝ ${fmtNum(realM, 1)}（公尺）`],
        exp: `實際距離為 ${fmtNum(realM, 1)} 公尺。`
      });
    }
    return fromNumericProblem(qType, {
      stem: `在比例尺 1 ： ${scale} 的地圖上，兩地實際距離是 ${fmtNum(realM, 1)} 公尺，在地圖上應畫成幾公分？`,
      ansNum: mapCm,
      ansUnit: '公分',
      distractors: [mapCm + 2, Math.max(1, mapCm - 1), mapCm * 10],
      steps: [`先換算成公分：${fmtNum(realM, 1)} × 100 ＝ ${mapCm * scale} 公分`, `除以比例尺倍數：${mapCm * scale} ÷ ${scale} ＝ ${mapCm}（公分）`],
      exp: `地圖上應畫成 ${mapCm} 公分。`
    });
  };

  TOPIC_GENERATORS.g6_speed_basic = function (qType) {
    const speed = randInt(35, 95);
    const hrs = randInt(2, 7);
    const dist = speed * hrs;
    const askSpeed = Math.random() < 0.5;
    if (askSpeed) {
      return fromNumericProblem(qType, {
        stem: `汽車行駛 ${dist} 公里一共花了 ${hrs} 小時，這輛汽車的平均時速是多少公里？`,
        ansNum: speed,
        ansUnit: '公里/時',
        distractors: [speed + 5, speed - 5, dist * hrs],
        steps: [`速率 ＝ 距離 ÷ 時間`, `${dist} ÷ ${hrs} ＝ ${speed}（公里/時）`],
        exp: `時速為 ${speed} 公里/時。`
      });
    }
    return fromNumericProblem(qType, {
      stem: `火車以每小時 ${speed} 公里的速率行駛了 ${hrs} 小時，一共行駛了多少公里？`,
      ansNum: dist,
      ansUnit: '公里',
      distractors: [dist + speed, dist - speed, speed + hrs],
      steps: [`距離 ＝ 速率 × 時間`, `${speed} × ${hrs} ＝ ${dist}（公里）`],
      exp: `共行駛 ${dist} 公里。`
    });
  };

  TOPIC_GENERATORS.g6_pattern_rule = function (qType) {
    const trees = randInt(12, 48);
    const gap = randInt(4, 15);
    const dist = (trees - 1) * gap;
    return fromNumericProblem(qType, {
      stem: `道路一旁從起點到終點共種了 ${trees} 棵樹（兩端都種），相鄰兩棵樹間隔 ${gap} 公尺，這條道路全長多少公尺？`,
      ansNum: dist,
      ansUnit: '公尺',
      distractors: [trees * gap, (trees + 1) * gap, dist + gap],
      steps: [`兩端都種時，間隔數 ＝ 棵數 － 1 ＝ ${trees} － 1 ＝ ${trees - 1}`, `全長 ＝ ${gap} × ${trees - 1} ＝ ${dist}（公尺）`],
      exp: `間隔數為 ${trees - 1}，全長 ＝ ${dist} 公尺。`
    });
  };

  /* -------------------- 六年級下學期 (g6_s2) -------------------- */
  TOPIC_GENERATORS.g6_frac_dec_mix = function (qType) {
    const d = pick([2, 4, 5, 8]);
    const n = randInt(1, d * 2 - 1);
    const fracVal = n / d;
    const dec = randInt(12, 68) / 10;
    const isAdd = Math.random() < 0.6;
    const big = Math.max(fracVal, dec);
    const small = Math.min(fracVal, dec);
    const ans = cleanNum(isAdd ? fracVal + dec : big - small, 3);
    const stem = isAdd
      ? `分數與小數混合計算：${n}/${d} ＋ ${fmtNum(dec, 1)} ＝？（請以小數作答）`
      : `分數與小數混合計算：${fracVal >= dec ? `${n}/${d} － ${fmtNum(dec, 1)}` : `${fmtNum(dec, 1)} － ${n}/${d}`} ＝？（請以小數作答）`;
    return fromNumericProblem(qType, {
      stem,
      ansNum: ans,
      digits: 3,
      distractors: [cleanNum(ans + 0.25, 3), cleanNum(ans + 0.5, 3), cleanNum(Math.abs(ans - 0.2), 3)],
      steps: [`先把分數化為小數：${n}/${d} ＝ ${fmtNum(fracVal, 3)}`, `進行加減運算得 ${fmtNum(ans, 3)}`],
      exp: `化為小數計算得 ${fmtNum(ans, 3)}。`
    });
  };

  TOPIC_GENERATORS.g6_prism_cylinder_vol = function (qType) {
    const mode = randInt(0, 1);
    if (mode === 0) {
      const r = randInt(2, 12);
      const h = randInt(4, 20);
      const ans = cleanNum(r * r * 3.14 * h, 2);
      return fromNumericProblem(qType, {
        stem: `一個圓柱體罐頭的底面半徑是 ${r} 公分、柱高是 ${h} 公分（圓周率以 3.14 計），體積是多少立方公分？`,
        ansNum: ans,
        ansUnit: '立方公分',
        digits: 2,
        distractors: [cleanNum(r * 2 * 3.14 * h, 2), cleanNum(r * r * 3.14, 2), cleanNum(ans + 3.14, 2)],
        steps: [`底面積 ＝ ${r} × ${r} × 3.14 ＝ ${fmtNum(r * r * 3.14, 2)}（平方公分）`, `圓柱體積 ＝ 底面積 × 柱高 ＝ ${fmtNum(r * r * 3.14, 2)} × ${h} ＝ ${fmtNum(ans, 2)}（立方公分）`],
        exp: `圓柱體積為 ${fmtNum(ans, 2)} 立方公分。`
      });
    }
    const baseArea = randInt(18, 95);
    const h = randInt(5, 24);
    const ans = baseArea * h;
    return fromNumericProblem(qType, {
      stem: `一個角柱的底面積是 ${baseArea} 平方公分、柱高是 ${h} 公分，這個角柱的體積是多少立方公分？`,
      ansNum: ans,
      ansUnit: '立方公分',
      distractors: [baseArea * h / 2, baseArea + h, ans + baseArea],
      steps: [`柱體體積 ＝ 底面積 × 柱高`, `${baseArea} × ${h} ＝ ${ans}（立方公分）`],
      exp: `角柱體積 ＝ ${baseArea} × ${h} ＝ ${ans} 立方公分。`
    });
  };

  TOPIC_GENERATORS.g6_base_compare = function (qType) {
    const base = randInt(25, 160);
    const ratio = randInt(12, 35) / 10;
    const isSum = Math.random() < 0.5;
    const ans = cleanNum(isSum ? base * (1 + ratio) : base * (ratio - 1), 2);
    return fromNumericProblem(qType, {
      stem: `哥哥有 ${base} 元，妹妹的錢是哥哥的 ${fmtNum(ratio, 1)} 倍，請問兩人${isSum ? '合起來共有' : '相差'}多少元？`,
      ansNum: ans,
      ansUnit: '元',
      digits: 2,
      distractors: [cleanNum(base * ratio, 2), cleanNum(ans + base, 2), cleanNum(Math.abs(ans - 10), 2)],
      steps: [`以哥哥為基準量 1，妹妹是 ${fmtNum(ratio, 1)}`, `${isSum ? '母子和' : '母子差'} ＝ ${base} × (${isSum ? `1 ＋ ${fmtNum(ratio, 1)}` : `${fmtNum(ratio, 1)} － 1`}) ＝ ${fmtNum(ans, 2)}（元）`],
      exp: `答案為 ${fmtNum(ans, 2)} 元。`
    });
  };

  TOPIC_GENERATORS.g6_solve_problems = function (qType) {
    const mode = randInt(0, 1);
    if (mode === 0) {
      const chickens = randInt(4, 22);
      const rabbits = randInt(3, 18);
      const heads = chickens + rabbits;
      const legs = chickens * 2 + rabbits * 4;
      return fromNumericProblem(qType, {
        stem: `籠子裡有雞和兔子共 ${heads} 隻，數一數牠們共有 ${legs} 隻腳，請問籠子裡有幾隻「兔子」？`,
        ansNum: rabbits,
        ansUnit: '隻',
        distractors: [chickens, rabbits + 2, Math.max(1, rabbits - 2)],
        steps: [`假設 ${heads} 隻全是雞，共有 ${heads} × 2 ＝ ${heads * 2} 隻腳`, `多出的腳數：${legs} － ${heads * 2} ＝ ${legs - heads * 2} 隻`, `每換成 1 隻兔子會多 2 隻腳，兔子數 ＝ ${legs - heads * 2} ÷ 2 ＝ ${rabbits}（隻）`],
        exp: `雞兔問題求得兔子有 ${rabbits} 隻（雞有 ${chickens} 隻）。`
      });
    }
    const child = randInt(7, 14);
    const diff = randInt(24, 38);
    const parent = child + diff;
    const years = randInt(3, 15);
    const ans = parent + years;
    return fromNumericProblem(qType, {
      stem: `今年小安 ${child} 歲，爸爸比小安大 ${diff} 歲，請問 ${years} 年後爸爸是幾歲？`,
      ansNum: ans,
      ansUnit: '歲',
      distractors: [parent, child + years, ans + years],
      steps: [`爸爸今年年齡 ＝ ${child} ＋ ${diff} ＝ ${parent}（歲）`, `${years} 年後爸爸 ＝ ${parent} ＋ ${years} ＝ ${ans}（歲）`],
      exp: `${years} 年後爸爸是 ${ans} 歲。`
    });
  };

  TOPIC_GENERATORS.g6_pie_chart = function (qType) {
    const total = randInt(2, 24) * 100;
    const pct = pick([10, 12, 15, 16, 20, 24, 25, 28, 30, 32, 35, 36, 40, 44, 45, 48, 50, 55, 60, 65, 70, 75]);
    const topic = pick(['喜歡閱讀', '喜歡打球', '喜歡繪畫', '喜歡聽音樂', '喜歡科學實驗', '搭校車上學']);
    const ans = (total * pct) / 100;
    return fromNumericProblem(qType, {
      stem: `全校共有 ${total} 位學生，在圓形百分圖中，${topic}的人數占 ${pct}%，請問${topic}的學生有多少人？`,
      ansNum: ans,
      ansUnit: '人',
      distractors: [total - ans, pct, ans + 20],
      steps: [`總人數乘以所占百分率`, `${total} × ${pct}% ＝ ${ans}（人）`],
      exp: `${total} × ${pct}% ＝ ${ans} 人。`
    });
  };

  TOPIC_GENERATORS.g6_speed_adv = function (qType) {
    const v1 = randInt(40, 75);
    const v2 = randInt(45, 85);
    const hrs = randInt(2, 6);
    const dist = (v1 + v2) * hrs;
    return fromNumericProblem(qType, {
      stem: `甲、乙兩地相距 ${dist} 公里，甲車時速 ${v1} 公里、乙車時速 ${v2} 公里，兩車同時從兩地相向而行，幾小時後會相遇？`,
      ansNum: hrs,
      ansUnit: '小時',
      distractors: [hrs + 1, Math.max(1, hrs - 1), hrs + 2],
      steps: [`相向而行每小時共同縮短距離：${v1} ＋ ${v2} ＝ ${v1 + v2}（公里）`, `相遇時間 ＝ ${dist} ÷ ${v1 + v2} ＝ ${hrs}（小時）`],
      exp: `兩車於 ${hrs} 小時後相遇。`
    });
  };

  /* ==================== 品質驗證防呆 ==================== */
  function hasBadValue(val) {
    if (typeof val === 'number') return !Number.isFinite(val);
    if (typeof val === 'string') return val.includes('NaN') || val.includes('Infinity') || val.includes('undefined');
    if (Array.isArray(val)) return val.some(hasBadValue);
    if (val && typeof val === 'object') return Object.values(val).some(hasBadValue);
    return false;
  }

  function validateQuestion(q) {
    if (!q || !q.q || !q.exp || hasBadValue(q)) return false;
    if (q.type === 'tf') return typeof q.ans === 'boolean';
    if (q.type === 'single') {
      if (!Array.isArray(q.options) || q.options.length !== 4) return false;
      const set = new Set(q.options.map((o) => String(o).replace(/\s+/g, '')));
      return set.size === 4 && typeof q.ans === 'number' && q.ans >= 0 && q.ans < 4;
    }
    if (q.type === 'fill') {
      return Array.isArray(q.blanks) && q.blanks.length >= 1 && q.blanks.every((b) => Array.isArray(b.accept) && b.accept.length >= 1);
    }
    if (q.type === 'math_work') {
      return Array.isArray(q.ans) && q.ans.length >= 1 && Array.isArray(q.steps) && q.steps.length >= 2;
    }
    return false;
  }

  /* ==================== 題型配額計算與主生成入口 ==================== */
  function computeRemainingQuotas(targetTotal, existingQuestions) {
    const existingCounts = { tf: 0, single: 0, fill: 0, math_work: 0 };
    (existingQuestions || []).forEach((q) => {
      if (q && existingCounts[q.type] !== undefined) {
        existingCounts[q.type] += 1;
      }
    });

    const scale = targetTotal / 100;
    const desired = {
      tf: Math.round(TARGET_RATIO.tf * scale),
      single: Math.round(TARGET_RATIO.single * scale),
      fill: Math.round(TARGET_RATIO.fill * scale),
      math_work: Math.round(TARGET_RATIO.math_work * scale)
    };
    // 確保加總嚴格等於 targetTotal
    const diffTotal = targetTotal - (desired.tf + desired.single + desired.fill + desired.math_work);
    desired.math_work += diffTotal;

    const quotas = {
      tf: Math.max(0, desired.tf - existingCounts.tf),
      single: Math.max(0, desired.single - existingCounts.single),
      fill: Math.max(0, desired.fill - existingCounts.fill),
      math_work: Math.max(0, desired.math_work - existingCounts.math_work)
    };

    const needTotal = Math.max(0, targetTotal - (existingQuestions ? existingQuestions.length : 0));
    const order = ['math_work', 'single', 'fill', 'tf'];
    let curSum = quotas.tf + quotas.single + quotas.fill + quotas.math_work;
    let idx = 0;
    while (curSum < needTotal) {
      quotas[order[idx % order.length]] += 1;
      curSum += 1;
      idx += 1;
    }
    while (curSum > needTotal) {
      const k = order[idx % order.length];
      if (quotas[k] > 0) {
        quotas[k] -= 1;
        curSum -= 1;
      }
      idx += 1;
      if (idx > 200) break;
    }

    return quotas;
  }

  function localNormalizeStem(text) {
    return String(text == null ? '' : text)
      .replace(/\u3000/g, ' ')
      .replace(/[\uFF01-\uFF5E]/g, (ch) => String.fromCharCode(ch.charCodeAt(0) - 0xfee0))
      .replace(/\s+/g, '')
      .replace(/[，。！？、；：（）()「」『』【】《》〈〉—…‧·.,!?;:'"＂＇]/g, '')
      .toLowerCase();
  }

  function generate(ctx) {
    const grade = Number(ctx.grade) || 5;
    const semester = Number(ctx.semester) || 1;
    const publisher = ctx.publisher || 'kangxuan';
    const units = Array.isArray(ctx.units) && ctx.units.length > 0 ? ctx.units : [];
    const targetTotal = Number(ctx.targetTotal) || 100;
    const existingQuestions = Array.isArray(ctx.existingQuestions) ? ctx.existingQuestions : [];
    const normStemFn = typeof ctx.normalizeStem === 'function' ? ctx.normalizeStem : localNormalizeStem;
    const computeFp = typeof ctx.computeFingerprint === 'function'
      ? ctx.computeFingerprint
      : (q) => `${q.type}|${normStemFn(q.q)}`;
    const computePaperFp = typeof ctx.computePaperFingerprint === 'function'
      ? ctx.computePaperFingerprint
      : (q) => `${q.type}|${normStemFn(q.q)}`;

    const excludeSet = new Set();
    [ctx.seenHashes, ctx.excludeHashes].forEach((src) => {
      if (src instanceof Set) {
        src.forEach((v) => excludeSet.add(v));
      } else if (Array.isArray(src)) {
        src.forEach((v) => excludeSet.add(v));
      }
    });

    // 複製本卷題幹與指紋集合（絕不直接修改傳入的 ctx 集合，避免調度器二次過濾誤刪）
    const localStemSet = new Set();
    if (ctx.paperStemSet instanceof Set) {
      ctx.paperStemSet.forEach((s) => localStemSet.add(s));
    }
    const localPaperFpSet = new Set();
    if (ctx.paperFingerprints instanceof Set) {
      ctx.paperFingerprints.forEach((fp) => localPaperFpSet.add(fp));
    }
    const localFpSet = new Set();
    existingQuestions.forEach((q) => {
      if (!q) return;
      if (q.q) localStemSet.add(normStemFn(q.q));
      localPaperFpSet.add(computePaperFp(q));
      localFpSet.add(computeFp(q));
    });

    if (units.length === 0) return [];

    const quotas = computeRemainingQuotas(targetTotal, existingQuestions);
    const typeQueue = [];
    const allMathTypes = ['tf', 'single', 'fill', 'math_work'];
    allMathTypes.forEach((t) => {
      for (let i = 0; i < quotas[t]; i++) typeQueue.push(t);
    });

    const pubAbbr = PUB_ABBR[publisher] || 'kx';
    const batchStamp = Date.now().toString(36).slice(-5) + Math.floor(Math.random() * 1296).toString(36);
    const results = [];

    function makeQuestion(raw, unitObj, idx) {
      return Object.assign({}, raw, {
        id: `g${grade}_s${semester}_ma_${pubAbbr}_d${batchStamp}_${String(idx + 1).padStart(3, '0')}`,
        grade,
        semester,
        subject: 'math',
        publisher,
        unitId: unitObj.id,
        examPeriod: unitObj.period || 'midterm',
        unit: unitObj.label,
        points: 1,
        isDynamic: true
      });
    }

    function tryGenerateForType(qType, unitObj, topicKeys, idx, maxAttempts, avoidHistory) {
      for (let attempt = 0; attempt < maxAttempts; attempt++) {
        const tKey = topicKeys[(idx + attempt) % topicKeys.length];
        const genFn = TOPIC_GENERATORS[tKey] || TOPIC_GENERATORS.g5_int_four_ops;
        const raw = genFn(qType);
        if (!validateQuestion(raw)) continue;

        const q = makeQuestion(raw, unitObj, idx);
        const fp = computeFp(q);
        const paperFp = computePaperFp(q);
        const normStem = normStemFn(q.q);

        if (localFpSet.has(fp) || localPaperFpSet.has(paperFp) || localStemSet.has(normStem)) {
          continue;
        }
        if (avoidHistory && excludeSet.has(fp)) {
          continue;
        }
        localFpSet.add(fp);
        localPaperFpSet.add(paperFp);
        localStemSet.add(normStem);
        return q;
      }
      return null;
    }

    // 均勻輪巡所有勾選的單元，確保不論選 1 個或多個單元皆均衡涵蓋
    for (let idx = 0; idx < typeQueue.length; idx++) {
      const qType = typeQueue[idx];
      const unitObj = units[idx % units.length];
      const topicKeys = Array.isArray(unitObj.topicKeys) && unitObj.topicKeys.length > 0
        ? unitObj.topicKeys
        : ['g5_int_four_ops'];

      // 第一輪：嚴格避開歷史 seenHashes 與本卷重複
      let accepted = tryGenerateForType(qType, unitObj, topicKeys, idx, 55, true);

      // 第二輪：若歷史紀錄已抽盡，僅避開本卷內指紋與題幹重複
      if (!accepted) {
        accepted = tryGenerateForType(qType, unitObj, topicKeys, idx, 90, false);
      }

      // 第三輪：若該題型在單一單元參數空間觸頂，自動從同單元其他題型補足（嚴禁重複與無窮迴圈）
      if (!accepted) {
        for (let tIdx = 0; tIdx < allMathTypes.length && !accepted; tIdx++) {
          const altType = allMathTypes[tIdx];
          if (altType === qType) continue;
          accepted = tryGenerateForType(altType, unitObj, topicKeys, idx, 40, false);
        }
      }

      if (accepted) {
        results.push(accepted);
      }
    }

    return results;
  }

  global.GEN_SUBJECTS.math = {
    subject: 'math',
    targetRatio: TARGET_RATIO,
    supportedTopics: Object.keys(TOPIC_GENERATORS),
    generate
  };
})(window);
