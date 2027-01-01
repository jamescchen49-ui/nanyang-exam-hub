/* 五年級上學期 數學（康軒版）108 課綱多元題型正式題庫（100 題：期中 u1~u5 共 50 題、期末 u6~u10 共 50 題，程式驗算零錯誤） */
(function (global) {
  'use strict';
  global.EXAM_BANK = global.EXAM_BANK || {};
  global.EXAM_BANK.g5_s1_math_kangxuan = [
  {
    "id": "g5_s1_ma_kx_001",
    "grade": 5,
    "semester": 1,
    "subject": "math",
    "publisher": "kangxuan",
    "unitId": "u1",
    "examPeriod": "midterm",
    "unit": "第 1 單元 小數的加減",
    "type": "tf",
    "points": 10,
    "q": "小數 0.5 與 0.500 的數值大小完全相等，差別在於 0.500 表示計數到千分位。",
    "ans": true,
    "exp": "在小數末尾加上或去掉 0，數值大小不變，因此 0.5 ＝ 0.500，敘述正確。"
  },
  {
    "id": "g5_s1_ma_kx_002",
    "grade": 5,
    "semester": 1,
    "subject": "math",
    "publisher": "kangxuan",
    "unitId": "u1",
    "examPeriod": "midterm",
    "unit": "第 1 單元 小數的加減",
    "type": "single",
    "points": 10,
    "q": "關於多位小數「3.047」的位值敘述，下列哪一項是正確的？",
    "options": [
      "十分位數字是 4，百分位數字是 7",
      "百分位數字是 4，表示 4 個 0.01",
      "千分位數字是 7，表示 7 個 0.01",
      "3.047 讀作「三點零四十七」"
    ],
    "ans": 1,
    "exp": "3.047 的個位是 3、十分位是 0、百分位是 4（4 個 0.01）、千分位是 7（7 個 0.001），讀作「三點零四七」。"
  },
  {
    "id": "g5_s1_ma_kx_003",
    "grade": 5,
    "semester": 1,
    "subject": "math",
    "publisher": "kangxuan",
    "unitId": "u1",
    "examPeriod": "midterm",
    "unit": "第 1 單元 小數的加減",
    "type": "single",
    "points": 10,
    "q": "比較下列四個小數：2.408、2.48、2.084、2.419，哪一個數「最大」？",
    "options": [
      "2.408",
      "2.48",
      "2.084",
      "2.419"
    ],
    "ans": 1,
    "exp": "先比十分位，2.084 最小；其餘三數十分位皆為 4，再比百分位：8 ＞ 1 ＞ 0，所以 2.48 最大。"
  },
  {
    "id": "g5_s1_ma_kx_004",
    "grade": 5,
    "semester": 1,
    "subject": "math",
    "publisher": "kangxuan",
    "unitId": "u1",
    "examPeriod": "midterm",
    "unit": "第 1 單元 小數的加減",
    "type": "fill",
    "points": 10,
    "q": "請完成下列多位小數的位值與加法計算：\n1. 35 個 0.001 合起來是多少？\n2. 4.258 ＋ 1.742 ＝（　　）",
    "blanks": [
      {
        "label": "1. 35 個 0.001",
        "placeholder": "輸入小數",
        "accept": [
          "0.035"
        ]
      },
      {
        "label": "2. 4.258 ＋ 1.742",
        "placeholder": "輸入答案",
        "accept": [
          "6",
          "6.0",
          "6.000"
        ]
      }
    ],
    "exp": "35 個 0.001 是 0.035；4.258 ＋ 1.742 ＝ 6.000 ＝ 6。"
  },
  {
    "id": "g5_s1_ma_kx_005",
    "grade": 5,
    "semester": 1,
    "subject": "math",
    "publisher": "kangxuan",
    "unitId": "u1",
    "examPeriod": "midterm",
    "unit": "第 1 單元 小數的加減",
    "type": "fill",
    "points": 10,
    "q": "請在空格中填入 ＞、＜ 或 ＝（比大小）：\n1. 5.069（　　）5.07\n2. 0.320（　　）0.32",
    "blanks": [
      {
        "label": "1. 5.069 □ 5.07",
        "placeholder": "填 >、< 或 =",
        "accept": [
          "<",
          "＜"
        ]
      },
      {
        "label": "2. 0.320 □ 0.32",
        "placeholder": "填 >、< 或 =",
        "accept": [
          "=",
          "＝"
        ]
      }
    ],
    "exp": "5.07 ＝ 5.070，比較百分位 6 ＜ 7，故 5.069 ＜ 5.07；小數末尾的 0 不影響大小，故 0.320 ＝ 0.32。"
  },
  {
    "id": "g5_s1_ma_kx_006",
    "grade": 5,
    "semester": 1,
    "subject": "math",
    "publisher": "kangxuan",
    "unitId": "u1",
    "examPeriod": "midterm",
    "unit": "第 1 單元 小數的加減",
    "type": "fill",
    "points": 10,
    "q": "請完成下列單位換算（以小數表示）：\n1. 2450 公克 ＝（　　）公斤\n2. 3 公里 85 公尺 ＝（　　）公里",
    "blanks": [
      {
        "label": "1. 公斤數",
        "placeholder": "輸入小數",
        "accept": [
          "2.45",
          "2.450"
        ]
      },
      {
        "label": "2. 公里數",
        "placeholder": "輸入小數",
        "accept": [
          "3.085"
        ]
      }
    ],
    "exp": "1 公斤＝1000 公克，2450 公克＝2.45 公斤；1 公里＝1000 公尺，85 公尺＝0.085 公里，合計 3.085 公里。"
  },
  {
    "id": "g5_s1_ma_kx_007",
    "grade": 5,
    "semester": 1,
    "subject": "math",
    "publisher": "kangxuan",
    "unitId": "u1",
    "examPeriod": "midterm",
    "unit": "第 1 單元 小數的加減",
    "type": "math_work",
    "points": 10,
    "q": "【計算題】請對齊小數點列直式計算，並寫出最終答案：\n8.3 － 2.475 ＝ ？",
    "ans": [
      "5.825"
    ],
    "ansUnit": "",
    "steps": [
      "將 8.3 末尾補 0 寫成 8.300，與 2.475 對齊小數點",
      "千分位與百分位連續退位：10 － 5 ＝ 5，9 － 7 ＝ 2",
      "十分位退位：12 － 4 ＝ 8",
      "個位：7 － 2 ＝ 5，算得 5.825"
    ],
    "exp": "8.300 － 2.475 ＝ 5.825。"
  },
  {
    "id": "g5_s1_ma_kx_008",
    "grade": 5,
    "semester": 1,
    "subject": "math",
    "publisher": "kangxuan",
    "unitId": "u1",
    "examPeriod": "midterm",
    "unit": "第 1 單元 小數的加減",
    "type": "math_work",
    "points": 10,
    "q": "【計算題】請對齊小數點計算下列三位小數加法：\n12.648 ＋ 7.595 ＝ ？",
    "ans": [
      "20.243"
    ],
    "ansUnit": "",
    "steps": [
      "小數點對齊後從千分位加起：8 ＋ 5 ＝ 13（寫 3 進 1）",
      "百分位：4 ＋ 9 ＋ 1 ＝ 14（寫 4 進 1）",
      "十分位：6 ＋ 5 ＋ 1 ＝ 12（寫 2 進 1）",
      "整數部分：12 ＋ 7 ＋ 1 ＝ 20，得 20.243"
    ],
    "exp": "12.648 ＋ 7.595 ＝ 20.243。"
  },
  {
    "id": "g5_s1_ma_kx_009",
    "grade": 5,
    "semester": 1,
    "subject": "math",
    "publisher": "kangxuan",
    "unitId": "u1",
    "examPeriod": "midterm",
    "unit": "第 1 單元 小數的加減",
    "type": "math_work",
    "points": 10,
    "q": "【應用題】一條彩帶原本長 5.25 公尺，布置教室先剪掉 1.685 公尺，包裝禮物又剪掉 1.35 公尺，這條彩帶還剩下幾公尺？",
    "ans": [
      "2.215"
    ],
    "ansUnit": "公尺",
    "steps": [
      "先算總共剪掉的長度：1.685 ＋ 1.35 ＝ 3.035（公尺）",
      "再從原長減去剪掉的長度：5.250 － 3.035 ＝ 2.215（公尺）",
      "答：還剩下 2.215 公尺"
    ],
    "exp": "5.25 － (1.685 ＋ 1.35) ＝ 5.25 － 3.035 ＝ 2.215（公尺）。"
  },
  {
    "id": "g5_s1_ma_kx_010",
    "grade": 5,
    "semester": 1,
    "subject": "math",
    "publisher": "kangxuan",
    "unitId": "u1",
    "examPeriod": "midterm",
    "unit": "第 1 單元 小數的加減",
    "type": "math_work",
    "points": 10,
    "q": "【應用題】甲桶裝有 2.845 公升的果汁，乙桶裝有 3.175 公升的果汁，將兩桶倒在一起後喝掉了 0.42 公升，現在還剩下幾公升果汁？",
    "ans": [
      "5.6",
      "5.60",
      "5.600"
    ],
    "ansUnit": "公升",
    "steps": [
      "先將兩桶果汁合併：2.845 ＋ 3.175 ＝ 6.020（公升）",
      "再減去喝掉的部分：6.02 － 0.42 ＝ 5.6（公升）",
      "答：還剩下 5.6 公升"
    ],
    "exp": "2.845 ＋ 3.175 ＝ 6.02，6.02 － 0.42 ＝ 5.6（公升）。"
  },
  {
    "id": "g5_s1_ma_kx_011",
    "grade": 5,
    "semester": 1,
    "subject": "math",
    "publisher": "kangxuan",
    "unitId": "u2",
    "examPeriod": "midterm",
    "unit": "第 2 單元 因數與公因數",
    "type": "tf",
    "points": 10,
    "q": "任何一個大於 0 的整數，最小的因數都是 1，最大的因數都是它自己本身。",
    "ans": true,
    "exp": "因為任何正整數 n 都可以寫成 1 × n，所以最小因數必為 1、最大因數必為 n 本身，敘述正確。"
  },
  {
    "id": "g5_s1_ma_kx_012",
    "grade": 5,
    "semester": 1,
    "subject": "math",
    "publisher": "kangxuan",
    "unitId": "u2",
    "examPeriod": "midterm",
    "unit": "第 2 單元 因數與公因數",
    "type": "single",
    "points": 10,
    "q": "請問 24 和 36 的「最大公因數」是多少？",
    "options": [
      "6",
      "12",
      "18",
      "72"
    ],
    "ans": 1,
    "exp": "24 的因數有 1,2,3,4,6,8,12,24；36 的因數有 1,2,3,4,6,9,12,18,36，最大公因數是 12。"
  },
  {
    "id": "g5_s1_ma_kx_013",
    "grade": 5,
    "semester": 1,
    "subject": "math",
    "publisher": "kangxuan",
    "unitId": "u2",
    "examPeriod": "midterm",
    "unit": "第 2 單元 因數與公因數",
    "type": "single",
    "points": 10,
    "q": "請問整數 42 總共有幾個因數？",
    "options": [
      "6 個",
      "7 個",
      "8 個",
      "9 個"
    ],
    "ans": 2,
    "exp": "42 ＝ 1×42 ＝ 2×21 ＝ 3×14 ＝ 6×7，共有 1, 2, 3, 6, 7, 14, 21, 42，計 8 個因數。"
  },
  {
    "id": "g5_s1_ma_kx_014",
    "grade": 5,
    "semester": 1,
    "subject": "math",
    "publisher": "kangxuan",
    "unitId": "u2",
    "examPeriod": "midterm",
    "unit": "第 2 單元 因數與公因數",
    "type": "single",
    "points": 10,
    "q": "下列哪一組數字的「公因數只有 1」（最大公因數是 1）？",
    "options": [
      "14 和 21",
      "18 和 27",
      "15 和 28",
      "20 和 35"
    ],
    "ans": 2,
    "exp": "14 與 21 有公因數 7；18 與 27 有公因數 9；20 與 35 有公因數 5；唯有 15（因數 1,3,5,15）與 28（因數 1,2,4,7,14,28）的公因數只有 1。"
  },
  {
    "id": "g5_s1_ma_kx_015",
    "grade": 5,
    "semester": 1,
    "subject": "math",
    "publisher": "kangxuan",
    "unitId": "u2",
    "examPeriod": "midterm",
    "unit": "第 2 單元 因數與公因數",
    "type": "fill",
    "points": 10,
    "q": "請找出 30 和 45 的公因數相關數據：\n1. 30 和 45 共有幾個公因數？\n2. 30 和 45 的最大公因數是多少？",
    "blanks": [
      {
        "label": "1. 公因數個數",
        "placeholder": "輸入整數",
        "accept": [
          "4"
        ]
      },
      {
        "label": "2. 最大公因數",
        "placeholder": "輸入整數",
        "accept": [
          "15"
        ]
      }
    ],
    "exp": "30 與 45 的公因數有 1, 3, 5, 15，共 4 個，其中最大公因數為 15。"
  },
  {
    "id": "g5_s1_ma_kx_016",
    "grade": 5,
    "semester": 1,
    "subject": "math",
    "publisher": "kangxuan",
    "unitId": "u2",
    "examPeriod": "midterm",
    "unit": "第 2 單元 因數與公因數",
    "type": "fill",
    "points": 10,
    "q": "在 36 的所有因數當中：\n1. 比 5 大且比 20 小的因數共有幾個？\n2. 這些符合條件的因數中，最大的是哪一個數？",
    "blanks": [
      {
        "label": "1. 符合條件的個數",
        "placeholder": "輸入整數",
        "accept": [
          "4"
        ]
      },
      {
        "label": "2. 符合條件的最大數",
        "placeholder": "輸入整數",
        "accept": [
          "18"
        ]
      }
    ],
    "exp": "36 的因數為 1, 2, 3, 4, 6, 9, 12, 18, 36。介於 5 與 20 之間的有 6, 9, 12, 18 共 4 個，最大為 18。"
  },
  {
    "id": "g5_s1_ma_kx_017",
    "grade": 5,
    "semester": 1,
    "subject": "math",
    "publisher": "kangxuan",
    "unitId": "u2",
    "examPeriod": "midterm",
    "unit": "第 2 單元 因數與公因數",
    "type": "math_work",
    "points": 10,
    "q": "【應用題】老師把 48 枝鉛筆和 72 塊橡皮擦平分給班上若干位同學，剛好全部分完沒有剩下。請問最多可以分給幾位同學？",
    "ans": [
      "24"
    ],
    "ansUnit": "位",
    "steps": [
      "人數必須同時整除 48 與 72，也就是 48 和 72 的公因數",
      "求「最多」分給幾位，即求 48 和 72 的最大公因數",
      "48 的因數：1, 2, 3, 4, 6, 8, 12, 16, 24, 48；72 的因數：1, 2, 3, 4, 6, 8, 9, 12, 18, 24, 36, 72",
      "最大公因數為 24，答：最多可以分給 24 位同學"
    ],
    "exp": "48 與 72 的最大公因數為 24，每人可得 2 枝鉛筆和 3 塊橡皮擦。"
  },
  {
    "id": "g5_s1_ma_kx_018",
    "grade": 5,
    "semester": 1,
    "subject": "math",
    "publisher": "kangxuan",
    "unitId": "u2",
    "examPeriod": "midterm",
    "unit": "第 2 單元 因數與公因數",
    "type": "math_work",
    "points": 10,
    "q": "【應用題】有一張長 54 公分、寬 36 公分的長方形色紙，想要全部剪成大小相同、邊長為整數公分的最大正方形（不可有剩餘），請問剪出的正方形邊長最大是幾公分？",
    "ans": [
      "18"
    ],
    "ansUnit": "公分",
    "steps": [
      "正方形邊長必須同時整除長 54 公分與寬 36 公分，即為 54 和 36 的公因數",
      "54 的因數：1, 2, 3, 6, 9, 18, 27, 54",
      "36 的因數：1, 2, 3, 4, 6, 9, 12, 18, 36",
      "最大公因數為 18，答：最大邊長是 18 公分（共可剪出 3 × 2 ＝ 6 張）"
    ],
    "exp": "54 和 36 的最大公因數是 18，所以正方形邊長最大為 18 公分。"
  },
  {
    "id": "g5_s1_ma_kx_019",
    "grade": 5,
    "semester": 1,
    "subject": "math",
    "publisher": "kangxuan",
    "unitId": "u2",
    "examPeriod": "midterm",
    "unit": "第 2 單元 因數與公因數",
    "type": "math_work",
    "points": 10,
    "q": "【應用題】水果行老闆將 32 顆蘋果和 48 顆橘子平分裝成禮盒，每盒的蘋果數相同、橘子數也相同且剛好分完。若要裝成「最多盒」，請問「每盒」共有幾顆水果？",
    "ans": [
      "5"
    ],
    "ansUnit": "顆",
    "steps": [
      "先求最多可裝幾盒：找 32 和 48 的最大公因數，得 16 盒",
      "每盒有蘋果：32 ÷ 16 ＝ 2（顆）",
      "每盒有橘子：48 ÷ 16 ＝ 3（顆）",
      "每盒共有水果：2 ＋ 3 ＝ 5（顆）"
    ],
    "exp": "最多可裝 16 盒，每盒含 2 顆蘋果與 3 顆橘子，合計 5 顆水果。"
  },
  {
    "id": "g5_s1_ma_kx_020",
    "grade": 5,
    "semester": 1,
    "subject": "math",
    "publisher": "kangxuan",
    "unitId": "u2",
    "examPeriod": "midterm",
    "unit": "第 2 單元 因數與公因數",
    "type": "math_work",
    "points": 10,
    "q": "【應用題】兩條分別長 64 公分和 80 公分的繩子，想要剪成每段一樣長的整數公分小段且剛好剪完。若要求每段「盡可能最長」，請問這兩條繩子一共可以剪成幾段？",
    "ans": [
      "9"
    ],
    "ansUnit": "段",
    "steps": [
      "每段最長為 64 和 80 的最大公因數：16 公分",
      "64 公分繩子可剪：64 ÷ 16 ＝ 4（段）",
      "80 公分繩子可剪：80 ÷ 16 ＝ 5（段）",
      "一共可剪：4 ＋ 5 ＝ 9（段）"
    ],
    "exp": "64 與 80 的最大公因數為 16，共可剪成 4 ＋ 5 ＝ 9 段。"
  },
  {
    "id": "g5_s1_ma_kx_021",
    "grade": 5,
    "semester": 1,
    "subject": "math",
    "publisher": "kangxuan",
    "unitId": "u3",
    "examPeriod": "midterm",
    "unit": "第 3 單元 倍數與公倍數",
    "type": "tf",
    "points": 10,
    "q": "判別一個整數是不是「3 的倍數」，只要把這個數所有位數上的數字加起來，如果總和能被 3 整除，這個數就是 3 的倍數。",
    "ans": true,
    "exp": "3 的倍數判別法即為「各位數字總和是 3 的倍數」，例如 234：2＋3＋4＝9 可被 3 整除，故 234 是 3 的倍數。"
  },
  {
    "id": "g5_s1_ma_kx_022",
    "grade": 5,
    "semester": 1,
    "subject": "math",
    "publisher": "kangxuan",
    "unitId": "u3",
    "examPeriod": "midterm",
    "unit": "第 3 單元 倍數與公倍數",
    "type": "single",
    "points": 10,
    "q": "下列哪一個數「同時是 2 的倍數，也是 3 的倍數」？",
    "options": [
      "412",
      "414",
      "415",
      "418"
    ],
    "ans": 1,
    "exp": "同時為 2 與 3 的倍數必為偶數且數字和可被 3 整除：414 是偶數且 4＋1＋4＝9（3 的倍數），故選 414。"
  },
  {
    "id": "g5_s1_ma_kx_023",
    "grade": 5,
    "semester": 1,
    "subject": "math",
    "publisher": "kangxuan",
    "unitId": "u3",
    "examPeriod": "midterm",
    "unit": "第 3 單元 倍數與公倍數",
    "type": "single",
    "points": 10,
    "q": "請問 8 和 12 的「最小公倍數」是多少？",
    "options": [
      "4",
      "16",
      "24",
      "48"
    ],
    "ans": 2,
    "exp": "8 的倍數：8, 16, 24, 32...；12 的倍數：12, 24, 36...，最小公倍數是 24。"
  },
  {
    "id": "g5_s1_ma_kx_024",
    "grade": 5,
    "semester": 1,
    "subject": "math",
    "publisher": "kangxuan",
    "unitId": "u3",
    "examPeriod": "midterm",
    "unit": "第 3 單元 倍數與公倍數",
    "type": "fill",
    "points": 10,
    "q": "三位數「5□2」是 3 的倍數（□ 代表 0～9 的一個數字）：\n1. □ 裡「最小」可以填什麼數字？\n2. □ 裡「最大」可以填什麼數字？",
    "blanks": [
      {
        "label": "1. □ 最小數字",
        "placeholder": "輸入 0~9",
        "accept": [
          "2"
        ]
      },
      {
        "label": "2. □ 最大數字",
        "placeholder": "輸入 0~9",
        "accept": [
          "8"
        ]
      }
    ],
    "exp": "5 ＋ □ ＋ 2 ＝ 7 ＋ □ 必須是 3 的倍數，所以 □ 可填 2、5、8；最小是 2，最大是 8。"
  },
  {
    "id": "g5_s1_ma_kx_025",
    "grade": 5,
    "semester": 1,
    "subject": "math",
    "publisher": "kangxuan",
    "unitId": "u3",
    "examPeriod": "midterm",
    "unit": "第 3 單元 倍數與公倍數",
    "type": "fill",
    "points": 10,
    "q": "找出 1 到 100 之間，6 和 9 的公倍數：\n1. 最小公倍數是多少？\n2. 在 1～100 中，6 和 9 的公倍數共有幾個？",
    "blanks": [
      {
        "label": "1. 最小公倍數",
        "placeholder": "輸入整數",
        "accept": [
          "18"
        ]
      },
      {
        "label": "2. 1~100 中的個數",
        "placeholder": "輸入整數",
        "accept": [
          "5"
        ]
      }
    ],
    "exp": "6 與 9 的最小公倍數是 18；1～100 中 18 的倍數有 18, 36, 54, 72, 90，共 5 個。"
  },
  {
    "id": "g5_s1_ma_kx_026",
    "grade": 5,
    "semester": 1,
    "subject": "math",
    "publisher": "kangxuan",
    "unitId": "u3",
    "examPeriod": "midterm",
    "unit": "第 3 單元 倍數與公倍數",
    "type": "fill",
    "points": 10,
    "q": "關於 15 和 20 的公倍數：\n1. 最小的公倍數是多少？\n2. 第二小的公倍數是多少？",
    "blanks": [
      {
        "label": "1. 最小公倍數",
        "placeholder": "輸入整數",
        "accept": [
          "60"
        ]
      },
      {
        "label": "2. 第二小的公倍數",
        "placeholder": "輸入整數",
        "accept": [
          "120"
        ]
      }
    ],
    "exp": "15 與 20 的最小公倍數為 60，所有公倍數皆為最小公倍數的倍數，因此第二小為 60 × 2 ＝ 120。"
  },
  {
    "id": "g5_s1_ma_kx_027",
    "grade": 5,
    "semester": 1,
    "subject": "math",
    "publisher": "kangxuan",
    "unitId": "u3",
    "examPeriod": "midterm",
    "unit": "第 3 單元 倍數與公倍數",
    "type": "math_work",
    "points": 10,
    "q": "【應用題】A 路公車每 12 分鐘發車一次，B 路公車每 18 分鐘發車一次。兩路公車在上午 8 時整同時發車，請問最少經過幾分鐘後，兩路公車會再次同時發車？",
    "ans": [
      "36"
    ],
    "ansUnit": "分鐘",
    "steps": [
      "再次同時發車的間隔必須是 12 和 18 的公倍數，求最少即找最小公倍數",
      "12 的倍數：12, 24, 36, 48...",
      "18 的倍數：18, 36, 54...",
      "最小公倍數為 36，答：最少經過 36 分鐘"
    ],
    "exp": "12 與 18 的最小公倍數是 36，因此 36 分鐘後（8 時 36 分）再次同時發車。"
  },
  {
    "id": "g5_s1_ma_kx_028",
    "grade": 5,
    "semester": 1,
    "subject": "math",
    "publisher": "kangxuan",
    "unitId": "u3",
    "examPeriod": "midterm",
    "unit": "第 3 單元 倍數與公倍數",
    "type": "math_work",
    "points": 10,
    "q": "【應用題】用長 15 公分、寬 10 公分的長方形磁磚（同方向排列、不重疊）拼成一個最小的正方形，請問一共需要幾塊磁磚？",
    "ans": [
      "6"
    ],
    "ansUnit": "塊",
    "steps": [
      "拼成的最小正方形邊長是 15 和 10 的最小公倍數：30 公分",
      "長邊方向需要：30 ÷ 15 ＝ 2（塊）",
      "寬邊方向需要：30 ÷ 10 ＝ 3（塊）",
      "總共需要：2 × 3 ＝ 6（塊）"
    ],
    "exp": "正方形邊長為 30 公分，長排 2 塊、寬排 3 塊，共需 2 × 3 ＝ 6 塊磁磚。"
  },
  {
    "id": "g5_s1_ma_kx_029",
    "grade": 5,
    "semester": 1,
    "subject": "math",
    "publisher": "kangxuan",
    "unitId": "u3",
    "examPeriod": "midterm",
    "unit": "第 3 單元 倍數與公倍數",
    "type": "math_work",
    "points": 10,
    "q": "【應用題】五年級參加校外教學的學生人數在 80 人到 100 人之間，不論每 8 人分成一組，或是每 12 人分成一組，都剛好分完沒有剩下。請問參加的學生共有幾人？",
    "ans": [
      "96"
    ],
    "ansUnit": "人",
    "steps": [
      "學生人數同時是 8 和 12 的公倍數",
      "先求 8 和 12 的最小公倍數為 24",
      "列出 24 的倍數：24, 48, 72, 96, 120...",
      "介於 80 到 100 之間的是 96，答：共有 96 人"
    ],
    "exp": "8 與 12 的公倍數為 24 的倍數，在 80～100 之間僅有 96。"
  },
  {
    "id": "g5_s1_ma_kx_030",
    "grade": 5,
    "semester": 1,
    "subject": "math",
    "publisher": "kangxuan",
    "unitId": "u3",
    "examPeriod": "midterm",
    "unit": "第 3 單元 倍數與公倍數",
    "type": "math_work",
    "points": 10,
    "q": "【應用題】哥哥每 6 天去一次圖書館，弟弟每 10 天去一次圖書館。兩人於 10 月 1 日在圖書館相遇後，請問下一次在圖書館相遇會是 10 月幾日？",
    "ans": [
      "31"
    ],
    "ansUnit": "日",
    "steps": [
      "下一次相遇經過的天數為 6 和 10 的最小公倍數",
      "6 的倍數：6, 12, 18, 24, 30...；10 的倍數：10, 20, 30...",
      "最小公倍數為 30（天）",
      "1 ＋ 30 ＝ 31，答：下一次相遇是 10 月 31 日"
    ],
    "exp": "6 與 10 的最小公倍數是 30，10 月 1 日再過 30 天為 10 月 31 日。"
  },
  {
    "id": "g5_s1_ma_kx_031",
    "grade": 5,
    "semester": 1,
    "subject": "math",
    "publisher": "kangxuan",
    "unitId": "u4",
    "examPeriod": "midterm",
    "unit": "第 4 單元 擴分約分和通分",
    "type": "tf",
    "points": 10,
    "q": "把一個分數的分子和分母同時乘以同一個不為 0 的整數（擴分），分數的值會變大。",
    "ans": false,
    "exp": "擴分只是把每一份切得更細，分數的數值大小完全不變（例如 3/4 ＝ 9/12），故敘述錯誤。"
  },
  {
    "id": "g5_s1_ma_kx_032",
    "grade": 5,
    "semester": 1,
    "subject": "math",
    "publisher": "kangxuan",
    "unitId": "u4",
    "examPeriod": "midterm",
    "unit": "第 4 單元 擴分約分和通分",
    "type": "single",
    "points": 10,
    "q": "將分數 24/36 約分成「最簡分數」（不能再約分），結果是多少？",
    "options": [
      "6/9",
      "4/6",
      "2/3",
      "3/4"
    ],
    "ans": 2,
    "exp": "24 和 36 的最大公因數是 12，分子與分母同除以 12 得 2/3。"
  },
  {
    "id": "g5_s1_ma_kx_033",
    "grade": 5,
    "semester": 1,
    "subject": "math",
    "publisher": "kangxuan",
    "unitId": "u4",
    "examPeriod": "midterm",
    "unit": "第 4 單元 擴分約分和通分",
    "type": "single",
    "points": 10,
    "q": "利用通分比較下列四個分數的大小：5/8、7/12、2/3、13/24，哪一個分數「最大」？",
    "options": [
      "5/8",
      "7/12",
      "2/3",
      "13/24"
    ],
    "ans": 2,
    "exp": "通分為分母 24：5/8＝15/24、7/12＝14/24、2/3＝16/24、13/24＝13/24，因此 2/3 最大。"
  },
  {
    "id": "g5_s1_ma_kx_034",
    "grade": 5,
    "semester": 1,
    "subject": "math",
    "publisher": "kangxuan",
    "unitId": "u4",
    "examPeriod": "midterm",
    "unit": "第 4 單元 擴分約分和通分",
    "type": "single",
    "points": 10,
    "q": "下列哪一個分數「不是」3/5 的等值分數？",
    "options": [
      "6/10",
      "12/20",
      "9/16",
      "15/25"
    ],
    "ans": 2,
    "exp": "3/5 分子分母同乘 2、4、5 分別得 6/10、12/20、15/25；若分子乘 3 得 9，分母應為 15（9/15），故 9/16 不是等值分數。"
  },
  {
    "id": "g5_s1_ma_kx_035",
    "grade": 5,
    "semester": 1,
    "subject": "math",
    "publisher": "kangxuan",
    "unitId": "u4",
    "examPeriod": "midterm",
    "unit": "第 4 單元 擴分約分和通分",
    "type": "fill",
    "points": 10,
    "q": "請運用擴分與約分填入正確數字：\n1. 3/7 ＝ （　　）/28\n2. 18/24 ＝ 3/（　　）",
    "blanks": [
      {
        "label": "1. 擴分後的分子",
        "placeholder": "輸入整數",
        "accept": [
          "12"
        ]
      },
      {
        "label": "2. 約分後的分母",
        "placeholder": "輸入整數",
        "accept": [
          "4"
        ]
      }
    ],
    "exp": "分母 7 變 28 乘以 4，分子 3 × 4 ＝ 12；分子 18 變 3 除以 6，分母 24 ÷ 6 ＝ 4。"
  },
  {
    "id": "g5_s1_ma_kx_036",
    "grade": 5,
    "semester": 1,
    "subject": "math",
    "publisher": "kangxuan",
    "unitId": "u4",
    "examPeriod": "midterm",
    "unit": "第 4 單元 擴分約分和通分",
    "type": "fill",
    "points": 10,
    "q": "請通分後比較大小，填入 ＞、＜ 或 ＝：\n1. 5/6（　　）7/9\n2. 4/9（　　）5/11",
    "blanks": [
      {
        "label": "1. 5/6 □ 7/9",
        "placeholder": "填 >、< 或 =",
        "accept": [
          ">",
          "＞"
        ]
      },
      {
        "label": "2. 4/9 □ 5/11",
        "placeholder": "填 >、< 或 =",
        "accept": [
          "<",
          "＜"
        ]
      }
    ],
    "exp": "5/6 ＝ 15/18 ＞ 14/18 ＝ 7/9；4/9 ＝ 44/99 ＜ 45/99 ＝ 5/11。"
  },
  {
    "id": "g5_s1_ma_kx_037",
    "grade": 5,
    "semester": 1,
    "subject": "math",
    "publisher": "kangxuan",
    "unitId": "u4",
    "examPeriod": "midterm",
    "unit": "第 4 單元 擴分約分和通分",
    "type": "fill",
    "points": 10,
    "q": "請將下列兩個分數約分成最簡分數（寫成「分子/分母」格式，例如 1/2）：\n1. 45/60 ＝（　　）\n2. 28/42 ＝（　　）",
    "blanks": [
      {
        "label": "1. 45/60 最簡分數",
        "placeholder": "例如 3/4",
        "accept": [
          "3/4"
        ]
      },
      {
        "label": "2. 28/42 最簡分數",
        "placeholder": "例如 2/3",
        "accept": [
          "2/3"
        ]
      }
    ],
    "exp": "45/60 同除以最大公因數 15 得 3/4；28/42 同除以最大公因數 14 得 2/3。"
  },
  {
    "id": "g5_s1_ma_kx_038",
    "grade": 5,
    "semester": 1,
    "subject": "math",
    "publisher": "kangxuan",
    "unitId": "u4",
    "examPeriod": "midterm",
    "unit": "第 4 單元 擴分約分和通分",
    "type": "math_work",
    "points": 10,
    "q": "【計算題】分母是 12 的分數中，大於 1/3 而且小於 2/3 的分數共有幾個？請寫出通分步驟並填入個數。",
    "ans": [
      "3"
    ],
    "ansUnit": "個",
    "steps": [
      "將 1/3 擴分為分母 12：1/3 ＝ 4/12",
      "將 2/3 擴分為分母 12：2/3 ＝ 8/12",
      "介於 4/12 和 8/12 之間的分數有 5/12、6/12、7/12",
      "共計 3 個"
    ],
    "exp": "1/3 ＝ 4/12，2/3 ＝ 8/12，分子介於 4 與 8 之間的有 5、6、7，共 3 個分數。"
  },
  {
    "id": "g5_s1_ma_kx_039",
    "grade": 5,
    "semester": 1,
    "subject": "math",
    "publisher": "kangxuan",
    "unitId": "u4",
    "examPeriod": "midterm",
    "unit": "第 4 單元 擴分約分和通分",
    "type": "math_work",
    "points": 10,
    "q": "【應用題】一盒餅乾共有 36 片。甲吃了 5/12 盒，乙吃了 13/36 盒，丙吃了 4/9 盒。請問吃最多餅乾的那個人一共吃了幾片？",
    "ans": [
      "16"
    ],
    "ansUnit": "片",
    "steps": [
      "將三人的分數通分為分母 36（剛好對應 36 片餅乾）",
      "甲：5/12 ＝ 15/36（吃了 15 片）",
      "乙：13/36（吃了 13 片）；丙：4/9 ＝ 16/36（吃了 16 片）",
      "比較得 16 ＞ 15 ＞ 13，丙吃最多，共吃了 16 片"
    ],
    "exp": "通分後甲 15/36、乙 13/36、丙 16/36，丙吃最多，共 16 片。"
  },
  {
    "id": "g5_s1_ma_kx_040",
    "grade": 5,
    "semester": 1,
    "subject": "math",
    "publisher": "kangxuan",
    "unitId": "u4",
    "examPeriod": "midterm",
    "unit": "第 4 單元 擴分約分和通分",
    "type": "math_work",
    "points": 10,
    "q": "【應用題】有一個分數約分後等於 2/5，而且它原本的「分子加上分母」剛好等於 35。請問這個分數原本的「分子」是多少？",
    "ans": [
      "10"
    ],
    "ansUnit": "",
    "steps": [
      "2/5 的分子與分母總和是 2 ＋ 5 ＝ 7",
      "題目要求分子與分母總和為 35，35 ÷ 7 ＝ 5，代表需擴分 5 倍",
      "將 2/5 分子分母同乘 5：2×5 ＝ 10，5×5 ＝ 25（10 ＋ 25 ＝ 35）",
      "原本分數為 10/25，分子是 10"
    ],
    "exp": "2/5 擴分 5 倍得 10/25，10 ＋ 25 ＝ 35，故原分子為 10。"
  },
  {
    "id": "g5_s1_ma_kx_041",
    "grade": 5,
    "semester": 1,
    "subject": "math",
    "publisher": "kangxuan",
    "unitId": "u5",
    "examPeriod": "midterm",
    "unit": "第 5 單元 多邊形與扇形",
    "type": "tf",
    "points": 10,
    "q": "用長度分別為 3 公分、4 公分、8 公分的三根吸管，可以圍成一個三角形。",
    "ans": false,
    "exp": "三角形任意兩邊長的和必須大於第三邊，但 3 ＋ 4 ＝ 7 ＜ 8，無法圍成三角形，故敘述錯誤。"
  },
  {
    "id": "g5_s1_ma_kx_042",
    "grade": 5,
    "semester": 1,
    "subject": "math",
    "publisher": "kangxuan",
    "unitId": "u5",
    "examPeriod": "midterm",
    "unit": "第 5 單元 多邊形與扇形",
    "type": "tf",
    "points": 10,
    "q": "正多邊形必須同時符合「每條邊一樣長」而且「每個內角一樣大」這兩個條件，所以菱形不一定是正四邊形。",
    "ans": true,
    "exp": "菱形雖然四邊等長，但四個內角不一定都是 90 度，因此不一定為正四邊形（正方形），敘述正確。"
  },
  {
    "id": "g5_s1_ma_kx_043",
    "grade": 5,
    "semester": 1,
    "subject": "math",
    "publisher": "kangxuan",
    "unitId": "u5",
    "examPeriod": "midterm",
    "unit": "第 5 單元 多邊形與扇形",
    "type": "single",
    "points": 10,
    "q": "一個圓心角為 90 度的扇形，是幾分之幾圓？",
    "options": [
      "1/2 圓",
      "1/3 圓",
      "1/4 圓",
      "1/6 圓"
    ],
    "ans": 2,
    "exp": "周角為 360 度，90 ÷ 360 ＝ 1/4，所以圓心角 90 度的扇形是 1/4 圓。"
  },
  {
    "id": "g5_s1_ma_kx_044",
    "grade": 5,
    "semester": 1,
    "subject": "math",
    "publisher": "kangxuan",
    "unitId": "u5",
    "examPeriod": "midterm",
    "unit": "第 5 單元 多邊形與扇形",
    "type": "single",
    "points": 10,
    "q": "下列哪一組長度的三條線段「可以」圍成一個三角形？",
    "options": [
      "2 公分、5 公分、7 公分",
      "4 公分、4 公分、9 公分",
      "5 公分、6 公分、9 公分",
      "3 公分、6 公分、10 公分"
    ],
    "ans": 2,
    "exp": "檢查較短兩邊和是否大於最長邊：唯有 5 ＋ 6 ＝ 11 ＞ 9 符合三角形三邊關係。"
  },
  {
    "id": "g5_s1_ma_kx_045",
    "grade": 5,
    "semester": 1,
    "subject": "math",
    "publisher": "kangxuan",
    "unitId": "u5",
    "examPeriod": "midterm",
    "unit": "第 5 單元 多邊形與扇形",
    "type": "single",
    "points": 10,
    "q": "從一個六邊形的某個頂點畫出所有對角線，可以將六邊形分成 4 個三角形，請問六邊形的內角和是多少度？",
    "options": [
      "540 度",
      "600 度",
      "720 度",
      "900 度"
    ],
    "ans": 2,
    "exp": "每個三角形內角和是 180 度，六邊形可分成 4 個三角形，內角和 ＝ 180 × 4 ＝ 720 度。"
  },
  {
    "id": "g5_s1_ma_kx_046",
    "grade": 5,
    "semester": 1,
    "subject": "math",
    "publisher": "kangxuan",
    "unitId": "u5",
    "examPeriod": "midterm",
    "unit": "第 5 單元 多邊形與扇形",
    "type": "fill",
    "points": 10,
    "q": "利用「三角形內角和 ＝ 180 度」推算多邊形內角和：\n1. 四邊形的內角和是多少度？\n2. 五邊形的內角和是多少度？",
    "blanks": [
      {
        "label": "1. 四邊形內角和（度）",
        "placeholder": "輸入數字",
        "accept": [
          "360"
        ]
      },
      {
        "label": "2. 五邊形內角和（度）",
        "placeholder": "輸入數字",
        "accept": [
          "540"
        ]
      }
    ],
    "exp": "四邊形切 2 個三角形：180 × 2 ＝ 360 度；五邊形切 3 個三角形：180 × 3 ＝ 540 度。"
  },
  {
    "id": "g5_s1_ma_kx_047",
    "grade": 5,
    "semester": 1,
    "subject": "math",
    "publisher": "kangxuan",
    "unitId": "u5",
    "examPeriod": "midterm",
    "unit": "第 5 單元 多邊形與扇形",
    "type": "fill",
    "points": 10,
    "q": "請算出下列扇形的圓心角度數（周角 ＝ 360 度）：\n1. 1/6 圓的扇形，圓心角是（　　）度。\n2. 3/8 圓的扇形，圓心角是（　　）度。",
    "blanks": [
      {
        "label": "1. 1/6 圓圓心角（度）",
        "placeholder": "輸入數字",
        "accept": [
          "60"
        ]
      },
      {
        "label": "2. 3/8 圓圓心角（度）",
        "placeholder": "輸入數字",
        "accept": [
          "135"
        ]
      }
    ],
    "exp": "360 ÷ 6 ＝ 60 度；360 ÷ 8 × 3 ＝ 45 × 3 ＝ 135 度。"
  },
  {
    "id": "g5_s1_ma_kx_048",
    "grade": 5,
    "semester": 1,
    "subject": "math",
    "publisher": "kangxuan",
    "unitId": "u5",
    "examPeriod": "midterm",
    "unit": "第 5 單元 多邊形與扇形",
    "type": "math_work",
    "points": 10,
    "q": "【計算題】一個等腰三角形的頂角是 46 度，請問它的其中一個底角是多少度？",
    "ans": [
      "67"
    ],
    "ansUnit": "度",
    "steps": [
      "三角形內角和是 180 度，先扣掉頂角：180 － 46 ＝ 134（度）",
      "等腰三角形兩個底角相等，將 134 度平分：134 ÷ 2 ＝ 67（度）",
      "驗算：67 ＋ 67 ＋ 46 ＝ 180 度，答：67 度"
    ],
    "exp": "(180 － 46) ÷ 2 ＝ 134 ÷ 2 ＝ 67 度。"
  },
  {
    "id": "g5_s1_ma_kx_049",
    "grade": 5,
    "semester": 1,
    "subject": "math",
    "publisher": "kangxuan",
    "unitId": "u5",
    "examPeriod": "midterm",
    "unit": "第 5 單元 多邊形與扇形",
    "type": "math_work",
    "points": 10,
    "q": "【計算題】已知五邊形內角和是 540 度，請問一個「正五邊形」的每一個內角是多少度？",
    "ans": [
      "108"
    ],
    "ansUnit": "度",
    "steps": [
      "五邊形可分成 3 個三角形，內角和 ＝ 180 × 3 ＝ 540（度）",
      "正五邊形的 5 個內角都一樣大",
      "每個內角 ＝ 540 ÷ 5 ＝ 108（度）"
    ],
    "exp": "正五邊形 5 個內角相等，540 ÷ 5 ＝ 108 度。"
  },
  {
    "id": "g5_s1_ma_kx_050",
    "grade": 5,
    "semester": 1,
    "subject": "math",
    "publisher": "kangxuan",
    "unitId": "u5",
    "examPeriod": "midterm",
    "unit": "第 5 單元 多邊形與扇形",
    "type": "math_work",
    "points": 10,
    "q": "【應用題】鐘面一周分成 12 大格（360 度）。如果分針從數字「2」順時針旋轉到數字「7」，請問分針一共轉了幾度？",
    "ans": [
      "150"
    ],
    "ansUnit": "度",
    "steps": [
      "鐘面每 1 大格的圓心角 ＝ 360 ÷ 12 ＝ 30（度）",
      "從數字 2 順時針走到數字 7，共經過 7 － 2 ＝ 5（大格）",
      "共旋轉角度 ＝ 30 × 5 ＝ 150（度）"
    ],
    "exp": "每大格 30 度，轉過 5 大格共 30 × 5 ＝ 150 度（即 5/12 圓）。"
  },
  {
    "id": "g5_s1_ma_kx_051",
    "grade": 5,
    "semester": 1,
    "subject": "math",
    "publisher": "kangxuan",
    "unitId": "u6",
    "examPeriod": "final",
    "unit": "第 6 單元 異分母分數的加減",
    "type": "tf",
    "points": 10,
    "q": "計算異分母分數加法「1/2 ＋ 1/3」時，可以直接把分子加分子、分母加分母，得到 2/5。",
    "ans": false,
    "exp": "異分母分數加減必須先通分使分母相同再加減：1/2 ＋ 1/3 ＝ 3/6 ＋ 2/6 ＝ 5/6，絕不可直接把分母相加。"
  },
  {
    "id": "g5_s1_ma_kx_052",
    "grade": 5,
    "semester": 1,
    "subject": "math",
    "publisher": "kangxuan",
    "unitId": "u6",
    "examPeriod": "final",
    "unit": "第 6 單元 異分母分數的加減",
    "type": "single",
    "points": 10,
    "q": "計算 2/3 ＋ 1/4 的結果是多少？",
    "options": [
      "3/7",
      "3/12",
      "11/12",
      "5/6"
    ],
    "ans": 2,
    "exp": "通分為分母 12：2/3 ＝ 8/12，1/4 ＝ 3/12，相加得 11/12。"
  },
  {
    "id": "g5_s1_ma_kx_053",
    "grade": 5,
    "semester": 1,
    "subject": "math",
    "publisher": "kangxuan",
    "unitId": "u6",
    "examPeriod": "final",
    "unit": "第 6 單元 異分母分數的加減",
    "type": "single",
    "points": 10,
    "q": "計算 5/6 － 3/8 的結果是多少？",
    "options": [
      "2/2",
      "11/24",
      "13/24",
      "7/12"
    ],
    "ans": 1,
    "exp": "6 與 8 的最小公倍數是 24：5/6 ＝ 20/24，3/8 ＝ 9/24，相減得 11/24。"
  },
  {
    "id": "g5_s1_ma_kx_054",
    "grade": 5,
    "semester": 1,
    "subject": "math",
    "publisher": "kangxuan",
    "unitId": "u6",
    "examPeriod": "final",
    "unit": "第 6 單元 異分母分數的加減",
    "type": "fill",
    "points": 10,
    "q": "請計算下列異分母分數，並以最簡分數作答（寫成「分子/分母」）：\n1. 1/4 ＋ 3/10 ＝（　　）\n2. 7/8 － 1/2 ＝（　　）",
    "blanks": [
      {
        "label": "1. 1/4 ＋ 3/10",
        "placeholder": "例如 11/20",
        "accept": [
          "11/20"
        ]
      },
      {
        "label": "2. 7/8 － 1/2",
        "placeholder": "例如 3/8",
        "accept": [
          "3/8"
        ]
      }
    ],
    "exp": "1/4 ＋ 3/10 ＝ 5/20 ＋ 6/20 ＝ 11/20；7/8 － 1/2 ＝ 7/8 － 4/8 ＝ 3/8。"
  },
  {
    "id": "g5_s1_ma_kx_055",
    "grade": 5,
    "semester": 1,
    "subject": "math",
    "publisher": "kangxuan",
    "unitId": "u6",
    "examPeriod": "final",
    "unit": "第 6 單元 異分母分數的加減",
    "type": "fill",
    "points": 10,
    "q": "請計算下列分數加減並以最簡分數作答：\n1. 5/12 ＋ 1/6 ＝（　　）\n2. 4/5 － 2/3 ＝（　　）",
    "blanks": [
      {
        "label": "1. 5/12 ＋ 1/6",
        "placeholder": "例如 7/12",
        "accept": [
          "7/12"
        ]
      },
      {
        "label": "2. 4/5 － 2/3",
        "placeholder": "例如 2/15",
        "accept": [
          "2/15"
        ]
      }
    ],
    "exp": "5/12 ＋ 2/12 ＝ 7/12；4/5 － 2/3 ＝ 12/15 － 10/15 ＝ 2/15。"
  },
  {
    "id": "g5_s1_ma_kx_056",
    "grade": 5,
    "semester": 1,
    "subject": "math",
    "publisher": "kangxuan",
    "unitId": "u6",
    "examPeriod": "final",
    "unit": "第 6 單元 異分母分數的加減",
    "type": "math_work",
    "points": 10,
    "q": "【計算題】計算帶分數加法（請寫出通分與進位步驟，答案可寫帶分數如「4又1/12」或假分數）：\n2又1/3 ＋ 1又3/4 ＝ ？",
    "ans": [
      "4又1/12",
      "49/12",
      "4 1/12"
    ],
    "ansUnit": "",
    "steps": [
      "先通分分數部分（分母 12）：1/3 ＝ 4/12，3/4 ＝ 9/12",
      "整數相加：2 ＋ 1 ＝ 3；分數相加：4/12 ＋ 9/12 ＝ 13/12 ＝ 1又1/12",
      "合併整數與分數：3 ＋ 1又1/12 ＝ 4又1/12（或 49/12）"
    ],
    "exp": "2又4/12 ＋ 1又9/12 ＝ 3又13/12 ＝ 4又1/12。"
  },
  {
    "id": "g5_s1_ma_kx_057",
    "grade": 5,
    "semester": 1,
    "subject": "math",
    "publisher": "kangxuan",
    "unitId": "u6",
    "examPeriod": "final",
    "unit": "第 6 單元 異分母分數的加減",
    "type": "math_work",
    "points": 10,
    "q": "【計算題】計算帶分數減法（注意借位，答案可寫帶分數或假分數）：\n3又1/4 － 1又5/6 ＝ ？",
    "ans": [
      "1又5/12",
      "17/12",
      "1 5/12"
    ],
    "ansUnit": "",
    "steps": [
      "先通分為分母 12：3又1/4 ＝ 3又3/12，1又5/6 ＝ 1又10/12",
      "因 3/12 不夠減 10/12，向整數借 1 化為 12/12：3又3/12 ＝ 2又15/12",
      "整數相減 2 － 1 ＝ 1，分數相減 15/12 － 10/12 ＝ 5/12",
      "得 1又5/12（或 17/12）"
    ],
    "exp": "3又3/12 － 1又10/12 ＝ 2又15/12 － 1又10/12 ＝ 1又5/12。"
  },
  {
    "id": "g5_s1_ma_kx_058",
    "grade": 5,
    "semester": 1,
    "subject": "math",
    "publisher": "kangxuan",
    "unitId": "u6",
    "examPeriod": "final",
    "unit": "第 6 單元 異分母分數的加減",
    "type": "math_work",
    "points": 10,
    "q": "【應用題】冰箱裡有一壺 2又3/5 公升的紅茶，午餐時全家喝掉了 3/4 公升，請問這壺紅茶還剩下幾公升？（請填最簡帶分數或假分數）",
    "ans": [
      "1又17/20",
      "37/20",
      "1 17/20"
    ],
    "ansUnit": "公升",
    "steps": [
      "列式：2又3/5 － 3/4",
      "通分為分母 20：2又12/20 － 15/20",
      "向整數借 1：1又32/20 － 15/20 ＝ 1又17/20（公升）",
      "答：還剩下 1又17/20 公升"
    ],
    "exp": "2又12/20 － 15/20 ＝ 1又32/20 － 15/20 ＝ 1又17/20（公升）。"
  },
  {
    "id": "g5_s1_ma_kx_059",
    "grade": 5,
    "semester": 1,
    "subject": "math",
    "publisher": "kangxuan",
    "unitId": "u6",
    "examPeriod": "final",
    "unit": "第 6 單元 異分母分數的加減",
    "type": "math_work",
    "points": 10,
    "q": "【應用題】媽媽買了 1又5/6 公斤的蘋果和 2又1/4 公斤的梨子，請問這兩種水果合起來一共重幾公斤？",
    "ans": [
      "4又1/12",
      "49/12",
      "4 1/12"
    ],
    "ansUnit": "公斤",
    "steps": [
      "列式：1又5/6 ＋ 2又1/4",
      "通分為分母 12：1又10/12 ＋ 2又3/12 ＝ 3又13/12",
      "將 13/12 進位為 1又1/12：3 ＋ 1又1/12 ＝ 4又1/12（公斤）",
      "答：一共重 4又1/12 公斤"
    ],
    "exp": "1又10/12 ＋ 2又3/12 ＝ 3又13/12 ＝ 4又1/12（公斤）。"
  },
  {
    "id": "g5_s1_ma_kx_060",
    "grade": 5,
    "semester": 1,
    "subject": "math",
    "publisher": "kangxuan",
    "unitId": "u6",
    "examPeriod": "final",
    "unit": "第 6 單元 異分母分數的加減",
    "type": "math_work",
    "points": 10,
    "q": "【應用題】一條長 5 公尺的麻繩，做勞作用掉 1又3/4 公尺，綁書本又用掉 1又5/6 公尺，這條麻繩還剩下幾公尺？",
    "ans": [
      "1又5/12",
      "17/12",
      "1 5/12"
    ],
    "ansUnit": "公尺",
    "steps": [
      "先算總共用掉的長度：1又3/4 ＋ 1又5/6 ＝ 1又9/12 ＋ 1又10/12 ＝ 2又19/12 ＝ 3又7/12（公尺）",
      "再用原長減去用掉的長度：5 － 3又7/12 ＝ 4又12/12 － 3又7/12 ＝ 1又5/12（公尺）",
      "答：還剩下 1又5/12 公尺"
    ],
    "exp": "5 － (1又3/4 ＋ 1又5/6) ＝ 5 － 3又7/12 ＝ 1又5/12（公尺）。"
  },
  {
    "id": "g5_s1_ma_kx_061",
    "grade": 5,
    "semester": 1,
    "subject": "math",
    "publisher": "kangxuan",
    "unitId": "u7",
    "examPeriod": "final",
    "unit": "第 7 單元 線對稱圖形",
    "type": "tf",
    "points": 10,
    "q": "在線對稱圖形中，連接兩個對稱點的線段一定會和對稱軸互相垂直，而且被對稱軸平分。",
    "ans": true,
    "exp": "線對稱圖形的基本性質：對稱軸是對稱點連線的垂直平分線，兩對稱點到對稱軸距離相等，敘述正確。"
  },
  {
    "id": "g5_s1_ma_kx_062",
    "grade": 5,
    "semester": 1,
    "subject": "math",
    "publisher": "kangxuan",
    "unitId": "u7",
    "examPeriod": "final",
    "unit": "第 7 單元 線對稱圖形",
    "type": "tf",
    "points": 10,
    "q": "一般的平行四邊形（非長方形、非菱形）沿著對角線對摺後兩邊可以完全重合，所以它有 2 條對稱軸。",
    "ans": false,
    "exp": "一般的平行四邊形對摺後無法完全重合，它「不是」線對稱圖形，對稱軸有 0 條，故敘述錯誤。"
  },
  {
    "id": "g5_s1_ma_kx_063",
    "grade": 5,
    "semester": 1,
    "subject": "math",
    "publisher": "kangxuan",
    "unitId": "u7",
    "examPeriod": "final",
    "unit": "第 7 單元 線對稱圖形",
    "type": "tf",
    "points": 10,
    "q": "在線對稱圖形中，互相對應的對稱邊長度相等，互相對應的對稱角角度也相等。",
    "ans": true,
    "exp": "沿著對稱軸對摺後完全重合的邊稱為對稱邊、重合的角稱為對稱角，因此長度與角度必然相等。"
  },
  {
    "id": "g5_s1_ma_kx_064",
    "grade": 5,
    "semester": 1,
    "subject": "math",
    "publisher": "kangxuan",
    "unitId": "u7",
    "examPeriod": "final",
    "unit": "第 7 單元 線對稱圖形",
    "type": "single",
    "points": 10,
    "q": "下列四種平面圖形中，哪一種圖形的對稱軸「數量最多」？",
    "options": [
      "長方形",
      "正方形",
      "等腰三角形",
      "圓形"
    ],
    "ans": 3,
    "exp": "長方形有 2 條、正方形有 4 條、等腰三角形有 1 條，而圓形通過圓心的直線都是對稱軸，有無限多條。"
  },
  {
    "id": "g5_s1_ma_kx_065",
    "grade": 5,
    "semester": 1,
    "subject": "math",
    "publisher": "kangxuan",
    "unitId": "u7",
    "examPeriod": "final",
    "unit": "第 7 單元 線對稱圖形",
    "type": "single",
    "points": 10,
    "q": "大寫英文字母中，下列哪一個字母「不是」線對稱圖形？",
    "options": [
      "A",
      "H",
      "M",
      "N"
    ],
    "ans": 3,
    "exp": "A（垂直軸）、M（垂直軸）、H（水平與垂直軸）皆為線對稱圖形；N 無法沿直線對摺重合，不是線對稱圖形。"
  },
  {
    "id": "g5_s1_ma_kx_066",
    "grade": 5,
    "semester": 1,
    "subject": "math",
    "publisher": "kangxuan",
    "unitId": "u7",
    "examPeriod": "final",
    "unit": "第 7 單元 線對稱圖形",
    "type": "single",
    "points": 10,
    "q": "一個「正六邊形」總共有幾條對稱軸？",
    "options": [
      "2 條",
      "3 條",
      "6 條",
      "12 條"
    ],
    "ans": 2,
    "exp": "正 n 邊形共有 n 條對稱軸，因此正六邊形共有 6 條對稱軸（3 條對頂點連線與 3 條對邊中點連線）。"
  },
  {
    "id": "g5_s1_ma_kx_067",
    "grade": 5,
    "semester": 1,
    "subject": "math",
    "publisher": "kangxuan",
    "unitId": "u7",
    "examPeriod": "final",
    "unit": "第 7 單元 線對稱圖形",
    "type": "fill",
    "points": 10,
    "q": "請寫出下列四邊形的對稱軸條數（填數字）：\n1. 長方形（非正方形）有（　　）條對稱軸。\n2. 正方形有（　　）條對稱軸。",
    "blanks": [
      {
        "label": "1. 長方形對稱軸條數",
        "placeholder": "輸入整數",
        "accept": [
          "2"
        ]
      },
      {
        "label": "2. 正方形對稱軸條數",
        "placeholder": "輸入整數",
        "accept": [
          "4"
        ]
      }
    ],
    "exp": "長方形有 2 條對稱軸（兩組對邊中點連線）；正方形除了對邊中點連線外還有 2 條對角線，共 4 條。"
  },
  {
    "id": "g5_s1_ma_kx_068",
    "grade": 5,
    "semester": 1,
    "subject": "math",
    "publisher": "kangxuan",
    "unitId": "u7",
    "examPeriod": "final",
    "unit": "第 7 單元 線對稱圖形",
    "type": "fill",
    "points": 10,
    "q": "在線對稱圖形中，點 A 與點 B 是一組對稱點：\n1. 若點 A 到對稱軸的垂直距離是 7 公分，則點 B 到對稱軸的距離是（　　）公分。\n2. 連接點 A 與點 B 的線段長是（　　）公分。",
    "blanks": [
      {
        "label": "1. 點 B 到對稱軸距離（公分）",
        "placeholder": "輸入數字",
        "accept": [
          "7"
        ]
      },
      {
        "label": "2. 線段 AB 長度（公分）",
        "placeholder": "輸入數字",
        "accept": [
          "14"
        ]
      }
    ],
    "exp": "對稱點到對稱軸距離相等，故點 B 到對稱軸亦為 7 公分，線段 AB 長度 ＝ 7 ＋ 7 ＝ 14 公分。"
  },
  {
    "id": "g5_s1_ma_kx_069",
    "grade": 5,
    "semester": 1,
    "subject": "math",
    "publisher": "kangxuan",
    "unitId": "u7",
    "examPeriod": "final",
    "unit": "第 7 單元 線對稱圖形",
    "type": "fill",
    "points": 10,
    "q": "請判斷下列正多邊形與特殊三角形的對稱軸數量：\n1. 正三角形有（　　）條對稱軸。\n2. 一般的平行四邊形有（　　）條對稱軸。",
    "blanks": [
      {
        "label": "1. 正三角形對稱軸條數",
        "placeholder": "輸入整數",
        "accept": [
          "3"
        ]
      },
      {
        "label": "2. 一般平行四邊形對稱軸條數",
        "placeholder": "輸入整數",
        "accept": [
          "0"
        ]
      }
    ],
    "exp": "正三角形有 3 條對稱軸；一般平行四邊形不是線對稱圖形，有 0 條對稱軸。"
  },
  {
    "id": "g5_s1_ma_kx_070",
    "grade": 5,
    "semester": 1,
    "subject": "math",
    "publisher": "kangxuan",
    "unitId": "u7",
    "examPeriod": "final",
    "unit": "第 7 單元 線對稱圖形",
    "type": "math_work",
    "points": 10,
    "q": "【應用題】小琪把一張紙對摺後沿著摺線剪出一個線對稱圖形。展開前，這個圖形不在對稱軸上的外圍邊長分別是 6 公分、9 公分、11 公分。請問展開後的完整線對稱圖形「周長」是多少公分？",
    "ans": [
      "52"
    ],
    "ansUnit": "公分",
    "steps": [
      "展開後左右兩側為對稱邊，對稱邊長度相等，且原本的對稱軸位於圖形內部不算在周長裡",
      "先算一側外圍三條邊的總長：6 ＋ 9 ＋ 11 ＝ 26（公分）",
      "展開後有對稱的兩側：26 × 2 ＝ 52（公分）",
      "答：完整圖形的周長是 52 公分"
    ],
    "exp": "對稱邊等長且對稱軸在圖形內部不計入周長，故總周長 ＝ (6 ＋ 9 ＋ 11) × 2 ＝ 52 公分。"
  },
  {
    "id": "g5_s1_ma_kx_071",
    "grade": 5,
    "semester": 1,
    "subject": "math",
    "publisher": "kangxuan",
    "unitId": "u8",
    "examPeriod": "final",
    "unit": "第 8 單元 整數四則運算",
    "type": "tf",
    "points": 10,
    "q": "在連除算式中，「240 ÷ 12 ÷ 2」的計算結果和「240 ÷ (12 × 2)」的計算結果完全相同。",
    "ans": true,
    "exp": "一個數連續除以兩個數，等於除以這兩個數的積：240 ÷ 12 ÷ 2 ＝ 10，240 ÷ 24 ＝ 10，敘述正確。"
  },
  {
    "id": "g5_s1_ma_kx_072",
    "grade": 5,
    "semester": 1,
    "subject": "math",
    "publisher": "kangxuan",
    "unitId": "u8",
    "examPeriod": "final",
    "unit": "第 8 單元 整數四則運算",
    "type": "single",
    "points": 10,
    "q": "依照「先乘除後加減、由左而右」的運算規則，算式「120 － 15 × 4 ＋ 28」的結果是多少？",
    "options": [
      "448",
      "32",
      "88",
      "152"
    ],
    "ans": 2,
    "exp": "先算乘法 15 × 4 ＝ 60，再由左而右算 120 － 60 ＋ 28 ＝ 60 ＋ 28 ＝ 88。"
  },
  {
    "id": "g5_s1_ma_kx_073",
    "grade": 5,
    "semester": 1,
    "subject": "math",
    "publisher": "kangxuan",
    "unitId": "u8",
    "examPeriod": "final",
    "unit": "第 8 單元 整數四則運算",
    "type": "single",
    "points": 10,
    "q": "下列哪一個算式的計算結果和「450 － (128 ＋ 72)」相同？",
    "options": [
      "450 － 128 ＋ 72",
      "450 － 128 － 72",
      "450 ＋ 128 － 72",
      "(450 － 128) ＋ 72"
    ],
    "ans": 1,
    "exp": "一個數減去兩數之和，等於連續減去這兩個數：450 － (128 ＋ 72) ＝ 450 － 128 － 72 ＝ 250。"
  },
  {
    "id": "g5_s1_ma_kx_074",
    "grade": 5,
    "semester": 1,
    "subject": "math",
    "publisher": "kangxuan",
    "unitId": "u8",
    "examPeriod": "final",
    "unit": "第 8 單元 整數四則運算",
    "type": "fill",
    "points": 10,
    "q": "請運用乘法交換律與結合律快速算出答案：\n1. 25 × 37 × 4 ＝（　　）\n2. 125 × 19 × 8 ＝（　　）",
    "blanks": [
      {
        "label": "1. 25 × 37 × 4",
        "placeholder": "輸入整數",
        "accept": [
          "3700"
        ]
      },
      {
        "label": "2. 125 × 19 × 8",
        "placeholder": "輸入整數",
        "accept": [
          "19000"
        ]
      }
    ],
    "exp": "25 × 4 ＝ 100，100 × 37 ＝ 3700；125 × 8 ＝ 1000，1000 × 19 ＝ 19000。"
  },
  {
    "id": "g5_s1_ma_kx_075",
    "grade": 5,
    "semester": 1,
    "subject": "math",
    "publisher": "kangxuan",
    "unitId": "u8",
    "examPeriod": "final",
    "unit": "第 8 單元 整數四則運算",
    "type": "fill",
    "points": 10,
    "q": "請依照括號與先乘除後加減順序算出答案：\n1. (840 ÷ 21 ＋ 16) × 5 ＝（　　）\n2. 360 － (48 ＋ 72) ÷ 6 ＝（　　）",
    "blanks": [
      {
        "label": "1. 第一題答案",
        "placeholder": "輸入整數",
        "accept": [
          "280"
        ]
      },
      {
        "label": "2. 第二題答案",
        "placeholder": "輸入整數",
        "accept": [
          "340"
        ]
      }
    ],
    "exp": "(40 ＋ 16) × 5 ＝ 56 × 5 ＝ 280；360 － 120 ÷ 6 ＝ 360 － 20 ＝ 340。"
  },
  {
    "id": "g5_s1_ma_kx_076",
    "grade": 5,
    "semester": 1,
    "subject": "math",
    "publisher": "kangxuan",
    "unitId": "u8",
    "examPeriod": "final",
    "unit": "第 8 單元 整數四則運算",
    "type": "math_work",
    "points": 10,
    "q": "【計算題】請運用乘法對加法的分配律簡化計算：\n37 × 64 ＋ 37 × 36 ＝ ？",
    "ans": [
      "3700"
    ],
    "ansUnit": "",
    "steps": [
      "觀察兩項都有共同乘數 37，套用分配律提出 37",
      "原式 ＝ 37 × (64 ＋ 36)",
      "先算括號：64 ＋ 36 ＝ 100",
      "再相乘：37 × 100 ＝ 3700"
    ],
    "exp": "37 × (64 ＋ 36) ＝ 37 × 100 ＝ 3700。"
  },
  {
    "id": "g5_s1_ma_kx_077",
    "grade": 5,
    "semester": 1,
    "subject": "math",
    "publisher": "kangxuan",
    "unitId": "u8",
    "examPeriod": "final",
    "unit": "第 8 單元 整數四則運算",
    "type": "math_work",
    "points": 10,
    "q": "【計算題】請運用分配律簡化下列算式並求出結果：\n48 × 125 － 48 × 25 ＝ ？",
    "ans": [
      "4800"
    ],
    "ansUnit": "",
    "steps": [
      "觀察兩項皆含有共同乘數 48，套用乘法對減法的分配律",
      "原式 ＝ 48 × (125 － 25)",
      "先算括號：125 － 25 ＝ 100",
      "再相乘：48 × 100 ＝ 4800"
    ],
    "exp": "48 × (125 － 25) ＝ 48 × 100 ＝ 4800。"
  },
  {
    "id": "g5_s1_ma_kx_078",
    "grade": 5,
    "semester": 1,
    "subject": "math",
    "publisher": "kangxuan",
    "unitId": "u8",
    "examPeriod": "final",
    "unit": "第 8 單元 整數四則運算",
    "type": "math_work",
    "points": 10,
    "q": "【計算題】請將 99 拆成 (100 － 1)，再利用分配律算出「99 × 45」的結果：",
    "ans": [
      "4455"
    ],
    "ansUnit": "",
    "steps": [
      "將 99 改寫為 (100 － 1)",
      "原式 ＝ (100 － 1) × 45 ＝ 100 × 45 － 1 × 45",
      "計算：4500 － 45 ＝ 4455"
    ],
    "exp": "(100 － 1) × 45 ＝ 4500 － 45 ＝ 4455。"
  },
  {
    "id": "g5_s1_ma_kx_079",
    "grade": 5,
    "semester": 1,
    "subject": "math",
    "publisher": "kangxuan",
    "unitId": "u8",
    "examPeriod": "final",
    "unit": "第 8 單元 整數四則運算",
    "type": "math_work",
    "points": 10,
    "q": "【應用題】文具店裡每本筆記本賣 65 元，每枝原子筆賣 48 元。姐姐買了 6 本筆記本和 5 枝原子筆，付給老闆一張 1000 元鈔票，請問老闆應找回幾元？（請列成一個併式計算）",
    "ans": [
      "370"
    ],
    "ansUnit": "元",
    "steps": [
      "列成一個併式：1000 － (65 × 6 ＋ 48 × 5)",
      "先算括號內的乘法：65 × 6 ＝ 390，48 × 5 ＝ 240",
      "括號內相加：390 ＋ 240 ＝ 630（元）",
      "找零：1000 － 630 ＝ 370（元）"
    ],
    "exp": "1000 － (390 ＋ 240) ＝ 1000 － 630 ＝ 370 元。"
  },
  {
    "id": "g5_s1_ma_kx_080",
    "grade": 5,
    "semester": 1,
    "subject": "math",
    "publisher": "kangxuan",
    "unitId": "u8",
    "examPeriod": "final",
    "unit": "第 8 單元 整數四則運算",
    "type": "math_work",
    "points": 10,
    "q": "【應用題】烘焙坊上午烤了 168 塊手工餅乾，下午烤了 192 塊手工餅乾，師傅把全部餅乾每 12 塊裝成 1 盒，請問一共可以裝成幾盒？",
    "ans": [
      "30"
    ],
    "ansUnit": "盒",
    "steps": [
      "列併式：(168 ＋ 192) ÷ 12",
      "先算括號內總塊數：168 ＋ 192 ＝ 360（塊）",
      "再除以每盒 12 塊：360 ÷ 12 ＝ 30（盒）",
      "答：一共可以裝成 30 盒"
    ],
    "exp": "(168 ＋ 192) ÷ 12 ＝ 360 ÷ 12 ＝ 30 盒。"
  },
  {
    "id": "g5_s1_ma_kx_081",
    "grade": 5,
    "semester": 1,
    "subject": "math",
    "publisher": "kangxuan",
    "unitId": "u9",
    "examPeriod": "final",
    "unit": "第 9 單元 面積（平行四邊形／三角形／梯形）",
    "type": "tf",
    "points": 10,
    "q": "兩個底邊長度相同、高也相同的三角形，即使形狀看起來不一樣（例如一個是銳角三角形、一個是鈍角三角形），它們的面積仍然完全相等。",
    "ans": true,
    "exp": "三角形面積 ＝ 底 × 高 ÷ 2，只要底和高相等（等底等高），不論形狀如何，面積都相等，敘述正確。"
  },
  {
    "id": "g5_s1_ma_kx_082",
    "grade": 5,
    "semester": 1,
    "subject": "math",
    "publisher": "kangxuan",
    "unitId": "u9",
    "examPeriod": "final",
    "unit": "第 9 單元 面積（平行四邊形／三角形／梯形）",
    "type": "single",
    "points": 10,
    "q": "一個三角形的底是 14 公分、高是 9 公分，請問它的面積是多少平方公分？",
    "options": [
      "23 平方公分",
      "63 平方公分",
      "126 平方公分",
      "46 平方公分"
    ],
    "ans": 1,
    "exp": "三角形面積 ＝ 底 × 高 ÷ 2 ＝ 14 × 9 ÷ 2 ＝ 63 平方公分。"
  },
  {
    "id": "g5_s1_ma_kx_083",
    "grade": 5,
    "semester": 1,
    "subject": "math",
    "publisher": "kangxuan",
    "unitId": "u9",
    "examPeriod": "final",
    "unit": "第 9 單元 面積（平行四邊形／三角形／梯形）",
    "type": "single",
    "points": 10,
    "q": "一個平行四邊形的「底」變成原來的 2 倍，「高」變成原來的 3 倍，請問它的面積會變成原來的幾倍？",
    "options": [
      "5 倍",
      "6 倍",
      "3 倍",
      "2 倍"
    ],
    "ans": 1,
    "exp": "平行四邊形面積 ＝ 底 × 高；底變 2 倍、高變 3 倍，面積變成 2 × 3 ＝ 6 倍。"
  },
  {
    "id": "g5_s1_ma_kx_084",
    "grade": 5,
    "semester": 1,
    "subject": "math",
    "publisher": "kangxuan",
    "unitId": "u9",
    "examPeriod": "final",
    "unit": "第 9 單元 面積（平行四邊形／三角形／梯形）",
    "type": "fill",
    "points": 10,
    "q": "請利用面積公式完成填空：\n1. 底 16 公分、高 11 公分的平行四邊形，面積是（　　）平方公分。\n2. 面積是 84 平方公分、底是 12 公分的三角形，它的高是（　　）公分。",
    "blanks": [
      {
        "label": "1. 平行四邊形面積（平方公分）",
        "placeholder": "輸入整數",
        "accept": [
          "176"
        ]
      },
      {
        "label": "2. 三角形的高（公分）",
        "placeholder": "輸入整數",
        "accept": [
          "14"
        ]
      }
    ],
    "exp": "平行四邊形面積 ＝ 16 × 11 ＝ 176；三角形的高 ＝ 面積 × 2 ÷ 底 ＝ 84 × 2 ÷ 12 ＝ 14 公分。"
  },
  {
    "id": "g5_s1_ma_kx_085",
    "grade": 5,
    "semester": 1,
    "subject": "math",
    "publisher": "kangxuan",
    "unitId": "u9",
    "examPeriod": "final",
    "unit": "第 9 單元 面積（平行四邊形／三角形／梯形）",
    "type": "fill",
    "points": 10,
    "q": "請利用公式反推或計算下列面積數值：\n1. 上底 8 公尺、下底 14 公尺、高 10 公尺的梯形，面積是（　　）平方公尺。\n2. 面積 135 平方公分、高 9 公分的平行四邊形，底是（　　）公分。",
    "blanks": [
      {
        "label": "1. 梯形面積（平方公尺）",
        "placeholder": "輸入整數",
        "accept": [
          "110"
        ]
      },
      {
        "label": "2. 平行四邊形的底（公分）",
        "placeholder": "輸入整數",
        "accept": [
          "15"
        ]
      }
    ],
    "exp": "梯形面積 ＝ (8 ＋ 14) × 10 ÷ 2 ＝ 110；平行四邊形的底 ＝ 135 ÷ 9 ＝ 15 公分。"
  },
  {
    "id": "g5_s1_ma_kx_086",
    "grade": 5,
    "semester": 1,
    "subject": "math",
    "publisher": "kangxuan",
    "unitId": "u9",
    "examPeriod": "final",
    "unit": "第 9 單元 面積（平行四邊形／三角形／梯形）",
    "type": "math_work",
    "points": 10,
    "q": "【應用題】校園裡有一塊梯形生態花圃，上底長 12 公尺、下底長 20 公尺、高是 9 公尺。請問這塊梯形花圃的面積是多少平方公尺？",
    "ans": [
      "144"
    ],
    "ansUnit": "平方公尺",
    "steps": [
      "梯形面積公式 ＝ (上底 ＋ 下底) × 高 ÷ 2",
      "代入數值：(12 ＋ 20) × 9 ÷ 2",
      "先算括號：32 × 9 ÷ 2 ＝ 16 × 9 ＝ 144",
      "答：144 平方公尺"
    ],
    "exp": "(12 ＋ 20) × 9 ÷ 2 ＝ 144 平方公尺。"
  },
  {
    "id": "g5_s1_ma_kx_087",
    "grade": 5,
    "semester": 1,
    "subject": "math",
    "publisher": "kangxuan",
    "unitId": "u9",
    "examPeriod": "final",
    "unit": "第 9 單元 面積（平行四邊形／三角形／梯形）",
    "type": "math_work",
    "points": 10,
    "q": "【應用題】公園有一塊長 24 公尺、寬 15 公尺的長方形草地，中間斜開了一條底長 4 公尺、高 15 公尺的平行四邊形人行步道，請問剩下的草地面積是多少平方公尺？",
    "ans": [
      "300"
    ],
    "ansUnit": "平方公尺",
    "steps": [
      "長方形草地總面積 ＝ 24 × 15 ＝ 360（平方公尺）",
      "平行四邊形步道面積 ＝ 4 × 15 ＝ 60（平方公尺）",
      "剩下草地面積 ＝ 360 － 60 ＝ 300（平方公尺）（也可用合併平移法：(24 － 4) × 15 ＝ 300）",
      "答：300 平方公尺"
    ],
    "exp": "360 － 60 ＝ 300 平方公尺。"
  },
  {
    "id": "g5_s1_ma_kx_088",
    "grade": 5,
    "semester": 1,
    "subject": "math",
    "publisher": "kangxuan",
    "unitId": "u9",
    "examPeriod": "final",
    "unit": "第 9 單元 面積（平行四邊形／三角形／梯形）",
    "type": "math_work",
    "points": 10,
    "q": "【應用題】一塊直角三角形的木板，三條邊長分別是 12 公分、16 公分和 20 公分（兩條較短的邊互相垂直）。請問這塊木板的面積是多少平方公分？",
    "ans": [
      "96"
    ],
    "ansUnit": "平方公分",
    "steps": [
      "直角三角形互相垂直的兩條邊（12 公分與 16 公分）互為底和高",
      "代入三角形面積公式：12 × 16 ÷ 2",
      "計算：192 ÷ 2 ＝ 96（平方公分）",
      "答：96 平方公分"
    ],
    "exp": "直角三角形以兩股為底和高：12 × 16 ÷ 2 ＝ 96 平方公分。"
  },
  {
    "id": "g5_s1_ma_kx_089",
    "grade": 5,
    "semester": 1,
    "subject": "math",
    "publisher": "kangxuan",
    "unitId": "u9",
    "examPeriod": "final",
    "unit": "第 9 單元 面積（平行四邊形／三角形／梯形）",
    "type": "math_work",
    "points": 10,
    "q": "【應用題】有一塊面積為 150 平方公分的梯形紙板，已知它的上底是 11 公分、下底是 19 公分，請問這塊梯形紙板的「高」是多少公分？",
    "ans": [
      "10"
    ],
    "ansUnit": "公分",
    "steps": [
      "由梯形面積 ＝ (上底 ＋ 下底) × 高 ÷ 2 反推",
      "先算上底加下底：11 ＋ 19 ＝ 30（公分）",
      "高 ＝ 面積 × 2 ÷ (上底 ＋ 下底) ＝ 150 × 2 ÷ 30 ＝ 300 ÷ 30 ＝ 10",
      "答：高是 10 公分"
    ],
    "exp": "150 × 2 ÷ (11 ＋ 19) ＝ 300 ÷ 30 ＝ 10 公分。"
  },
  {
    "id": "g5_s1_ma_kx_090",
    "grade": 5,
    "semester": 1,
    "subject": "math",
    "publisher": "kangxuan",
    "unitId": "u9",
    "examPeriod": "final",
    "unit": "第 9 單元 面積（平行四邊形／三角形／梯形）",
    "type": "math_work",
    "points": 10,
    "q": "【應用題】一面造型布旗由上下兩塊圖形拼成：下半部是底 18 公分、高 10 公分的平行四邊形，上半部是底 18 公分、高 8 公分的三角形。請問這面造型布旗的總面積是多少平方公分？",
    "ans": [
      "252"
    ],
    "ansUnit": "平方公分",
    "steps": [
      "下半部平行四邊形面積 ＝ 18 × 10 ＝ 180（平方公分）",
      "上半部三角形面積 ＝ 18 × 8 ÷ 2 ＝ 72（平方公分）",
      "總面積 ＝ 180 ＋ 72 ＝ 252（平方公分）",
      "答：252 平方公分"
    ],
    "exp": "平行四邊形 180 ＋ 三角形 72 ＝ 252 平方公分。"
  },
  {
    "id": "g5_s1_ma_kx_091",
    "grade": 5,
    "semester": 1,
    "subject": "math",
    "publisher": "kangxuan",
    "unitId": "u10",
    "examPeriod": "final",
    "unit": "第 10 單元 柱體錐體和球",
    "type": "tf",
    "points": 10,
    "q": "所有直角柱（例如三角柱、四角柱、五角柱）的每一個側面都是長方形（或正方形），而且上下兩個底面全等且互相平行。",
    "ans": true,
    "exp": "角柱有兩個全等且平行的底面，側面皆為長方形，敘述正確。"
  },
  {
    "id": "g5_s1_ma_kx_092",
    "grade": 5,
    "semester": 1,
    "subject": "math",
    "publisher": "kangxuan",
    "unitId": "u10",
    "examPeriod": "final",
    "unit": "第 10 單元 柱體錐體和球",
    "type": "tf",
    "points": 10,
    "q": "圓柱展開後，除了兩個全等的圓形底面之外，它的側面展開圖是一個三角形。",
    "ans": false,
    "exp": "圓柱的側面展開後是長方形（長等於底面圓周長），不是三角形；圓錐側面展開才是扇形。"
  },
  {
    "id": "g5_s1_ma_kx_093",
    "grade": 5,
    "semester": 1,
    "subject": "math",
    "publisher": "kangxuan",
    "unitId": "u10",
    "examPeriod": "final",
    "unit": "第 10 單元 柱體錐體和球",
    "type": "tf",
    "points": 10,
    "q": "從球體的球心出發，切過球心的任意一個平面，所切出來的截面都是圓形，而且這個圓的面積是所有截面中最大的。",
    "ans": true,
    "exp": "球體無論從哪個方向切開，截面都是圓形，其中通過球心的截面圓半徑等於球半徑，面積最大。"
  },
  {
    "id": "g5_s1_ma_kx_094",
    "grade": 5,
    "semester": 1,
    "subject": "math",
    "publisher": "kangxuan",
    "unitId": "u10",
    "examPeriod": "final",
    "unit": "第 10 單元 柱體錐體和球",
    "type": "single",
    "points": 10,
    "q": "一個立體形體共有 1 個五邊形底面和 5 個三角形側面，請問這個立體形體的名稱是什麼？",
    "options": [
      "五角柱",
      "五角錐",
      "六角錐",
      "三角柱"
    ],
    "ans": 1,
    "exp": "只有 1 個多邊形底面且側面全部是三角形的立體形體為角錐，底面為五邊形故稱為「五角錐」。"
  },
  {
    "id": "g5_s1_ma_kx_095",
    "grade": 5,
    "semester": 1,
    "subject": "math",
    "publisher": "kangxuan",
    "unitId": "u10",
    "examPeriod": "final",
    "unit": "第 10 單元 柱體錐體和球",
    "type": "single",
    "points": 10,
    "q": "展開一個「圓錐」時，可以看到哪些平面圖形？",
    "options": [
      "2 個圓形和 1 個長方形",
      "1 個圓形和 1 個扇形",
      "1 個圓形和 1 個三角形",
      "2 個三角形和 1 個正方形"
    ],
    "ans": 1,
    "exp": "圓錐有 1 個圓形底面，側面展開後為 1 個扇形。"
  },
  {
    "id": "g5_s1_ma_kx_096",
    "grade": 5,
    "semester": 1,
    "subject": "math",
    "publisher": "kangxuan",
    "unitId": "u10",
    "examPeriod": "final",
    "unit": "第 10 單元 柱體錐體和球",
    "type": "single",
    "points": 10,
    "q": "下列哪一個立體形體的「頂點個數」和「面的個數」一樣多？",
    "options": [
      "三角柱",
      "四角柱",
      "五角柱",
      "六角錐"
    ],
    "ans": 3,
    "exp": "n 角錐的頂點數與面數皆為 n＋1，故六角錐有 7 個頂點與 7 個面；柱體的頂點數（2n）與面數（n＋2）在 n≧3 時皆不相等。"
  },
  {
    "id": "g5_s1_ma_kx_097",
    "grade": 5,
    "semester": 1,
    "subject": "math",
    "publisher": "kangxuan",
    "unitId": "u10",
    "examPeriod": "final",
    "unit": "第 10 單元 柱體錐體和球",
    "type": "fill",
    "points": 10,
    "q": "請根據「五角柱」的構成要素填入正確數字：\n1. 五角柱共有（　　）個頂點。\n2. 五角柱共有（　　）條邊。",
    "blanks": [
      {
        "label": "1. 五角柱頂點數",
        "placeholder": "輸入整數",
        "accept": [
          "10"
        ]
      },
      {
        "label": "2. 五角柱邊數",
        "placeholder": "輸入整數",
        "accept": [
          "15"
        ]
      }
    ],
    "exp": "n 角柱的頂點數＝2×n，邊數＝3×n；五角柱有 10 個頂點、15 條邊、7 個面。"
  },
  {
    "id": "g5_s1_ma_kx_098",
    "grade": 5,
    "semester": 1,
    "subject": "math",
    "publisher": "kangxuan",
    "unitId": "u10",
    "examPeriod": "final",
    "unit": "第 10 單元 柱體錐體和球",
    "type": "fill",
    "points": 10,
    "q": "請根據「六角錐」的構成要素填入正確數字：\n1. 六角錐共有（　　）個面。\n2. 六角錐共有（　　）條邊。",
    "blanks": [
      {
        "label": "1. 六角錐面數",
        "placeholder": "輸入整數",
        "accept": [
          "7"
        ]
      },
      {
        "label": "2. 六角錐邊數",
        "placeholder": "輸入整數",
        "accept": [
          "12"
        ]
      }
    ],
    "exp": "n 角錐的面數＝n＋1，邊數＝2×n；六角錐有 7 個面、12 條邊、7 個頂點。"
  },
  {
    "id": "g5_s1_ma_kx_099",
    "grade": 5,
    "semester": 1,
    "subject": "math",
    "publisher": "kangxuan",
    "unitId": "u10",
    "examPeriod": "final",
    "unit": "第 10 單元 柱體錐體和球",
    "type": "fill",
    "points": 10,
    "q": "請由構成要素反推立體形體的特徵：\n1. 一個有 18 條邊的角柱，它共有（　　）個面。\n2. 一個有 9 個頂點的角錐，它共有（　　）條邊。",
    "blanks": [
      {
        "label": "1. 該角柱的面數",
        "placeholder": "輸入整數",
        "accept": [
          "8"
        ]
      },
      {
        "label": "2. 該角錐的邊數",
        "placeholder": "輸入整數",
        "accept": [
          "16"
        ]
      }
    ],
    "exp": "18 ÷ 3 ＝ 6，為六角柱，面數 ＝ 6 ＋ 2 ＝ 8；9 － 1 ＝ 8，為八角錐，邊數 ＝ 8 × 2 ＝ 16。"
  },
  {
    "id": "g5_s1_ma_kx_100",
    "grade": 5,
    "semester": 1,
    "subject": "math",
    "publisher": "kangxuan",
    "unitId": "u10",
    "examPeriod": "final",
    "unit": "第 10 單元 柱體錐體和球",
    "type": "math_work",
    "points": 10,
    "q": "【應用題】美勞課要用「黏土球」當作頂點、「吸管」當作邊，製作 1 個六角柱骨架和 1 個四角錐骨架。請問製作這兩個骨架一共需要「幾顆黏土球與幾根吸管」（求兩者合計總數量）？",
    "ans": [
      "43"
    ],
    "ansUnit": "個",
    "steps": [
      "六角柱：頂點（黏土球）＝ 6 × 2 ＝ 12 顆，邊（吸管）＝ 6 × 3 ＝ 18 根",
      "四角錐：頂點（黏土球）＝ 4 ＋ 1 ＝ 5 顆，邊（吸管）＝ 4 × 2 ＝ 8 根",
      "合計黏土球：12 ＋ 5 ＝ 17 顆；合計吸管：18 ＋ 8 ＝ 26 根",
      "兩者總計：17 ＋ 26 ＝ 43（個）"
    ],
    "exp": "六角柱需 12 球＋18 吸管＝30，四角錐需 5 球＋8 吸管＝13，總計 43 個材料。"
  }
];
})(window);
