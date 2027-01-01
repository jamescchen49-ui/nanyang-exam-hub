/* 五年級上學期 數學（康軒版）108 課綱多元題型示範卷（10 題，嚴格對齊五上期中 u1~u5、期末 u6~u10 不超綱） */
(function (global) {
  'use strict';
  global.EXAM_BANK = global.EXAM_BANK || {};
  global.EXAM_BANK.g5_s1_math_kangxuan = [
    {
      id: 'g5_s1_ma_kx_001',
      grade: 5,
      semester: 1,
      subject: 'math',
      publisher: 'kangxuan',
      unitId: 'u2',
      examPeriod: 'midterm',
      unit: '第 2 單元 因數與公因數',
      type: 'single',
      q: '【康軒五上數學】請問 24 和 36 的「最大公因數」是多少？',
      options: [
        '6',
        '12',
        '18',
        '72'
      ],
      ans: 1,
      exp: '24 的因數有 1, 2, 3, 4, 6, 8, 12, 24；36 的因數有 1, 2, 3, 4, 6, 9, 12, 18, 36；最大公因數為 12（72 為最小公倍數）。',
      points: 10
    },
    {
      id: 'g5_s1_ma_kx_002',
      grade: 5,
      semester: 1,
      subject: 'math',
      publisher: 'kangxuan',
      unitId: 'u6',
      examPeriod: 'final',
      unit: '第 6 單元 異分母分數的加減',
      type: 'single',
      q: '【康軒五上數學】計算 2/3 ＋ 1/4 的結果是多少？',
      options: [
        '3/7',
        '3/12',
        '11/12',
        '5/6'
      ],
      ans: 2,
      exp: '先通分為分母 12：2/3 ＝ 8/12，1/4 ＝ 3/12，相加得 8/12 ＋ 3/12 ＝ 11/12。',
      points: 10
    },
    {
      id: 'g5_s1_ma_kx_003',
      grade: 5,
      semester: 1,
      subject: 'math',
      publisher: 'kangxuan',
      unitId: 'u7',
      examPeriod: 'final',
      unit: '第 7 單元 線對稱圖形',
      type: 'tf',
      q: '在線對稱圖形中，連接兩個對稱點的線段一定會和對稱軸互相垂直，而且被對稱軸平分。',
      ans: true,
      exp: '線對稱圖形的基本性質：對稱軸是對稱點連線的垂直平分線，兩對稱點到對稱軸距離相等，敘述正確。',
      points: 10
    },
    {
      id: 'g5_s1_ma_kx_004',
      grade: 5,
      semester: 1,
      subject: 'math',
      publisher: 'kangxuan',
      unitId: 'u3',
      examPeriod: 'midterm',
      unit: '第 3 單元 倍數與公倍數',
      type: 'multi',
      q: '下列哪些數同時是「2 的倍數」也是「5 的倍數」（也就是 10 的倍數）？（複選）',
      options: [
        '130',
        '245',
        '400',
        '512',
        '680'
      ],
      ans: [0, 2, 4],
      exp: '同時為 2 與 5 的倍數，個位數字必為 0，因此 130、400、680 正確。',
      points: 10
    },
    {
      id: 'g5_s1_ma_kx_005',
      grade: 5,
      semester: 1,
      subject: 'math',
      publisher: 'kangxuan',
      unitId: 'u1',
      examPeriod: 'midterm',
      unit: '第 1 單元 小數的加減',
      type: 'fill',
      q: '請完成下列多位小數的位值與計算：\n1. 0.001 的 35 倍是多少？\n2. 4.258 ＋ 1.742 ＝（　　）',
      blanks: [
        { label: '1. 0.001 的 35 倍', placeholder: '輸入小數', accept: ['0.035'] },
        { label: '2. 4.258 ＋ 1.742', placeholder: '輸入答案', accept: ['6', '6.0', '6.000'] }
      ],
      exp: '35 個 0.001 是 0.035；4.258 ＋ 1.742 ＝ 6.000 ＝ 6。',
      points: 10
    },
    {
      id: 'g5_s1_ma_kx_006',
      grade: 5,
      semester: 1,
      subject: 'math',
      publisher: 'kangxuan',
      unitId: 'u5',
      examPeriod: 'midterm',
      unit: '第 5 單元 多邊形與扇形',
      type: 'fill',
      q: '利用「三角形內角和＝180 度」推算：\n1. 一個四邊形的四個內角合起來是多少度？\n2. 一個五邊形的五個內角合起來是多少度？',
      blanks: [
        { label: '1. 四邊形內角和（度）', placeholder: '輸入數字', accept: ['360'] },
        { label: '2. 五邊形內角和（度）', placeholder: '輸入數字', accept: ['540'] }
      ],
      exp: '四邊形可切成 2 個三角形（180 × 2 ＝ 360 度）；五邊形可切成 3 個三角形（180 × 3 ＝ 540 度）。',
      points: 10
    },
    {
      id: 'g5_s1_ma_kx_007',
      grade: 5,
      semester: 1,
      subject: 'math',
      publisher: 'kangxuan',
      unitId: 'u1',
      examPeriod: 'midterm',
      unit: '第 1 單元 小數的加減',
      type: 'math_work',
      q: '【計算題】請在畫布寫出對齊小數點的直式算式，並填入最終答案：\n8.3 － 2.475 ＝ ？',
      ans: ['5.825'],
      ansUnit: '',
      steps: [
        '將 8.3 補 0 寫成 8.300，與 2.475 對齊小數點',
        '千分位與百分位連續借位：10 － 5 ＝ 5，9 － 7 ＝ 2',
        '十分位：12 － 4 ＝ 8',
        '個位：7 － 2 ＝ 5，算得 5.825'
      ],
      exp: '小數減法可將被減數末尾補 0 方便退位：8.300 － 2.475 ＝ 5.825。',
      points: 10
    },
    {
      id: 'g5_s1_ma_kx_008',
      grade: 5,
      semester: 1,
      subject: 'math',
      publisher: 'kangxuan',
      unitId: 'u8',
      examPeriod: 'final',
      unit: '第 8 單元 整數四則運算',
      type: 'math_work',
      q: '【計算題】請運用乘法對加法的分配律簡化計算，寫出算式並求出答案：\n37 × 64 ＋ 37 × 36 ＝ ？',
      ans: ['3700'],
      ansUnit: '',
      steps: [
        '觀察兩項都有共同乘數 37，套用分配律提出 37',
        '原式 ＝ 37 × (64 ＋ 36)',
        '先算括號內：64 ＋ 36 ＝ 100',
        '再相乘：37 × 100 ＝ 3700'
      ],
      exp: '善用整數四則分配律可把複雜乘法化為 37 × 100 ＝ 3700，既快又不易錯。',
      points: 10
    },
    {
      id: 'g5_s1_ma_kx_009',
      grade: 5,
      semester: 1,
      subject: 'math',
      publisher: 'kangxuan',
      unitId: 'u9',
      examPeriod: 'final',
      unit: '第 9 單元 面積（平行四邊形／三角形／梯形）',
      type: 'math_work',
      q: '【應用題】校園裡有一塊梯形生態花圃，上底長 12 公尺、下底長 20 公尺、高是 9 公尺。請問這塊梯形花圃的面積是多少平方公尺？',
      ans: ['144'],
      ansUnit: '平方公尺',
      steps: [
        '梯形面積公式 ＝ (上底 ＋ 下底) × 高 ÷ 2',
        '代入數值：(12 ＋ 20) × 9 ÷ 2',
        '先算括號：32 × 9 ÷ 2 ＝ 16 × 9 ＝ 144',
        '答：144 平方公尺'
      ],
      exp: '梯形面積 ＝ (12 ＋ 20) × 9 ÷ 2 ＝ 32 × 9 ÷ 2 ＝ 144（平方公尺）。',
      points: 10
    },
    {
      id: 'g5_s1_ma_kx_010',
      grade: 5,
      semester: 1,
      subject: 'math',
      publisher: 'kangxuan',
      unitId: 'u3',
      examPeriod: 'midterm',
      unit: '第 3 單元 倍數與公倍數',
      type: 'math_work',
      q: '【應用題】A 路公車每 12 分鐘發車一次，B 路公車每 18 分鐘發車一次。兩路公車在上午 8 時整同時發車，請問最少經過幾分鐘後，兩路公車會再次同時發車？',
      ans: ['36'],
      ansUnit: '分鐘',
      steps: [
        '同時發車的間隔時間必須是 12 和 18 的公倍數，求「最少」即求最小公倍數',
        '12 的倍數：12, 24, 36, 48...',
        '18 的倍數：18, 36, 54...',
        '最小公倍數為 36，答：最少經過 36 分鐘（上午 8 時 36 分）'
      ],
      exp: '找 12 與 18 的最小公倍數得 36，因此 36 分鐘後兩路公車會再次同時發車。',
      points: 10
    }
  ];
})(window);
