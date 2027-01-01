/* 五年級上學期 自然（康軒版）108 課綱多元題型示範卷（10 題，嚴格對齊五上單元不超綱） */
(function (global) {
  'use strict';
  global.EXAM_BANK = global.EXAM_BANK || {};
  global.EXAM_BANK.g5_s1_science_kangxuan = [
    {
      id: 'g5_s1_sc_kx_001',
      grade: 5,
      semester: 1,
      subject: 'science',
      publisher: 'kangxuan',
      unit: '太陽的觀測',
      type: 'single',
      q: '【康軒五上自然】在臺灣一年四季觀測正午的太陽，哪一個節氣正午時太陽高度角「最高」、竿影「最短」？',
      options: [
        '春分',
        '夏至',
        '秋分',
        '冬至'
      ],
      ans: 1,
      exp: '夏至時太陽直射北回歸線，臺灣正午太陽高度角最高，因此物體影子最短；冬至時太陽高度角最低、影子最長。',
      points: 10
    },
    {
      id: 'g5_s1_sc_kx_002',
      grade: 5,
      semester: 1,
      subject: 'science',
      publisher: 'kangxuan',
      unit: '水溶液的酸鹼性',
      type: 'single',
      q: '將「紫色高麗菜汁」滴入檸檬汁（酸性水溶液）中，溶液的顏色會出現什麼變化？',
      options: [
        '變成偏紅色或粉紅色',
        '維持原本的紫色不變',
        '變成藍綠色或黃綠色',
        '變成透明無色'
      ],
      ans: 0,
      exp: '紫色高麗菜汁是天然酸鹼指示劑：遇酸性變偏紅／粉紅色、遇中性維持紫色、遇鹼性變藍綠／黃綠色。',
      points: 10
    },
    {
      id: 'g5_s1_sc_kx_003',
      grade: 5,
      semester: 1,
      subject: 'science',
      publisher: 'kangxuan',
      unit: '太陽的視運動',
      type: 'tf',
      q: '一天之中，早晨太陽從偏東方升起時，操場旗桿的影子會指向偏西方，而且影子比正午時還要長。',
      ans: true,
      exp: '影子方向永遠與太陽方位相反，且太陽高度角越低影子越長，早晨高度角較低故影子長且偏西。',
      points: 10
    },
    {
      id: 'g5_s1_sc_kx_004',
      grade: 5,
      semester: 1,
      subject: 'science',
      publisher: 'kangxuan',
      unit: '水溶液的導電性',
      type: 'tf',
      q: '在電路測試實驗中，所有透明無色的水溶液（包含純水、砂糖水、食鹽水）導電能力全部一模一樣。',
      ans: false,
      exp: '不同水溶液導電性差異很大：食鹽水、小蘇打水、檸檬汁等具導電性，而純水與砂糖水幾乎不導電。',
      points: 10
    },
    {
      id: 'g5_s1_sc_kx_005',
      grade: 5,
      semester: 1,
      subject: 'science',
      publisher: 'kangxuan',
      unit: '植物的世界（繁殖方式）',
      type: 'multi',
      q: '除了種子之外，許多植物也能用「營養器官（根、莖、葉）」繁殖下一代。下列哪些屬於用營養器官繁殖的例子？（複選）',
      options: [
        '用地瓜的塊根長出新芽',
        '用落地生根的葉片邊緣長出新植株',
        '用馬鈴薯的塊莖發芽種出新植株',
        '播種綠豆種子發芽長大'
      ],
      ans: [0, 1, 2],
      exp: '地瓜（根）、落地生根（葉）、馬鈴薯（莖）皆為營養器官繁殖；綠豆則是種子繁殖。',
      points: 10
    },
    {
      id: 'g5_s1_sc_kx_006',
      grade: 5,
      semester: 1,
      subject: 'science',
      publisher: 'kangxuan',
      unit: '力與運動（摩擦力）',
      type: 'multi',
      q: '下列生活中的設計，哪些是為了「增加摩擦力」來提升防滑或煞車效果？（複選）',
      options: [
        '運動鞋鞋底刻上凹凸防滑紋路',
        '浴室地板鋪設止滑墊',
        '在生鏽的門軸或腳踏車鏈條滴潤滑油',
        '汽車輪胎表面設計排水胎紋'
      ],
      ans: [0, 1, 3],
      exp: '鞋底紋路、止滑墊、胎紋皆增加接觸面粗糙程度以增大摩擦力；滴潤滑油則是為了「減少摩擦力」。',
      points: 10
    },
    {
      id: 'g5_s1_sc_kx_007',
      grade: 5,
      semester: 1,
      subject: 'science',
      publisher: 'kangxuan',
      unit: '力與運動（彈力與測量）',
      type: 'fill',
      q: '在彈性限度內，彈簧下方掛的砝碼越重，彈簧伸長的長度就越長，這種物體受力形變後想要恢復原狀的力稱為（　　）。',
      blanks: [
        { label: '力的名稱（填 2 字）', placeholder: '例如：彈力', accept: ['彈力'] }
      ],
      exp: '彈簧秤就是利用「在彈性限度內，受力大小與伸長量成規律關係」的彈力原理來測量力的大小。',
      points: 10
    },
    {
      id: 'g5_s1_sc_kx_008',
      grade: 5,
      semester: 1,
      subject: 'science',
      publisher: 'kangxuan',
      unit: '植物種子的傳播',
      type: 'match',
      q: '請將下列植物與它最主要的種子傳播方式配對起來：',
      left: [
        '蒲公英',
        '椰子',
        '鬼針草（大花咸豐草）',
        '非洲鳳仙花'
      ],
      right: [
        '果實成熟乾燥後自行爆裂彈出種子',
        '長有白色冠毛，靠風力飛散',
        '果實具纖維外殼能浮在水面，靠水力漂流',
        '果實有倒鉤，附著在動物毛皮或衣物上傳播'
      ],
      ans: [1, 2, 3, 0],
      exp: '蒲公英靠風力、椰子靠水力、鬼針草靠動物附著、非洲鳳仙花靠自體彈力傳播種子。',
      points: 10
    },
    {
      id: 'g5_s1_sc_kx_009',
      grade: 5,
      semester: 1,
      subject: 'science',
      publisher: 'kangxuan',
      unit: '水溶液與石蕊試紙',
      type: 'match',
      q: '請將下列水溶液與石蕊試紙的變色檢驗結果配對起來：',
      left: [
        '食用醋（酸性）',
        '小蘇打水（鹼性）',
        '食鹽水（中性）'
      ],
      right: [
        '紅色與藍色石蕊試紙都不變色',
        '藍色石蕊試紙變成紅色',
        '紅色石蕊試紙變成藍色'
      ],
      ans: [1, 2, 0],
      exp: '口訣「酸使藍變紅、鹼使紅變藍」，中性水溶液不改變兩種石蕊試紙顏色。',
      points: 10
    },
    {
      id: 'g5_s1_sc_kx_010',
      grade: 5,
      semester: 1,
      subject: 'science',
      publisher: 'kangxuan',
      unit: '力與運動（實驗設計）',
      type: 'open',
      q: '【實驗設計簡答】想要比較「磁磚地板」和「地毯」哪一種表面對玩具車的摩擦力比較大，你在進行斜坡溜車實驗時，必須「改變」哪一個變因？又必須「保持不變」哪兩個條件？',
      sample: '必須改變的變因是「滑行接觸面的材質（磁磚地板 vs 地毯）」。必須保持不變的條件包括：使用同一台玩具車、斜坡高度與坡度相同、從同一條起點線自然放手不額外推力。',
      rubric: [
        '正確指出操縱變因（改變接觸面材質）',
        '寫出至少兩個合理的控制變因（如同輛玩具車、相同斜坡高度、相同起點放手）',
        '說明如何判斷摩擦力大小（滑行距離越短表示摩擦力越大）更佳'
      ],
      exp: '公平實驗原則每次只能改變一個「操縱變因」，其餘影響結果的條件都須維持一致。',
      points: 10
    }
  ];
})(window);
