/**
 * ============================================================================
 * 臺灣手語空間表達錄製 — 共用影格／指標／欄位模組 (shared_frame.js)
 * ============================================================================
 * 供 record.html（線上錄製）與 upload.html（手機影片補登）共同引用，確保：
 *  1. 題庫（RECORDING_TASKS_V1_OLD 與 RECORDING_TASKS 29 題）100% 一致
 *  2. 一格影像 → 一格資料（buildFrameFromResults）邏輯完全相同
 *  3. 30 FPS 時間換算（inferEffectiveFps / computePutMetrics / packFramesForSheet）完全相同
 *  4. 103 欄試算表列格式（buildIdenticalSheetRow）100% 一致
 * ============================================================================
 */

// 舊版 9 題保留於 RECORDING_TASKS_V1_OLD 備查（依第 0 節規則不刪除）
const RECORDING_TASKS_V1_OLD = [
  {
    sentenceId: 'S01', label: '蘋果放在桌子上',
    clipType: 'sentence', objectId: 'obj_apple', ruleCode: '規則二',
    objectFeature: '較小圓形物', classifierTag: '依大小調整',
    dhShape: 'Open O', dhPalm: 'up', ndhMode: 'Open B_down'
  },
  {
    sentenceId: 'S02', label: '西瓜放在桌子上',
    clipType: 'sentence', objectId: 'obj_watermelon', ruleCode: '規則三',
    objectFeature: '大型圓形物', classifierTag: '依大小調整',
    dhShape: 'Bent 5', dhPalm: 'up', ndhMode: 'Open B_down'
  },
  {
    sentenceId: 'S03', label: '衣服放在桌子上',
    clipType: 'sentence', objectId: 'obj_clothes', ruleCode: '規則一',
    objectFeature: '無固定形狀', classifierTag: '一般放 (8-084)',
    dhShape: 'Open B', dhPalm: 'up', ndhMode: 'Open B_up'
  },
  {
    sentenceId: 'S04', label: '杯子放在桌子上',
    clipType: 'sentence', objectId: 'obj_cup', ruleCode: '規則三',
    objectFeature: '圓柱形', classifierTag: '/ C /',
    dhShape: 'C', dhPalm: 'up', ndhMode: 'Open B_down'
  },
  {
    sentenceId: 'S05', label: '筆放在桌子上',
    clipType: 'sentence', objectId: 'obj_pen', ruleCode: '規則三',
    objectFeature: '長條形', classifierTag: '/ 一 / 或保留筆的打法',
    dhShape: '1', dhPalm: 'up', ndhMode: 'Open B_down'
  },
  {
    sentenceId: 'S06', label: '書放在桌子上',
    clipType: 'sentence', objectId: 'obj_book', ruleCode: '規則三',
    objectFeature: '平面 / 扁平物', classifierTag: '/ 手 /',
    dhShape: 'Open B', dhPalm: 'down', ndhMode: 'Open B_down'
  },
  {
    sentenceId: 'S07', label: '鳳梨放在桌子上',
    clipType: 'sentence', objectId: 'obj_pineapple', ruleCode: '規則三',
    objectFeature: '較大的立體水果', classifierTag: '依大小調整',
    dhShape: 'Bent 5', dhPalm: 'up', ndhMode: 'Open B_down'
  },
  {
    sentenceId: 'S08', label: '報紙放在桌子上',
    clipType: 'sentence', objectId: 'obj_newspaper', ruleCode: '規則三',
    objectFeature: '平面 / 薄片狀', classifierTag: '/ 手 /',
    dhShape: 'Open B', dhPalm: 'down', ndhMode: 'Open B_down'
  },
  {
    sentenceId: 'S09', label: '雨傘放在桌子上',
    clipType: 'sentence', objectId: 'obj_umbrella', ruleCode: '規則三',
    objectFeature: '長條形', classifierTag: '/ 一 /',
    dhShape: '1', dhPalm: 'up', ndhMode: 'Open B_down'
  }
];

