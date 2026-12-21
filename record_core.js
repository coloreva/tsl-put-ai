// ============================================================================
// record_core.js — 錄製頁共用核心（record.html 與 supplement.html 共用）
// 包含：第 2–6 部分共用常數、隱形觸發線（任一隻手）、預錄 1 秒、雙手放下自動停止、
//       自動裁切與 sign_start/sign_end、姿勢與邊緣檢查、以及第 7 部分補錄題目常數。
// 修改一次即可同步生效於 record.html 與 supplement.html！
// ============================================================================

// Part 3 / 5 / 6: 免按鍵開始／停止與隱形觸發線常數（方便調整）
const COUNTDOWN_SEC = 5;
const COUNTDOWN_STEP_MS = 1000;
const TRIGGER_LINE_Y = 0.80;                // 隱形觸發線高度（0=頂端, 1=底端；任一隻手抬起超過此線即觸發）
const TRIGGER_CONSEC_FRAMES = 3;            // 連續幾格在線上方才觸發
const TRIGGER_ALREADY_UP_TIMEOUT_MS = 3000; // 倒數結束時任一隻手已在線上方，最多等 3 秒直接開始
const TRIGGER_TIMEOUT_MS = 8000;            // 最多等 8 秒逾時直接開始
const PRE_ROLL_MS = 1000;                   // 觸發前預錄 1 秒（只給重播與人工標記，不進 AI）
const AUTO_STOP_REST_MS = 1200;             // 雙手放下持續幾毫秒自動停止
const AUTO_STOP_LOW_Y = 0.85;               // 雙手放下高度門檻（低於觸發線避免來回跳）
const AUTO_STOP_STARTED_SH_MULT = 0.5;      // 確認已開始比：主手累積位移 > 肩寬 × 0.5

// Part 2 & Part 4 / 6: 邊緣安全框與有效片段裁切常數
const EDGE_SAFE_MARGIN = 0.05;
const RANGE_HOLD_FRAMES = 6;
const HAND_MISSING_ALERT_MS = 500;
const TRIM_CONSECUTIVE_FRAMES = 3;
const TRIM_PAD_MS = 1000;
const SIGN_START_DISP_SH_MULT = 0.15;
const SIGN_START_PRE_MS = 200;

// Part 7 & Part 8: 補充 4 物品專用常數（4 物品 × 4 空間 = 16 題，record.html 與 supplement.html 共用同一陣列）
const SUPPLEMENT_BATCH_NAME = '補錄_4物品_1220';
const SUPPLEMENT_TASK_GROUP = 'supplement';
const RECORD_EXTRA_TASK_GROUP = '補充4物品';
const SUPPLEMENT_SIGNER_LIST = ['P01', 'P02', 'P04', 'P05', 'P06', 'P07', 'P08', 'P09', 'P10'];

