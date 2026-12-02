import { characters } from './data.js';
import { createCard } from './card.js';
import { initCharacterPanel } from './character.js';

const CARD_BACK = 'assets/images/card-back.svg';

// 月軌卡片的目標移動速度（CSS px/s）；輪轉離場與收納沿用同一物理速度。
const ORBIT_SPEED_PX_PER_SECOND = 850;

// 取得目前裝置適合顯示的卡片數：桌面最多五張，手機三張。
function getVisibleRadius() {
  return window.matchMedia('(max-width: 760px)').matches ? 1 : 2;
}

// 取得循環索引的最短距離，確保從第 12 張可順暢回到第 1 張。
function getCircularOffset(index, activeIndex, total) {
  let offset = index - activeIndex;
  if (offset > total / 2) offset -= total;
  if (offset < -total / 2) offset += total;
  return offset;
}

// 依照使用者提供的單側月牙草圖配置五個卡位：
// 從上方偏左開始，沿弧線向下延伸至中央偏下，再往右側收起。
// 卡片本身維持直立；只有位置與大小沿弧線變化。
function getArcPosition(offset) {
  const mobile = window.matchMedia('(max-width: 760px)').matches;

  if (mobile) {
    // 手機保留三張卡片，將主卡片置中，左右卡片拉開至約 14% 與 86%，減少放大後的互相遮擋。
    const positions = {
      '-1': { x: 14, y: 32, scale: .82 },
      '0': { x: 50, y: 61, scale: 1 },
      '1': { x: 86, y: 85, scale: .80 }
    };
    return positions[String(offset)] || { x: 50, y: 61, scale: 1 };
  }

  // 桌面五個卡位依照原本單側月牙軌跡等比例向外展開，並將整組卡片中心移至舞台中央。
  // 這樣卡片加大後仍保有原本的非對稱弧線，不會全部擠在畫面右側。
  const positions = {
    // 稍微向左展開整組卡片，讓左側留白減少，但不增加卡片數或改變月牙輪廓。
    '-2': { x: 24, y: 16, scale: .68 },
    '-1': { x: 31, y: 47, scale: .86 },
    '0': { x: 47, y: 63, scale: 1 },
    '1': { x: 64, y: 65, scale: .82 },
    '2': { x: 78, y: 59, scale: .66 }
  };
  return positions[String(offset)] || { x: 50, y: 63, scale: 1 };
}

function setCardPosition(card, position, duration = true) {
  card.style.transitionDuration = duration ? '' : '0ms';
  card.style.left = `${position.x}%`;
  card.style.top = `${position.y}%`;
  card.style.transform = `translate(-50%, -50%) scale(${position.scale})`;
}

// 使用 Catmull-Rom 曲線讓卡片沿著既有月牙卡位平順移動。
// 路徑控制點直接取自輪播位置：桌面為 +2 → +1 → 0 → -1 → -2，
// 手機為 +1 → 0 → -1；因此收納方向與卡片輪播的旋轉方向一致。
function catmullRom(p0, p1, p2, p3, t) {
  const t2 = t * t;
  const t3 = t2 * t;
  return {
    x: 0.5 * ((2 * p1.x) + (-p0.x + p2.x) * t + (2*p0.x - 5*p1.x + 4*p2.x - p3.x) * t2 + (-p0.x + 3*p1.x - 3*p2.x + p3.x) * t3),
    y: 0.5 * ((2 * p1.y) + (-p0.y + p2.y) * t + (2*p0.y - 5*p1.y + 4*p2.y - p3.y) * t2 + (-p0.y + 3*p1.y - 3*p2.y + p3.y) * t3)
  };
}

// 對單一數值使用 Catmull-Rom 插值，讓卡片縮放也沿曲線平順變化。
function catmullRomValue(p0, p1, p2, p3, t) {
  const t2 = t * t;
  const t3 = t2 * t;
  return 0.5 * ((2 * p1) + (-p0 + p2) * t + (2*p0 - 5*p1 + 4*p2 - p3) * t2 + (-p0 + 3*p1 - 3*p2 + p3) * t3);
}

// 取得月牙軌跡上任意偏移量的位置。超出可視月牙後，卡片會沿著上方滿月弧線移動。
// 桌面五個可見卡位保持 V8.5 原座標；僅隱藏的上半圈依實際舞台尺寸推算為近正圓。
const DESKTOP_VISIBLE_ORBIT_NODES = [
  { x: 24, y: 16, scale: .68 }, // -2：月牙最上方
  { x: 31, y: 47, scale: .86 }, // -1
  { x: 47, y: 63, scale: 1.00 }, // 0：中央
  { x: 64, y: 65, scale: .82 }, // +1
  { x: 78, y: 59, scale: .66 }  // +2：月牙右側
];

