/* ==========================================================================
   臺中市豐原區南陽國小 三～六年級多元題型平板測驗系統 — 全版本 108 課綱單元對照表
   涵蓋 g3～g6 × s1/s2 × 五科（國／數／自／社／英）× 三版本（康軒／翰林／南一）
   嚴格依教育部 108 課綱分學期編排，絕不超綱。
   ========================================================================== */
(function (global) {
  'use strict';

  function makeChineseLessons(prefix, count) {
    const midEnd = Math.ceil(count / 2);
    const list = [];
    for (let i = 1; i <= count; i++) {
      list.push({
        id: `l${i}`,
        label: `第 ${i} 課`,
        period: i <= midEnd ? 'midterm' : 'final',
        topicKeys: [`${prefix}_l${i}`]
      });
    }
    return list;
  }

  function makeEnglishUnits(prefix) {
    return [
      { id: 'u1', label: 'Unit 1', period: 'midterm', topicKeys: [`${prefix}_u1`] },
      { id: 'u2', label: 'Unit 2', period: 'midterm', topicKeys: [`${prefix}_u2`] },
      { id: 'r1', label: 'Review 1', period: 'midterm', topicKeys: [`${prefix}_r1`, `${prefix}_u1`, `${prefix}_u2`] },
      { id: 'u3', label: 'Unit 3', period: 'final', topicKeys: [`${prefix}_u3`] },
      { id: 'u4', label: 'Unit 4', period: 'final', topicKeys: [`${prefix}_u4`] },
      { id: 'r2', label: 'Review 2', period: 'final', topicKeys: [`${prefix}_r2`, `${prefix}_u3`, `${prefix}_u4`] }
    ];
  }

  const CURRICULUM_MAP = {
    /* ==================== 三年級 (g3) ==================== */
    g3: {
      s1: {
        chinese: {
          kangxuan: makeChineseLessons('g3_s1_ch_kx', 12),
          hanlin: makeChineseLessons('g3_s1_ch_hl', 12),
          nanyi: makeChineseLessons('g3_s1_ch_ny', 12)
        },
        math: {
          kangxuan: [
            { id: 'u1', label: '第 1 單元 10000 以內的數', period: 'midterm', topicKeys: ['g3_num_10000'] },
            { id: 'u2', label: '第 2 單元 四位數的加減', period: 'midterm', topicKeys: ['g3_add_sub_4digit'] },
            { id: 'u3', label: '第 3 單元 公升與毫升（毫米與長度基礎）', period: 'midterm', topicKeys: ['g3_length_mm'] },
            { id: 'u4', label: '第 4 單元 乘法', period: 'midterm', topicKeys: ['g3_mul_basic'] },
            { id: 'u5', label: '第 5 單元 角', period: 'midterm', topicKeys: ['g3_angle_basic'] },
            { id: 'u6', label: '第 6 單元 除法', period: 'final', topicKeys: ['g3_div_basic'] },
            { id: 'u7', label: '第 7 單元 找規律與周界周長', period: 'final', topicKeys: ['g3_perimeter_pattern'] },
            { id: 'u8', label: '第 8 單元 分數', period: 'final', topicKeys: ['g3_frac_circle'] },
            { id: 'u9', label: '第 9 單元 圓與公斤公克', period: 'final', topicKeys: ['g3_weight_kg_g', 'g3_frac_circle'] }
          ],
          hanlin: [
            { id: 'u1', label: '第 1 單元 10000 以內的數', period: 'midterm', topicKeys: ['g3_num_10000'] },
            { id: 'u2', label: '第 2 單元 四位數的加減', period: 'midterm', topicKeys: ['g3_add_sub_4digit'] },
            { id: 'u3', label: '第 3 單元 毫米', period: 'midterm', topicKeys: ['g3_length_mm'] },
            { id: 'u4', label: '第 4 單元 乘法', period: 'midterm', topicKeys: ['g3_mul_basic'] },
            { id: 'u5', label: '第 5 單元 角', period: 'midterm', topicKeys: ['g3_angle_basic'] },
            { id: 'u6', label: '第 6 單元 除法', period: 'final', topicKeys: ['g3_div_basic'] },
            { id: 'u7', label: '第 7 單元 找規律與周長', period: 'final', topicKeys: ['g3_perimeter_pattern'] },
            { id: 'u8', label: '第 8 單元 分數與圓', period: 'final', topicKeys: ['g3_frac_circle'] },
            { id: 'u9', label: '第 9 單元 公斤與公克', period: 'final', topicKeys: ['g3_weight_kg_g'] }
          ],
          nanyi: [
            { id: 'u1', label: '第 1 單元 數到 10000', period: 'midterm', topicKeys: ['g3_num_10000'] },
            { id: 'u2', label: '第 2 單元 四位數的加減', period: 'midterm', topicKeys: ['g3_add_sub_4digit'] },
            { id: 'u3', label: '第 3 單元 乘法', period: 'midterm', topicKeys: ['g3_mul_basic'] },
            { id: 'u4', label: '第 4 單元 幾毫米', period: 'midterm', topicKeys: ['g3_length_mm'] },
            { id: 'u5', label: '第 5 單元 角、正方形和長方形', period: 'midterm', topicKeys: ['g3_angle_basic', 'g3_perimeter_pattern'] },
            { id: 'u6', label: '第 6 單元 除法', period: 'final', topicKeys: ['g3_div_basic'] },
            { id: 'u7', label: '第 7 單元 找規律', period: 'final', topicKeys: ['g3_perimeter_pattern'] },
            { id: 'u8', label: '第 8 單元 分數', period: 'final', topicKeys: ['g3_frac_circle'] },
            { id: 'u9', label: '第 9 單元 圓與重量（公斤、公克）', period: 'final', topicKeys: ['g3_weight_kg_g', 'g3_frac_circle'] }
          ]
        },
        science: {
          kangxuan: [
            { id: 'u1', label: '第 1 單元 植物的身體', period: 'midterm', topicKeys: ['g3_s1_sc_plants'] },
            { id: 'u2', label: '第 2 單元 生活中的力與磁鐵', period: 'midterm', topicKeys: ['g3_s1_sc_magnets'] },
            { id: 'u3', label: '第 3 單元 空氣與風', period: 'final', topicKeys: ['g3_s1_sc_air'] },
            { id: 'u4', label: '第 4 單元 廚房裡的科學（溶解）', period: 'final', topicKeys: ['g3_s1_sc_dissolve'] }
          ],
          hanlin: [
            { id: 'u1', label: '第 1 單元 多彩多姿的植物', period: 'midterm', topicKeys: ['g3_s1_sc_plants'] },
            { id: 'u2', label: '第 2 單元 空氣和風', period: 'midterm', topicKeys: ['g3_s1_sc_air'] },
            { id: 'u3', label: '第 3 單元 溶解現象', period: 'final', topicKeys: ['g3_s1_sc_dissolve'] },
            { id: 'u4', label: '第 4 單元 好玩的磁鐵', period: 'final', topicKeys: ['g3_s1_sc_magnets'] }
          ],
          nanyi: [
            { id: 'u1', label: '第 1 單元 認識植物', period: 'midterm', topicKeys: ['g3_s1_sc_plants'] },
            { id: 'u2', label: '第 2 單元 磁鐵的奧秘', period: 'midterm', topicKeys: ['g3_s1_sc_magnets'] },
            { id: 'u3', label: '第 3 單元 空氣與風', period: 'final', topicKeys: ['g3_s1_sc_air'] },
            { id: 'u4', label: '第 4 單元 溶解與變化', period: 'final', topicKeys: ['g3_s1_sc_dissolve'] }
          ]
        },
        social: {
          kangxuan: [
            { id: 'u1', label: '第 1 單元 學校生活與規範', period: 'midterm', topicKeys: ['g3_s1_so_school'] },
            { id: 'u2', label: '第 2 單元 家庭與倫理', period: 'midterm', topicKeys: ['g3_s1_so_family'] },
            { id: 'u3', label: '第 3 單元 學習與合作', period: 'final', topicKeys: ['g3_s1_so_coop'] },
            { id: 'u4', label: '第 4 單元 社區生活與安全', period: 'final', topicKeys: ['g3_s1_so_community'] }
          ],
          hanlin: [
            { id: 'u1', label: '第 1 單元 我的家庭生活', period: 'midterm', topicKeys: ['g3_s1_so_family'] },
            { id: 'u2', label: '第 2 單元 快樂的校園生活', period: 'midterm', topicKeys: ['g3_s1_so_school'] },
            { id: 'u3', label: '第 3 單元 班級自治與合作', period: 'final', topicKeys: ['g3_s1_so_coop'] },
            { id: 'u4', label: '第 4 單元 認識我們的社區', period: 'final', topicKeys: ['g3_s1_so_community'] }
          ],
          nanyi: [
            { id: 'u1', label: '第 1 單元 溫馨的家庭', period: 'midterm', topicKeys: ['g3_s1_so_family'] },
            { id: 'u2', label: '第 2 單元 校園生活點滴', period: 'midterm', topicKeys: ['g3_s1_so_school'] },
            { id: 'u3', label: '第 3 單元 團體合作與分享', period: 'final', topicKeys: ['g3_s1_so_coop'] },
            { id: 'u4', label: '第 4 單元 關懷生活環境', period: 'final', topicKeys: ['g3_s1_so_community'] }
          ]
        },
        english: {
          kangxuan: makeEnglishUnits('g3_s1_en_kx'),
          hanlin: makeEnglishUnits('g3_s1_en_hl'),
          nanyi: makeEnglishUnits('g3_s1_en_ny')
        }
      },

      s2: {
        chinese: {
          kangxuan: makeChineseLessons('g3_s2_ch_kx', 12),
          hanlin: makeChineseLessons('g3_s2_ch_hl', 12),
          nanyi: makeChineseLessons('g3_s2_ch_ny', 12)
        },
        math: {
          kangxuan: [
            { id: 'u1', label: '第 1 單元 分數的加減', period: 'midterm', topicKeys: ['g3_frac_add_sub'] },
            { id: 'u2', label: '第 2 單元 除法', period: 'midterm', topicKeys: ['g3_div_ext'] },
            { id: 'u3', label: '第 3 單元 尋找規律與乘除兩步驟', period: 'midterm', topicKeys: ['g3_mul_div_2step'] },
            { id: 'u4', label: '第 4 單元 時間（24 時制與經過時間）', period: 'midterm', topicKeys: ['g3_time_24h'] },
            { id: 'u5', label: '第 5 單元 一位小數', period: 'midterm', topicKeys: ['g3_decimal_1dp'] },
            { id: 'u6', label: '第 6 單元 面積（平方公分）', period: 'final', topicKeys: ['g3_area_sqcm'] },
            { id: 'u7', label: '第 7 單元 公斤與公克加減計算', period: 'final', topicKeys: ['g3_weight_calc'] },
            { id: 'u8', label: '第 8 單元 公升與毫升', period: 'final', topicKeys: ['g3_liter_ml'] },
            { id: 'u9', label: '第 9 單元 報讀表格', period: 'final', topicKeys: ['g3_table_data'] }
          ],
          hanlin: [
            { id: 'u1', label: '第 1 單元 除法', period: 'midterm', topicKeys: ['g3_div_ext'] },
            { id: 'u2', label: '第 2 單元 公升與毫升', period: 'midterm', topicKeys: ['g3_liter_ml'] },
            { id: 'u3', label: '第 3 單元 分數與加減', period: 'midterm', topicKeys: ['g3_frac_add_sub'] },
            { id: 'u4', label: '第 4 單元 兩步驟乘除應用', period: 'midterm', topicKeys: ['g3_mul_div_2step'] },
            { id: 'u5', label: '第 5 單元 面積', period: 'midterm', topicKeys: ['g3_area_sqcm'] },
            { id: 'u6', label: '第 6 單元 公斤與公克計算', period: 'final', topicKeys: ['g3_weight_calc'] },
            { id: 'u7', label: '第 7 單元 時間', period: 'final', topicKeys: ['g3_time_24h'] },
            { id: 'u8', label: '第 8 單元 一位小數', period: 'final', topicKeys: ['g3_decimal_1dp'] },
            { id: 'u9', label: '第 9 單元 生活中的表格', period: 'final', topicKeys: ['g3_table_data'] }
          ],
          nanyi: [
            { id: 'u1', label: '第 1 單元 除法', period: 'midterm', topicKeys: ['g3_div_ext'] },
            { id: 'u2', label: '第 2 單元 公升和毫升', period: 'midterm', topicKeys: ['g3_liter_ml'] },
            { id: 'u3', label: '第 3 單元 時間', period: 'midterm', topicKeys: ['g3_time_24h'] },
            { id: 'u4', label: '第 4 單元 兩步驟的計算', period: 'midterm', topicKeys: ['g3_mul_div_2step'] },
            { id: 'u5', label: '第 5 單元 面積', period: 'midterm', topicKeys: ['g3_area_sqcm'] },
            { id: 'u6', label: '第 6 單元 公斤和公克', period: 'final', topicKeys: ['g3_weight_calc'] },
            { id: 'u7', label: '第 7 單元 分數的加減', period: 'final', topicKeys: ['g3_frac_add_sub'] },
            { id: 'u8', label: '第 8 單元 小數', period: 'final', topicKeys: ['g3_decimal_1dp'] },
            { id: 'u9', label: '第 9 單元 報讀表格', period: 'final', topicKeys: ['g3_table_data'] }
          ]
        },
        science: {
          kangxuan: [
            { id: 'u1', label: '第 1 單元 種蔬菜與植物生長', period: 'midterm', topicKeys: ['g3_s2_sc_veggie'] },
            { id: 'u2', label: '第 2 單元 水的三態變化', period: 'midterm', topicKeys: ['g3_s2_sc_water'] },
            { id: 'u3', label: '第 3 單元 認識動物', period: 'final', topicKeys: ['g3_s2_sc_animals'] },
            { id: 'u4', label: '第 4 單元 天氣的變化', period: 'final', topicKeys: ['g3_s2_sc_weather'] }
          ],
          hanlin: [
            { id: 'u1', label: '第 1 單元 蔬菜的成長', period: 'midterm', topicKeys: ['g3_s2_sc_veggie'] },
            { id: 'u2', label: '第 2 單元 奇妙的水', period: 'midterm', topicKeys: ['g3_s2_sc_water'] },
            { id: 'u3', label: '第 3 單元 動物的身體與運動', period: 'final', topicKeys: ['g3_s2_sc_animals'] },
            { id: 'u4', label: '第 4 單元 天氣變變變', period: 'final', topicKeys: ['g3_s2_sc_weather'] }
          ],
          nanyi: [
            { id: 'u1', label: '第 1 單元 種菜真有趣', period: 'midterm', topicKeys: ['g3_s2_sc_veggie'] },
            { id: 'u2', label: '第 2 單元 水的變化', period: 'midterm', topicKeys: ['g3_s2_sc_water'] },
            { id: 'u3', label: '第 3 單元 動物世界', period: 'final', topicKeys: ['g3_s2_sc_animals'] },
            { id: 'u4', label: '第 4 單元 觀察天氣', period: 'final', topicKeys: ['g3_s2_sc_weather'] }
          ]
        },
        social: {
          kangxuan: [
            { id: 'u1', label: '第 1 單元 居住的地方與生活', period: 'midterm', topicKeys: ['g3_s2_so_place'] },
            { id: 'u2', label: '第 2 單元 地方的特色與產業', period: 'midterm', topicKeys: ['g3_s2_so_local'] },
            { id: 'u3', label: '第 3 單元 消費與理財基礎', period: 'final', topicKeys: ['g3_s2_so_consume'] },
            { id: 'u4', label: '第 4 單元 愛護居住的地方', period: 'final', topicKeys: ['g3_s2_so_care'] }
          ],
          hanlin: [
            { id: 'u1', label: '第 1 單元 認識居住的地方', period: 'midterm', topicKeys: ['g3_s2_so_place'] },
            { id: 'u2', label: '第 2 單元 地方生活與文化', period: 'midterm', topicKeys: ['g3_s2_so_local'] },
            { id: 'u3', label: '第 3 單元 聰明消費與儲蓄', period: 'final', topicKeys: ['g3_s2_so_consume'] },
            { id: 'u4', label: '第 4 單元 永續家園', period: 'final', topicKeys: ['g3_s2_so_care'] }
          ],
          nanyi: [
            { id: 'u1', label: '第 1 單元 我的居住環境', period: 'midterm', topicKeys: ['g3_s2_so_place'] },
            { id: 'u2', label: '第 2 單元 地方的故事與產業', period: 'midterm', topicKeys: ['g3_s2_so_local'] },
            { id: 'u3', label: '第 3 單元 生活中的買賣與消費', period: 'final', topicKeys: ['g3_s2_so_consume'] },
            { id: 'u4', label: '第 4 單元 共創美好社區', period: 'final', topicKeys: ['g3_s2_so_care'] }
          ]
        },
        english: {
          kangxuan: makeEnglishUnits('g3_s2_en_kx'),
          hanlin: makeEnglishUnits('g3_s2_en_hl'),
          nanyi: makeEnglishUnits('g3_s2_en_ny')
        }
      }
    },

    /* ==================== 四年級 (g4) ==================== */
    g4: {
      s1: {
        chinese: {
          kangxuan: makeChineseLessons('g4_s1_ch_kx', 12),
          hanlin: makeChineseLessons('g4_s1_ch_hl', 12),
          nanyi: makeChineseLessons('g4_s1_ch_ny', 12)
        },
        math: {
          kangxuan: [
            { id: 'u1', label: '第 1 單元 一億以內的數', period: 'midterm', topicKeys: ['g4_big_num'] },
            { id: 'u2', label: '第 2 單元 整數的乘法', period: 'midterm', topicKeys: ['g4_mul_big'] },
            { id: 'u3', label: '第 3 單元 角度', period: 'midterm', topicKeys: ['g4_angle_deg'] },
            { id: 'u4', label: '第 4 單元 整數的除法', period: 'midterm', topicKeys: ['g4_div_big'] },
            { id: 'u5', label: '第 5 單元 三角形', period: 'midterm', topicKeys: ['g4_triangle'] },
            { id: 'u6', label: '第 6 單元 整數四則計算', period: 'final', topicKeys: ['g4_four_ops_2step'] },
            { id: 'u7', label: '第 7 單元 公里與公尺', period: 'final', topicKeys: ['g4_km_m'] },
            { id: 'u8', label: '第 8 單元 分數（帶分數與假分數）', period: 'final', topicKeys: ['g4_frac_mixed'] },
            { id: 'u9', label: '第 9 單元 二位小數', period: 'final', topicKeys: ['g4_decimal_2dp'] }
          ],
          hanlin: [
            { id: 'u1', label: '第 1 單元 一億以內的數', period: 'midterm', topicKeys: ['g4_big_num'] },
            { id: 'u2', label: '第 2 單元 乘法', period: 'midterm', topicKeys: ['g4_mul_big'] },
            { id: 'u3', label: '第 3 單元 角度', period: 'midterm', topicKeys: ['g4_angle_deg'] },
            { id: 'u4', label: '第 4 單元 除法', period: 'midterm', topicKeys: ['g4_div_big'] },
            { id: 'u5', label: '第 5 單元 公里', period: 'midterm', topicKeys: ['g4_km_m'] },
            { id: 'u6', label: '第 6 單元 三角形', period: 'final', topicKeys: ['g4_triangle'] },
            { id: 'u7', label: '第 7 單元 假分數與帶分數', period: 'final', topicKeys: ['g4_frac_mixed'] },
            { id: 'u8', label: '第 8 單元 兩步驟併式四則運算', period: 'final', topicKeys: ['g4_four_ops_2step'] },
            { id: 'u9', label: '第 9 單元 小數（二位小數加減）', period: 'final', topicKeys: ['g4_decimal_2dp'] }
          ],
          nanyi: [
            { id: 'u1', label: '第 1 單元 一億以內的數', period: 'midterm', topicKeys: ['g4_big_num'] },
            { id: 'u2', label: '第 2 單元 乘法', period: 'midterm', topicKeys: ['g4_mul_big'] },
            { id: 'u3', label: '第 3 單元 角度', period: 'midterm', topicKeys: ['g4_angle_deg'] },
            { id: 'u4', label: '第 4 單元 除法', period: 'midterm', topicKeys: ['g4_div_big'] },
            { id: 'u5', label: '第 5 單元 三角形', period: 'midterm', topicKeys: ['g4_triangle'] },
            { id: 'u6', label: '第 6 單元 分數', period: 'final', topicKeys: ['g4_frac_mixed'] },
            { id: 'u7', label: '第 7 單元 整數四則', period: 'final', topicKeys: ['g4_four_ops_2step'] },
            { id: 'u8', label: '第 8 單元 公里', period: 'final', topicKeys: ['g4_km_m'] },
            { id: 'u9', label: '第 9 單元 小數', period: 'final', topicKeys: ['g4_decimal_2dp'] }
          ]
        },
        science: {
          kangxuan: [
            { id: 'u1', label: '第 1 單元 月亮', period: 'midterm', topicKeys: ['g4_s1_sc_moon'] },
            { id: 'u2', label: '第 2 單元 水域環境與水生生物', period: 'midterm', topicKeys: ['g4_s1_sc_aquatic'] },
            { id: 'u3', label: '第 3 單元 奇妙的光', period: 'final', topicKeys: ['g4_s1_sc_light'] },
            { id: 'u4', label: '第 4 單元 交通工具與能源', period: 'final', topicKeys: ['g4_s1_sc_energy'] }
          ],
          hanlin: [
            { id: 'u1', label: '第 1 單元 觀測月亮', period: 'midterm', topicKeys: ['g4_s1_sc_moon'] },
            { id: 'u2', label: '第 2 單元 水生家族', period: 'midterm', topicKeys: ['g4_s1_sc_aquatic'] },
            { id: 'u3', label: '第 3 單元 光的現象', period: 'final', topicKeys: ['g4_s1_sc_light'] },
            { id: 'u4', label: '第 4 單元 能源與交通工具', period: 'final', topicKeys: ['g4_s1_sc_energy'] }
          ],
          nanyi: [
            { id: 'u1', label: '第 1 單元 仰望月亮', period: 'midterm', topicKeys: ['g4_s1_sc_moon'] },
            { id: 'u2', label: '第 2 單元 水生生物世界', period: 'midterm', topicKeys: ['g4_s1_sc_aquatic'] },
            { id: 'u3', label: '第 3 單元 光的遊戲', period: 'final', topicKeys: ['g4_s1_sc_light'] },
            { id: 'u4', label: '第 4 單元 運輸工具與能源', period: 'final', topicKeys: ['g4_s1_sc_energy'] }
          ]
        },
        social: {
          kangxuan: [
            { id: 'u1', label: '第 1 單元 家鄉的環境與地圖', period: 'midterm', topicKeys: ['g4_s1_so_map'] },
            { id: 'u2', label: '第 2 單元 家鄉的先民與生活', period: 'midterm', topicKeys: ['g4_s1_so_pioneer'] },
            { id: 'u3', label: '第 3 單元 家鄉的傳統建築與信仰', period: 'final', topicKeys: ['g4_s1_so_culture'] },
            { id: 'u4', label: '第 4 單元 家鄉的節慶與禮俗', period: 'final', topicKeys: ['g4_s1_so_festival'] }
          ],
          hanlin: [
            { id: 'u1', label: '第 1 單元 認識家鄉環境', period: 'midterm', topicKeys: ['g4_s1_so_map'] },
            { id: 'u2', label: '第 2 單元 家鄉的開發與故事', period: 'midterm', topicKeys: ['g4_s1_so_pioneer'] },
            { id: 'u3', label: '第 3 單元 家鄉的生活與文化', period: 'final', topicKeys: ['g4_s1_so_culture'] },
            { id: 'u4', label: '第 4 單元 傳統節慶與風俗', period: 'final', topicKeys: ['g4_s1_so_festival'] }
          ],
          nanyi: [
            { id: 'u1', label: '第 1 單元 家鄉在哪裡', period: 'midterm', topicKeys: ['g4_s1_so_map'] },
            { id: 'u2', label: '第 2 單元 家鄉的早期生活', period: 'midterm', topicKeys: ['g4_s1_so_pioneer'] },
            { id: 'u3', label: '第 3 單元 家鄉的信仰與老建築', period: 'final', topicKeys: ['g4_s1_so_culture'] },
            { id: 'u4', label: '第 4 單元 歡樂的節慶', period: 'final', topicKeys: ['g4_s1_so_festival'] }
          ]
        },
        english: {
          kangxuan: makeEnglishUnits('g4_s1_en_kx'),
          hanlin: makeEnglishUnits('g4_s1_en_hl'),
          nanyi: makeEnglishUnits('g4_s1_en_ny')
        }
      },

      s2: {
        chinese: {
          kangxuan: makeChineseLessons('g4_s2_ch_kx', 12),
          hanlin: makeChineseLessons('g4_s2_ch_hl', 12),
          nanyi: makeChineseLessons('g4_s2_ch_ny', 12)
        },
        math: {
          kangxuan: [
            { id: 'u1', label: '第 1 單元 統計圖（長條圖與折線圖）', period: 'midterm', topicKeys: ['g4_bar_line_stat'] },
            { id: 'u2', label: '第 2 單元 分數的加減和整數倍', period: 'midterm', topicKeys: ['g4_frac_mul_int'] },
            { id: 'u3', label: '第 3 單元 概數', period: 'midterm', topicKeys: ['g4_approx_round'] },
            { id: 'u4', label: '第 4 單元 四邊形', period: 'midterm', topicKeys: ['g4_quadrilateral'] },
            { id: 'u5', label: '第 5 單元 周長與面積', period: 'final', topicKeys: ['g4_area_perimeter_sqm'] },
            { id: 'u6', label: '第 6 單元 小數乘以整數', period: 'final', topicKeys: ['g4_decimal_mul_int'] },
            { id: 'u7', label: '第 7 單元 時間的計算', period: 'final', topicKeys: ['g4_time_add_sub'] },
            { id: 'u8', label: '第 8 單元 體積（立方公分）', period: 'final', topicKeys: ['g4_volume_cube'] }
          ],
          hanlin: [
            { id: 'u1', label: '第 1 單元 概數', period: 'midterm', topicKeys: ['g4_approx_round'] },
            { id: 'u2', label: '第 2 單元 四邊形', period: 'midterm', topicKeys: ['g4_quadrilateral'] },
            { id: 'u3', label: '第 3 單元 周長與面積', period: 'midterm', topicKeys: ['g4_area_perimeter_sqm'] },
            { id: 'u4', label: '第 4 單元 分數的整數倍與等值分數', period: 'midterm', topicKeys: ['g4_frac_mul_int'] },
            { id: 'u5', label: '第 5 單元 統計圖表', period: 'final', topicKeys: ['g4_bar_line_stat'] },
            { id: 'u6', label: '第 6 單元 小數乘以整數', period: 'final', topicKeys: ['g4_decimal_mul_int'] },
            { id: 'u7', label: '第 7 單元 時間的加減', period: 'final', topicKeys: ['g4_time_add_sub'] },
            { id: 'u8', label: '第 8 單元 體積', period: 'final', topicKeys: ['g4_volume_cube'] }
          ],
          nanyi: [
            { id: 'u1', label: '第 1 單元 概數', period: 'midterm', topicKeys: ['g4_approx_round'] },
            { id: 'u2', label: '第 2 單元 垂直、平行和四邊形', period: 'midterm', topicKeys: ['g4_quadrilateral'] },
            { id: 'u3', label: '第 3 單元 分數乘以整數', period: 'midterm', topicKeys: ['g4_frac_mul_int'] },
            { id: 'u4', label: '第 4 單元 周長和面積', period: 'midterm', topicKeys: ['g4_area_perimeter_sqm'] },
            { id: 'u5', label: '第 5 單元 小數的乘法', period: 'final', topicKeys: ['g4_decimal_mul_int'] },
            { id: 'u6', label: '第 6 單元 時間的計算', period: 'final', topicKeys: ['g4_time_add_sub'] },
            { id: 'u7', label: '第 7 單元 體積', period: 'final', topicKeys: ['g4_volume_cube'] },
            { id: 'u8', label: '第 8 單元 統計圖', period: 'final', topicKeys: ['g4_bar_line_stat'] }
          ]
        },
        science: {
          kangxuan: [
            { id: 'u1', label: '第 1 單元 昆蟲世界', period: 'midterm', topicKeys: ['g4_s2_sc_insect'] },
            { id: 'u2', label: '第 2 單元 奇妙的電路', period: 'midterm', topicKeys: ['g4_s2_sc_circuit'] },
            { id: 'u3', label: '第 3 單元 水的移動（毛細與虹吸）', period: 'final', topicKeys: ['g4_s2_sc_capillary'] },
            { id: 'u4', label: '第 4 單元 岩石、礦物與地震防災', period: 'final', topicKeys: ['g4_s2_sc_earth'] }
          ],
          hanlin: [
            { id: 'u1', label: '第 1 單元 水的奇妙現象', period: 'midterm', topicKeys: ['g4_s2_sc_capillary'] },
            { id: 'u2', label: '第 2 單元 昆蟲的成長', period: 'midterm', topicKeys: ['g4_s2_sc_insect'] },
            { id: 'u3', label: '第 3 單元 通路與電路', period: 'final', topicKeys: ['g4_s2_sc_circuit'] },
            { id: 'u4', label: '第 4 單元 大地的奧秘', period: 'final', topicKeys: ['g4_s2_sc_earth'] }
          ],
          nanyi: [
            { id: 'u1', label: '第 1 單元 昆蟲王國', period: 'midterm', topicKeys: ['g4_s2_sc_insect'] },
            { id: 'u2', label: '第 2 單元 水的移動', period: 'midterm', topicKeys: ['g4_s2_sc_capillary'] },
            { id: 'u3', label: '第 3 單元 燈泡亮起來', period: 'final', topicKeys: ['g4_s2_sc_circuit'] },
            { id: 'u4', label: '第 4 單元 變動的大地', period: 'final', topicKeys: ['g4_s2_sc_earth'] }
          ]
        },
        social: {
          kangxuan: [
            { id: 'u1', label: '第 1 單元 家鄉的產業發展', period: 'midterm', topicKeys: ['g4_s2_so_industry'] },
            { id: 'u2', label: '第 2 單元 家鄉的交通與通訊', period: 'midterm', topicKeys: ['g4_s2_so_transport'] },
            { id: 'u3', label: '第 3 單元 家鄉的人口與變遷', period: 'final', topicKeys: ['g4_s2_so_pop'] },
            { id: 'u4', label: '第 4 單元 打造美好家鄉', period: 'final', topicKeys: ['g4_s2_so_future'] }
          ],
          hanlin: [
            { id: 'u1', label: '第 1 單元 家鄉的經濟與產業', period: 'midterm', topicKeys: ['g4_s2_so_industry'] },
            { id: 'u2', label: '第 2 單元 便利的交通與資訊', period: 'midterm', topicKeys: ['g4_s2_so_transport'] },
            { id: 'u3', label: '第 3 單元 家鄉的改變與挑戰', period: 'final', topicKeys: ['g4_s2_so_pop'] },
            { id: 'u4', label: '第 4 單元 家鄉新願景', period: 'final', topicKeys: ['g4_s2_so_future'] }
          ],
          nanyi: [
            { id: 'u1', label: '第 1 單元 家鄉的農工與服務業', period: 'midterm', topicKeys: ['g4_s2_so_industry'] },
            { id: 'u2', label: '第 2 單元 交通與生活', period: 'midterm', topicKeys: ['g4_s2_so_transport'] },
            { id: 'u3', label: '第 3 單元 家鄉的變遷', period: 'final', topicKeys: ['g4_s2_so_pop'] },
            { id: 'u4', label: '第 4 單元 關愛我們的家鄉', period: 'final', topicKeys: ['g4_s2_so_future'] }
          ]
        },
        english: {
          kangxuan: makeEnglishUnits('g4_s2_en_kx'),
          hanlin: makeEnglishUnits('g4_s2_en_hl'),
          nanyi: makeEnglishUnits('g4_s2_en_ny')
        }
      }
    },

    /* ==================== 五年級 (g5) ==================== */
    g5: {
      // 五上嚴格保留已核對之 108 課綱目錄（不超綱：數學無表面積/容積/百分率、社會無清領日治）
      s1: {
        chinese: {
          kangxuan: makeChineseLessons('g5_s1_ch_kx', 12),
          hanlin: makeChineseLessons('g5_s1_ch_hl', 12),
          nanyi: [
            { id: 'l1', label: '第 1 課 幸福筆記本', period: 'midterm', topicKeys: ['g5_s1_ch_ny_l1'] },
            { id: 'l2', label: '第 2 課 做人做事做長久', period: 'midterm', topicKeys: ['g5_s1_ch_ny_l2'] },
            { id: 'l3', label: '第 3 課 孔雀錯了', period: 'midterm', topicKeys: ['g5_s1_ch_ny_l3'] },
            { id: 'l4', label: '第 4 課 特別的海', period: 'midterm', topicKeys: ['g5_s1_ch_ny_l4'] },
            { id: 'l5', label: '第 5 課 漫遊花東', period: 'midterm', topicKeys: ['g5_s1_ch_ny_l5'] },
            { id: 'l6', label: '第 6 課 護送螃蟹過馬路', period: 'midterm', topicKeys: ['g5_s1_ch_ny_l6'] },
            { id: 'l7', label: '第 7 課 高第的魔法建築', period: 'final', topicKeys: ['g5_s1_ch_ny_l7'] },
            { id: 'l8', label: '第 8 課 嘗嘗我的家鄉味', period: 'final', topicKeys: ['g5_s1_ch_ny_l8'] },
            { id: 'l9', label: '第 9 課 小小力量將世界照亮', period: 'final', topicKeys: ['g5_s1_ch_ny_l9'] },
            { id: 'l10', label: '第 10 課 男生說，女生說', period: 'final', topicKeys: ['g5_s1_ch_ny_l10'] },
            { id: 'l11', label: '第 11 課 耶誕禮物', period: 'final', topicKeys: ['g5_s1_ch_ny_l11'] },
            { id: 'l12', label: '第 12 課 漫遊詩情', period: 'final', topicKeys: ['g5_s1_ch_ny_l12'] }
          ]
        },
        math: {
          kangxuan: [
            { id: 'u1', label: '第 1 單元 多位小數的加減', period: 'midterm', topicKeys: ['g5_decimal_add_sub'] },
            { id: 'u2', label: '第 2 單元 因數與公因數', period: 'midterm', topicKeys: ['g5_factors_gcd'] },
            { id: 'u3', label: '第 3 單元 倍數與公倍數', period: 'midterm', topicKeys: ['g5_multiples_lcm'] },
            { id: 'u4', label: '第 4 單元 擴分、約分和通分', period: 'midterm', topicKeys: ['g5_fraction_equiv'] },
            { id: 'u5', label: '第 5 單元 多邊形與扇形', period: 'midterm', topicKeys: ['g5_polygon_sector'] },
            { id: 'u6', label: '第 6 單元 異分母分數的加減', period: 'final', topicKeys: ['g5_frac_diff_add_sub'] },
            { id: 'u7', label: '第 7 單元 線對稱圖形', period: 'final', topicKeys: ['g5_symmetry'] },
            { id: 'u8', label: '第 8 單元 整數四則運算', period: 'final', topicKeys: ['g5_int_four_ops'] },
            { id: 'u9', label: '第 9 單元 面積', period: 'final', topicKeys: ['g5_area_shapes'] },
            { id: 'u10', label: '第 10 單元 柱體、錐體和球', period: 'final', topicKeys: ['g5_solid_shapes'] }
          ],
          hanlin: [
            { id: 'u1', label: '第 1 單元 折線圖', period: 'midterm', topicKeys: ['g5_line_graph'] },
            { id: 'u2', label: '第 2 單元 倍數與因數', period: 'midterm', topicKeys: ['g5_factors_gcd', 'g5_multiples_lcm'] },
            { id: 'u3', label: '第 3 單元 平面圖形', period: 'midterm', topicKeys: ['g5_polygon_sector'] },
            { id: 'u4', label: '第 4 單元 公倍數與公因數', period: 'midterm', topicKeys: ['g5_factors_gcd', 'g5_multiples_lcm'] },
            { id: 'u5', label: '第 5 單元 立體形體', period: 'midterm', topicKeys: ['g5_solid_shapes'] },
            { id: 'u6', label: '第 6 單元 整數四則運算', period: 'final', topicKeys: ['g5_int_four_ops'] },
            { id: 'u7', label: '第 7 單元 擴分、約分和異分母分數加減', period: 'final', topicKeys: ['g5_fraction_equiv', 'g5_frac_diff_add_sub'] },
            { id: 'u8', label: '第 8 單元 面積', period: 'final', topicKeys: ['g5_area_shapes'] },
            { id: 'u9', label: '第 9 單元 乘以幾分之一', period: 'final', topicKeys: ['g5_frac_unit_mul'] },
            { id: 'u10', label: '第 10 單元 扇形', period: 'final', topicKeys: ['g5_polygon_sector'] }
          ],
          nanyi: [
            { id: 'u1', label: '第 1 單元 乘法和除法', period: 'midterm', topicKeys: ['g5_big_mul_div'] },
            { id: 'u2', label: '第 2 單元 因數和倍數', period: 'midterm', topicKeys: ['g5_factors_gcd', 'g5_multiples_lcm'] },
            { id: 'u3', label: '第 3 單元 多邊形', period: 'midterm', topicKeys: ['g5_polygon_sector'] },
            { id: 'u4', label: '第 4 單元 擴分、約分和通分', period: 'midterm', topicKeys: ['g5_fraction_equiv'] },
            { id: 'u5', label: '第 5 單元 線對稱圖形', period: 'midterm', topicKeys: ['g5_symmetry'] },
            { id: 'u6', label: '第 6 單元 異分母分數的加減', period: 'final', topicKeys: ['g5_frac_diff_add_sub'] },
            { id: 'u7', label: '第 7 單元 整數四則計算', period: 'final', topicKeys: ['g5_int_four_ops'] },
            { id: 'u8', label: '第 8 單元 平行四邊形、三角形和梯形的面積', period: 'final', topicKeys: ['g5_area_shapes'] },
            { id: 'u9', label: '第 9 單元 時間的乘除', period: 'final', topicKeys: ['g5_time_mul_div'] },
            { id: 'u10', label: '第 10 單元 柱體、錐體和球', period: 'final', topicKeys: ['g5_solid_shapes'] }
          ]
        },
        science: {
          kangxuan: [
            { id: 'u1', label: '第 1 單元 動物世界', period: 'midterm', topicKeys: ['g5_s1_sc_animals'] },
            { id: 'u2', label: '第 2 單元 探索聲光世界', period: 'midterm', topicKeys: ['g5_s1_sc_sound_light'] },
            { id: 'u3', label: '第 3 單元 空氣的組成與反應', period: 'final', topicKeys: ['g5_s1_sc_burn_rust'] },
            { id: 'u4', label: '第 4 單元 神秘的天空', period: 'final', topicKeys: ['g5_s1_sc_sky'] }
          ],
          hanlin: [
            { id: 'u1', label: '第 1 單元 觀測太陽與星空', period: 'midterm', topicKeys: ['g5_s1_sc_sky'] },
            { id: 'u2', label: '第 2 單元 動物的行為與繁殖', period: 'midterm', topicKeys: ['g5_s1_sc_animals'] },
            { id: 'u3', label: '第 3 單元 聲音與樂器', period: 'final', topicKeys: ['g5_s1_sc_sound_light'] },
            { id: 'u4', label: '第 4 單元 氧氣、二氧化碳與燃燒生鏽', period: 'final', topicKeys: ['g5_s1_sc_burn_rust'] }
          ],
          nanyi: [
            { id: 'u1', label: '第 1 單元 太陽與四季星空', period: 'midterm', topicKeys: ['g5_s1_sc_sky'] },
            { id: 'u2', label: '第 2 單元 動物的生活', period: 'midterm', topicKeys: ['g5_s1_sc_animals'] },
            { id: 'u3', label: '第 3 單元 聲音與光的變化', period: 'final', topicKeys: ['g5_s1_sc_sound_light'] },
            { id: 'u4', label: '第 4 單元 燃燒與防鏽', period: 'final', topicKeys: ['g5_s1_sc_burn_rust'] }
          ]
        },
        social: {
          kangxuan: [
            { id: 'u1', label: '第 1 單元 臺灣我的家', period: 'midterm', topicKeys: ['g5_s1_so_home'] },
            { id: 'u2', label: '第 2 單元 臺灣的自然環境與生活', period: 'midterm', topicKeys: ['g5_s1_so_env'] },
            { id: 'u3', label: '第 3 單元 尋根探源話臺灣', period: 'final', topicKeys: ['g5_s1_so_prehistory'] },
            { id: 'u4', label: '第 4 單元 大航海時代的臺灣', period: 'final', topicKeys: ['g5_s1_so_maritime'] }
          ],
          hanlin: [
            { id: 'u1', label: '第 1 單元 認識臺灣的地理位置', period: 'midterm', topicKeys: ['g5_s1_so_home'] },
            { id: 'u2', label: '第 2 單元 臺灣的地形、氣候與水文', period: 'midterm', topicKeys: ['g5_s1_so_env'] },
            { id: 'u3', label: '第 3 單元 史前臺灣與原住民族', period: 'final', topicKeys: ['g5_s1_so_prehistory'] },
            { id: 'u4', label: '第 4 單元 大航海時代與荷西鄭時期', period: 'final', topicKeys: ['g5_s1_so_maritime'] }
          ],
          nanyi: [
            { id: 'u1', label: '第 1 單元 美麗之島臺灣', period: 'midterm', topicKeys: ['g5_s1_so_home'] },
            { id: 'u2', label: '第 2 單元 自然環境與住民生活', period: 'midterm', topicKeys: ['g5_s1_so_env'] },
            { id: 'u3', label: '第 3 單元 臺灣的史前文化與原住民', period: 'final', topicKeys: ['g5_s1_so_prehistory'] },
            { id: 'u4', label: '第 4 單元 大航海時代的臺灣', period: 'final', topicKeys: ['g5_s1_so_maritime'] }
          ]
        },
        english: {
          kangxuan: makeEnglishUnits('g5_s1_en_kx'),
          hanlin: makeEnglishUnits('g5_s1_en_hl'),
          nanyi: makeEnglishUnits('g5_s1_en_ny')
        }
      },

      s2: {
        chinese: {
          kangxuan: makeChineseLessons('g5_s2_ch_kx', 12),
          hanlin: makeChineseLessons('g5_s2_ch_hl', 12),
          nanyi: makeChineseLessons('g5_s2_ch_ny', 12)
        },
        math: {
          kangxuan: [
            { id: 'u1', label: '第 1 單元 體積（長方體與正方體）', period: 'midterm', topicKeys: ['g5_volume_prism'] },
            { id: 'u2', label: '第 2 單元 分數的計算（分數乘法）', period: 'midterm', topicKeys: ['g5_frac_mul'] },
            { id: 'u3', label: '第 3 單元 容積', period: 'midterm', topicKeys: ['g5_capacity'] },
            { id: 'u4', label: '第 4 單元 小數的乘法', period: 'midterm', topicKeys: ['g5_decimal_mul'] },
            { id: 'u5', label: '第 5 單元 大單位（公噸、公畝、公頃、平方公里）', period: 'midterm', topicKeys: ['g5_area_units', 'g5_weight_ton'] },
            { id: 'u6', label: '第 6 單元 整數、小數除以整數', period: 'final', topicKeys: ['g5_decimal_div_int'] },
            { id: 'u7', label: '第 7 單元 表面積', period: 'final', topicKeys: ['g5_surface_area'] },
            { id: 'u8', label: '第 8 單元 比率與百分率', period: 'final', topicKeys: ['g5_percent_ratio'] },
            { id: 'u9', label: '第 9 單元 用符號代表數（未知數）', period: 'final', topicKeys: ['g5_unknown_x'] }
          ],
          hanlin: [
            { id: 'u1', label: '第 1 單元 數的十進位結構與大單位', period: 'midterm', topicKeys: ['g5_area_units', 'g5_weight_ton'] },
            { id: 'u2', label: '第 2 單元 分數乘法', period: 'midterm', topicKeys: ['g5_frac_mul'] },
            { id: 'u3', label: '第 3 單元 長方體與正方體的體積', period: 'midterm', topicKeys: ['g5_volume_prism'] },
            { id: 'u4', label: '第 4 單元 小數乘法', period: 'midterm', topicKeys: ['g5_decimal_mul'] },
            { id: 'u5', label: '第 5 單元 容積與容量', period: 'midterm', topicKeys: ['g5_capacity'] },
            { id: 'u6', label: '第 6 單元 整數與小數除以整數', period: 'final', topicKeys: ['g5_decimal_div_int'] },
            { id: 'u7', label: '第 7 單元 表面積', period: 'final', topicKeys: ['g5_surface_area'] },
            { id: 'u8', label: '第 8 單元 比率與百分率', period: 'final', topicKeys: ['g5_percent_ratio'] },
            { id: 'u9', label: '第 9 單元 未知數與列式解題', period: 'final', topicKeys: ['g5_unknown_x'] }
          ],
          nanyi: [
            { id: 'u1', label: '第 1 單元 分數的乘法', period: 'midterm', topicKeys: ['g5_frac_mul'] },
            { id: 'u2', label: '第 2 單元 小數的乘法', period: 'midterm', topicKeys: ['g5_decimal_mul'] },
            { id: 'u3', label: '第 3 單元 體積', period: 'midterm', topicKeys: ['g5_volume_prism'] },
            { id: 'u4', label: '第 4 單元 整數、小數除以整數', period: 'midterm', topicKeys: ['g5_decimal_div_int'] },
            { id: 'u5', label: '第 5 單元 容積', period: 'midterm', topicKeys: ['g5_capacity'] },
            { id: 'u6', label: '第 6 單元 表面積', period: 'final', topicKeys: ['g5_surface_area'] },
            { id: 'u7', label: '第 7 單元 比率和百分率', period: 'final', topicKeys: ['g5_percent_ratio'] },
            { id: 'u8', label: '第 8 單元 生活中的大單位', period: 'final', topicKeys: ['g5_area_units', 'g5_weight_ton'] },
            { id: 'u9', label: '第 9 單元 怎樣列式（未知數）', period: 'final', topicKeys: ['g5_unknown_x'] }
          ]
        },
        science: {
          kangxuan: [
            { id: 'u1', label: '第 1 單元 植物世界面面觀', period: 'midterm', topicKeys: ['g5_s2_sc_plants'] },
            { id: 'u2', label: '第 2 單元 水溶液的性質（酸鹼）', period: 'midterm', topicKeys: ['g5_s2_sc_acid_base'] },
            { id: 'u3', label: '第 3 單元 力與運動（摩擦力）', period: 'final', topicKeys: ['g5_s2_sc_force'] },
            { id: 'u4', label: '第 4 單元 熱與物質變化', period: 'final', topicKeys: ['g5_s2_sc_heat'] }
          ],
          hanlin: [
            { id: 'u1', label: '第 1 單元 奇妙的植物', period: 'midterm', topicKeys: ['g5_s2_sc_plants'] },
            { id: 'u2', label: '第 2 單元 酸鹼水溶液', period: 'midterm', topicKeys: ['g5_s2_sc_acid_base'] },
            { id: 'u3', label: '第 3 單元 力的作用與摩擦', period: 'final', topicKeys: ['g5_s2_sc_force'] },
            { id: 'u4', label: '第 4 單元 熱的傳播與保溫', period: 'final', topicKeys: ['g5_s2_sc_heat'] }
          ],
          nanyi: [
            { id: 'u1', label: '第 1 單元 植物的構造與繁殖', period: 'midterm', topicKeys: ['g5_s2_sc_plants'] },
            { id: 'u2', label: '第 2 單元 水溶液與酸鹼性', period: 'midterm', topicKeys: ['g5_s2_sc_acid_base'] },
            { id: 'u3', label: '第 3 單元 認識力與摩擦力', period: 'final', topicKeys: ['g5_s2_sc_force'] },
            { id: 'u4', label: '第 4 單元 熱的影響與傳播', period: 'final', topicKeys: ['g5_s2_sc_heat'] }
          ]
        },
        social: {
          kangxuan: [
            { id: 'u1', label: '第 1 單元 清帝國時期的臺灣', period: 'midterm', topicKeys: ['g5_s2_so_qing'] },
            { id: 'u2', label: '第 2 單元 日治時期的臺灣', period: 'midterm', topicKeys: ['g5_s2_so_jp'] },
            { id: 'u3', label: '第 3 單元 戰後臺灣的發展', period: 'final', topicKeys: ['g5_s2_so_postwar'] },
            { id: 'u4', label: '第 4 單元 多元文化與人口變遷', period: 'final', topicKeys: ['g5_s2_so_modern'] }
          ],
          hanlin: [
            { id: 'u1', label: '第 1 單元 唐山過臺灣（清領時期）', period: 'midterm', topicKeys: ['g5_s2_so_qing'] },
            { id: 'u2', label: '第 2 單元 日治時代的現代化與社會', period: 'midterm', topicKeys: ['g5_s2_so_jp'] },
            { id: 'u3', label: '第 3 單元 戰後民主與經濟奇蹟', period: 'final', topicKeys: ['g5_s2_so_postwar'] },
            { id: 'u4', label: '第 4 單元 邁向多元的新臺灣', period: 'final', topicKeys: ['g5_s2_so_modern'] }
          ],
          nanyi: [
            { id: 'u1', label: '第 1 單元 清帝國統治下的臺灣', period: 'midterm', topicKeys: ['g5_s2_so_qing'] },
            { id: 'u2', label: '第 2 單元 日治時期的臺灣社會', period: 'midterm', topicKeys: ['g5_s2_so_jp'] },
            { id: 'u3', label: '第 3 單元 戰後臺灣的成長', period: 'final', topicKeys: ['g5_s2_so_postwar'] },
            { id: 'u4', label: '第 4 單元 當代臺灣生活', period: 'final', topicKeys: ['g5_s2_so_modern'] }
          ]
        },
        english: {
          kangxuan: makeEnglishUnits('g5_s2_en_kx'),
          hanlin: makeEnglishUnits('g5_s2_en_hl'),
          nanyi: makeEnglishUnits('g5_s2_en_ny')
        }
      }
    },

    /* ==================== 六年級 (g6) ==================== */
    g6: {
      s1: {
        chinese: {
          kangxuan: makeChineseLessons('g6_s1_ch_kx', 12),
          hanlin: makeChineseLessons('g6_s1_ch_hl', 12),
          nanyi: makeChineseLessons('g6_s1_ch_ny', 12)
        },
        math: {
          kangxuan: [
            { id: 'u1', label: '第 1 單元 最大公因數與最小公倍數（質因數分解）', period: 'midterm', topicKeys: ['g6_prime_gcd_lcm'] },
            { id: 'u2', label: '第 2 單元 分數除法', period: 'midterm', topicKeys: ['g6_frac_div'] },
            { id: 'u3', label: '第 3 單元 數量關係（規律與間隔）', period: 'midterm', topicKeys: ['g6_pattern_rule'] },
            { id: 'u4', label: '第 4 單元 小數除法', period: 'midterm', topicKeys: ['g6_decimal_div'] },
            { id: 'u5', label: '第 5 單元 比與比值', period: 'midterm', topicKeys: ['g6_ratio_prop'] },
            { id: 'u6', label: '第 6 單元 圓周長與扇形周長', period: 'final', topicKeys: ['g6_circle_circum'] },
            { id: 'u7', label: '第 7 單元 圓面積與扇形面積', period: 'final', topicKeys: ['g6_circle_area'] },
            { id: 'u8', label: '第 8 單元 放大圖、縮圖與比例尺', period: 'final', topicKeys: ['g6_scale_map'] },
            { id: 'u9', label: '第 9 單元 速率基礎', period: 'final', topicKeys: ['g6_speed_basic'] }
          ],
          hanlin: [
            { id: 'u1', label: '第 1 單元 質因數分解和短除法', period: 'midterm', topicKeys: ['g6_prime_gcd_lcm'] },
            { id: 'u2', label: '第 2 單元 分數的除法', period: 'midterm', topicKeys: ['g6_frac_div'] },
            { id: 'u3', label: '第 3 單元 小數的除法', period: 'midterm', topicKeys: ['g6_decimal_div'] },
            { id: 'u4', label: '第 4 單元 圓周率與圓周長', period: 'midterm', topicKeys: ['g6_circle_circum'] },
            { id: 'u5', label: '第 5 單元 比、比值與正比', period: 'midterm', topicKeys: ['g6_ratio_prop'] },
            { id: 'u6', label: '第 6 單元 圓面積與扇形面積', period: 'final', topicKeys: ['g6_circle_area'] },
            { id: 'u7', label: '第 7 單元 縮放圖與比例尺', period: 'final', topicKeys: ['g6_scale_map'] },
            { id: 'u8', label: '第 8 單元 怎樣解題（規律）', period: 'final', topicKeys: ['g6_pattern_rule'] },
            { id: 'u9', label: '第 9 單元 速率', period: 'final', topicKeys: ['g6_speed_basic'] }
          ],
          nanyi: [
            { id: 'u1', label: '第 1 單元 質因數分解與最大公因數、最小公倍數', period: 'midterm', topicKeys: ['g6_prime_gcd_lcm'] },
            { id: 'u2', label: '第 2 單元 分數的除法', period: 'midterm', topicKeys: ['g6_frac_div'] },
            { id: 'u3', label: '第 3 單元 小數的除法', period: 'midterm', topicKeys: ['g6_decimal_div'] },
            { id: 'u4', label: '第 4 單元 比和比值', period: 'midterm', topicKeys: ['g6_ratio_prop'] },
            { id: 'u5', label: '第 5 單元 圓周率和圓面積', period: 'final', topicKeys: ['g6_circle_circum', 'g6_circle_area'] },
            { id: 'u6', label: '第 6 單元 扇形面積', period: 'final', topicKeys: ['g6_circle_area'] },
            { id: 'u7', label: '第 7 單元 比例尺與縮放圖', period: 'final', topicKeys: ['g6_scale_map'] },
            { id: 'u8', label: '第 8 單元 速率與距離', period: 'final', topicKeys: ['g6_speed_basic'] },
            { id: 'u9', label: '第 9 單元 數量規律', period: 'final', topicKeys: ['g6_pattern_rule'] }
          ]
        },
        science: {
          kangxuan: [
            { id: 'u1', label: '第 1 單元 大氣與天氣變化（鋒面、颱風）', period: 'midterm', topicKeys: ['g6_s1_sc_weather'] },
            { id: 'u2', label: '第 2 單元 食物保存與微生物', period: 'midterm', topicKeys: ['g6_s1_sc_microbe'] },
            { id: 'u3', label: '第 3 單元 電與磁（電磁鐵）', period: 'final', topicKeys: ['g6_s1_sc_electromagnet'] },
            { id: 'u4', label: '第 4 單元 簡單機械（槓桿、滑輪、輪軸）', period: 'final', topicKeys: ['g6_s1_sc_machine'] }
          ],
          hanlin: [
            { id: 'u1', label: '第 1 單元 天氣的變化', period: 'midterm', topicKeys: ['g6_s1_sc_weather'] },
            { id: 'u2', label: '第 2 單元 食品保存與發酵', period: 'midterm', topicKeys: ['g6_s1_sc_microbe'] },
            { id: 'u3', label: '第 3 單元 奇妙的電磁鐵', period: 'final', topicKeys: ['g6_s1_sc_electromagnet'] },
            { id: 'u4', label: '第 4 單元 省力機械與槓桿', period: 'final', topicKeys: ['g6_s1_sc_machine'] }
          ],
          nanyi: [
            { id: 'u1', label: '第 1 單元 氣象與颱風', period: 'midterm', topicKeys: ['g6_s1_sc_weather'] },
            { id: 'u2', label: '第 2 單元 微生物與食物保存', period: 'midterm', topicKeys: ['g6_s1_sc_microbe'] },
            { id: 'u3', label: '第 3 單元 電磁作用', period: 'final', topicKeys: ['g6_s1_sc_electromagnet'] },
            { id: 'u4', label: '第 4 單元 簡單機械原理', period: 'final', topicKeys: ['g6_s1_sc_machine'] }
          ]
        },
        social: {
          kangxuan: [
            { id: 'u1', label: '第 1 單元 民主法治與政府組織', period: 'midterm', topicKeys: ['g6_s1_so_law'] },
            { id: 'u2', label: '第 2 單元 公民的權利與義務', period: 'midterm', topicKeys: ['g6_s1_so_citizen'] },
            { id: 'u3', label: '第 3 單元 經濟活動與投資理財', period: 'final', topicKeys: ['g6_s1_so_econ'] },
            { id: 'u4', label: '第 4 單元 科技發展與生活變遷', period: 'final', topicKeys: ['g6_s1_so_tech'] }
          ],
          hanlin: [
            { id: 'u1', label: '第 1 單元 法律就在生活中', period: 'midterm', topicKeys: ['g6_s1_so_law'] },
            { id: 'u2', label: '第 2 單元 現代好公民', period: 'midterm', topicKeys: ['g6_s1_so_citizen'] },
            { id: 'u3', label: '第 3 單元 生產、消費與理財', period: 'final', topicKeys: ['g6_s1_so_econ'] },
            { id: 'u4', label: '第 4 單元 科技與媒體識讀', period: 'final', topicKeys: ['g6_s1_so_tech'] }
          ],
          nanyi: [
            { id: 'u1', label: '第 1 單元 憲法與民主法治', period: 'midterm', topicKeys: ['g6_s1_so_law'] },
            { id: 'u2', label: '第 2 單元 公民參與和責任', period: 'midterm', topicKeys: ['g6_s1_so_citizen'] },
            { id: 'u3', label: '第 3 單元 生活中的經濟學', period: 'final', topicKeys: ['g6_s1_so_econ'] },
            { id: 'u4', label: '第 4 單元 科技時代的挑戰', period: 'final', topicKeys: ['g6_s1_so_tech'] }
          ]
        },
        english: {
          kangxuan: makeEnglishUnits('g6_s1_en_kx'),
          hanlin: makeEnglishUnits('g6_s1_en_hl'),
          nanyi: makeEnglishUnits('g6_s1_en_ny')
        }
      },

      s2: {
        chinese: {
          kangxuan: makeChineseLessons('g6_s2_ch_kx', 10),
          hanlin: makeChineseLessons('g6_s2_ch_hl', 10),
          nanyi: makeChineseLessons('g6_s2_ch_ny', 10)
        },
        math: {
          kangxuan: [
            { id: 'u1', label: '第 1 單元 分數與小數的四則運算', period: 'midterm', topicKeys: ['g6_frac_dec_mix'] },
            { id: 'u2', label: '第 2 單元 角柱與圓柱（體積與表面積）', period: 'midterm', topicKeys: ['g6_prism_cylinder_vol'] },
            { id: 'u3', label: '第 3 單元 速率進階應用', period: 'midterm', topicKeys: ['g6_speed_adv'] },
            { id: 'u4', label: '第 4 單元 基準量與比較量', period: 'final', topicKeys: ['g6_base_compare'] },
            { id: 'u5', label: '第 5 單元 怎樣解題（雞兔、年齡、平均）', period: 'final', topicKeys: ['g6_solve_problems'] },
            { id: 'u6', label: '第 6 單元 圓形圖與圓形百分圖', period: 'final', topicKeys: ['g6_pie_chart'] }
          ],
          hanlin: [
            { id: 'u1', label: '第 1 單元 小數與分數的四則運算', period: 'midterm', topicKeys: ['g6_frac_dec_mix'] },
            { id: 'u2', label: '第 2 單元 柱體的體積與表面積', period: 'midterm', topicKeys: ['g6_prism_cylinder_vol'] },
            { id: 'u3', label: '第 3 單元 基準量與比較量', period: 'midterm', topicKeys: ['g6_base_compare'] },
            { id: 'u4', label: '第 4 單元 速率應用（相向、追趕、平均）', period: 'final', topicKeys: ['g6_speed_adv'] },
            { id: 'u5', label: '第 5 單元 怎樣解題', period: 'final', topicKeys: ['g6_solve_problems'] },
            { id: 'u6', label: '第 6 單元 圓形圖', period: 'final', topicKeys: ['g6_pie_chart'] }
          ],
          nanyi: [
            { id: 'u1', label: '第 1 單元 分數與小數混合計算', period: 'midterm', topicKeys: ['g6_frac_dec_mix'] },
            { id: 'u2', label: '第 2 單元 速率的應用', period: 'midterm', topicKeys: ['g6_speed_adv'] },
            { id: 'u3', label: '第 3 單元 柱體體積與表面積', period: 'midterm', topicKeys: ['g6_prism_cylinder_vol'] },
            { id: 'u4', label: '第 4 單元 基準量與比較量', period: 'final', topicKeys: ['g6_base_compare'] },
            { id: 'u5', label: '第 5 單元 怎樣解題', period: 'final', topicKeys: ['g6_solve_problems'] },
            { id: 'u6', label: '第 6 單元 圓形百分圖', period: 'final', topicKeys: ['g6_pie_chart'] }
          ]
        },
        science: {
          kangxuan: [
            { id: 'u1', label: '第 1 單元 生物與環境（生態系）', period: 'midterm', topicKeys: ['g6_s2_sc_eco'] },
            { id: 'u2', label: '第 2 單元 資源利用與永續發展', period: 'midterm', topicKeys: ['g6_s2_sc_sustain'] },
            { id: 'u3', label: '第 3 單元 能源與節能減碳', period: 'final', topicKeys: ['g6_s2_sc_carbon'] }
          ],
          hanlin: [
            { id: 'u1', label: '第 1 單元 生物多樣性與生態平衡', period: 'midterm', topicKeys: ['g6_s2_sc_eco'] },
            { id: 'u2', label: '第 2 單元 守護地球環境', period: 'midterm', topicKeys: ['g6_s2_sc_sustain'] },
            { id: 'u3', label: '第 3 單元 再生能源與生活', period: 'final', topicKeys: ['g6_s2_sc_carbon'] }
          ],
          nanyi: [
            { id: 'u1', label: '第 1 單元 生態系與食物網', period: 'midterm', topicKeys: ['g6_s2_sc_eco'] },
            { id: 'u2', label: '第 2 單元 環境保護與永續', period: 'midterm', topicKeys: ['g6_s2_sc_sustain'] },
            { id: 'u3', label: '第 3 單元 能源開發與節能', period: 'final', topicKeys: ['g6_s2_sc_carbon'] }
          ]
        },
        social: {
          kangxuan: [
            { id: 'u1', label: '第 1 單元 放眼看世界（世界文化與地理）', period: 'midterm', topicKeys: ['g6_s2_so_world'] },
            { id: 'u2', label: '第 2 單元 全球化與國際組織', period: 'midterm', topicKeys: ['g6_s2_so_global'] },
            { id: 'u3', label: '第 3 單元 地球村的挑戰與永續', period: 'final', topicKeys: ['g6_s2_so_sdg'] }
          ],
          hanlin: [
            { id: 'u1', label: '第 1 單元 世界文化大不同', period: 'midterm', topicKeys: ['g6_s2_so_world'] },
            { id: 'u2', label: '第 2 單元 跨國合作與國際組織', period: 'midterm', topicKeys: ['g6_s2_so_global'] },
            { id: 'u3', label: '第 3 單元 邁向永續地球村', period: 'final', topicKeys: ['g6_s2_so_sdg'] }
          ],
          nanyi: [
            { id: 'u1', label: '第 1 單元 認識世界各地', period: 'midterm', topicKeys: ['g6_s2_so_world'] },
            { id: 'u2', label: '第 2 單元 全球關聯與國際交流', period: 'midterm', topicKeys: ['g6_s2_so_global'] },
            { id: 'u3', label: '第 3 單元 世界公民的責任', period: 'final', topicKeys: ['g6_s2_so_sdg'] }
          ]
        },
        english: {
          kangxuan: makeEnglishUnits('g6_s2_en_kx'),
          hanlin: makeEnglishUnits('g6_s2_en_hl'),
          nanyi: makeEnglishUnits('g6_s2_en_ny')
        }
      }
    }
  };

  global.CURRICULUM_MAP = CURRICULUM_MAP;

  global.getCurriculumUnits = function (grade, semester, subject, publisher) {
    const gKey = `g${grade}`;
    const sKey = `s${semester}`;
    if (
      CURRICULUM_MAP[gKey] &&
      CURRICULUM_MAP[gKey][sKey] &&
      CURRICULUM_MAP[gKey][sKey][subject] &&
      Array.isArray(CURRICULUM_MAP[gKey][sKey][subject][publisher])
    ) {
      return CURRICULUM_MAP[gKey][sKey][subject][publisher];
    }
    return [];
  };
})(window);