const SUPPLEMENT_TASKS = [
  // 西瓜 (P2-27 ~ P2-30)
  { sentenceId: 'P2-27', label: '西瓜放在桌子上',           clipType: 'sentence', objectId: 'obj_watermelon', objectZh: '西瓜', strategy: '取形（依大小）', spaceZh: '桌上',     ground: 'table', relation: 'on',        placementLabel: 'table_on',        taskGroup: SUPPLEMENT_TASK_GROUP, ruleCode: '規則三', objectFeature: '大型圓形物',   classifierTag: '依大小調整', dhShape: 'Bent 5', dhPalm: 'up', ndhMode: 'Open B_down' },
  { sentenceId: 'P2-28', label: '西瓜放在桌子下面（地上）',   clipType: 'sentence', objectId: 'obj_watermelon', objectZh: '西瓜', strategy: '取形（依大小）', spaceZh: '桌下',     ground: 'table', relation: 'under',     placementLabel: 'table_under',     taskGroup: SUPPLEMENT_TASK_GROUP, ruleCode: '規則三', objectFeature: '大型圓形物',   classifierTag: '依大小調整', dhShape: 'Bent 5', dhPalm: 'up', ndhMode: 'Open B_down' },
  { sentenceId: 'P2-29', label: '西瓜放在書櫃最上面那一層',   clipType: 'sentence', objectId: 'obj_watermelon', objectZh: '西瓜', strategy: '取形（依大小）', spaceZh: '書櫃最上層', ground: 'shelf', relation: 'top_level', placementLabel: 'shelf_top_level', taskGroup: SUPPLEMENT_TASK_GROUP, ruleCode: '規則三', objectFeature: '大型圓形物',   classifierTag: '依大小調整', dhShape: 'Bent 5', dhPalm: 'up', ndhMode: 'Open B_down' },
  { sentenceId: 'P2-30', label: '西瓜放進書櫃中間那一層',     clipType: 'sentence', objectId: 'obj_watermelon', objectZh: '西瓜', strategy: '取形（依大小）', spaceZh: '書櫃中間層', ground: 'shelf', relation: 'in',        placementLabel: 'shelf_in',        taskGroup: SUPPLEMENT_TASK_GROUP, ruleCode: '規則三', objectFeature: '大型圓形物',   classifierTag: '依大小調整', dhShape: 'Bent 5', dhPalm: 'up', ndhMode: 'Open B_down' },
  // 鳳梨 (P2-31 ~ P2-34)
  { sentenceId: 'P2-31', label: '鳳梨放在桌子上',           clipType: 'sentence', objectId: 'obj_pineapple',  objectZh: '鳳梨', strategy: '取形（依大小）', spaceZh: '桌上',     ground: 'table', relation: 'on',        placementLabel: 'table_on',        taskGroup: SUPPLEMENT_TASK_GROUP, ruleCode: '規則三', objectFeature: '較大的立體水果', classifierTag: '依大小調整', dhShape: 'Bent 5', dhPalm: 'up', ndhMode: 'Open B_down' },
  { sentenceId: 'P2-32', label: '鳳梨放在桌子下面（地上）',   clipType: 'sentence', objectId: 'obj_pineapple',  objectZh: '鳳梨', strategy: '取形（依大小）', spaceZh: '桌下',     ground: 'table', relation: 'under',     placementLabel: 'table_under',     taskGroup: SUPPLEMENT_TASK_GROUP, ruleCode: '規則三', objectFeature: '較大的立體水果', classifierTag: '依大小調整', dhShape: 'Bent 5', dhPalm: 'up', ndhMode: 'Open B_down' },
  { sentenceId: 'P2-33', label: '鳳梨放在書櫃最上面那一層',   clipType: 'sentence', objectId: 'obj_pineapple',  objectZh: '鳳梨', strategy: '取形（依大小）', spaceZh: '書櫃最上層', ground: 'shelf', relation: 'top_level', placementLabel: 'shelf_top_level', taskGroup: SUPPLEMENT_TASK_GROUP, ruleCode: '規則三', objectFeature: '較大的立體水果', classifierTag: '依大小調整', dhShape: 'Bent 5', dhPalm: 'up', ndhMode: 'Open B_down' },
  { sentenceId: 'P2-34', label: '鳳梨放進書櫃中間那一層',     clipType: 'sentence', objectId: 'obj_pineapple',  objectZh: '鳳梨', strategy: '取形（依大小）', spaceZh: '書櫃中間層', ground: 'shelf', relation: 'in',        placementLabel: 'shelf_in',        taskGroup: SUPPLEMENT_TASK_GROUP, ruleCode: '規則三', objectFeature: '較大的立體水果', classifierTag: '依大小調整', dhShape: 'Bent 5', dhPalm: 'up', ndhMode: 'Open B_down' },
  // 筆 (P2-35 ~ P2-38)
  { sentenceId: 'P2-35', label: '筆放在桌子上',             clipType: 'sentence', objectId: 'obj_pen',        objectZh: '筆',   strategy: '取形（長條）',   spaceZh: '桌上',     ground: 'table', relation: 'on',        placementLabel: 'table_on',        taskGroup: SUPPLEMENT_TASK_GROUP, ruleCode: '規則三', objectFeature: '長條形',       classifierTag: '/ 一 / 或保留筆的打法', dhShape: '1', dhPalm: 'up', ndhMode: 'Open B_down' },
  { sentenceId: 'P2-36', label: '筆放在桌子下面（地上）',     clipType: 'sentence', objectId: 'obj_pen',        objectZh: '筆',   strategy: '取形（長條）',   spaceZh: '桌下',     ground: 'table', relation: 'under',     placementLabel: 'table_under',     taskGroup: SUPPLEMENT_TASK_GROUP, ruleCode: '規則三', objectFeature: '長條形',       classifierTag: '/ 一 / 或保留筆的打法', dhShape: '1', dhPalm: 'up', ndhMode: 'Open B_down' },
  { sentenceId: 'P2-37', label: '筆放在書櫃最上面那一層',     clipType: 'sentence', objectId: 'obj_pen',        objectZh: '筆',   strategy: '取形（長條）',   spaceZh: '書櫃最上層', ground: 'shelf', relation: 'top_level', placementLabel: 'shelf_top_level', taskGroup: SUPPLEMENT_TASK_GROUP, ruleCode: '規則三', objectFeature: '長條形',       classifierTag: '/ 一 / 或保留筆的打法', dhShape: '1', dhPalm: 'up', ndhMode: 'Open B_down' },
  { sentenceId: 'P2-38', label: '筆放進書櫃中間那一層',       clipType: 'sentence', objectId: 'obj_pen',        objectZh: '筆',   strategy: '取形（長條）',   spaceZh: '書櫃中間層', ground: 'shelf', relation: 'in',        placementLabel: 'shelf_in',        taskGroup: SUPPLEMENT_TASK_GROUP, ruleCode: '規則三', objectFeature: '長條形',       classifierTag: '/ 一 / 或保留筆的打法', dhShape: '1', dhPalm: 'up', ndhMode: 'Open B_down' },
  // 雨傘 (P2-39 ~ P2-42)
  { sentenceId: 'P2-39', label: '雨傘放在桌子上',           clipType: 'sentence', objectId: 'obj_umbrella',   objectZh: '雨傘', strategy: '取形（長條）',   spaceZh: '桌上',     ground: 'table', relation: 'on',        placementLabel: 'table_on',        taskGroup: SUPPLEMENT_TASK_GROUP, ruleCode: '規則三', objectFeature: '長條形',       classifierTag: '/ 一 /', dhShape: '1', dhPalm: 'up', ndhMode: 'Open B_down' },
  { sentenceId: 'P2-40', label: '雨傘放在桌子下面（地上）',   clipType: 'sentence', objectId: 'obj_umbrella',   objectZh: '雨傘', strategy: '取形（長條）',   spaceZh: '桌下',     ground: 'table', relation: 'under',     placementLabel: 'table_under',     taskGroup: SUPPLEMENT_TASK_GROUP, ruleCode: '規則三', objectFeature: '長條形',       classifierTag: '/ 一 /', dhShape: '1', dhPalm: 'up', ndhMode: 'Open B_down' },
  { sentenceId: 'P2-41', label: '雨傘放在書櫃最上面那一層',   clipType: 'sentence', objectId: 'obj_umbrella',   objectZh: '雨傘', strategy: '取形（長條）',   spaceZh: '書櫃最上層', ground: 'shelf', relation: 'top_level', placementLabel: 'shelf_top_level', taskGroup: SUPPLEMENT_TASK_GROUP, ruleCode: '規則三', objectFeature: '長條形',       classifierTag: '/ 一 /', dhShape: '1', dhPalm: 'up', ndhMode: 'Open B_down' },
  { sentenceId: 'P2-42', label: '雨傘放進書櫃中間那一層',     clipType: 'sentence', objectId: 'obj_umbrella',   objectZh: '雨傘', strategy: '取形（長條）',   spaceZh: '書櫃中間層', ground: 'shelf', relation: 'in',        placementLabel: 'shelf_in',        taskGroup: SUPPLEMENT_TASK_GROUP, ruleCode: '規則三', objectFeature: '長條形',       classifierTag: '/ 一 /', dhShape: '1', dhPalm: 'up', ndhMode: 'Open B_down' }
];