const DESKTOP_HIDDEN_ORBIT_SCALES = [.59, .55, .52, .50, .50, .54, .58];
let desktopOrbitCache = null;

// 解 3×3 線性方程組，供五個固定可見卡位的最小平方圓擬合使用。
function solveLinear3(matrix, vector) {
  const rows = matrix.map((row, index) => [...row, vector[index]]);
  for (let column = 0; column < 3; column += 1) {
    let pivot = column;
    for (let row = column + 1; row < 3; row += 1) {
      if (Math.abs(rows[row][column]) > Math.abs(rows[pivot][column])) pivot = row;
    }
    if (Math.abs(rows[pivot][column]) < 1e-9) return null;
    [rows[column], rows[pivot]] = [rows[pivot], rows[column]];
    const divisor = rows[column][column];
    for (let cell = column; cell < 4; cell += 1) rows[column][cell] /= divisor;
    for (let row = 0; row < 3; row += 1) {
      if (row === column) continue;
      const factor = rows[row][column];
      for (let cell = column; cell < 4; cell += 1) rows[row][cell] -= factor * rows[column][cell];
    }
  }
  return rows.map((row) => row[3]);
}

// 依照 V8.5 五個可見卡位擬合圓心及半徑，再補出隱藏上弧。
// 先換算為舞台實際像素才求圓，避免寬螢幕百分比座標把圓拉成橢圓。
function buildDesktopOrbitNodes() {
  const stage = document.querySelector('#carouselStage');
  const rect = stage?.getBoundingClientRect();
  const width = Math.max(1, rect?.width || 1400);
  const height = Math.max(1, rect?.height || 860);
  const cacheKey = `${width.toFixed(1)}x${height.toFixed(1)}`;
  if (desktopOrbitCache?.key === cacheKey) return desktopOrbitCache.nodes;

  const visible = DESKTOP_VISIBLE_ORBIT_NODES;
  const points = visible.map((point) => ({ x: point.x * width / 100, y: point.y * height / 100 }));
  const meanX = points.reduce((sum, point) => sum + point.x, 0) / points.length;
  const meanY = points.reduce((sum, point) => sum + point.y, 0) / points.length;
  const centered = points.map((point) => ({ x: point.x - meanX, y: point.y - meanY }));
  const sumX2 = centered.reduce((sum, point) => sum + point.x * point.x, 0);
  const sumY2 = centered.reduce((sum, point) => sum + point.y * point.y, 0);
  const sumXY = centered.reduce((sum, point) => sum + point.x * point.y, 0);
  const sumX = centered.reduce((sum, point) => sum + point.x, 0);
  const sumY = centered.reduce((sum, point) => sum + point.y, 0);
  const sumR2 = centered.reduce((sum, point) => sum + point.x * point.x + point.y * point.y, 0);
  const sumXR2 = centered.reduce((sum, point) => sum + point.x * (point.x * point.x + point.y * point.y), 0);
  const sumYR2 = centered.reduce((sum, point) => sum + point.y * (point.x * point.x + point.y * point.y), 0);
  const solution = solveLinear3(
    [
      [sumX2, sumXY, sumX],
      [sumXY, sumY2, sumY],
      [sumX, sumY, points.length]
    ],
    [-sumXR2, -sumYR2, -sumR2]
  );

  if (!solution) {
    // 舞台尺寸異常時使用 fallback 上弧，確保卡片仍然可以正常輪轉。
    const fallback = [
      ...visible,
      { x: 85, y: 46, scale: .59 },
      { x: 86, y: 31, scale: .55 },
      { x: 78, y: 17, scale: .52 },
      { x: 66, y: 5, scale: .50 },
      { x: 54, y: 2.5, scale: .50 },
      { x: 44, y: 4.5, scale: .54 },
      { x: 34, y: 7.5, scale: .58 }
    ];
    desktopOrbitCache = { key: cacheKey, nodes: fallback };
    return fallback;
  }

  const [coefficientA, coefficientB, coefficientC] = solution;
  const centerX = meanX - coefficientA / 2;
  const centerY = meanY - coefficientB / 2;
  const radiusSquared = (coefficientA * coefficientA + coefficientB * coefficientB) / 4 - coefficientC;
  const radius = Math.sqrt(Math.max(0, radiusSquared));
  if (!Number.isFinite(radius) || radius < 1) {
    const fallback = [
      ...visible,
      { x: 85, y: 46, scale: .59 },
      { x: 86, y: 31, scale: .55 },
      { x: 78, y: 17, scale: .52 },
      { x: 66, y: 5, scale: .50 },
      { x: 54, y: 2.5, scale: .50 },
      { x: 44, y: 4.5, scale: .54 },
      { x: 34, y: 7.5, scale: .58 }
    ];
    desktopOrbitCache = { key: cacheKey, nodes: fallback };
    return fallback;
  }

  // 從右端沿上方長弧經過圓頂，再銜接左上端；五個可見卡位本身不移動。
  const rightAngle = Math.atan2(points[4].y - centerY, points[4].x - centerX);
  let leftAngle = Math.atan2(points[0].y - centerY, points[0].x - centerX);
  while (leftAngle >= rightAngle) leftAngle -= Math.PI * 2;

  const hidden = DESKTOP_HIDDEN_ORBIT_SCALES.map((scale, index) => {
    const progress = (index + 1) / (DESKTOP_HIDDEN_ORBIT_SCALES.length + 1);
    const angle = rightAngle + (leftAngle - rightAngle) * progress;
    const pixelX = centerX + Math.cos(angle) * radius;
    const pixelY = centerY + Math.sin(angle) * radius;
    return { x: pixelX / width * 100, y: pixelY / height * 100, scale };
  });

  const nodes = [...visible, ...hidden];
  desktopOrbitCache = { key: cacheKey, nodes };
  return nodes;
}