// 第二組語料第 1 輪：26 句＋3 個地點單詞＝29 題
const RECORDING_TASKS = [
  { sentenceId: 'P2-01', label: '蘋果放在桌子上', clipType: 'sentence', objectId: 'obj_apple', objectZh: '蘋果', strategy: '直接用名詞', spaceZh: '桌上', ground: 'table', relation: 'on', placementLabel: 'table_on', taskGroup: '訓練', ruleCode: '規則二', objectFeature: '較小圓形物', classifierTag: '', dhShape: '', dhPalm: '', ndhMode: '' },
  { sentenceId: 'P2-02', label: '蘋果放在桌子下面（地上）', clipType: 'sentence', objectId: 'obj_apple', objectZh: '蘋果', strategy: '直接用名詞', spaceZh: '桌下', ground: 'table', relation: 'under', placementLabel: 'table_under', taskGroup: '訓練', ruleCode: '規則二', objectFeature: '較小圓形物', classifierTag: '', dhShape: '', dhPalm: '', ndhMode: '' },
  { sentenceId: 'P2-03', label: '蘋果放在書櫃最上面那一層', clipType: 'sentence', objectId: 'obj_apple', objectZh: '蘋果', strategy: '直接用名詞', spaceZh: '書櫃最上層', ground: 'shelf', relation: 'top_level', placementLabel: 'shelf_top_level', taskGroup: '訓練', ruleCode: '規則二', objectFeature: '較小圓形物', classifierTag: '', dhShape: '', dhPalm: '', ndhMode: '' },
  { sentenceId: 'P2-04', label: '蘋果放進書櫃中間那一層', clipType: 'sentence', objectId: 'obj_apple', objectZh: '蘋果', strategy: '直接用名詞', spaceZh: '書櫃中間層', ground: 'shelf', relation: 'in', placementLabel: 'shelf_in', taskGroup: '訓練', ruleCode: '規則二', objectFeature: '較小圓形物', classifierTag: '', dhShape: '', dhPalm: '', ndhMode: '' },
  { sentenceId: 'P2-05', label: '蘋果放進冰箱裡面', clipType: 'sentence', objectId: 'obj_apple', objectZh: '蘋果', strategy: '直接用名詞', spaceZh: '冰箱裡', ground: 'fridge', relation: 'in', placementLabel: 'fridge_in', taskGroup: '訓練', ruleCode: '規則二', objectFeature: '較小圓形物', classifierTag: '', dhShape: '', dhPalm: '', ndhMode: '' },
  { sentenceId: 'P2-06', label: '衣服放在桌子上', clipType: 'sentence', objectId: 'obj_clothes', objectZh: '衣服', strategy: '一般的放', spaceZh: '桌上', ground: 'table', relation: 'on', placementLabel: 'table_on', taskGroup: '訓練', ruleCode: '規則一', objectFeature: '無固定形狀', classifierTag: '', dhShape: '', dhPalm: '', ndhMode: '' },
  { sentenceId: 'P2-07', label: '衣服放在桌子下面（地上）', clipType: 'sentence', objectId: 'obj_clothes', objectZh: '衣服', strategy: '一般的放', spaceZh: '桌下', ground: 'table', relation: 'under', placementLabel: 'table_under', taskGroup: '訓練', ruleCode: '規則一', objectFeature: '無固定形狀', classifierTag: '', dhShape: '', dhPalm: '', ndhMode: '' },
  { sentenceId: 'P2-08', label: '衣服放在書櫃最上面那一層', clipType: 'sentence', objectId: 'obj_clothes', objectZh: '衣服', strategy: '一般的放', spaceZh: '書櫃最上層', ground: 'shelf', relation: 'top_level', placementLabel: 'shelf_top_level', taskGroup: '測試2', ruleCode: '規則一', objectFeature: '無固定形狀', classifierTag: '', dhShape: '', dhPalm: '', ndhMode: '' },
  { sentenceId: 'P2-09', label: '衣服放進書櫃中間那一層', clipType: 'sentence', objectId: 'obj_clothes', objectZh: '衣服', strategy: '一般的放', spaceZh: '書櫃中間層', ground: 'shelf', relation: 'in', placementLabel: 'shelf_in', taskGroup: '訓練', ruleCode: '規則一', objectFeature: '無固定形狀', classifierTag: '', dhShape: '', dhPalm: '', ndhMode: '' },
  { sentenceId: 'P2-10', label: '書放在桌子上', clipType: 'sentence', objectId: 'obj_book', objectZh: '書', strategy: '取形（整體代形詞）', spaceZh: '桌上', ground: 'table', relation: 'on', placementLabel: 'table_on', taskGroup: '訓練', ruleCode: '規則三', objectFeature: '平面 / 扁平物', classifierTag: '', dhShape: '', dhPalm: '', ndhMode: '' },
  { sentenceId: 'P2-11', label: '書放在桌子下面（地上）', clipType: 'sentence', objectId: 'obj_book', objectZh: '書', strategy: '取形（整體代形詞）', spaceZh: '桌下', ground: 'table', relation: 'under', placementLabel: 'table_under', taskGroup: '測試2', ruleCode: '規則三', objectFeature: '平面 / 扁平物', classifierTag: '', dhShape: '', dhPalm: '', ndhMode: '' },
  { sentenceId: 'P2-12', label: '書放在書櫃最上面那一層', clipType: 'sentence', objectId: 'obj_book', objectZh: '書', strategy: '取形（整體代形詞）', spaceZh: '書櫃最上層', ground: 'shelf', relation: 'top_level', placementLabel: 'shelf_top_level', taskGroup: '訓練', ruleCode: '規則三', objectFeature: '平面 / 扁平物', classifierTag: '', dhShape: '', dhPalm: '', ndhMode: '' },
  { sentenceId: 'P2-13', label: '書放進書櫃中間那一層', clipType: 'sentence', objectId: 'obj_book', objectZh: '書', strategy: '取形（整體代形詞）', spaceZh: '書櫃中間層', ground: 'shelf', relation: 'in', placementLabel: 'shelf_in', taskGroup: '訓練', ruleCode: '規則三', objectFeature: '平面 / 扁平物', classifierTag: '', dhShape: '', dhPalm: '', ndhMode: '' },
  { sentenceId: 'P2-14', label: '用手拿著杯子，放在桌子上', clipType: 'sentence', objectId: 'obj_cup', objectZh: '手持杯子', strategy: '操弄', spaceZh: '桌上', ground: 'table', relation: 'on', placementLabel: 'table_on', taskGroup: '訓練', ruleCode: '規則三', objectFeature: '圓柱形（手拿著）', classifierTag: '', dhShape: '', dhPalm: '', ndhMode: '' },
  { sentenceId: 'P2-15', label: '用手拿著杯子，放在桌子下面（地上）', clipType: 'sentence', objectId: 'obj_cup', objectZh: '手持杯子', strategy: '操弄', spaceZh: '桌下', ground: 'table', relation: 'under', placementLabel: 'table_under', taskGroup: '訓練', ruleCode: '規則三', objectFeature: '圓柱形（手拿著）', classifierTag: '', dhShape: '', dhPalm: '', ndhMode: '' },
  { sentenceId: 'P2-16', label: '用手拿著杯子，放在書櫃最上面那一層', clipType: 'sentence', objectId: 'obj_cup', objectZh: '手持杯子', strategy: '操弄', spaceZh: '書櫃最上層', ground: 'shelf', relation: 'top_level', placementLabel: 'shelf_top_level', taskGroup: '訓練', ruleCode: '規則三', objectFeature: '圓柱形（手拿著）', classifierTag: '', dhShape: '', dhPalm: '', ndhMode: '' },
  { sentenceId: 'P2-17', label: '用手拿著杯子，放進書櫃中間那一層', clipType: 'sentence', objectId: 'obj_cup', objectZh: '手持杯子', strategy: '操弄', spaceZh: '書櫃中間層', ground: 'shelf', relation: 'in', placementLabel: 'shelf_in', taskGroup: '訓練', ruleCode: '規則三', objectFeature: '圓柱形（手拿著）', classifierTag: '', dhShape: '', dhPalm: '', ndhMode: '' },
  { sentenceId: 'P2-18', label: '用手拿著杯子，放進冰箱裡面', clipType: 'sentence', objectId: 'obj_cup', objectZh: '手持杯子', strategy: '操弄', spaceZh: '冰箱裡', ground: 'fridge', relation: 'in', placementLabel: 'fridge_in', taskGroup: '測試2', ruleCode: '規則三', objectFeature: '圓柱形（手拿著）', classifierTag: '', dhShape: '', dhPalm: '', ndhMode: '' },
  { sentenceId: 'P2-19', label: '橘子放在桌子下面（地上）', clipType: 'sentence', objectId: 'obj_orange', objectZh: '橘子', strategy: '直接用名詞', spaceZh: '桌下', ground: 'table', relation: 'under', placementLabel: 'table_under', taskGroup: '測試3', ruleCode: '規則二', objectFeature: '較小圓形物', classifierTag: '', dhShape: '', dhPalm: '', ndhMode: '' },
  { sentenceId: 'P2-20', label: '橘子放在書櫃最上面那一層', clipType: 'sentence', objectId: 'obj_orange', objectZh: '橘子', strategy: '直接用名詞', spaceZh: '書櫃最上層', ground: 'shelf', relation: 'top_level', placementLabel: 'shelf_top_level', taskGroup: '測試3', ruleCode: '規則二', objectFeature: '較小圓形物', classifierTag: '', dhShape: '', dhPalm: '', ndhMode: '' },
  { sentenceId: 'P2-21', label: '毛巾放在桌子下面（地上）', clipType: 'sentence', objectId: 'obj_towel', objectZh: '毛巾', strategy: '一般的放', spaceZh: '桌下', ground: 'table', relation: 'under', placementLabel: 'table_under', taskGroup: '測試3', ruleCode: '規則一', objectFeature: '無固定形狀', classifierTag: '', dhShape: '', dhPalm: '', ndhMode: '' },
  { sentenceId: 'P2-22', label: '毛巾放在書櫃最上面那一層', clipType: 'sentence', objectId: 'obj_towel', objectZh: '毛巾', strategy: '一般的放', spaceZh: '書櫃最上層', ground: 'shelf', relation: 'top_level', placementLabel: 'shelf_top_level', taskGroup: '測試3', ruleCode: '規則一', objectFeature: '無固定形狀', classifierTag: '', dhShape: '', dhPalm: '', ndhMode: '' },
  { sentenceId: 'P2-23', label: '報紙放在桌子下面（地上）', clipType: 'sentence', objectId: 'obj_newspaper', objectZh: '報紙', strategy: '取形（整體代形詞）', spaceZh: '桌下', ground: 'table', relation: 'under', placementLabel: 'table_under', taskGroup: '測試3', ruleCode: '規則三', objectFeature: '平面 / 薄片狀', classifierTag: '', dhShape: '', dhPalm: '', ndhMode: '' },
  { sentenceId: 'P2-24', label: '報紙放在書櫃最上面那一層', clipType: 'sentence', objectId: 'obj_newspaper', objectZh: '報紙', strategy: '取形（整體代形詞）', spaceZh: '書櫃最上層', ground: 'shelf', relation: 'top_level', placementLabel: 'shelf_top_level', taskGroup: '測試3', ruleCode: '規則三', objectFeature: '平面 / 薄片狀', classifierTag: '', dhShape: '', dhPalm: '', ndhMode: '' },
  { sentenceId: 'P2-25', label: '用手拿著碗，放在桌子下面（地上）', clipType: 'sentence', objectId: 'obj_bowl', objectZh: '手持碗', strategy: '操弄', spaceZh: '桌下', ground: 'table', relation: 'under', placementLabel: 'table_under', taskGroup: '測試3', ruleCode: '規則三', objectFeature: '碗形（手拿著）', classifierTag: '', dhShape: '', dhPalm: '', ndhMode: '' },
  { sentenceId: 'P2-26', label: '用手拿著碗，放在書櫃最上面那一層', clipType: 'sentence', objectId: 'obj_bowl', objectZh: '手持碗', strategy: '操弄', spaceZh: '書櫃最上層', ground: 'shelf', relation: 'top_level', placementLabel: 'shelf_top_level', taskGroup: '測試3', ruleCode: '規則三', objectFeature: '碗形（手拿著）', classifierTag: '', dhShape: '', dhPalm: '', ndhMode: '' },
  // 1d. 3 個地點單詞（固定排在最後第 27～29 題，不參與打亂）
  { sentenceId: 'P2-W1', label: '桌子', clipType: 'word_loc', objectId: '', objectZh: '桌子', strategy: '', spaceZh: '單詞', ground: 'table', relation: '', placementLabel: 'table_word', taskGroup: '單詞', ruleCode: '', objectFeature: '', classifierTag: '', dhShape: '', dhPalm: '', ndhMode: '' },
  { sentenceId: 'P2-W2', label: '書櫃', clipType: 'word_loc', objectId: '', objectZh: '書櫃', strategy: '', spaceZh: '單詞', ground: 'shelf', relation: '', placementLabel: 'shelf_word', taskGroup: '單詞', ruleCode: '', objectFeature: '', classifierTag: '', dhShape: '', dhPalm: '', ndhMode: '' },
  { sentenceId: 'P2-W3', label: '冰箱', clipType: 'word_loc', objectId: '', objectZh: '冰箱', strategy: '', spaceZh: '單詞', ground: 'fridge', relation: '', placementLabel: 'fridge_word', taskGroup: '單詞', ruleCode: '', objectFeature: '', classifierTag: '', dhShape: '', dhPalm: '', ndhMode: '' }
];

// 第一組_桌上（S01–S09）：對齊 index.html SENTENCE_MAP（§10 / §11：補登時以物體名稱為準，不可用雲端資料夾 S 編號）
const RECORDING_TASKS_G1_TABLE = RECORDING_TASKS_V1_OLD.map(t => {
  const objectZh = String(t.label || '').replace(/放在桌子上$/, '');
  return {
    ...t,
    objectZh,
    strategy: t.ruleCode || '',
    spaceZh: '桌上',
    ground: 'table',
    relation: 'on',
    placementLabel: 'table_on',
    taskGroup: '第一組_桌上'
  };
});

// Part 8: 共用 record_core.js 的 SUPPLEMENT_TASKS（P2-27～P2-42），組合成完整 45 題（P2-01～26 + P2-27～42 + P2-W1～W3），不重複定義陣列
function getFullGroup2Tasks() {
  const baseSentences = RECORDING_TASKS.filter(t => t.clipType !== 'word_loc').map(t => ({ ...t }));
  const locWords = RECORDING_TASKS.filter(t => t.clipType === 'word_loc').map(t => ({ ...t }));
  const extraGroup = (typeof RECORD_EXTRA_TASK_GROUP !== 'undefined' && RECORD_EXTRA_TASK_GROUP)
    ? RECORD_EXTRA_TASK_GROUP
    : '補充4物品';
  const extra4 = (typeof SUPPLEMENT_TASKS !== 'undefined' && Array.isArray(SUPPLEMENT_TASKS))
    ? SUPPLEMENT_TASKS.map(t => ({ ...t, taskGroup: extraGroup }))
    : [];
  return [...baseSentences, ...extra4, ...locWords];
}

const TASK_SETS = {
  group2_r1: {
    id: 'group2_r1',
    get label() { return `第二組_第1輪（${getFullGroup2Tasks().length} 題）`; },
    defaultBatch: '第二組_第1輪_手機補登',
    get tasks() { return getFullGroup2Tasks(); }
  },
  group1_table: {
    id: 'group1_table',
    label: '第一組_桌上（S01–S09）',
    defaultBatch: '第一組_桌上_手機影片',
    tasks: RECORDING_TASKS_G1_TABLE
  }
};

function getTasksForSet(taskSetId = 'group2_r1') {
  return (TASK_SETS[taskSetId] || TASK_SETS.group2_r1).tasks;
}

function findTaskByIdAcrossSets(sentenceId, preferredSetId = 'group2_r1') {
  if (!sentenceId) return null;
  const pref = getTasksForSet(preferredSetId).find(t => t.sentenceId === sentenceId);
  if (pref) return pref;
  return getFullGroup2Tasks().find(t => t.sentenceId === sentenceId)
    || RECORDING_TASKS_G1_TABLE.find(t => t.sentenceId === sentenceId)
    || null;
}

const APP_VERSION = 'record-v2.2-1211';
const UPLOAD_APP_VERSION = 'upload-v1.1-1211';
const MEDIAPIPE_VERSION = 'tasks-vision@0.10.14';
const TARGET_FPS = 30;
const POSE_KEEP_INDICES = [0, 2, 5, 7, 8, 11, 12, 13, 14, 15, 16, 23, 24];