function isPilotSignerId(id) {
  return /^PILOT-/i.test(String(id || '').trim());
}

// Part 9: 重錄次數（T1 / T2 / T3...）與重錄批次名稱（重錄_MMDD）
function parseTakeNumber(take) {
  const m = String(take || '').trim().match(/^T(\d+)$/i);
  if (!m) return 1;
  const n = parseInt(m[1], 10);
  return (!isNaN(n) && n >= 1) ? n : 1;
}

function formatRetakeBatchName(date = new Date()) {
  const d = (date instanceof Date && !isNaN(date.getTime())) ? date : new Date();
  const mm = String(d.getMonth() + 1).padStart(2, '0');
  const dd = String(d.getDate()).padStart(2, '0');
  return `重錄_${mm}${dd}`;
}

// Part 10: 錄製頁／補錄頁共用回饋 payload（只寫 usability_score，4 個手語品質分欄留空，沒選分則留空不預設 5）
const RECORDING_FEEDBACK_ROLE = '受試者（錄製頁回饋）';

function buildRecordingFeedbackPayload(opts = {}) {
  const rawRating = String(opts.ratingRaw ?? '').trim();
  const parsedRating = (rawRating !== '' && !isNaN(Number(rawRating))) ? Number(rawRating) : '';
  const comment = String(opts.comment ?? '').trim();
  const signerComment = String(opts.signerComment ?? '').trim();
  const mergedComment = [signerComment ? `[難題回饋] ${signerComment}` : '', comment].filter(Boolean).join(' | ');
  const createdAt = opts.createdAt || ((typeof formatIsoTime === 'function') ? formatIsoTime(new Date()) : new Date().toISOString());
  return {
    eval_id: opts.evalId || ('ev_' + Date.now()),
    evaluator_id: String(opts.signerId || '').trim(),
    role: opts.role || RECORDING_FEEDBACK_ROLE,
    sentence: String(opts.sentence || '').trim(),
    semantic_score: '',
    form_score: '',
    timing_score: '',
    naturalness_score: '',
    comment: mergedComment,
    created_at: createdAt,
    is_test: /test|測試/i.test(mergedComment),
    signer_comment: signerComment,
    usability_score: parsedRating,
    usability_default_risk: false
  };
}