// 手機版保留 V8 原本三張可見卡位；其餘控制點只構成隱藏的完整月軌。
// 控制點依 offset -1 至 +10 排列。
const MOBILE_ORBIT_NODES = [
  { x: 14, y: 32, scale: .82 }, // -1：月牙上端
  { x: 50, y: 61, scale: 1.00 }, // 0：中央
  { x: 86, y: 85, scale: .80 }, // +1：月牙右下
  { x: 92, y: 69, scale: .70 }, // +2：右側外緣
  { x: 91, y: 51, scale: .62 }, // +3
  { x: 83, y: 33, scale: .56 }, // +4
  { x: 71, y: 18, scale: .52 }, // +5
  { x: 68, y: 14, scale: .50 }, // +6：滿月右上弧
  { x: 60, y: 10, scale: .51 }, // +7
  { x: 50, y: 8, scale: .56 },  // +8
  { x: 38, y: 14, scale: .65 }, // +9
  { x: 28, y: 22, scale: .68 }  // +10：從左上端直接朝內側上弧移動
];

// 依裝置取得完整軌道與其第一個 offset。
function getOrbitConfig() {
  const mobile = window.matchMedia('(max-width: 760px)').matches;
  return mobile
    ? { nodes: MOBILE_ORBIT_NODES, firstOffset: -1 }
    : { nodes: buildDesktopOrbitNodes(), firstOffset: -2 };
}

// 將任意 offset 轉成 12 個控制點中的循環位置，再以週期 Catmull-Rom
// 插值。這樣卡片從新月可見弧線離場後，會自然接到滿月的上半圈，
// 而不是在月牙端點沿切線直線飛走。
function getArcPositionAtOffset(offset) {
  const { nodes, firstOffset } = getOrbitConfig();
  const count = nodes.length;
  const mobile = window.matchMedia('(max-width: 760px)').matches;

  // 手機保留 V8.3 原本的左上端 Bézier 接續方式，避免改動手機版既有軌跡。
  // 桌面版則使用下方的週期 Catmull-Rom 閉合曲線，讓左上端與滿月上弧
  // 的進出切線自然銜接；卡片從左上端出發會直接朝內側上弧，不會先往左外拋。
  if (mobile && offset <= firstOffset && offset >= firstOffset - 1) {
    const progress = firstOffset - offset;
    const start = nodes[0];
    const end = nodes[count - 1];
    const control = {
      x: start.x + (end.x - start.x) * .72,
      y: start.y - (start.y - end.y) * .18
    };
    const inverse = 1 - progress;
    const easedScale = progress * progress * (3 - 2 * progress);
    return {
      x: inverse * inverse * start.x + 2 * inverse * progress * control.x + progress * progress * end.x,
      y: inverse * inverse * start.y + 2 * inverse * progress * control.y + progress * progress * end.y,
      scale: Math.max(.42, start.scale + (end.scale - start.scale) * easedScale)
    };
  }

  // 桌面使用週期控制點本身完成左上閉合段。這能讓「左側新月弧」
  // 接到「上方滿月弧」時共用同一條平滑切線，避免特殊曲線造成轉折感。
  const wrapped = ((offset - firstOffset) % count + count) % count;
  const segment = Math.floor(wrapped);
  const t = wrapped - segment;
  const p0 = nodes[(segment - 1 + count) % count];
  const p1 = nodes[segment % count];
  const p2 = nodes[(segment + 1) % count];
  const p3 = nodes[(segment + 2) % count];
  const point = catmullRom(p0, p1, p2, p3, t);
  return {
    x: point.x,
    y: point.y,
    scale: Math.max(.42, catmullRomValue(p0.scale, p1.scale, p2.scale, p3.scale, t))
  };
}