// ============================================================================
// 1. Deterministic per-signer shuffle & filename task matching
// ============================================================================
function hashSeed(str) {
  let h = 2166136261 >>> 0;
  for (let i = 0; i < str.length; i++) {
    h ^= str.charCodeAt(i);
    h = Math.imul(h, 16777619);
  }
  return h >>> 0;
}

function mulberry32(a) {
  return function () {
    a |= 0;
    a = (a + 0x6D2B79F5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

function buildOrderedTasksForSigner(signerId) {
  const allTasks = getFullGroup2Tasks();
  const sentences = allTasks.filter(t => t.clipType !== 'word_loc').map(t => ({ ...t }));
  const locWords = allTasks.filter(t => t.clipType === 'word_loc').map(t => ({ ...t }));
  const rng = mulberry32(hashSeed(String(signerId || 'TEST01')));
  for (let i = sentences.length - 1; i > 0; i--) {
    const j = Math.floor(rng() * (i + 1));
    [sentences[i], sentences[j]] = [sentences[j], sentences[i]];
  }
  return [...sentences, ...locWords];
}

// 3i 第 3.7 節 & Part 8：依檔名自動對應完整題庫（45 題：P2-01～P2-42＋P2-W1～W3）
function matchTaskFromFilename(filename, tasks = getFullGroup2Tasks()) {
  const raw = String(filename || '').replace(/\.[^.]+$/, '');
  if (!raw) return '';

  // 1) Explicit sentenceId e.g. P2-05, P2-27, P2_42, P2-W1, P2_W2
  const idMatch = raw.match(/P2[-_]?(W[1-3]|\d{1,2})\b/i);
  if (idMatch) {
    const token = idMatch[1].toUpperCase();
    const normId = token.startsWith('W') ? `P2-${token}` : `P2-${token.padStart(2, '0')}`;
    const found = tasks.find(t => t.sentenceId.toUpperCase() === normId);
    if (found) return found.sentenceId;
  }

  // 2) Object + Space keyword match (prefer more specific spaces first)
  const objAliases = [
    { id: 'obj_apple', keys: ['蘋果', 'apple'] },
    { id: 'obj_clothes', keys: ['衣服', 'clothes'] },
    { id: 'obj_book', keys: ['書本', '書', 'book'] },
    { id: 'obj_cup', keys: ['手持杯子', '杯子', 'cup'] },
    { id: 'obj_orange', keys: ['橘子', 'orange'] },
    { id: 'obj_towel', keys: ['毛巾', 'towel'] },
    { id: 'obj_newspaper', keys: ['報紙', 'newspaper'] },
    { id: 'obj_bowl', keys: ['手持碗', '碗', 'bowl'] },
    { id: 'obj_watermelon', keys: ['西瓜', 'watermelon'] },
    { id: 'obj_pineapple', keys: ['鳳梨', 'pineapple'] },
    { id: 'obj_pen', keys: ['筆', 'pen'] },
    { id: 'obj_umbrella', keys: ['雨傘', 'umbrella'] }
  ];
  const spaceAliases = [
    { pl: 'shelf_top_level', keys: ['書櫃最上層', '書櫃最上面', '最上層', '最上面', '書櫃上層', 'shelf_top_level'] },
    { pl: 'shelf_in', keys: ['書櫃中間層', '書櫃中間', '中間層', '書櫃裡', '書櫃內', 'shelf_in'] },
    { pl: 'fridge_in', keys: ['冰箱裡', '冰箱裡面', '冰箱內', '冰箱', 'fridge_in'] },
    { pl: 'table_under', keys: ['桌下', '桌子下面', '桌子下', '地上', 'table_under'] },
    { pl: 'table_on', keys: ['桌上', '桌子上', '桌面上', 'table_on'] }
  ];

  // Note: avoid matching 「書櫃」 as 「書」 when scanning object keywords
  const rawWithoutShelf = raw.replace(/書櫃/g, 'SHLF');
  let matchedObj = '';
  for (const oa of objAliases) {
    const src = (oa.id === 'obj_book') ? rawWithoutShelf : raw;
    const srcLow = src.toLowerCase();
    if (oa.keys.some(k => {
      const kl = k.toLowerCase();
      if (/^[a-z]+$/.test(kl)) {
        return new RegExp(`(?:^|[^a-z])${kl}(?:$|[^a-z])`, 'i').test(srcLow);
      }
      return srcLow.includes(kl);
    })) {
      matchedObj = oa.id;
      break;
    }
  }
  let matchedSpace = '';
  for (const sa of spaceAliases) {
    if (sa.keys.some(k => raw.toLowerCase().includes(k.toLowerCase()))) {
      matchedSpace = sa.pl;
      break;
    }
  }
  if (matchedObj && matchedSpace) {
    const found = tasks.find(t => t.objectId === matchedObj && t.placementLabel === matchedSpace);
    if (found) return found.sentenceId;
  }

  // 3) Single location word (only if no object matched)
  if (!matchedObj) {
    if (/桌子|table_word/i.test(raw) && !/桌上|桌下|桌子上|桌子下/.test(raw)) return 'P2-W1';
    if (/書櫃|shelf_word/i.test(raw) && !/最上|中間|裡面/.test(raw)) return 'P2-W2';
    if (/冰箱|fridge_word/i.test(raw) && !/裡面|裡/.test(raw)) return 'P2-W3';
  }

  // 4) Leading task number e.g. 05_xxx, 12-xxx, 第5題
  const numMatch = raw.match(/^(?:第)?0?(\d{1,2})(?:題|[-_\s.])/) || raw.match(/^0?(\d{1,2})$/);
  if (numMatch) {
    const n = parseInt(numMatch[1], 10);
    if (n >= 1 && n <= tasks.length) return tasks[n - 1].sentenceId;
  }

  return '';
}

// §11：第一組_桌上（S01–S09）嚴格依「物體名稱」對應 SENTENCE_MAP，絕不使用資料夾的 S 編號！
function matchGroup1TaskByObjectName(fileName, folderName = '') {
  const g1Aliases = [
    { sid: 'S01', keys: ['蘋果', 'apple'] },
    { sid: 'S02', keys: ['西瓜', 'watermelon'] },
    { sid: 'S03', keys: ['衣服', 'clothes'] },
    { sid: 'S04', keys: ['杯子', 'cup'] },
    { sid: 'S07', keys: ['鳳梨', 'pineapple'] },
    { sid: 'S08', keys: ['報紙', 'newspaper'] },
    { sid: 'S09', keys: ['雨傘', 'umbrella'] },
    { sid: 'S05', keys: ['筆', 'pen'] },
    { sid: 'S06', keys: ['書本', '書', 'book'] }
  ];
  const scan = (str) => {
    const raw = String(str || '').replace(/\.[^.]+$/, '');
    if (!raw) return '';
    const lower = raw.toLowerCase();
    const withoutShelf = raw.replace(/書櫃/g, 'SHLF');
    for (const item of g1Aliases) {
      const target = item.sid === 'S06' ? withoutShelf : raw;
      const targetLow = target.toLowerCase();
      if (item.keys.some(k => {
        const kl = k.toLowerCase();
        if (/^[a-z]+$/.test(kl)) {
          return new RegExp(`(?:^|[^a-z])${kl}(?:$|[^a-z])`, 'i').test(targetLow);
        }
        return targetLow.includes(kl);
      })) {
        return item.sid;
      }
    }
    return '';
  };
  // 優先以資料夾名稱中的物體名稱（例如 S06衣服放在桌子上 → S03 衣服），再退回檔名
  return scan(folderName) || scan(fileName) || '';
}

function matchTaskForSet(fileName, folderName = '', taskSetId = 'group2_r1') {
  if (taskSetId === 'group1_table') {
    return matchGroup1TaskByObjectName(fileName, folderName);
  }
  const fullGroup2 = getFullGroup2Tasks();
  const byFile = matchTaskFromFilename(fileName, fullGroup2);
  if (byFile) return byFile;
  return folderName ? matchTaskFromFilename(`${folderName}_${fileName}`, fullGroup2) : '';
}

// 每個檔案自動擷取受試者編號：例如 S06_T05.MOV / S06_T05_A.MOV → G1-T05；P01_蘋果_桌上.mp4 → P01
function extractSignerFromFilename(fileName, taskSetId = 'group2_r1') {
  const raw = String(fileName || '').replace(/\.[^.]+$/, '');
  if (!raw) return '';
  // 1) Explicit G1-Txx / Pxx / Dxx / TESTxx
  const explicit = raw.match(/(?:^|[_\-\s/])(G\d+-T\d{1,3}|P\d{2,3}|D\d{2,3}|TEST\d{1,3})(?=[_\-\s/\.]|$)/i);
  if (explicit) return explicit[1].toUpperCase();
  // 2) Two-digit Txx (e.g. S06_T05.MOV, S06_T05_A.MOV, T01_xxx.mov) -> G1-T05
  const g1Two = raw.match(/(?:^|[_\-\s/])T(\d{2,3})(?=[_\-\s/\.]|$)/i);
  if (g1Two) return `G1-T${g1Two[1].padStart(2, '0')}`;
  // 3) In group1_table mode, even single-digit _T5 -> G1-T05
  if (taskSetId === 'group1_table') {
    const g1One = raw.match(/(?:^|[_\-\s/])T(\d{1,2})(?=[_\-\s/\.]|$)/i);
    if (g1One) return `G1-T${g1One[1].padStart(2, '0')}`;
  }
  return '';
}

// 側面影片深度 §1：檔名含 _A → front，_B → side，無 A/B → front
function extractCameraViewFromFilename(fileName) {
  const raw = String(fileName || '').replace(/\.[^.]+$/, '');
  const m = raw.match(/[_\-](A|B)(?:[_\-](?:r\d+|phone|raw|sync))?$/i);
  if (m) {
    const ch = m[1].toUpperCase();
    return { view: ch === 'B' ? 'side' : 'front', explicit: true };
  }
  return { view: 'front', explicit: false };
}

function extractTakeFromFilename(fileName, taskSetId = 'group2_r1') {
  const raw = String(fileName || '').replace(/\.[^.]+$/, '');
  // Group 1 uses T01..T06 for signer ID, so take defaults to T1 unless explicit _take2 / _T1_A pattern after Pxx
  if (taskSetId === 'group1_table') return 'T1';
  const m = raw.match(/(?:^|[_\-\s])(T[1-9])(?=[_\-\s]|$)/i);
  return m ? m[1].toUpperCase() : 'T1';
}

// ============================================================================
// 2. General helpers (rounding, formatting, device, gzip, luma)
// ============================================================================
function dist3(a, b) { return Math.hypot(a.x - b.x, a.y - b.y, (a.z || 0) - (b.z || 0)); }
function r1(v) { return Math.round((Number(v) || 0) * 10) / 10; }
function r3(v) { return Math.round((Number(v) || 0) * 1000) / 1000; }
function r4(v) { return Math.round((Number(v) || 0) * 10000) / 10000; }
function clamp(v, lo, hi) { return Math.max(lo, Math.min(hi, v)); }

function formatIsoTime(d = new Date()) {
  const pad = n => String(n).padStart(2, '0');
  return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())} ${pad(d.getHours())}:${pad(d.getMinutes())}:${pad(d.getSeconds())}`;
}

function detectDeviceType() {
  const ua = (typeof navigator !== 'undefined' ? navigator.userAgent : '') || '';
  const platform = (typeof navigator !== 'undefined' ? navigator.platform : '') || '';
  const touchPts = (typeof navigator !== 'undefined' ? navigator.maxTouchPoints : 0) || 0;
  const isTablet = /iPad|Tablet|PlayBook|Silk/i.test(ua) || (platform === 'MacIntel' && touchPts > 1);
  const isMobile = !isTablet && /Mobi|Android|iPhone|iPod/i.test(ua);
  const kind = isTablet ? '平板' : (isMobile ? '手機' : '電腦');
  let browser = 'Other';
  if (/Edg\//i.test(ua)) browser = 'Edge';
  else if (/Chrome\//i.test(ua) && !/Chromium/i.test(ua)) browser = 'Chrome';
  else if (/Safari\//i.test(ua) && !/Chrome\//i.test(ua)) browser = 'Safari';
  else if (/Firefox\//i.test(ua)) browser = 'Firefox';
  return `${kind} / ${browser}`;
}

function blobToBase64(blob) {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onloadend = () => {
      const s = String(reader.result || '');
      resolve(s.includes(',') ? s.split(',')[1] : s);
    };
    reader.onerror = reject;
    reader.readAsDataURL(blob);
  });
}

async function gzipStringToBase64(str) {
  if (typeof CompressionStream === 'undefined') return null;
  try {
    const cs = new CompressionStream('gzip');
    const writer = cs.writable.getWriter();
    writer.write(new TextEncoder().encode(str));
    writer.close();
    const buf = await new Response(cs.readable).arrayBuffer();
    return await blobToBase64(new Blob([buf], { type: 'application/gzip' }));
  } catch (e) {
    return null;
  }
}

let _sharedLumaCanvas = null;
function sampleFrameBrightness(vid) {
  try {
    if (typeof document === 'undefined' || !vid) return 0;
    if (!_sharedLumaCanvas) {
      _sharedLumaCanvas = document.createElement('canvas');
      _sharedLumaCanvas.width = 32;
      _sharedLumaCanvas.height = 20;
    }
    const lctx = _sharedLumaCanvas.getContext('2d', { willReadFrequently: true });
    lctx.drawImage(vid, 0, 0, 32, 20);
    const d = lctx.getImageData(0, 0, 32, 20).data;
    let sum = 0, cnt = 0;
    for (let i = 0; i < d.length; i += 4) {
      sum += 0.299 * d[i] + 0.587 * d[i + 1] + 0.114 * d[i + 2];
      cnt++;
    }
    return cnt ? sum / cnt : 0;
  } catch (e) { return 0; }
}

// ============================================================================
// 3. Hand / Face / Head / Body feature extractors & unified buildFrameFromResults
// ============================================================================
function detectPalmOrientation(landmarks, handLabel) {
  const w = landmarks[0], idx = landmarks[5], pnk = landmarks[17];
  const v1 = { x: idx.x - w.x, y: idx.y - w.y, z: (idx.z || 0) - (w.z || 0) };
  const v2 = { x: pnk.x - w.x, y: pnk.y - w.y, z: (pnk.z || 0) - (w.z || 0) };
  let ny = v1.z * v2.x - v1.x * v2.z;
  if (handLabel === 'Left') ny = -ny;
  if (ny < -0.002) return 'up';
  if (ny > 0.002) return 'down';
  return 'in';
}

function classifyRealHandshape(lm) {
  const palmLen = Math.max(0.05, dist3(lm[0], lm[9]));
  const fPairs = [[5,6,8],[9,10,12],[13,14,16],[17,18,20]];
  const curls = fPairs.map(([m, p, tip]) => Math.max(0, Math.min(1, 1.95 - dist3(lm[0], lm[tip]) / palmLen)));
  const avgCurl = curls.reduce((a, b) => a + b, 0) / 4;
  const spread = (dist3(lm[8], lm[12]) + dist3(lm[12], lm[16]) + dist3(lm[16], lm[20])) / (3 * palmLen);
  const aperture = dist3(lm[4], lm[8]) / palmLen;
  if (curls[0] < 0.35 && curls[1] > 0.6 && curls[2] > 0.6 && curls[3] > 0.6) return '1';
  if (avgCurl < 0.26 && spread < 0.44) return 'Open B';
  if (avgCurl < 0.42 && spread < 0.28 && aperture > 0.28 && aperture < 0.65) return 'Bent C';
  if ((spread >= 0.30 && aperture >= 0.46) || (spread >= 0.38 && avgCurl >= 0.22)) return 'Bent 5';
  if (aperture >= 0.46 && spread < 0.32) return 'C';
  return 'Open O';
}

function getPalmCenter(hand) {
  if (!hand) return null;
  if (hand.landmarks && hand.landmarks.length > 9) {
    return { x: (hand.landmarks[0].x + hand.landmarks[9].x * 2) / 3, y: (hand.landmarks[0].y + hand.landmarks[9].y * 2) / 3 };
  }
  return hand.wrist || null;
}

function majorityVote(arr, fallback = '') {
  const c = {};
  for (const x of arr) if (x) c[x] = (c[x] || 0) + 1;
  const best = Object.entries(c).sort((a, b) => b[1] - a[1])[0];
  return best ? best[0] : fallback;
}

// 3c & 3f: Head pose angles (degrees): headPitch (抬頭+/低頭-), headYaw (轉向手語者自己的右+), headRoll (向右肩歪頭+)
function extractHeadPoseAngles(matrixData, normFPts, mirroredSource = false) {
  const sign = mirroredSource ? -1 : 1;
  if (matrixData && matrixData.length >= 16) {
    const r01 = matrixData[4], r11 = matrixData[5];
    const r02 = matrixData[8], r12 = matrixData[9], r22 = matrixData[10];
    const rad2deg = 180 / Math.PI;
    const headPitch = r3(Math.asin(clamp(r12, -1, 1)) * rad2deg);
    const headYaw = r3(Math.atan2(-r02, r22) * rad2deg * sign);
    const headRoll = r3(Math.atan2(-r01, r11) * rad2deg * sign);
    return { headPitch, headYaw, headRoll };
  }
  if (normFPts && normFPts.length > 263) {
    const nose = normFPts[1];
    const rEye = mirroredSource ? normFPts[263] : normFPts[33];
    const lEye = mirroredSource ? normFPts[33] : normFPts[263];
    const eyeMid = { x: (rEye.x + lEye.x) / 2, y: (rEye.y + lEye.y) / 2 };
    const eyeDist = Math.max(0.02, Math.hypot(rEye.x - lEye.x, rEye.y - lEye.y));
    const headPitch = r3(((eyeMid.y - nose.y) / eyeDist + 0.35) * 60);
    const headYaw = r3(((nose.x - eyeMid.x) / eyeDist) * 75);
    const headRoll = r3(Math.atan2(rEye.y - lEye.y, rEye.x - lEye.x) * (180 / Math.PI));
    return { headPitch, headYaw, headRoll };
  }
  return { headPitch: 0, headYaw: 0, headRoll: 0 };
}

// 3c, 3e, 3f: Full non-manual facial features + all 52 blendshapes + 478 landmarks
function extractFaceFeatures(fRes, normFPts, opts = {}) {
  const mirroredSource = Boolean(opts?.mirroredSource);
  const cats = fRes?.faceBlendshapes?.[0]?.categories || [];
  const bsMap = {};
  for (const c of cats) bsMap[c.categoryName] = r4(c.score || 0);
  const getBS = n => bsMap[n] || 0;

  const gazeUp = r3((getBS('eyeLookUpLeft') + getBS('eyeLookUpRight')) / 2);
  const gazeDown = r3((getBS('eyeLookDownLeft') + getBS('eyeLookDownRight')) / 2);
  const lookRight = (getBS('eyeLookOutRight') + getBS('eyeLookInLeft')) / 2;
  const lookLeft = (getBS('eyeLookOutLeft') + getBS('eyeLookInRight')) / 2;
  const gazeSide = r3((mirroredSource ? -1 : 1) * (lookRight - lookLeft));

  const eyeBlink = r3((getBS('eyeBlinkLeft') + getBS('eyeBlinkRight')) / 2);
  const eyeWide = r3((getBS('eyeWideLeft') + getBS('eyeWideRight')) / 2);
  const eyeSquint = r3((getBS('eyeSquintLeft') + getBS('eyeSquintRight')) / 2);

  const browInnerUp = r3(getBS('browInnerUp'));
  const browDown = r3((getBS('browDownLeft') + getBS('browDownRight')) / 2);
  const browOuterUp = r3((getBS('browOuterUpLeft') + getBS('browOuterUpRight')) / 2);

  const jawOpen = r3(getBS('jawOpen'));
  const mouthPucker = r3(getBS('mouthPucker'));
  const mouthFunnel = r3(getBS('mouthFunnel'));
  const mouthSmile = r3((getBS('mouthSmileLeft') + getBS('mouthSmileRight')) / 2);
  const mouthPress = r3((getBS('mouthPressLeft') + getBS('mouthPressRight')) / 2);
  const mouthRoll = r3((getBS('mouthRollLower') + getBS('mouthRollUpper')) / 2);
  const cheekPuff = r3(getBS('cheekPuff'));
  const tongueOut = r3(getBS('tongueOut'));

  const matData = fRes?.facialTransformationMatrixes?.[0]?.data || null;
  const { headPitch, headYaw, headRoll } = extractHeadPoseAngles(matData, normFPts, mirroredSource);

  const face = {
    browUp: browInnerUp,
    mouthOpen: jawOpen,
    gazeUp, gazeDown, gazeSide,
    eyeBlink, eyeWide, eyeSquint,
    browInnerUp, browDown, browOuterUp,
    jawOpen, mouthPucker, mouthFunnel, mouthSmile, mouthPress, mouthRoll, cheekPuff, tongueOut,
    headPitch, headYaw, headRoll
  };
  const faceLandmarks = (normFPts || []).map(p => [r4(p.x), r4(p.y), r4(p.z || 0)]);
  return { face, blendshapes: bsMap, faceLandmarks };
}

// 3d-C & 3f: Pose keypoints (elbows/wrists/hips/eyes/ears) + structured body metrics
function extractBodyAndPose(rawPoseLm, opts = {}) {
  if (!rawPoseLm || rawPoseLm.length < 25) return { pose: null, body: null, pPts: null };
  const mirroredSource = Boolean(opts?.mirroredSource);
  const pPts = rawPoseLm.map(p => ({
    x: mirroredSource ? p.x : (1 - p.x),
    y: p.y,
    z: p.z || 0,
    v: p.visibility ?? 1
  }));
  const nose = pPts[0];
  // If source video was already mirrored, MediaPipe's left/right anatomical indices are swapped
  const lEar = mirroredSource ? pPts[8] : pPts[7];
  const rEar = mirroredSource ? pPts[7] : pPts[8];
  const lSh = mirroredSource ? pPts[12] : pPts[11];
  const rSh = mirroredSource ? pPts[11] : pPts[12];
  const lHip = mirroredSource ? pPts[24] : pPts[23];
  const rHip = mirroredSource ? pPts[23] : pPts[24];

  const shMid = { x: (lSh.x + rSh.x) / 2, y: (lSh.y + rSh.y) / 2, z: (lSh.z + rSh.z) / 2 };
  const shWidth = Math.max(0.05, Math.hypot(lSh.x - rSh.x, lSh.y - rSh.y));

  const keypoints = {};
  for (const idx of POSE_KEEP_INDICES) {
    const pt = pPts[idx];
    if (pt) keypoints[idx] = { x: r4(pt.x), y: r4(pt.y), z: r4(pt.z), v: r3(pt.v) };
  }

  const shTilt = r3((lSh.y - rSh.y) / shWidth);
  const shRotate = r3((lSh.z - rSh.z) / shWidth);
  const shRaise = r3((((lSh.y - lEar.y) + (rSh.y - rEar.y)) / 2) / shWidth);
  const hipsVisible = (lHip && rHip && (lHip.v ?? 0) >= 0.4 && (rHip.v ?? 0) >= 0.4);
  const torsoLean = hipsVisible ? r3(shMid.z - ((lHip.z + rHip.z) / 2)) : null;
  const noseToShY = r3((shMid.y - nose.y) / shWidth);
  const noseToShX = r3((nose.x - shMid.x) / shWidth);

  const pose = {
    nose: { x: r4(nose.x), y: r4(nose.y), z: r4(nose.z) },
    shMid: { x: r4(shMid.x), y: r4(shMid.y), z: r4(shMid.z) },
    shWidth: r4(shWidth),
    keypoints
  };
  const body = { shTilt, shRotate, shRaise, torsoLean, noseToShY, noseToShX };
  return { pose, body, pPts };
}

/**
 * 第 2 節共用函式：將 MediaPipe (Hand + Face + Pose) 偵測結果轉成標準單格 frame 物件
 * @param {object|null} hRes  HandLandmarker result
 * @param {object|null} fRes  FaceLandmarker result
 * @param {object|null} pRes  PoseLandmarker result
 * @param {number} ts         timestamp in milliseconds
 * @param {object} opts       { frameIndex, phase, handedness, mirroredSource, prevNdhState }
 * @returns {object}          frame object identical between record.html & upload.html
 */
function buildFrameFromResults(hRes, fRes, pRes, ts, opts = {}) {
  const frameIndex = opts.frameIndex ?? 0;
  const phase = opts.phase || 'live';
  const handedness = opts.handedness === 'left' ? 'left' : 'right';
  const mirroredSource = Boolean(opts.mirroredSource);
  const prevNdhState = opts.prevNdhState || null;

  let dh = null, ndh = null;
  let poseSummary = null, bodySummary = null;
  let faceSummary = null, faceBlendshapes = null, faceLandmarks = null;

  if (pRes?.landmarks?.[0]) {
    const bp = extractBodyAndPose(pRes.landmarks[0], { mirroredSource });
    poseSummary = bp.pose;
    bodySummary = bp.body;
  }

  if (fRes?.faceLandmarks?.[0]) {
    const fPts = fRes.faceLandmarks[0].map(p => ({
      x: mirroredSource ? p.x : (1 - p.x),
      y: p.y,
      z: p.z || 0
    }));
    const ff = extractFaceFeatures(fRes, fPts, { mirroredSource });
    faceSummary = ff.face;
    faceBlendshapes = ff.blendshapes;
    faceLandmarks = ff.faceLandmarks;
  }

  const dhTarget = handedness === 'right' ? 'Right' : 'Left';
  (hRes?.landmarks || []).forEach((lm, idx) => {
    const rawLabel = hRes.handedness?.[idx]?.[0]?.categoryName || 'Right';
    // 第 4 節：影片本身已鏡像時，不翻轉 x 並把 MediaPipe 左右手標籤對調
    const side = mirroredSource ? (rawLabel === 'Right' ? 'Left' : 'Right') : rawLabel;
    const pts = lm.map(p => ({
      x: mirroredSource ? r4(p.x) : r4(1 - p.x),
      y: r4(p.y),
      z: r4(p.z || 0)
    }));
    const hand = {
      side,
      handshape: classifyRealHandshape(lm),
      palm: detectPalmOrientation(lm, rawLabel),
      wrist: { x: pts[0].x, y: pts[0].y, z: pts[0].z },
      landmarks: pts
    };
    if (side === dhTarget) dh = hand;
    else ndh = hand;
  });

  if (prevNdhState) {
    if (ndh) {
      prevNdhState.lastKnownNdh = ndh;
      prevNdhState.lastKnownNdhTs = ts;
    } else if (dh && prevNdhState.lastKnownNdh && (ts - (prevNdhState.lastKnownNdhTs || 0)) <= 1000) {
      const dp = getPalmCenter(dh), np = getPalmCenter(prevNdhState.lastKnownNdh);
      if (dp && np && Math.hypot(dp.x - np.x, dp.y - np.y) < 0.30) {
        ndh = { ...prevNdhState.lastKnownNdh, occluded: true };
      }
    }
  }

  return {
    frameIndex,
    timestampMs: Math.round(ts),
    phase,
    handedness,
    dominant: dh,
    nonDominant: ndh,
    pose: poseSummary,
    body: bodySummary,
    face: faceSummary,
    blendshapes: faceBlendshapes,
    faceLandmarks
  };
}

// ============================================================================
// 4. FPS inference, Sheet packing, PUT metrics, non-manual summary, clap_ms
// ============================================================================
function inferEffectiveFps(frames, fpsHint = TARGET_FPS) {
  const dts = [];
  for (let i = 1; i < (frames || []).length; i++) {
    const t0 = frames[i - 1]?.timestampMs, t1 = frames[i]?.timestampMs;
    if (typeof t0 === 'number' && typeof t1 === 'number' && t1 > t0) {
      const dt = t1 - t0;
      if (dt >= 8 && dt <= 250) dts.push(dt);
    }
  }
  if (dts.length >= 3) {
    dts.sort((a, b) => a - b);
    const medDt = dts[Math.floor(dts.length / 2)];
    const inliers = dts.filter(d => d >= medDt * 0.5 && d <= medDt * 1.5);
    const avgDt = inliers.length ? (inliers.reduce((a, b) => a + b, 0) / inliers.length) : medDt;
    return clamp(1000 / avgDt, 5, 60);
  }
  return clamp(Number(fpsHint) || TARGET_FPS, 5, 60);
}

// 3c & 3g: Uniform time-interval packing with 7-element fc & FPS-aware fallback timestamps (< 45k chars)
function packFramesForSheet(frames, maxFrames = 128, fpsHint = TARGET_FPS) {
  if (!frames || !frames.length) return '[]';
  const src = frames.filter(Boolean);
  if (!src.length) return '[]';
  const safeFps = inferEffectiveFps(src, fpsHint);
  const stepMs = 1000 / Math.max(1, safeFps);
  const getTs = (f, idx) => (typeof f.timestampMs === 'number' && !isNaN(f.timestampMs)) ? f.timestampMs : idx * stepMs;
  const t0 = getTs(src[0], 0);
  const t1 = getTs(src[src.length - 1], src.length - 1);
  const span = Math.max(1, t1 - t0);

  const sampleByTime = (limit) => {
    if (src.length <= limit) return src;
    const picked = [];
    let cursor = 0;
    for (let k = 0; k < limit; k++) {
      const targetTs = t0 + (span * k) / Math.max(1, limit - 1);
      while (cursor + 1 < src.length && getTs(src[cursor + 1], cursor + 1) <= targetTs) cursor++;
      const cur = src[cursor];
      const nxt = src[Math.min(src.length - 1, cursor + 1)];
      const chosen = (Math.abs(getTs(nxt, cursor + 1) - targetTs) < Math.abs(getTs(cur, cursor) - targetTs)) ? nxt : cur;
      picked.push(chosen);
    }
    return picked;
  };

  const packHand = h => {
    if (!h) return null;
    const pts = (h.landmarks && h.landmarks.length === 21)
      ? h.landmarks.flatMap(p => [r3(p.x), r3(p.y)])
      : [r3(h.wrist?.x || 0), r3(h.wrist?.y || 0)];
    return [h.side === 'Right' ? 'R' : 'L', h.handshape || 'Open B', h.palm?.[0] || 'u', pts];
  };

  const encodeList = (list) => JSON.stringify(list.map((f, idx) => [
    f.frameIndex ?? idx,
    Math.round(getTs(f, idx)),
    packHand(f.dominant),
    packHand(f.nonDominant),
    f.pose ? [r3(f.pose.nose?.x || 0.5), r3(f.pose.nose?.y || 0.25), r3(f.pose.shMid?.x || 0.5), r3(f.pose.shMid?.y || 0.5), r3(f.pose.shWidth || 0.3)] : null,
    f.face ? [
      r3(f.face.browInnerUp ?? f.face.browUp ?? 0),
      r3(f.face.jawOpen ?? f.face.mouthOpen ?? 0),
      r3(f.face.gazeUp ?? 0),
      r3(f.face.gazeDown ?? 0),
      r3(f.face.gazeSide ?? 0),
      r1(f.face.headPitch ?? 0),
      r1(f.face.headYaw ?? 0)
    ] : null
  ]));

  let limit = Math.max(16, maxFrames);
  let out = encodeList(sampleByTime(limit));
  while (out.length > 45000 && limit > 24) {
    limit = Math.max(24, Math.floor(limit * 0.8));
    out = encodeList(sampleByTime(limit));
  }
  return out;
}

// 第 12 部分：找「放」的停住點。不看兩手距離、不看有沒有接觸。
// 看 4 件事：主手先移動、主手停住、非主手穩定（沒有非主手給中間分）、在句子後段。
// 限制：
// 1. 進步主要來自「在句子後段」（wLate）。我們的句子「放」都在後面，所以有效；換成別的句型不一定有效。
// 2. wLate 是看著這 41 筆調的，桌下只有 2 筆人工標記，要再標更多才能確定。
// 3. 還沒解決：地點單詞（桌子／書櫃／冰箱）仍大多被判成「放」（現在 31/36，改後 29/36）。這是另一個問題，之後再做。
const PUT_FIND = { wMove: 1, wHold: 1, wNdh: 1, wLate: 1.5, restY: 0.80, ndhMissing: 0.4 };
function findPutHold(allFrames, tsOf, ar) {
  const fr = allFrames.map((f, i) => ({
    t: tsOf(f, i), d: getPalmCenter(f.dominant),
    n: (f.nonDominant && !f.nonDominant.occluded) ? getPalmCenter(f.nonDominant) : null,
    w: Number(f.pose?.shWidth) || 0
  }));
  const med = (a) => { const b = a.slice().sort((p, q) => p - q); return b.length ? b[b.length >> 1] : null; };
  const dist = (p, q) => Math.hypot((p.x - q.x) * ar, p.y - q.y);
  const W = (med(fr.map(f => f.w).filter(w => w > 0.08)) || 0.25) * ar; // 肩寬當單位
  // 去掉頭尾「兩手都放下」的休息時間。只有一隻手低不算休息（桌下的「放」主手很低）
  const low = (p) => !p || p.y > PUT_FIND.restY;
  const up = fr.map(f => !(low(f.d) && low(f.n)));
  let a = up.indexOf(true), b = up.lastIndexOf(true);
  if (a < 0) { a = 0; b = fr.length - 1; }
  const T0 = fr[a].t, span = Math.max(1, fr[b].t - T0);
  const pathPerSec = (k, t0, t1) => {
    const w = fr.filter(f => f[k] && f.t >= t0 && f.t <= t1);
    if (w.length < 2) return null;
    let L = 0;
    for (let i = 1; i < w.length; i++) L += dist(w[i - 1][k], w[i][k]);
    return (L / W) / Math.max(0.1, (w[w.length - 1].t - w[0].t) / 1000);
  };
  let best = null;
  for (let i = a; i <= b; i++) {
    const f = fr[i];
    const late = (f.t - T0) / span;
    if (!f.d || late < 0.18) continue;
    let disp = 0;
    for (const g of fr) if (g.d && g.t >= f.t - 1000 && g.t <= f.t) disp = Math.max(disp, dist(g.d, f.d) / W);
    const move = Math.min(1, disp / 0.6);
    const spd = pathPerSec('d', f.t - 120, f.t + 300);
    const hold = Math.max(0, 1 - (spd === null ? 0.8 : spd) / 2.0);
    const nWin = fr.filter(g => g.n && g.t >= f.t - 700 && g.t <= f.t + 300);
    const nUp = nWin.length >= 2 && med(nWin.map(g => g.n.y)) <= PUT_FIND.restY;
    const nSpd = nUp ? pathPerSec('n', f.t - 700, f.t + 300) : null;
    const ndh = nUp ? Math.max(0, 1 - nSpd / 1.5) : PUT_FIND.ndhMissing;
    const score = PUT_FIND.wMove * move + PUT_FIND.wHold * hold + PUT_FIND.wNdh * ndh + PUT_FIND.wLate * late;
    if (!best || score > best.score) best = { score, ts: f.t, move, hold, ndh, late, ndhUp: nUp };
  }
  return best;
}

// 3g / Part 12: FPS-independent PUT metrics using findPutHold (no proximity/nearNdh requirement)
function computePutMetrics(frames, clipType, fpsHint = TARGET_FPS, aspectRatio = null) {
  if (clipType !== 'sentence') {
    return { observedDh: '', observedNdh: '', ndhHoldPct: 0, pathDy: 0, putStartMs: 0, putEndMs: 0, putStatus: '不適用（單詞/手形）', isPutVerified: false };
  }
  const sourceFrames = Array.isArray(frames) ? frames.filter(Boolean) : [];
  const rawValid = sourceFrames.filter(f => f && f.dominant && getPalmCenter(f.dominant));
  if (rawValid.length < 4) {
    return { observedDh: '', observedNdh: '非主手未偵測到', ndhHoldPct: 0, pathDy: 0, putStartMs: 0, putEndMs: 0, putStatus: '非主手未偵測到', isPutVerified: false };
  }
  const ar = (typeof aspectRatio === 'number' && aspectRatio > 0.2 && isFinite(aspectRatio)) ? aspectRatio : (4 / 3);
  const isoDist = (p0, p1) => Math.hypot((p1.x - p0.x) * ar, p1.y - p0.y);
  const effectiveFps = inferEffectiveFps(rawValid, fpsHint);
  const stepMs = 1000 / Math.max(1, effectiveFps);
  const getTs = (f, idx) => (typeof f.timestampMs === 'number' && !isNaN(f.timestampMs)) ? Math.round(f.timestampMs) : Math.round(idx * stepMs);
  const tsArr = rawValid.map((f, i) => getTs(f, i));
  const t0 = tsArr[0], tEnd = tsArr[tsArr.length - 1];
  const totalSpanMs = Math.max(1, tEnd - t0);

  let lastNdh = null, lastNdhTs = -1e9;
  const occStartTs = t0 + totalSpanMs * 0.25;
  const valid = rawValid.map((f, i) => {
    const ts = tsArr[i];
    if (f.nonDominant && getPalmCenter(f.nonDominant)) {
      lastNdh = f.nonDominant;
      lastNdhTs = ts;
      return { ...f, _ts: ts };
    }
    if (ts >= occStartTs && lastNdh && (ts - lastNdhTs) <= 1200) {
      const dp = getPalmCenter(f.dominant), np = getPalmCenter(lastNdh);
      if (dp && np && isoDist(dp, np) < 0.30 * ar) {
        return { ...f, _ts: ts, nonDominant: { ...lastNdh, occluded: true } };
      }
    }
    return { ...f, _ts: ts };
  });

  const localSpeedAt = (centerTs, halfMs, handKey = 'dominant') => {
    const win = valid.filter(f => Math.abs(f._ts - centerTs) <= halfMs && f[handKey] && getPalmCenter(f[handKey]));
    if (win.length < 2) return 0.28;
    let totD = 0, totT = 0;
    for (let i = 1; i < win.length; i++) {
      const p0 = getPalmCenter(win[i - 1][handKey]), p1 = getPalmCenter(win[i][handKey]);
      const dtSec = Math.max(0.02, (win[i]._ts - win[i - 1]._ts) / 1000);
      totD += isoDist(p0, p1);
      totT += dtSec;
    }
    return totD / Math.max(0.05, totT);
  };

  let bestIdx = Math.min(valid.length - 1, Math.floor(valid.length * 0.65));
  const putHold = findPutHold(sourceFrames, getTs, ar);
  if (putHold) {
    let gap = Infinity;
    valid.forEach((f, i) => { const g = Math.abs(f._ts - putHold.ts); if (g < gap) { gap = g; bestIdx = i; } });
  }

  const contactTs = valid[bestIdx]._ts;
  const contactWin = valid.filter(f => f._ts >= (contactTs - 400) && f._ts <= (contactTs + 350));
  const ndhWin = contactWin.filter(f => f.nonDominant && getPalmCenter(f.nonDominant));

  let ndhHoldPct = 0, ndhPalm = 'none', ndhShape = '無';
  const ndhDetected = ndhWin.length >= 2;
  if (ndhDetected) {
    const speeds = [];
    for (let i = 1; i < ndhWin.length; i++) {
      const p0 = getPalmCenter(ndhWin[i - 1].nonDominant), p1 = getPalmCenter(ndhWin[i].nonDominant);
      const dtSec = Math.max(0.02, (ndhWin[i]._ts - ndhWin[i - 1]._ts) / 1000);
      speeds.push(isoDist(p0, p1) / dtSec);
    }
    speeds.sort((a, b) => a - b);
    const medSpd = speeds[Math.floor(speeds.length * 0.5)] || 0;
    ndhHoldPct = Math.max(0, Math.min(100, Math.round((1 - medSpd / 0.65) * 100)));
    ndhPalm = majorityVote(ndhWin.map(f => f.nonDominant.palm), ndhWin[ndhWin.length - 1].nonDominant.palm);
    ndhShape = majorityVote(ndhWin.map(f => f.nonDominant.handshape), 'Open B');
  }
  const observedNdh = ndhDetected ? `${ndhShape}_${ndhPalm}` : '非主手未偵測到';

  const contactDh = getPalmCenter(valid[bestIdx].dominant);
  let putStartIdx = Math.max(0, bestIdx - 1);
  let minDhY = contactDh.y;
  let maxApproachDist = 0;
  for (let i = bestIdx; i >= 0; i--) {
    if (contactTs - valid[i]._ts > 1500) break;
    const p = getPalmCenter(valid[i].dominant);
    if (p.y <= minDhY) minDhY = p.y;
    const d = isoDist(contactDh, p);
    if (d > maxApproachDist) {
      maxApproachDist = d;
      putStartIdx = i;
    }
  }
  let putEndIdx = bestIdx;
  for (let i = bestIdx + 1; i < valid.length; i++) {
    const dtFromC = valid[i]._ts - contactTs;
    if (dtFromC > 700) break;
    const pPrev = getPalmCenter(valid[i - 1].dominant), pCur = getPalmCenter(valid[i].dominant);
    const dtSec = Math.max(0.02, (valid[i]._ts - valid[i - 1]._ts) / 1000);
    const stepSpd = isoDist(pPrev, pCur) / dtSec;
    if (dtFromC <= 130 || stepSpd < 0.55) {
      putEndIdx = i;
    } else {
      break;
    }
  }
  const putSegment = valid.slice(putStartIdx, putEndIdx + 1);
  const putStartMs = valid[putStartIdx]._ts;
  const putEndMs = valid[putEndIdx]._ts;
  const observedDh = majorityVote(putSegment.map(f => f.dominant.handshape), valid[bestIdx].dominant.handshape || '');

  const peakDropDy = Math.max(0, contactDh.y - minDhY);
  const motionScore = Math.max(0, Math.min(1, Math.max(peakDropDy / 0.045, maxApproachDist / 0.09)));

  const holdSlice = valid.filter(f => f._ts >= (contactTs - 150) && f._ts <= (contactTs + 350));
  let holdTotD = 0, holdTotT = 0;
  for (let i = 1; i < holdSlice.length; i++) {
    const p0 = getPalmCenter(holdSlice[i - 1].dominant), p1 = getPalmCenter(holdSlice[i].dominant);
    const dtSec = Math.max(0.02, (holdSlice[i]._ts - holdSlice[i - 1]._ts) / 1000);
    holdTotD += isoDist(p0, p1);
    holdTotT += dtSec;
  }
  const holdSpd = holdTotT > 0.03 ? (holdTotD / holdTotT) : localSpeedAt(contactTs, 250, 'dominant');
  const holdScore = Math.max(0, Math.min(1, 1 - Math.max(0, holdSpd - 0.12) / 0.60));
  const ndhScore = ndhDetected ? (ndhHoldPct / 100) : 0.25;

  const putScore = r3(0.35 * motionScore + 0.30 * holdScore + 0.35 * ndhScore);
  const isPutVerified = putScore >= 0.50;
  const putStatus = isPutVerified
    ? (ndhDetected ? '已驗證為放' : '已驗證為放（僅主手）')
    : (ndhDetected ? '非放動作' : '非主手未偵測到');
  const pathDy = r3(peakDropDy);
  return {
    observedDh, observedNdh, ndhHoldPct, pathDy, putStartMs, putEndMs,
    putStatus, isPutVerified
  };
}

// 3f: Non-manual per-clip summary (put window if detected, else whole clip)
function computeNonManualSummary(frames, putStartMs, putEndMs) {
  const all = (frames || []).filter(Boolean);
  const inPut = (putEndMs > putStartMs)
    ? all.filter(f => typeof f.timestampMs === 'number' && f.timestampMs >= putStartMs && f.timestampMs <= putEndMs)
    : [];
  const usePut = inPut.length > 0;
  const win = usePut ? inPut : all;
  const meanOf = (list, getter) => {
    const vals = list.map(getter).filter(v => typeof v === 'number' && !isNaN(v));
    if (!vals.length) return '';
    return r3(vals.reduce((a, b) => a + b, 0) / vals.length);
  };
  const maxOf = (list, getter) => {
    const vals = list.map(getter).filter(v => typeof v === 'number' && !isNaN(v));
    if (!vals.length) return 0;
    return r3(Math.max(...vals));
  };
  return {
    nm_window: usePut ? 'put' : 'whole',
    gaze_up_put: meanOf(win, f => f.face?.gazeUp),
    gaze_side_put: meanOf(win, f => f.face?.gazeSide),
    head_pitch_put: meanOf(win, f => f.face?.headPitch),
    head_yaw_put: meanOf(win, f => f.face?.headYaw),
    brow_inner_max: maxOf(all, f => f.face?.browInnerUp ?? f.face?.browUp),
    jaw_open_max: maxOf(all, f => f.face?.jawOpen ?? f.face?.mouthOpen),
    mouth_pucker_max: maxOf(all, f => f.face?.mouthPucker),
    sh_tilt_put: meanOf(win, f => f.body?.shTilt),
    torso_lean_put: meanOf(win, f => f.body?.torsoLean),
    nose_to_sh_y_put: meanOf(win, f => f.body?.noseToShY)
  };
}

// 第 4 節（選用）：偵測片頭拍手對時（雙手掌心最小距離 < 0.12 且在前半段或前 4 秒內）
function detectClapMs(frames, maxLeadMs = 4000) {
  if (!frames || frames.length < 3) return '';
  const t0 = frames[0]?.timestampMs || 0;
  const totalSpan = Math.max(0, (frames[frames.length - 1]?.timestampMs || 0) - t0);
  const cutoff = t0 + Math.min(maxLeadMs, Math.max(1500, totalSpan * 0.5));
  let bestDist = Infinity, bestTs = '';
  for (const f of frames) {
    if (!f || !f.dominant || !f.nonDominant || f.nonDominant.occluded) continue;
    const ts = f.timestampMs || 0;
    if (ts > cutoff) break;
    const dp = getPalmCenter(f.dominant), np = getPalmCenter(f.nonDominant);
    if (!dp || !np) continue;
    const d = Math.hypot(dp.x - np.x, dp.y - np.y);
    if (d < bestDist) {
      bestDist = d;
      bestTs = Math.round(ts);
    }
  }
  return bestDist < 0.12 ? bestTs : '';
}

/**
 * 統一 110 欄試算表列（record.html 與 upload.html 呼叫同一支函式）
 * - 前 90 欄與 Apps Script v2.4 完全一致
 * - 第 91–103 欄為第 3i / 6 / 6b 節新增欄位（capture_mode ～ assist_mode）
 * - 第 104–110 欄為 §10–§11 & 側面影片深度 §1 & person_key 新增欄位（batch ～ person_key）
 */
function buildIdenticalSheetRow(task, sampleId, frames, taskOrder = 1, ctx = null) {
  const c = ctx || (typeof app !== 'undefined' ? app : {});
  const startMs = Math.round(frames[0]?.timestampMs || 0);
  const endMs = Math.round(frames[frames.length - 1]?.timestampMs || 0);
  const actualFps = c.actualFps || inferEffectiveFps(frames, TARGET_FPS);
  const maxBrow = frames.reduce((m, f) => Math.max(m, f?.face?.browInnerUp ?? f?.face?.browUp ?? 0), 0);
  const vWidth = c.videoWidth || 0;
  const vHeight = c.videoHeight || 0;
  const origWidth = c.origWidth !== undefined ? c.origWidth : (vWidth || '');
  const origHeight = c.origHeight !== undefined ? c.origHeight : (vHeight || '');
  const arW = Number(origWidth) || Number(vWidth) || 0;
  const arH = Number(origHeight) || Number(vHeight) || 0;
  const aspectRatio = (arW > 0 && arH > 0) ? (arW / arH) : (4 / 3);
  const m = computePutMetrics(frames, task.clipType, actualFps, aspectRatio);
  const nm = computeNonManualSummary(frames, m.putStartMs, m.putEndMs);
  const reviewStatus = (task.clipType === 'sentence' && !m.isPutVerified) ? '待人工確認' : '正常';
  const ground = String(task.ground || 'table').trim() || 'table';
  const relation = task.clipType === 'word_loc'
    ? String(task.relation || '').trim()
    : (String(task.relation || 'on').trim() || 'on');
  const placementLabel = String(task.placementLabel || (relation ? `${ground}_${relation}` : `${ground}_word`)).trim();

  const st = c.recTickStats || { total: 0, dh: 0, ndh: 0, face: 0, pose: 0, shWidths: [], lumaSamples: [] };
  const denom = Math.max(1, st.total || frames.length);
  const dhPct = st.total ? Math.round((st.dh / denom) * 100) : Math.round((frames.filter(f => f?.dominant).length / Math.max(1, frames.length)) * 100);
  const ndhPct = st.total ? Math.round((st.ndh / denom) * 100) : Math.round((frames.filter(f => f?.nonDominant).length / Math.max(1, frames.length)) * 100);
  const facePct = st.total ? Math.round((st.face / denom) * 100) : Math.round((frames.filter(f => f?.face).length / Math.max(1, frames.length)) * 100);
  const posePct = st.total ? Math.round((st.pose / denom) * 100) : Math.round((frames.filter(f => f?.pose).length / Math.max(1, frames.length)) * 100);
  const camDistProxy = st.shWidths?.length
    ? r3(st.shWidths.reduce((a, b) => a + b, 0) / st.shWidths.length)
    : (frames.some(f => f?.pose?.shWidth) ? r3(frames.filter(f => f?.pose?.shWidth).reduce((a, b) => a + b.pose.shWidth, 0) / frames.filter(f => f?.pose?.shWidth).length) : '');
  const brightnessMean = st.lumaSamples?.length
    ? r1(st.lumaSamples.reduce((a, b) => a + b, 0) / st.lumaSamples.length)
    : '';

  const tz = (typeof Intl !== 'undefined' && Intl?.DateTimeFormat?.().resolvedOptions?.().timeZone) || '';
  const nowStr = formatIsoTime(new Date());
  const signerBg = c.signerBg || {};
  const videoMode = c.videoMode || (c.skeletonOnly ? 'skeleton_only' : 'with_video');
  const videoUploadStatus = c.videoUploadStatus !== undefined
    ? c.videoUploadStatus
    : (c.skeletonOnly ? 'skeleton_only' : (c.endpoint ? 'queued' : 'practice_local_only'));

  const inferredOrient = (Number(origWidth) > 0 && Number(origHeight) > 0)
    ? (Number(origHeight) > Number(origWidth) ? 'portrait' : 'landscape')
    : '';
  const orientation = c.orientation || inferredOrient;
  const clipDurationMs = c.clipDurationMs || Math.max(0, endMs - startMs);

  return {
    // --- 原 50 欄 ---
    sample_id: sampleId,
    signer_id: c.signerId || 'TEST01',
    data_source: 'real',
    clip_type: task.clipType,
    sentence_id: task.sentenceId || '',
    label: task.label,
    object_id: task.objectId,
    ground,
    relation,
    placement_label: placementLabel,
    take: c.take || 'T1',
    task_group: task.taskGroup || '',
    task_order: (taskOrder === '' || taskOrder === null || taskOrder === undefined) ? '' : taskOrder,
    ground_signed: '',
    ndh_role: '',
    object_feature: task.objectFeature || '',
    classifier_tag: task.classifierTag || '',
    rule_code: task.ruleCode,
    expected_dh_shape: task.dhShape,
    observed_dh_shape: m.observedDh,
    observed_dh_shape_checked: '否',
    dh_palm: task.dhPalm,
    dh_aperture: '',
    intended_size: '',
    expected_ndh_mode: task.ndhMode,
    observed_ndh_mode: m.observedNdh,
    handedness: c.handedness || 'right',
    fps: c.fpsOverride !== undefined ? c.fpsOverride : r3(actualFps),
    frame_count: frames.length,
    start_ms: startMs,
    end_ms: endMs,
    put_start_ms: m.putStartMs,
    put_end_ms: m.putEndMs,
    ndh_hold_pct: m.ndhHoldPct,
    path_dy: m.pathDy,
    brow_up_max: r3(maxBrow),
    put_status: m.putStatus,
    is_put_verified: m.isPutVerified,
    actual_order: '',
    order_type: '',
    referent_mentioned_before: '',
    review_status: reviewStatus,
    use_for_training: '否',
    consent_signed: c.consentSigned || '',
    source_file: c.sourceFile || 'webcam_record.html',
    source_note: c.sourceNote || '受試者錄製頁(record.html)',
    created_at: nowStr,
    video_url: '',
    landmarks_file_url: '',
    compact_landmarks: packFramesForSheet(frames, 128, actualFps),
    // --- 3d-A. Signer background (8) ---
    signer_hearing: signerBg.signer_hearing || '',
    signer_age_group: signerBg.signer_age_group || '',
    signer_acq_age: signerBg.signer_acq_age || '',
    signer_deaf_family: signerBg.signer_deaf_family || '',
    signer_school: signerBg.signer_school || '',
    signer_region: signerBg.signer_region || '',
    signer_daily_use: signerBg.signer_daily_use || '',
    rec_setting: signerBg.rec_setting || '',
    // --- 3d-B. Per-clip auto metrics (15) ---
    retake_count: c.retakeCount ?? 0,
    prompt_to_rec_ms: c.promptToRecMs ?? 0,
    clip_duration_ms: clipDurationMs,
    video_width: vWidth,
    video_height: vHeight,
    actual_fps: r3(actualFps),
    device_type: c.deviceType || detectDeviceType(),
    dh_detect_pct: dhPct,
    ndh_detect_pct: ndhPct,
    face_detect_pct: facePct,
    pose_detect_pct: posePct,
    cam_distance_proxy: camDistProxy,
    brightness_mean: brightnessMean,
    local_time: nowStr,
    timezone: tz,
    // --- 3e. Video mode, privacy, consent scope, versions (6) ---
    video_mode: videoMode,
    privacy_mode: Boolean(c.skeletonOnly),
    video_upload_status: videoUploadStatus,
    consent_scope: c.consentScope || '',
    app_version: c.appVersion || APP_VERSION,
    mediapipe_version: MEDIAPIPE_VERSION,
    // --- 3f. Non-manual summary (11) ---
    ...nm,
    // --- 3i / 第 6 & 6b 節新增欄位 (13 欄，固定附在最後) ---
    capture_mode: c.captureMode || 'web_live',
    orig_fps: c.origFps !== undefined ? c.origFps : '',
    orig_width: origWidth,
    orig_height: origHeight,
    orientation,
    mirrored: c.mirrored || '否',
    orig_duration_ms: c.origDurationMs !== undefined ? c.origDurationMs : clipDurationMs,
    clap_ms: c.clapMs !== undefined ? c.clapMs : '',
    source_segment_start_ms: c.sourceSegmentStartMs !== undefined ? c.sourceSegmentStartMs : '',
    source_segment_end_ms: c.sourceSegmentEndMs !== undefined ? c.sourceSegmentEndMs : '',
    uploaded_by: c.uploadedBy || '',
    assisted_by: c.assistedBy || '',
    assist_mode: c.assistMode || '',
    // --- §10–§11 & 側面影片深度 §1 & person_key 新增欄位 (7 欄，共 110 欄) ---
    batch: c.batch || '',
    source_folder: c.sourceFolder || '',
    camera_view: c.cameraView || 'front',
    side_angle_deg: c.sideAngleDeg !== undefined ? c.sideAngleDeg : '',
    pair_id: c.pairId || '',
    sync_offset_ms: c.syncOffsetMs !== undefined ? c.syncOffsetMs : '',
    person_key: c.personKey || ''
  };
}

// ============================================================================
// 5. Shared Skeleton Overlay Drawing Helpers
// ============================================================================
const HAND_CONNS = [[0,1],[1,2],[2,3],[3,4],[0,5],[5,6],[6,7],[7,8],[5,9],[9,10],[10,11],[11,12],[9,13],[13,14],[14,15],[15,16],[13,17],[17,18],[18,19],[19,20],[0,17]];
const POSE_CONNS = [[11,12],[11,13],[13,15],[12,14],[14,16],[11,23],[12,24],[23,24]];

function drawHand(ctx, pts, W, H, col, flipX = false) {
  if (!pts || pts.length < 21) return;
  const mx = p => (flipX ? (1 - p.x) : p.x) * W;
  ctx.save(); ctx.strokeStyle = col; ctx.lineWidth = 2.4; ctx.lineCap = 'round';
  for (const [a, b] of HAND_CONNS) {
    ctx.beginPath(); ctx.moveTo(mx(pts[a]), pts[a].y * H); ctx.lineTo(mx(pts[b]), pts[b].y * H); ctx.stroke();
  }
  for (let i = 0; i < pts.length; i++) {
    ctx.beginPath(); ctx.fillStyle = (i === 0 || i % 4 === 0) ? '#fff' : col;
    ctx.arc(mx(pts[i]), pts[i].y * H, i === 0 ? 4.5 : 2.8, 0, Math.PI * 2); ctx.fill();
  }
  ctx.restore();
}

function drawPose(ctx, pts, W, H, flipX = false) {
  if (!pts) return;
  const mx = p => (flipX ? (1 - p.x) : p.x) * W;
  ctx.save(); ctx.strokeStyle = '#3be0c2'; ctx.lineWidth = 2.4; ctx.lineCap = 'round';
  for (const [a, b] of POSE_CONNS) {
    const pa = pts[a], pb = pts[b];
    if (!pa || !pb) continue;
    ctx.beginPath(); ctx.moveTo(mx(pa), pa.y * H); ctx.lineTo(mx(pb), pb.y * H); ctx.stroke();
  }
  ctx.restore();
}

function drawFace(ctx, pts, W, H, flipX = false) {
  const FL = (typeof window !== 'undefined' && window.realMediaPipe?.FaceLandmarker) || null;
  if (!pts || pts.length < 400 || !FL) return;
  const mx = p => (flipX ? (1 - p.x) : p.x) * W;
  ctx.save();
  if (FL.FACE_LANDMARKS_TESSELATION) {
    ctx.strokeStyle = 'rgba(92,198,224,0.28)'; ctx.lineWidth = 0.65; ctx.beginPath();
    for (const c of FL.FACE_LANDMARKS_TESSELATION) {
      const a = pts[c.start], b = pts[c.end];
      if (a && b) { ctx.moveTo(mx(a), a.y * H); ctx.lineTo(mx(b), b.y * H); }
    }
    ctx.stroke();
  }
  ctx.strokeStyle = '#e56852'; ctx.lineWidth = 1.4; ctx.beginPath();
  [FL.FACE_LANDMARKS_FACE_OVAL, FL.FACE_LANDMARKS_LIPS, FL.FACE_LANDMARKS_LEFT_EYE, FL.FACE_LANDMARKS_RIGHT_EYE, FL.FACE_LANDMARKS_LEFT_EYEBROW, FL.FACE_LANDMARKS_RIGHT_EYEBROW]
    .filter(Boolean).forEach(set => {
      for (const c of set) {
        const a = pts[c.start], b = pts[c.end];
        if (a && b) { ctx.moveTo(mx(a), a.y * H); ctx.lineTo(mx(b), b.y * H); }
      }
    });
  ctx.stroke(); ctx.restore();
}

function drawSkeletonReplayFrame(ctx, W, H, frame, opts = {}) {
  const darkBg = opts.darkBg !== undefined ? opts.darkBg : true;
  const flipX = Boolean(opts.flipX);
  const drawBodyAndFace = opts.drawBodyAndFace !== undefined ? opts.drawBodyAndFace : true;
  if (darkBg) {
    ctx.fillStyle = '#0f1417';
    ctx.fillRect(0, 0, W, H);
  }
  if (!frame) return;
  if (drawBodyAndFace) {
    if (frame.pose?.keypoints) drawPose(ctx, frame.pose.keypoints, W, H, flipX);
    if (frame.faceLandmarks && frame.faceLandmarks.length >= 400) {
      const fPts = frame.faceLandmarks.map(arr => ({ x: arr[0], y: arr[1], z: arr[2] || 0 }));
      drawFace(ctx, fPts, W, H, flipX);
    } else if (frame.pose?.nose) {
      const nx = (flipX ? (1 - frame.pose.nose.x) : frame.pose.nose.x) * W;
      ctx.fillStyle = '#e56852';
      ctx.beginPath();
      ctx.arc(nx, frame.pose.nose.y * H, 5, 0, Math.PI * 2);
      ctx.fill();
    }
  }
  if (frame.nonDominant?.landmarks) {
    drawHand(ctx, frame.nonDominant.landmarks, W, H, frame.nonDominant.occluded ? 'rgba(50,168,144,0.6)' : '#32a890', flipX);
  }
  if (frame.dominant?.landmarks) {
    drawHand(ctx, frame.dominant.landmarks, W, H, '#f5b841', flipX);
  }
}
