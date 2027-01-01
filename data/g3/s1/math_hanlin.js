/* 三年級上學期 數學（翰林版）108 課綱多元題型示範卷（10 題，嚴格對齊三上單元） */
(function (global) {
  'use strict';
  global.EXAM_BANK = global.EXAM_BANK || {};
  global.EXAM_BANK.g3_s1_math_hanlin = [
    {
      id: 'g3_s1_ma_hl_001',
      grade: 3,
      semester: 1,
      subject: 'math',
      publisher: 'hanlin',
      unitId: 'u1',
      examPeriod: 'midterm',
      unit: '第 1 單元 10000 以內的數',
      type: 'single',
      q: '【翰林三上數學】由 5 個千、0 個百、8 個十和 3 個一合起來的數，讀作什麼？',
      options: [
        '五千八百零三',
        '五千零八十三',
        '五千八十三',
        '五百八十三'
      ],
      ans: 1,
      exp: '5000 ＋ 80 ＋ 3 ＝ 5083，百位是 0 須讀出「零」，故讀作「五千零八十三」。',
      points: 10
    },
    {
      id: 'g3_s1_ma_hl_002',
      grade: 3,
      semester: 1,
      subject: 'math',
      publisher: 'hanlin',
      unitId: 'u3',
      examPeriod: 'midterm',
      unit: '第 3 單元 毫米',
      type: 'single',
      q: '一支全新的彩色筆長 16 公分，也可以說是多少毫米？',
      options: [
        '16 毫米',
        '106 毫米',
        '160 毫米',
        '1600 毫米'
      ],
      ans: 2,
      exp: '1 公分 ＝ 10 毫米，所以 16 公分 ＝ 160 毫米。',
      points: 10
    },
    {
      id: 'g3_s1_ma_hl_003',
      grade: 3,
      semester: 1,
      subject: 'math',
      publisher: 'hanlin',
      unitId: 'u5',
      examPeriod: 'midterm',
      unit: '第 5 單元 角',
      type: 'tf',
      q: '角的大小和角的兩條邊畫得有多長沒有關係，只和兩條邊張開的程度有關。',
      ans: true,
      exp: '將角的兩條邊延長或縮短，張開幅度不變，角的大小就不會改變，敘述正確。',
      points: 10
    },
    {
      id: 'g3_s1_ma_hl_004',
      grade: 3,
      semester: 1,
      subject: 'math',
      publisher: 'hanlin',
      unitId: 'u8',
      examPeriod: 'final',
      unit: '第 8 單元 分數與圓',
      type: 'multi',
      q: '關於三年級學過的平面圖形特徵，下列哪些敘述是「正確」的？（複選）',
      options: [
        '正方形的四條邊一樣長，且四個角都是直角。',
        '把一個圓平分成 4 份，其中的 1 份是 1/4 個圓。',
        '長方形的四條邊一定全部都一樣長。',
        '一個圓的直徑長度是半徑長度的 2 倍。'
      ],
      ans: [0, 1, 3],
      exp: '長方形是兩組對邊分別等長，四條邊不一定全相等，故 C 錯誤；A、B、D 皆正確。',
      points: 10
    },
    {
      id: 'g3_s1_ma_hl_005',
      grade: 3,
      semester: 1,
      subject: 'math',
      publisher: 'hanlin',
      unitId: 'u9',
      examPeriod: 'final',
      unit: '第 9 單元 公斤與公克',
      type: 'fill',
      q: '請完成下列重量單位換算：\n1. 3 公斤 250 公克 ＝（　　）公克\n2. 4080 公克 ＝（　　）公斤 80 公克',
      blanks: [
        { label: '1. 總共多少公克', placeholder: '輸入數字', accept: ['3250'] },
        { label: '2. 幾公斤', placeholder: '輸入數字', accept: ['4'] }
      ],
      exp: '1 公斤 ＝ 1000 公克，故 3 公斤 250 公克 ＝ 3250 公克；4080 公克 ＝ 4 公斤 80 公克。',
      points: 10
    },
    {
      id: 'g3_s1_ma_hl_006',
      grade: 3,
      semester: 1,
      subject: 'math',
      publisher: 'hanlin',
      unitId: 'u7',
      examPeriod: 'final',
      unit: '第 7 單元 找規律與周長',
      type: 'fill',
      q: '一張長方形書籤的長是 15 公分、寬是 6 公分。請問這張長方形書籤的周長是多少公分？',
      blanks: [
        { label: '書籤的周長（公分）', placeholder: '輸入數字', accept: ['42'] }
      ],
      exp: '長方形周長 ＝ (長 ＋ 寬) × 2 ＝ (15 ＋ 6) × 2 ＝ 21 × 2 ＝ 42（公分）。',
      points: 10
    },
    {
      id: 'g3_s1_ma_hl_007',
      grade: 3,
      semester: 1,
      subject: 'math',
      publisher: 'hanlin',
      unitId: 'u4',
      examPeriod: 'midterm',
      unit: '第 4 單元 乘法',
      type: 'math_work',
      q: '【計算題】請在畫布寫出直式計算過程，並填入最終答案：\n246 × 4 ＝ ？',
      ans: ['984'],
      ansUnit: '',
      steps: [
        '個位：6 × 4 ＝ 24（寫 4 進 2）',
        '十位：4 × 4 ＝ 16，加進位 2 得 18（寫 8 進 1）',
        '百位：2 × 4 ＝ 8，加進位 1 得 9',
        '結果為 984'
      ],
      exp: '由個位算起並確實記下進位數：246 × 4 ＝ 984。',
      points: 10
    },
    {
      id: 'g3_s1_ma_hl_008',
      grade: 3,
      semester: 1,
      subject: 'math',
      publisher: 'hanlin',
      unitId: 'u2',
      examPeriod: 'midterm',
      unit: '第 2 單元 四位數的加減',
      type: 'math_work',
      q: '【計算題】請寫出直式退位減法算式，並算出最終答案：\n4025 － 1678 ＝ ？',
      ans: ['2347'],
      ansUnit: '',
      steps: [
        '個位 5 不夠減 8，向十位借 1：15 － 8 ＝ 7',
        '十位剩 1 不夠減 7，向千位透過百位連續退位：11 － 7 ＝ 4',
        '百位為 9：9 － 6 ＝ 3',
        '千位為 3：3 － 1 ＝ 2，答：2347'
      ],
      exp: '可反向驗算：2347 ＋ 1678 ＝ 4025，確認計算正確。',
      points: 10
    },
    {
      id: 'g3_s1_ma_hl_009',
      grade: 3,
      semester: 1,
      subject: 'math',
      publisher: 'hanlin',
      unitId: 'u6',
      examPeriod: 'final',
      unit: '第 6 單元 除法',
      type: 'math_work',
      q: '【應用題】果農採了 75 顆蘋果，每 6 顆裝成一盒，最多可以裝滿幾盒？還剩下幾顆？（最終答案欄請填「最多可以裝滿的盒數」）',
      ans: ['12'],
      ansUnit: '盒',
      steps: [
        '列式：75 ÷ 6',
        '十位：7 ÷ 6 ＝ 1 餘 1（合個位成 15）',
        '個位：15 ÷ 6 ＝ 2 餘 3',
        '答：最多可以裝滿 12 盒，還剩下 3 顆'
      ],
      exp: '75 ÷ 6 ＝ 12 … 3，剩下的 3 顆不足一盒，所以最多裝滿 12 盒。',
      points: 10
    },
    {
      id: 'g3_s1_ma_hl_010',
      grade: 3,
      semester: 1,
      subject: 'math',
      publisher: 'hanlin',
      unitId: 'u4',
      examPeriod: 'midterm',
      unit: '第 4 單元 乘法',
      type: 'math_work',
      q: '【應用題】文具店一枝自動鉛筆賣 35 元、一個橡皮擦賣 12 元。買了 3 枝自動鉛筆和 1 個橡皮擦，付給店員 200 元，請問應該找回多少元？',
      ans: ['83'],
      ansUnit: '元',
      steps: [
        '先算 3 枝自動鉛筆：35 × 3 ＝ 105（元）',
        '加上 1 個橡皮擦共花：105 ＋ 12 ＝ 117（元）',
        '用 200 元減去花費：200 － 117 ＝ 83（元）',
        '答：應該找回 83 元'
      ],
      exp: '先算出購買總額 117 元，再由 200 元相減得找回 83 元。',
      points: 10
    }
  ];
})(window);