// 建立卡片切換的弧線影格。離開可視範圍的卡片沿弧線向外走，並同步淡出；
// 新進入可視範圍的卡片則從弧線外側淡入，讓整體輪播不會像位置瞬間交換。
function buildCarouselMotion(fromOffset, toOffset, fromOpacity, toOpacity, stageWidth, stageHeight, options = {}) {
  const distance = Math.abs(toOffset - fromOffset);
  const samples = Math.max(48, Math.ceil(distance * 64));
  const points = [];
  const distances = [0];
  let totalLength = 0;

  for (let index = 0; index <= samples; index += 1) {
    const progress = index / samples;
    const point = getArcPositionAtOffset(fromOffset + (toOffset - fromOffset) * progress);
    points.push({ ...point });
    if (index > 0) {
      const previous = points[index - 1];
      const dx = (point.x - previous.x) * stageWidth / 100;
      const dy = (point.y - previous.y) * stageHeight / 100;
      totalLength += Math.hypot(dx, dy);
      distances.push(totalLength);
    }
  }

  const keyframes = points.map((point, index) => {
    const distanceProgress = totalLength > 0
      ? distances[index] / totalLength
      : index / Math.max(1, points.length - 1);
    const sampleProgress = index / Math.max(1, points.length - 1);
    // 依實際像素弧長分配影格時間；配合同一 px/s 速度，讓卡片沿圓弧勻速移動。
    const timeProgress = distanceProgress;
    let opacity;

    if (Number.isFinite(options.fadeStartOffset) && Number.isFinite(options.fadeEndOffset)) {
      const currentOffset = fromOffset + (toOffset - fromOffset) * sampleProgress;
      const fadeSpan = options.fadeEndOffset - options.fadeStartOffset;
      const rawFade = Math.abs(fadeSpan) < .0001
        ? 1
        : (currentOffset - options.fadeStartOffset) / fadeSpan;
      const fadeProgress = Math.max(0, Math.min(1, rawFade));
      const easedFade = fadeProgress * fadeProgress * (3 - 2 * fadeProgress);
      opacity = fromOpacity * (1 - easedFade);
    } else {
      const fadeProgress = distanceProgress * distanceProgress * (3 - 2 * distanceProgress);
      opacity = fromOpacity + (toOpacity - fromOpacity) * fadeProgress;
    }

    const clampedOpacity = Math.max(0, Math.min(1, opacity));
    const blur = (1 - clampedOpacity) * 2.6;
    return {
      left: `${point.x}%`,
      top: `${point.y}%`,
      transform: `translate(-50%, -50%) scale(${point.scale})`,
      opacity: clampedOpacity,
      filter: `blur(${blur.toFixed(2)}px)`,
      offset: timeProgress
    };
  });

  return { keyframes, length: totalLength };
}

// 收納動畫不再建立另一套曲線。它直接呼叫 buildCarouselMotion()，
// 與上一張／下一張輪轉共用相同的 getArcPositionAtOffset()、曲線影格、縮放及淡出規則。

// 依照 keyframe 的實際 offset 取樣，讓不支援 Web Animations API 的瀏覽器
// 也能沿著等距弧線移動，不會因為影格參數不均而忽快忽慢。
function sampleMotionFrame(keyframes, progress) {
  if (progress <= keyframes[0].offset) return keyframes[0];
  if (progress >= keyframes[keyframes.length - 1].offset) return keyframes[keyframes.length - 1];

  let upperIndex = keyframes.findIndex((frame) => frame.offset >= progress);
  if (upperIndex < 1) upperIndex = 1;
  const a = keyframes[upperIndex - 1];
  const b = keyframes[upperIndex];
  const span = Math.max(.000001, b.offset - a.offset);
  const t = (progress - a.offset) / span;
  const lerp = (start, end) => Number(start) + (Number(end) - Number(start)) * t;
  const aScale = Number(a.transform.match(/scale\(([-0-9.]+)\)/)?.[1] || 1);
  const bScale = Number(b.transform.match(/scale\(([-0-9.]+)\)/)?.[1] || 1);
  const aBlur = Number(a.filter.match(/blur\(([-0-9.]+)px\)/)?.[1] || 0);
  const bBlur = Number(b.filter.match(/blur\(([-0-9.]+)px\)/)?.[1] || 0);

  return {
    left: `${lerp(parseFloat(a.left), parseFloat(b.left))}%`,
    top: `${lerp(parseFloat(a.top), parseFloat(b.top))}%`,
    transform: `translate(-50%, -50%) scale(${lerp(aScale, bScale)})`,
    opacity: lerp(a.opacity, b.opacity),
    filter: `blur(${lerp(aBlur, bBlur)}px)`
  };
}

