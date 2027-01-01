/* 五年級上學期 數學（翰林版）版本切換對照示範卷（5 題，嚴格對齊五上單元且題目與康軒版完全獨立） */
(function (global) {
  'use strict';
  global.EXAM_BANK = global.EXAM_BANK || {};
  global.EXAM_BANK.g5_s1_math_hanlin = [
    {
      id: 'g5_s1_ma_hl_001',
      grade: 5,
      semester: 1,
      subject: 'math',
      publisher: 'hanlin',
      unitId: 'u1',
      examPeriod: 'midterm',
      unit: '第 1 單元 折線圖',
      type: 'single',
      q: '【翰林五上數學對照卷】氣象站記錄某城市一週內每日中午的氣溫變化，若想要清楚看出氣溫「上升或下降的趨勢」，使用哪一種統計圖最適合？',
      options: [
        '長條圖',
        '折線圖',
        '圖畫統計表',
        '點數紀錄表'
      ],
      ans: 1,
      exp: '折線圖透過線段傾斜方向與陡緩，最適合呈現資料隨時間推移的增減變化趨勢（翰林五上第一單元重點）。',
      points: 20
    },
    {
      id: 'g5_s1_ma_hl_002',
      grade: 5,
      semester: 1,
      subject: 'math',
      publisher: 'hanlin',
      unitId: 'u2',
      examPeriod: 'midterm',
      unit: '第 2 單元 倍數與因數',
      type: 'tf',
      q: '【翰林五上數學對照卷】任何一個大於 0 的整數，它最小的因數都是 1，最大的因數都是它自己本身。',
      ans: true,
      exp: '任意正整數 N 都能被 1 與 N 整除，且沒有比 1 小或比 N 大的正因數，敘述正確。',
      points: 20
    },
    {
      id: 'g5_s1_ma_hl_003',
      grade: 5,
      semester: 1,
      subject: 'math',
      publisher: 'hanlin',
      unitId: 'u7',
      examPeriod: 'final',
      unit: '第 7 單元 擴分、約分和異分母分數加減',
      type: 'fill',
      q: '【翰林五上數學對照卷】一瓶果汁有 5/6 公升，喝掉 1/4 公升後，瓶子裡還剩下多少公升？（請以最簡分數作答，例如 7/12）',
      blanks: [
        { label: '剩下的果汁（公升）', placeholder: '例如：7/12', accept: ['7/12'] }
      ],
      exp: '通分為分母 12：5/6 ＝ 10/12，1/4 ＝ 3/12，相減得 10/12 － 3/12 ＝ 7/12（公升）。',
      points: 20
    },
    {
      id: 'g5_s1_ma_hl_004',
      grade: 5,
      semester: 1,
      subject: 'math',
      publisher: 'hanlin',
      unitId: 'u8',
      examPeriod: 'final',
      unit: '第 8 單元 面積',
      type: 'math_work',
      q: '【翰林五上數學對照卷・計算題】有一個三角形造型指示牌，底邊長 26 公分、對應的高是 15 公分。請在畫布寫出算式並計算這個三角形的面積是多少平方公分？',
      ans: ['195'],
      ansUnit: '平方公分',
      steps: [
        '三角形面積公式 ＝ 底 × 高 ÷ 2',
        '代入數值：26 × 15 ÷ 2',
        '先算 26 ÷ 2 ＝ 13，再算 13 × 15 ＝ 195',
        '答：195 平方公分'
      ],
      exp: '三角形面積 ＝ 底 × 高 ÷ 2 ＝ 26 × 15 ÷ 2 ＝ 195（平方公分）。',
      points: 20
    },
    {
      id: 'g5_s1_ma_hl_005',
      grade: 5,
      semester: 1,
      subject: 'math',
      publisher: 'hanlin',
      unitId: 'u4',
      examPeriod: 'midterm',
      unit: '第 4 單元 公倍數與公因數',
      type: 'math_work',
      q: '【翰林五上數學對照卷・應用題】園遊會準備了 30 個鳳梨酥和 45 顆手工餅乾，想要平分裝進禮袋裡，且每袋的鳳梨酥數量一樣多、餅乾數量也一樣多、剛好分完不剩下。請問最多可以裝成幾袋？',
      ans: ['15'],
      ansUnit: '袋',
      steps: [
        '袋數必須同時整除 30 與 45，求「最多」即求 30 和 45 的最大公因數',
        '30 的因數：1, 2, 3, 5, 6, 10, 15, 30',
        '45 的因數：1, 3, 5, 9, 15, 45',
        '最大公因數為 15，答：最多可以裝成 15 袋（每袋有 2 個鳳梨酥與 3 顆餅乾）'
      ],
      exp: '平分且無剩餘的最大份數即最大公因數，(30, 45) ＝ 15，故最多裝成 15 袋。',
      points: 20
    }
  ];
})(window);