// Deterministic seeded shuffle (FNV-1a hash + Mulberry32 PRNG) so the same signer always sees the same order on resume
function seededShuffleTasks(tasks, seedStr) {
  const arr = (Array.isArray(tasks) ? tasks : []).map(t => ({ ...t }));
  let h = 2166136261 >>> 0;
  const s = String(seedStr || 'TSL');
  for (let i = 0; i < s.length; i++) {
    h ^= s.charCodeAt(i);
    h = Math.imul(h, 16777619) >>> 0;
  }
  let state = (h || 1) >>> 0;
  const rand = () => {
    state = (state + 0x6D2B79F5) >>> 0;
    let t = Math.imul(state ^ (state >>> 15), 1 | state);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
  for (let i = arr.length - 1; i > 0; i--) {
    const j = Math.floor(rand() * (i + 1));
    const tmp = arr[i];
    arr[i] = arr[j];
    arr[j] = tmp;
  }
  return arr;
}

function medianNum(arr) {
  if (!arr || !arr.length) return null;
  const sorted = arr.filter(v => typeof v === 'number' && !isNaN(v)).sort((a, b) => a - b);
  if (!sorted.length) return null;
  return sorted[Math.floor(sorted.length / 2)];
}

function checkHandEdge(hand, margin = EDGE_SAFE_MARGIN) {
  if (!hand || hand.occluded || !Array.isArray(hand.landmarks) || !hand.landmarks.length) {
    return { present: false, touchesEdge: false, minX: 1, maxX: 0, minY: 1, maxY: 0, centerX: 0.5, centerY: 0.5 };
  }
  let minX = Infinity, maxX = -Infinity, minY = Infinity, maxY = -Infinity, sumX = 0, sumY = 0;
  const pts = hand.landmarks;
  for (let i = 0; i < pts.length; i++) {
    const p = pts[i];
    const x = Number(p.x), y = Number(p.y);
    if (x < minX) minX = x;
    if (x > maxX) maxX = x;
    if (y < minY) minY = y;
    if (y > maxY) maxY = y;
    sumX += x;
    sumY += y;
  }
  const touchesEdge = (minX < margin || maxX > (1 - margin) || minY < margin || maxY > (1 - margin));
  return {
    present: true,
    touchesEdge,
    minX, maxX, minY, maxY,
    centerX: sumX / pts.length,
    centerY: sumY / pts.length
  };
}

function isDominantHandInSafeBox(frame, margin = EDGE_SAFE_MARGIN) {
  const dh = frame?.dominant;
  if (!dh || dh.occluded || !Array.isArray(dh.landmarks) || dh.landmarks.length < 21) return false;
  const pts = dh.landmarks;
  for (let i = 0; i < pts.length; i++) {
    const x = Number(pts[i]?.x), y = Number(pts[i]?.y);
    if (isNaN(x) || isNaN(y) || x < margin || x > (1 - margin) || y < margin || y > (1 - margin)) {
      return false;
    }
  }
  return true;
}

function getHandCenter(hand) {
  if (!hand || hand.occluded || !Array.isArray(hand.landmarks) || hand.landmarks.length < 21) return null;
  let sx = 0, sy = 0, n = 0;
  for (let i = 0; i < hand.landmarks.length; i++) {
    const x = Number(hand.landmarks[i]?.x), y = Number(hand.landmarks[i]?.y);
    if (!isNaN(x) && !isNaN(y)) { sx += x; sy += y; n++; }
  }
  return n > 0 ? { x: sx / n, y: sy / n } : null;
}

function getDominantHandCenter(frame) {
  return getHandCenter(frame?.dominant);
}

function estimateClipShoulderWidth(list, recTickStats = null) {
  const fromTicks = Array.isArray(recTickStats?.shWidths)
    ? recTickStats.shWidths.filter(v => typeof v === 'number' && !isNaN(v) && v > 0.08)
    : [];
  if (fromTicks.length) {
    const s = fromTicks.slice().sort((a, b) => a - b);
    return s[Math.floor(s.length / 2)];
  }
  const widths = [];
  for (let i = 0; i < list.length; i++) {
    const po = list[i]?.pose;
    if (po && typeof po.shWidth === 'number' && po.shWidth > 0.08) {
      widths.push(po.shWidth);
    } else if (po?.landmarks?.length > 12 && po.landmarks[11] && po.landmarks[12]) {
      const w = Math.hypot(po.landmarks[11].x - po.landmarks[12].x, po.landmarks[11].y - po.landmarks[12].y);
      if (w > 0.08) widths.push(w);
    }
  }
  if (!widths.length) return 0.28;
  widths.sort((a, b) => a - b);
  return widths[Math.floor(widths.length / 2)];
}

function computeEffectiveTrimRange(frames, opts = {}) {
  const margin = typeof opts.margin === 'number' ? opts.margin : EDGE_SAFE_MARGIN;
  const consec = Math.max(1, Number(opts.consecutive || TRIM_CONSECUTIVE_FRAMES));
  const padMs = Math.max(0, Number(opts.padMs ?? TRIM_PAD_MS));
  const fallbackFps = (typeof TARGET_FPS === 'number' && TARGET_FPS > 0) ? TARGET_FPS : 30;
  const fpsHint = Math.max(5, Number(opts.fpsHint) || fallbackFps);
  const stepMs = 1000 / fpsHint;
  const list = Array.isArray(frames) ? frames : [];

  const getTs = (f, idx) => (f && typeof f.timestampMs === 'number' && !isNaN(f.timestampMs))
    ? Math.round(f.timestampMs)
    : Math.round(idx * stepMs);

  const st = opts.recTickStats || null;
  const dhRateRaw = (st && st.total > 0)
    ? Math.round((st.dh / st.total) * 100)
    : (list.length > 0 ? Math.round((list.filter(f => f?.dominant && !f.dominant.occluded).length / list.length) * 100) : 0);

  if (!list.length) {
    const endMs = Math.max(0, Math.round(Number(opts.clipDurationMs) || 0));
    return {
      trimFound: false,
      trimStartIdx: 0,
      trimEndIdx: 0,
      trim_start_ms: 0,
      trim_end_ms: endMs,
      sign_start_ms: 0,
      sign_end_ms: endMs,
      effective_start_ms: 0,
      effective_end_ms: endMs,
      pad_start_ms: 0,
      pad_end_ms: endMs,
      dh_rate_raw: dhRateRaw,
      dh_rate_trimmed: dhRateRaw
    };
  }

  const lastTs = getTs(list[list.length - 1], list.length - 1);
  const clipEndMs = Math.max(lastTs, Math.round(Number(opts.clipDurationMs) || 0));

  const safeFlags = list.map(f => isDominantHandInSafeBox(f, margin));
  let trimStartIdx = -1;
  let trimEndIdx = -1;
  let run = 0;
  for (let i = 0; i < safeFlags.length; i++) {
    if (safeFlags[i]) {
      run++;
      if (run >= consec) {
        if (trimStartIdx < 0) trimStartIdx = i - consec + 1;
        trimEndIdx = i;
      }
    } else {
      run = 0;
    }
  }

  const trimFound = trimStartIdx >= 0 && trimEndIdx >= trimStartIdx;
  const effStartIdx = trimFound ? trimStartIdx : 0;
  const effEndIdx = trimFound ? trimEndIdx : (list.length - 1);
  const trimStartMs = getTs(list[effStartIdx], effStartIdx);
  const trimEndMs = getTs(list[effEndIdx], effEndIdx);

  // Part 5 §4 + Part 6 §3–§4: sign_start_ms = max(0, triggerMs - 200) when trigger fired;
  // fallback to legacy first-move (> shW * 0.15) checking BOTH dominant and non-dominant hands
  const hasTriggerMs = opts.triggerMs !== null && opts.triggerMs !== undefined && opts.triggerMs !== '' && !isNaN(Number(opts.triggerMs));
  let signStartMs = trimStartMs;
  if (hasTriggerMs) {
    signStartMs = Math.max(0, Math.round(Number(opts.triggerMs) - SIGN_START_PRE_MS));
  } else {
    const medianShW = estimateClipShoulderWidth(list, st);
    let dhAnchor = null;
    let ndhAnchor = null;
    for (let i = effStartIdx; i < list.length; i++) {
      const shW = (typeof list[i]?.pose?.shWidth === 'number' && list[i].pose.shWidth > 0.08)
        ? list[i].pose.shWidth
        : medianShW;
      const thresh = shW * SIGN_START_DISP_SH_MULT;
      const dhC = getHandCenter(list[i]?.dominant);
      if (dhC) {
        if (!dhAnchor) {
          dhAnchor = dhC;
        } else if (Math.hypot(dhC.x - dhAnchor.x, dhC.y - dhAnchor.y) > thresh) {
          signStartMs = Math.max(0, getTs(list[i], i) - SIGN_START_PRE_MS);
          break;
        }
      }
      const ndhC = getHandCenter(list[i]?.nonDominant);
      if (ndhC) {
        if (!ndhAnchor) {
          ndhAnchor = ndhC;
        } else if (Math.hypot(ndhC.x - ndhAnchor.x, ndhC.y - ndhAnchor.y) > thresh) {
          signStartMs = Math.max(0, getTs(list[i], i) - SIGN_START_PRE_MS);
          break;
        }
      }
    }
  }

  // Part 4 §2: sign_end_ms — restStartAt on auto_rest; otherwise trim_end_ms
  let signEndMs = trimEndMs;
  if (opts.stopMode === 'auto_rest' &&
      typeof opts.autoStopRestStartMs === 'number' &&
      !isNaN(opts.autoStopRestStartMs) &&
      opts.autoStopRestStartMs > 0) {
    signEndMs = Math.min(clipEndMs, Math.round(opts.autoStopRestStartMs));
  }

  // Part 4 §3 & Part 5 §4: AI effective analysis range = [max(trim_start, sign_start), min(trim_end, sign_end)]
  let effectiveStartMs = Math.max(trimStartMs, signStartMs);
  let effectiveEndMs = Math.min(trimEndMs, signEndMs);
  if (effectiveEndMs <= effectiveStartMs) {
    effectiveStartMs = trimStartMs;
    effectiveEndMs = trimEndMs;
  }

  // Part 2 & Part 5 §3: Replay & manual marking pad (±1s) includes the 1s pre-roll before trigger
  const padStartMs = hasTriggerMs
    ? Math.max(0, Math.min(effectiveStartMs, Math.round(Number(opts.triggerMs))) - padMs)
    : Math.max(0, trimStartMs - padMs);
  const padEndMs = hasTriggerMs
    ? Math.min(clipEndMs, effectiveEndMs + padMs)
    : Math.min(clipEndMs, trimEndMs + padMs);

  let dhRateTrimmed = dhRateRaw;
  const effFrames = list.filter((f, idx) => {
    const ts = getTs(f, idx);
    return ts >= effectiveStartMs && ts <= effectiveEndMs;
  });
  if (effFrames.length > 0) {
    const subDh = effFrames.filter(f => f?.dominant && !f.dominant.occluded).length;
    dhRateTrimmed = Math.round((subDh / effFrames.length) * 100);
  } else if (trimFound) {
    const sub = list.slice(effStartIdx, effEndIdx + 1);
    const subDh = sub.filter(f => f?.dominant && !f.dominant.occluded).length;
    dhRateTrimmed = Math.round((subDh / Math.max(1, sub.length)) * 100);
  }

  return {
    trimFound,
    trimStartIdx: effStartIdx,
    trimEndIdx: effEndIdx,
    trim_start_ms: trimStartMs,
    trim_end_ms: trimEndMs,
    sign_start_ms: signStartMs,
    sign_end_ms: signEndMs,
    effective_start_ms: effectiveStartMs,
    effective_end_ms: effectiveEndMs,
    pad_start_ms: padStartMs,
    pad_end_ms: padEndMs,
    dh_rate_raw: dhRateRaw,
    dh_rate_trimmed: dhRateTrimmed
  };
}

function createInitialTriggerState() {
  return {
    initialized: false,
    sawBothBelowLine: false,
    startedAlreadyUp: false,
    dhAboveConsec: 0,
    ndhAboveConsec: 0,
    lastEvaluatedFrame: null
  };
}

function createInitialAutoStopState() {
  return {
    signingStarted: false,
    cumDist: 0,
    prevDhCenter: null,
    restStartAt: null
  };
}

// Pure Part 5 + Part 6 any-hand invisible trigger step
function evaluateTriggerStep(st, frame, now, startedAt, opts = {}) {
  const waitElapsed = Math.max(0, now - (startedAt || now));
  const fromPoll = Boolean(opts && opts.fromPoll);

  const dhCenter = getHandCenter(frame?.dominant);
  const ndhCenter = getHandCenter(frame?.nonDominant);
  const dhAbove = Boolean(dhCenter && dhCenter.y < TRIGGER_LINE_Y);
  const ndhAbove = Boolean(ndhCenter && ndhCenter.y < TRIGGER_LINE_Y);
  const anyAbove = dhAbove || ndhAbove;
  const bothDown = !dhAbove && !ndhAbove;

  const isNewFrame = !fromPoll || (frame !== st.lastEvaluatedFrame);
  if (isNewFrame) {
    st.lastEvaluatedFrame = frame;

    if (!st.initialized) {
      st.initialized = true;
      if (anyAbove) {
        st.startedAlreadyUp = true;
        st.sawBothBelowLine = false;
        st.dhAboveConsec = 0;
        st.ndhAboveConsec = 0;
      } else {
        st.startedAlreadyUp = false;
        st.sawBothBelowLine = true;
        st.dhAboveConsec = 0;
        st.ndhAboveConsec = 0;
      }
    } else if (bothDown) {
      st.sawBothBelowLine = true;
      st.startedAlreadyUp = false;
      st.dhAboveConsec = 0;
      st.ndhAboveConsec = 0;
    } else if (st.sawBothBelowLine) {
      st.dhAboveConsec = dhAbove ? (st.dhAboveConsec + 1) : 0;
      st.ndhAboveConsec = ndhAbove ? (st.ndhAboveConsec + 1) : 0;
      const dhReady = st.dhAboveConsec >= TRIGGER_CONSEC_FRAMES;
      const ndhReady = st.ndhAboveConsec >= TRIGGER_CONSEC_FRAMES;
      if (dhReady || ndhReady) {
        return {
          action: 'start',
          triggerMode: 'rise',
          triggerHand: (dhReady && ndhReady) ? 'both' : (dhReady ? 'dominant' : 'non_dominant'),
          readyGateWaitMs: Math.round(waitElapsed),
          readyGateTimeout: false
        };
      }
    }
  }

  if (st.startedAlreadyUp && !st.sawBothBelowLine && waitElapsed >= TRIGGER_ALREADY_UP_TIMEOUT_MS) {
    return {
      action: 'start',
      triggerMode: 'already_up',
      triggerHand: (dhAbove && ndhAbove) ? 'both' : (dhAbove ? 'dominant' : (ndhAbove ? 'non_dominant' : '')),
      readyGateWaitMs: Math.round(waitElapsed),
      readyGateTimeout: false
    };
  }

  if (waitElapsed >= TRIGGER_TIMEOUT_MS) {
    return {
      action: 'start',
      triggerMode: 'timeout',
      triggerHand: '',
      readyGateWaitMs: Math.round(waitElapsed),
      readyGateTimeout: true
    };
  }

  return { action: 'none' };
}

// Pure Part 5 + Part 6 dual-hand auto-stop step
function evaluateAutoStopStep(st, frame, now, fallbackShWidth = 0.28) {
  const dhInfo = checkHandEdge(frame?.dominant, EDGE_SAFE_MARGIN);
  const ndhInfo = checkHandEdge(frame?.nonDominant, EDGE_SAFE_MARGIN);

  if (dhInfo.present) {
    if (st.prevDhCenter) {
      st.cumDist += Math.hypot(dhInfo.centerX - st.prevDhCenter.x, dhInfo.centerY - st.prevDhCenter.y);
    }
    st.prevDhCenter = { x: dhInfo.centerX, y: dhInfo.centerY };
  } else {
    st.prevDhCenter = null;
  }

  const shW = (typeof frame?.pose?.shWidth === 'number' && frame.pose.shWidth > 0.08)
    ? frame.pose.shWidth
    : (fallbackShWidth || 0.28);

  if (!st.signingStarted && st.cumDist > shW * AUTO_STOP_STARTED_SH_MULT) {
    st.signingStarted = true;
  }
  if (!st.signingStarted) {
    st.restStartAt = null;
    return { action: 'none', restMs: 0, restStartAt: null };
  }

  const dhDownOrGone = !dhInfo.present || (dhInfo.centerY > AUTO_STOP_LOW_Y);
  const ndhDownOrGone = !ndhInfo.present || (ndhInfo.centerY > AUTO_STOP_LOW_Y);

  if (dhDownOrGone && ndhDownOrGone) {
    if (st.restStartAt === null) st.restStartAt = now;
    const restMs = now - st.restStartAt;
    if (restMs >= AUTO_STOP_REST_MS) {
      return { action: 'stop', restMs, restStartAt: st.restStartAt };
    }
    return { action: restMs >= 300 ? 'resting' : 'none', restMs, restStartAt: st.restStartAt };
  } else {
    const wasResting = st.restStartAt !== null;
    st.restStartAt = null;
    return { action: wasResting ? 'resumed' : 'none', restMs: 0, restStartAt: null };
  }
}

function estimateHeadTopY(frame) {
  if (frame?.faceLandmarks && frame.faceLandmarks.length > 10) {
    let minY = Infinity;
    for (let i = 0; i < frame.faceLandmarks.length; i++) {
      const y = frame.faceLandmarks[i]?.[1];
      if (typeof y === 'number' && y < minY) minY = y;
    }
    if (minY < Infinity) return Math.max(0, minY - 0.035);
  }
  if (frame?.pose?.nose && frame?.pose?.shWidth) {
    return Math.max(0, frame.pose.nose.y - frame.pose.shWidth * 0.34);
  }
  return null;
}

function evaluatePostureAlignment(frame) {
  const shY = frame?.pose?.shMid?.y;
  const shW = frame?.pose?.shWidth;
  const headTopY = estimateHeadTopY(frame);
  if (!frame?.pose || typeof shY !== 'number' || isNaN(shY)) {
    return {
      ok: false,
      status: 'waiting',
      shY: null,
      headTopY,
      msg: '⏳ 請面對鏡頭坐好，讓頭到腰都落在人形框內...'
    };
  }
  const headTooHigh = (headTopY !== null && headTopY < 0.07) || shY < 0.30;
  const tooClose = (typeof shW === 'number' && shW > 0.48);
  const shTooLow = shY > 0.48;
  if (headTooHigh || tooClose || shTooLow) {
    const reasons = [];
    if (headTooHigh) reasons.push('頭頂留白不足（建議頭在上 15%）');
    if (tooClose) reasons.push('距離鏡頭偏近');
    if (shTooLow) reasons.push(`肩膀偏低（目前 ${Math.round(shY * 100)}%，建議 35–45%）`);
    return {
      ok: false,
      status: 'warn',
      shY,
      headTopY,
      msg: `⚠️ 請往後坐／鏡頭往上調（${reasons.join('、')}）`
    };
  }
  return {
    ok: true,
    status: 'ok',
    shY,
    headTopY,
    msg: `✅ 位置良好（肩膀約 ${Math.round(shY * 100)}%，頭到腰都在框內）！請依序完成下方 3 個動作`
  };
}

function drawBodyGuideOverlay(ctx, W, H, opts = {}) {
  const mode = opts.mode || 'calibrate'; // calibrate | idle | recording | countdown | ready_gate
  const postureOk = Boolean(opts.postureOk);
  const edgeAlert = Boolean(opts.edgeAlert);
  ctx.save();

  if (mode === 'calibrate' || edgeAlert) {
    const mx = W * EDGE_SAFE_MARGIN;
    const my = H * EDGE_SAFE_MARGIN;
    ctx.strokeStyle = edgeAlert ? 'rgba(239, 68, 68, 0.92)' : 'rgba(248, 250, 252, 0.25)';
    ctx.lineWidth = edgeAlert ? 3 : 1.2;
    ctx.setLineDash(edgeAlert ? [10, 6] : [6, 6]);
    ctx.strokeRect(mx, my, W - mx * 2, H - my * 2);
  }

  const alpha = mode === 'calibrate' ? 0.72 : (mode === 'recording' ? 0.22 : 0.42);
  const strokeCol = edgeAlert
    ? `rgba(239, 68, 68, ${Math.max(0.55, alpha)})`
    : (mode === 'calibrate' && postureOk
        ? `rgba(59, 224, 194, ${alpha})`
        : `rgba(125, 211, 252, ${alpha})`);

  ctx.strokeStyle = strokeCol;
  ctx.lineWidth = mode === 'calibrate' ? 2.6 : 1.8;
  ctx.setLineDash([8, 6]);

  const headCx = W * 0.5, headCy = H * 0.23, headRx = W * 0.068, headRy = H * 0.08;
  ctx.beginPath();
  ctx.ellipse(headCx, headCy, headRx, headRy, 0, 0, Math.PI * 2);
  ctx.stroke();

  ctx.beginPath();
  ctx.moveTo(W * 0.465, H * 0.31);
  ctx.lineTo(W * 0.46, H * 0.355);
  ctx.quadraticCurveTo(W * 0.36, H * 0.365, W * 0.33, H * 0.43);
  ctx.lineTo(W * 0.37, H * 0.94);
  ctx.lineTo(W * 0.63, H * 0.94);
  ctx.lineTo(W * 0.67, H * 0.43);
  ctx.quadraticCurveTo(W * 0.64, H * 0.365, W * 0.54, H * 0.355);
  ctx.lineTo(W * 0.535, H * 0.31);
  ctx.stroke();

  if (mode !== 'recording') {
    ctx.setLineDash([4, 5]);
    ctx.lineWidth = 1.1;
    ctx.strokeStyle = `rgba(255, 255, 255, ${mode === 'calibrate' ? 0.38 : 0.22})`;
    ctx.beginPath(); ctx.moveTo(W * 0.34, H * 0.15); ctx.lineTo(W * 0.66, H * 0.15); ctx.stroke();
    ctx.fillStyle = `rgba(59, 224, 194, ${mode === 'calibrate' ? 0.10 : 0.05})`;
    ctx.fillRect(W * 0.26, H * 0.35, W * 0.48, H * 0.10);
    ctx.beginPath();
    ctx.moveTo(W * 0.26, H * 0.35); ctx.lineTo(W * 0.74, H * 0.35);
    ctx.moveTo(W * 0.26, H * 0.45); ctx.lineTo(W * 0.74, H * 0.45);
    ctx.stroke();
    ctx.beginPath(); ctx.moveTo(W * 0.32, H * 0.92); ctx.lineTo(W * 0.68, H * 0.92); ctx.stroke();

    if (mode === 'calibrate') {
      ctx.setLineDash([]);
      ctx.font = '700 12px -apple-system, BlinkMacSystemFont, "Noto Sans TC", sans-serif';
      ctx.fillStyle = 'rgba(248, 250, 252, 0.85)';
      ctx.fillText('頭頂 15%', W * 0.675, H * 0.155);
      ctx.fillText('肩膀 35–45%', W * 0.75, H * 0.405);
      ctx.fillText('腰部', W * 0.695, H * 0.925);
    }
  }

  if (edgeAlert) {
    ctx.setLineDash([]);
    ctx.strokeStyle = '#ef4444';
    ctx.lineWidth = 10;
    ctx.strokeRect(5, 5, W - 10, H - 10);
  }

  // Part 5 §1: Trigger line is completely invisible — never draw any box during countdown/ready_gate!
  ctx.restore();
}