// 共用弧線動畫執行器。Safari 支援 Web Animations API 時使用原生動畫；
// 舊版或不支援時，以 requestAnimationFrame 播放同一組曲線影格。
function playPathAnimation(card, keyframes, duration, delay = 0) {
  if (typeof card.animate === 'function') {
    const animation = card.animate(keyframes, {
      duration,
      delay,
      easing: 'linear',
      fill: 'forwards'
    });
    return animation.finished.catch(() => {});
  }

  const startedAt = performance.now() + delay;
  return new Promise((resolve) => {
    const tick = (now) => {
      const elapsed = now - startedAt;
      if (elapsed < 0) {
        requestAnimationFrame(tick);
        return;
      }
      const progress = Math.min(1, elapsed / duration);
      const frame = sampleMotionFrame(keyframes, progress);
      card.style.left = frame.left;
      card.style.top = frame.top;
      card.style.transform = frame.transform;
      card.style.opacity = String(frame.opacity);
      card.style.filter = frame.filter;
      if (progress < 1) requestAnimationFrame(tick);
      else resolve();
    };
    requestAnimationFrame(tick);
  });
}

export function initCarousel() {
  const stage = document.querySelector('#carouselStage');
  const field = document.querySelector('#cardField');
  const stageIndex = document.querySelector('#stageIndex');
  const hint = document.querySelector('#carouselHint');
  const panel = initCharacterPanel(characters);
  const cards = characters.map((character) => {
    const card = createCard(character, CARD_BACK, selectCard);
    field.appendChild(card);
    return card;
  });

  let activeIndex = 0;
  let enabled = false;
  let animating = false;
  let switching = false; // 卡片輪播及翻面期間暫時鎖定點擊，避免連點跳過第二階段。
  let expanded = true;
  let pointerStart = null;
  let dragged = false;
  let resizeTimer = null;

  function updateIndex() {
    // 右下角以月份取代流水編號，並顯示花名，讓月份成為主要識別。
    stageIndex.innerHTML = `<span>${characters[activeIndex].month}</span><i></i><small>${characters[activeIndex].flower}</small>`;
    // 輪播切換時同步改變舞台微光色，讓目前月份帶出自己的花色。
    document.documentElement.style.setProperty('--character-accent', characters[activeIndex].color);
    document.documentElement.style.setProperty('--character-accent-deep', characters[activeIndex].deep);
  }

  function renderCarousel({ immediate = false } = {}) {
    const radius = getVisibleRadius();
    cards.forEach((card, index) => {
      const offset = getCircularOffset(index, activeIndex, characters.length);
      const visible = Math.abs(offset) <= radius;
      card.classList.remove('is-selected', 'is-entering', 'is-gone');
      card.classList.toggle('is-hidden', !visible);
      card.classList.toggle('is-front', offset === 0);
      card.classList.toggle('is-active-slot', offset === 0);
      card.classList.toggle('is-edge', Math.abs(offset) === radius);
      card.setAttribute('aria-label', offset === 0
        ? `目前中央花箋：${characters[index].month}${characters[index].flower}；再次點擊翻開故事`
        : `點擊切換至${characters[index].month}${characters[index].flower}花精`);
      card.style.zIndex = String(20 - Math.abs(offset));
      card.style.visibility = visible ? 'visible' : 'hidden';
      card.style.opacity = visible ? (Math.abs(offset) === radius ? '.72' : '1') : '0';
      // 清除切換動畫留下的 inline filter，讓目前卡位的 edge 樣式重新接管模糊程度。
      card.style.removeProperty('filter');
      if (visible) setCardPosition(card, getArcPosition(offset), !immediate);
    });
    updateIndex();
    expanded = true;
    stage.classList.remove('is-animating', 'has-selection');
    hint.textContent = '點擊花箋移至中央；再次點擊花精卡片，翻開她的故事';
  }

  // 卡片切換不直接交換 left/top，而是沿著新月可見弧線與隱藏的滿月上半軌道連續移動。
  // 離開可視範圍的卡片會沿完整軌道淡出，新進入卡片則從另一側沿弧線淡入。
  async function transitionCarousel(nextIndex) {
    if (switching || animating || !expanded || nextIndex === activeIndex) return;

    const previousActiveIndex = activeIndex;
    const radius = getVisibleRadius();
    const stageRect = stage.getBoundingClientRect();
    const animations = [];
    const { firstOffset } = getOrbitConfig();

    // 先記錄新舊索引偏移，避免更新 activeIndex 後失去原本的月軌位置。
    const oldOffsets = new Map();
    const newOffsets = new Map();
    cards.forEach((card) => {
      const index = Number(card.dataset.index);
      oldOffsets.set(card, getCircularOffset(index, previousActiveIndex, characters.length));
      newOffsets.set(card, getCircularOffset(index, nextIndex, characters.length));
    });

    activeIndex = nextIndex;
    switching = true;
    stage.classList.add('is-animating');
    hint.textContent = '花箋沿著月弧移動…';
    updateIndex();

    cards.forEach((card) => {
      const oldOffset = oldOffsets.get(card);
      const newOffset = newOffsets.get(card);
      const wasVisible = Math.abs(oldOffset) <= radius;
      const willBeVisible = Math.abs(newOffset) <= radius;
      if (!wasVisible && !willBeVisible) return;

      const startOffset = oldOffset;
      const endOffset = newOffset;
      const startPosition = getArcPositionAtOffset(startOffset);
      const startOpacity = wasVisible ? (Math.abs(oldOffset) === radius ? .72 : 1) : 0;
      const endOpacity = willBeVisible ? (Math.abs(newOffset) === radius ? .72 : 1) : 0;

      card.classList.remove('is-hidden', 'is-gone', 'is-selected', 'is-entering');
      card.classList.toggle('is-front', newOffset === 0);
      card.classList.toggle('is-active-slot', newOffset === 0);
      card.classList.toggle('is-edge', willBeVisible && Math.abs(newOffset) === radius);
      card.style.visibility = 'visible';
      card.style.zIndex = String(newOffset === 0 ? 80 : 30 - Math.abs(newOffset));
      card.setAttribute('aria-label', newOffset === 0
        ? `目前中央花箋：${characters[Number(card.dataset.index)].flower}；再次點擊查看花精故事`
        : `點擊切換至${characters[Number(card.dataset.index)].month}${characters[Number(card.dataset.index)].flower}`);

      card.style.left = `${startPosition.x}%`;
      card.style.top = `${startPosition.y}%`;
      card.style.transform = `translate(-50%, -50%) scale(${startPosition.scale})`;
      card.style.opacity = String(startOpacity);
      card.style.filter = `blur(${((1 - startOpacity) * 2.6).toFixed(2)}px)`;

      const isLeaving = wasVisible && !willBeVisible;
      let motion;
      let duration;

      if (isLeaving) {
        // 離場卡不在月牙端點立刻消失，而是沿隱藏的上方圓弧繼續走到圓頂附近。
        // 向上輪轉（offset 遞減）與反向輪轉都走同一條圓弧，只是方向相反。
        const direction = Math.sign(endOffset - startOffset) || -1;
        const exitOffset = direction < 0 ? firstOffset - 3 : firstOffset + 9;
        motion = buildCarouselMotion(
          startOffset,
          exitOffset,
          startOpacity,
          0,
          stageRect.width,
          stageRect.height,
          { fadeStartOffset: startOffset, fadeEndOffset: exitOffset }
        );
        // 以實際路徑長度及固定 px/s 計時，讓離場卡與收納動畫使用相同物理速度。
        duration = Math.max(900, Math.round((motion.length / ORBIT_SPEED_PX_PER_SECOND) * 1000));
      } else {
        // 仍留在可視月牙中的卡片及新進場卡片維持原本單格切換時間。
        const distance = Math.abs(endOffset - startOffset);
        duration = Math.max(840, Math.min(1160, 630 + distance * 220));
        motion = buildCarouselMotion(
          startOffset, endOffset, startOpacity, endOpacity, stageRect.width, stageRect.height
        );
      }

      const keyframes = motion.keyframes;
      if (typeof card.animate === 'function') {
        const animation = card.animate(keyframes, {
          duration,
          easing: 'linear',
          fill: 'forwards'
        });
        animations.push({ animation, card });
      } else {
        // 不支援 Web Animations API 的瀏覽器以同一組月軌影格逐格播放。
        const startedAt = performance.now();
        const fallback = new Promise((resolve) => {
          const tick = (now) => {
            const progress = Math.min(1, (now - startedAt) / duration);
            const frame = sampleMotionFrame(keyframes, progress);
            card.style.left = frame.left;
            card.style.top = frame.top;
            card.style.transform = frame.transform;
            card.style.opacity = String(frame.opacity);
            card.style.filter = frame.filter;
            if (progress < 1) requestAnimationFrame(tick);
            else resolve();
          };
          requestAnimationFrame(tick);
        });
        animations.push({ promise: fallback, card });
      }
    });

    await Promise.all(animations.map(({ animation, promise }) =>
      animation ? animation.finished.catch(() => {}) : promise
    ));

    // 所有移動完成後才回到穩定卡位，避免離場卡尚未走到上弧就被隱藏。
    animations.forEach(({ animation }) => animation?.cancel());
    renderCarousel({ immediate: true });
    hint.textContent = '花箋已移至中央；再次點擊正面花箋，翻開花精故事';
    switching = false;
  }

  function reopenCarousel() {
    if (animating || expanded) return;
    panelSectionReset();
    cards.forEach((card) => {
      card.getAnimations?.().forEach((animation) => animation.cancel());
      card.style.removeProperty('left');
      card.style.removeProperty('top');
      card.style.removeProperty('transform');
      card.style.removeProperty('opacity');
      card.style.removeProperty('visibility');
      card.style.removeProperty('filter');
      card.classList.remove('is-gone', 'is-selected', 'is-entering');
    });
    renderCarousel({ immediate: false });
    hint.textContent = '點擊花箋移至中央；再次點擊花精卡片，翻開她的故事';
  }

  function panelSectionReset() {
    const section = document.querySelector('#characterSection');
    section.classList.remove('is-visible', 'is-revealing');
    section.setAttribute('aria-hidden', 'true');
  }

  function selectCard(index) {
    if (!enabled || animating || switching) return;

    if (!expanded) {
      // 角色介紹已展開時，點擊主卡片可回到輪播；不直接切換角色內容。
      if (index === activeIndex) reopenCarousel();
      return;
    }

    if (index !== activeIndex) {
      // 第一段操作：點擊卡背只會沿著月牙曲線輪播至中央，不會直接打開角色介紹。
      transitionCarousel(index);
      return;
    }

    // 第二段操作：只有再次點擊中央正面卡片，才開始角色登場動畫與介紹。
    runEntranceAnimation(index);
  }

  // 點擊選中卡片後：主卡片停留在前景；其他卡片直接延續一般「下一張」的向上月軌。
  // 收納與正常輪轉唯一的差別是：不補入右下方的新卡片，也不讓所有卡片匯聚到同一位置。
  async function runEntranceAnimation(selectedIndex) {
    animating = true;
    expanded = false;
    stage.classList.add('is-animating');
    hint.textContent = '花箋正在沿滿月弧線收納…';

    const selected = cards[selectedIndex];
    const others = cards.filter((card) => card !== selected && !card.classList.contains('is-hidden'));
    const stageRect = stage.getBoundingClientRect();

    cards.forEach((card) => card.classList.add('is-entering'));
    selected.classList.add('is-selected', 'is-front');
    selected.classList.remove('is-hidden');
    selected.style.visibility = 'visible';
    selected.style.opacity = '1';
    selected.style.zIndex = '1000';
    selected.style.transitionDuration = '.9s';
    selected.style.left = '50%';
    selected.style.top = '46%';
    selected.style.transform = 'translate(-50%, -50%) scale(1.23)';

    await wait(760);

    const { firstOffset } = getOrbitConfig();
    // offset 持續遞減，與一般「下一張」完全同向。
    // 桌面 -2 → -5 抵達圓頂；手機 -1 → -4 抵達既有上弧高點。
    const fadeStartOffset = firstOffset;
    const fadeEndOffset = firstOffset - 3;
    const stageWidth = stageRect.width;
    const stageHeight = stageRect.height;

    const collectionMotions = others.map((card) => {
      const offset = getCircularOffset(Number(card.dataset.index), selectedIndex, characters.length);
      const startPosition = getArcPositionAtOffset(offset);
      const startOpacity = Math.max(0, Math.min(1, Number.parseFloat(card.style.opacity || '1')));
      const motion = buildCarouselMotion(
        offset,
        fadeEndOffset,
        startOpacity,
        0,
        stageWidth,
        stageHeight,
        { fadeStartOffset, fadeEndOffset }
      );

      // 以實際像素弧長和同一 px/s 速度計時；卡片沿同一圓軌前進，進入上弧後淡出。
      const duration = Math.max(390, Math.round((motion.length / ORBIT_SPEED_PX_PER_SECOND) * 1000));
      card.style.zIndex = String(24 + (offset + getVisibleRadius()));
      card.style.visibility = 'visible';
      card.style.left = `${startPosition.x}%`;
      card.style.top = `${startPosition.y}%`;
      card.style.transform = `translate(-50%, -50%) scale(${startPosition.scale})`;
      card.style.opacity = String(startOpacity);
      card.style.filter = `blur(${((1 - startOpacity) * 2.6).toFixed(2)}px)`;

      return { card, keyframes: motion.keyframes, duration };
    });

    // 只移動畫面上既有的卡片；沒有任何新卡片會從右下角進場。
    await Promise.all(collectionMotions.map(({ card, keyframes, duration }) =>
      playPathAnimation(card, keyframes, duration)
    ));

    others.forEach((card) => {
      card.classList.add('is-gone');
      card.style.opacity = '0';
      card.style.visibility = 'hidden';
    });

    selected.classList.remove('is-entering');
    selected.style.transitionDuration = '';
    selected.style.left = '50%';
    selected.style.top = '46%';
    selected.style.transform = 'translate(-50%, -50%) scale(1.23)';
    stage.classList.remove('is-animating');
    stage.classList.add('has-selection');
    hint.textContent = '點擊中央花精卡片返回月令輪播';
    panel.showCharacter(selectedIndex, true);
    animating = false;
  }

  function wait(ms) { return new Promise((resolve) => window.setTimeout(resolve, ms)); }

  // Pointer Events 同時處理滑鼠拖曳與手機觸控滑動。
  field.addEventListener('pointerdown', (event) => {
    if (!enabled || animating || switching || !expanded) return;
    if (event.target.closest('.character-card') && event.pointerType === 'mouse' && event.button !== 0) return;
    pointerStart = { x: event.clientX, y: event.clientY, time: performance.now() };
    dragged = false;
    // 不在容器上 setPointerCapture，避免觸控點擊的 click target 被改成父層。
    // move/up 改由 window 接收，拖曳超出輪播區時仍能完成手勢判斷。
  });
  window.addEventListener('pointermove', (event) => {
    if (!pointerStart) return;
    const dx = event.clientX - pointerStart.x;
    const dy = event.clientY - pointerStart.y;
    if (Math.abs(dx) > 10 && Math.abs(dx) > Math.abs(dy) * 1.12) dragged = true;
  }, { passive: true });
  window.addEventListener('pointerup', (event) => {
    if (!pointerStart) return;
    const dx = event.clientX - pointerStart.x;
    const dy = event.clientY - pointerStart.y;
    const elapsed = performance.now() - pointerStart.time;
    if (Math.abs(dx) > 42 && Math.abs(dx) > Math.abs(dy) * 1.08) {
      const nextIndex = (activeIndex + (dx < 0 ? 1 : -1) + characters.length) % characters.length;
      transitionCarousel(nextIndex);
      // 防止 pointerup 後瀏覽器把拖曳辨識成卡片 click。
    }
    // 拖曳或滑動完成後，短暫攔截卡片 click，避免手勢結束時誤選角色。
    if (dragged || Math.abs(dx) > 42) {
      cards.forEach((card) => { card.dataset.suppressClick = 'true'; });
      window.setTimeout(() => cards.forEach((card) => { card.dataset.suppressClick = 'false'; }), Math.max(180, 500 - elapsed));
    }
    pointerStart = null;
    if (dragged) window.setTimeout(() => { dragged = false; }, 80);
  });
  window.addEventListener('pointercancel', () => { pointerStart = null; dragged = false; });

  // 使用左右方向鍵也能切換卡片，提升鍵盤操作性。
  field.addEventListener('keydown', (event) => {
    if (!enabled || animating || switching || !expanded) return;
    if (event.key === 'ArrowRight' || event.key === 'ArrowLeft') {
      event.preventDefault();
      const nextIndex = (activeIndex + (event.key === 'ArrowRight' ? 1 : -1) + characters.length) % characters.length;
      transitionCarousel(nextIndex);
    }
  });

  window.addEventListener('resize', () => {
    window.clearTimeout(resizeTimer);
    resizeTimer = window.setTimeout(() => {
      if (enabled && expanded && !animating) renderCarousel({ immediate: true });
    }, 120);
  }, { passive: true });

  function enable() {
    enabled = true;
    renderCarousel({ immediate: true });
    // 初次進入時讓卡片輕柔浮現。
    cards.forEach((card, index) => {
      if (!card.classList.contains('is-hidden')) {
        card.animate?.([{ opacity: 0, transform: 'translate(-50%,-46%) scale(.94)' }, { opacity: Number(card.style.opacity), transform: card.style.transform }], { duration: 620, delay: index * 55, easing: 'ease-out' });
      }
    });
  }

  return { enable };
}
