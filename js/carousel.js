import { characters } from './data.js';
import { createCard } from './card.js';
import { initCharacterPanel } from './character.js';

const CARD_BACK = 'assets/images/card-back.svg';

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

// V8 原本的五個可視卡位。保留月牙排列及卡片大小，只用它們建立完整輪轉軌道。
const DESKTOP_ARC_NODES = [
  { offset: -2, x: 24, y: 19, scale: .68 },
  { offset: -1, x: 31, y: 47, scale: .86 },
  { offset:  0, x: 47, y: 63, scale: 1 },
  { offset:  1, x: 64, y: 65, scale: .82 },
  { offset:  2, x: 78, y: 59, scale: .66 }
];

function catmullRom(p0, p1, p2, p3, t) {
  const t2 = t * t;
  const t3 = t2 * t;
  return {
    x: 0.5 * ((2 * p1.x) + (-p0.x + p2.x) * t + (2*p0.x - 5*p1.x + 4*p2.x - p3.x) * t2 + (-p0.x + 3*p1.x - 3*p2.x + p3.x) * t3),
    y: 0.5 * ((2 * p1.y) + (-p0.y + p2.y) * t + (2*p0.y - 5*p1.y + 4*p2.y - p3.y) * t2 + (-p0.y + 3*p1.y - 3*p2.y + p3.y) * t3)
  };
}

function catmullRomValue(p0, p1, p2, p3, t) {
  const t2 = t * t;
  const t3 = t2 * t;
  return 0.5 * ((2 * p1) + (-p0 + p2) * t + (2*p0 - 5*p1 + 4*p2 - p3) * t2 + (-p0 + 3*p1 - 3*p2 + p3) * t3);
}

// 手機版以 V8 三個可視卡位為錨點，補出較窄、較高的隱藏環形路段。
// 螢幕狹長時無法直接套用桌面圓的比例，因此採用橢圓化的同一條閉合月軌，
// 但輪轉與收納仍然共用此函式，不會一個走弧線、另一個走直線。
const MOBILE_ORBIT_NODES = [
  { offset: -11, x: 86, y: 85, scale: .80 }, // 與 +1 為同一個循環位置
  { offset: -10, x: 94, y: 59, scale: .62 },
  { offset:  -9, x: 95, y: 38, scale: .50 },
  { offset:  -8, x: 91, y: 18, scale: .44 },
  { offset:  -7, x: 83, y:  2, scale: .42 },
  { offset:  -6, x: 72, y: -10, scale: .42 },
  { offset:  -5, x: 58, y: -16, scale: .44 },
  { offset:  -4, x: 42, y: -14, scale: .46 },
  { offset:  -3, x: 28, y:  -3, scale: .50 },
  { offset:  -2, x: 18, y:  14, scale: .62 },
  { offset:  -1, x: 14, y:  32, scale: .82 },
  { offset:   0, x: 50, y:  61, scale: 1 }
];

function getMobileOrbitPositionAtOffset(offset) {
  // 將循環偏移量折回 (-12, 0]，讓 +1 與 -11 落在同一個位置。
  const turns = Math.ceil(offset / 12);
  const canonical = offset - turns * 12;
  const segment = Math.floor(canonical);
  const t = canonical - segment;
  const getNode = (value) => {
    const cycle = Math.ceil(value / 12);
    const normalized = value - cycle * 12;
    return MOBILE_ORBIT_NODES.find((node) => node.offset === normalized) || MOBILE_ORBIT_NODES[0];
  };
  const p0 = getNode(segment - 1);
  const p1 = getNode(segment);
  const p2 = getNode(segment + 1);
  const p3 = getNode(segment + 2);
  return {
    ...catmullRom(p0, p1, p2, p3, t),
    scale: catmullRomValue(p0.scale, p1.scale, p2.scale, p3.scale, t)
  };
}

// 以 V8 五個可視卡位的實際像素座標擬合「真正的圓」。
// 圓心與半徑依舞台尺寸計算，因此寬螢幕上也不會把圓形壓成橢圓。
let orbitGeometryCache = null;
function solveThreeByThree(matrix, values) {
  const rows = matrix.map((row, index) => [...row, values[index]]);
  for (let column = 0; column < 3; column += 1) {
    let pivot = column;
    for (let row = column + 1; row < 3; row += 1) {
      if (Math.abs(rows[row][column]) > Math.abs(rows[pivot][column])) pivot = row;
    }
    [rows[column], rows[pivot]] = [rows[pivot], rows[column]];
    const divisor = rows[column][column];
    if (Math.abs(divisor) < 1e-9) return null;
    for (let index = column; index < 4; index += 1) rows[column][index] /= divisor;
    for (let row = 0; row < 3; row += 1) {
      if (row === column) continue;
      const factor = rows[row][column];
      for (let index = column; index < 4; index += 1) rows[row][index] -= factor * rows[column][index];
    }
  }
  return rows.map((row) => row[3]);
}

function getDesktopOrbitGeometry(stage) {
  const rect = stage.getBoundingClientRect();
  const width = Math.max(1, rect.width);
  const height = Math.max(1, rect.height);
  const cacheKey = `${Math.round(width)}x${Math.round(height)}`;
  if (orbitGeometryCache?.key === cacheKey) return orbitGeometryCache.value;

  const points = DESKTOP_ARC_NODES.map((node) => ({
    offset: node.offset,
    x: width * node.x / 100,
    y: height * node.y / 100,
    scale: node.scale
  }));
  // 使用五個卡位組成最小平方正規方程（AᵀA x = Aᵀb），避免只擬合前三張卡片。
  const rows = points.map((point) => [2 * point.x, 2 * point.y, 1]);
  const values = points.map((point) => point.x * point.x + point.y * point.y);
  const matrix = Array.from({ length: 3 }, (_, row) =>
    Array.from({ length: 3 }, (_, column) => rows.reduce((sum, item) => sum + item[row] * item[column], 0))
  );
  const rightHandSide = Array.from({ length: 3 }, (_, row) =>
    rows.reduce((sum, item, index) => sum + item[row] * values[index], 0)
  );
  const solution = solveThreeByThree(matrix, rightHandSide);
  // 若極端尺寸使擬合矩陣退化，使用保底圓心與半徑；仍然計算完整角度，避免動畫座標變成 NaN。
  let cx;
  let cy;
  let radius;
  if (solution) {
    const [fittedX, fittedY, constant] = solution;
    cx = fittedX;
    cy = fittedY;
    radius = Math.sqrt(Math.max(1, constant + cx * cx + cy * cy));
  } else {
    cx = width * .60;
    cy = height * .08;
    radius = Math.min(width * .36, height * .56);
  }
  const angles = points.map((point) => Math.atan2(point.y - cy, point.x - cx) * 180 / Math.PI);
  // 將五個可視點的角度展開成單調序列，讓 offset 越往負方向，軌跡越往上方繞行。
  for (let index = 1; index < angles.length; index += 1) {
    while (angles[index] >= angles[index - 1]) angles[index] -= 360;
  }

  const value = { width, height, cx, cy, radius, angles, topY: cy - radius };
  orbitGeometryCache = { key: cacheKey, value };
  return value;
}

// 完整滿月軌跡：可視月牙是圓的下半段，隱藏的上弧從左上消失點繞過圓頂，
// 再接回右下進場點。每 12 個 offset 回到同一個圓周位置。
function getDesktopOrbitPositionAtOffset(offset, stage) {
  const geometry = getDesktopOrbitGeometry(stage);
  const turns = Math.ceil((offset - 2) / 12);
  const canonical = offset - turns * 12; // 標準區間為 (-10, 2]
  const angles = geometry.angles;
  let baseAngle;

  if (canonical >= -2 && canonical <= 2) {
    const segment = Math.min(3, Math.floor(canonical + 2));
    const t = canonical - (-2 + segment);
    baseAngle = angles[segment] + (angles[segment + 1] - angles[segment]) * t;
  } else {
    // -2 到 -10 是完整圓的上半弧；-10 與 +2 是同一個右下進場點。
    const progress = Math.max(0, Math.min(1, (-2 - canonical) / 8));
    baseAngle = angles[0] + (angles[4] + 360 - angles[0]) * progress;
  }

  const angle = (baseAngle - turns * 360) * Math.PI / 180;
  const x = geometry.cx + geometry.radius * Math.cos(angle);
  const y = geometry.cy + geometry.radius * Math.sin(angle);

  let scale;
  if (canonical >= -2 && canonical <= 2) {
    const segment = Math.min(3, Math.floor(canonical + 2));
    const t = canonical - (-2 + segment);
    const a = DESKTOP_ARC_NODES[segment].scale;
    const b = DESKTOP_ARC_NODES[segment + 1].scale;
    scale = a + (b - a) * t;
  } else {
    const progress = Math.max(0, Math.min(1, (-2 - canonical) / 8));
    // 上弧頂端略縮小，靠近右下進場點時恢復原本卡片比例。
    scale = .44 + .22 * Math.abs(1 - 2 * progress);
  }

  return { x: x / geometry.width * 100, y: y / geometry.height * 100, scale };
}

function getOrbitPositionAtOffset(offset, stage) {
  return window.matchMedia('(max-width: 760px)').matches
    ? getMobileOrbitPositionAtOffset(offset)
    : getDesktopOrbitPositionAtOffset(offset, stage);
}

function smoothStep(value) {
  const t = Math.max(0, Math.min(1, value));
  return t * t * (3 - 2 * t);
}

// 所有動畫都從同一個 getOrbitPositionAtOffset() 取座標。
// 先按實際像素弧長配置 keyframe offset，避免卡片在圓弧不同位置忽快忽慢。
function buildOrbitMotion(fromOffset, toOffset, stage, options = {}) {
  const rect = stage.getBoundingClientRect();
  const width = Math.max(1, rect.width);
  const height = Math.max(1, rect.height);
  const distanceInSlots = Math.abs(toOffset - fromOffset);
  const sampleCount = Math.max(32, Math.ceil(distanceInSlots * 48));
  const samples = [];
  let totalLength = 0;

  for (let index = 0; index <= sampleCount; index += 1) {
    const t = index / sampleCount;
    const offset = fromOffset + (toOffset - fromOffset) * t;
    const point = getOrbitPositionAtOffset(offset, stage);
    if (index > 0) {
      const previous = samples[index - 1].point;
      totalLength += Math.hypot((point.x - previous.x) * width / 100, (point.y - previous.y) * height / 100);
    }
    samples.push({ t, offset, point, distance: totalLength });
  }

  const {
    fromOpacity = 1,
    toOpacity = 1,
    collection = false,
    fadeStartOffset = -2,
    fadeEndOffset = -5,
    endScale = .32
  } = options;

  const keyframes = samples.map((sample, index) => {
    const pathProgress = totalLength > 0 ? sample.distance / totalLength : sample.t;
    let opacity;
    let scale;
    let blur;

    if (collection) {
      // 卡片只有越過左上方的消失點後才開始淡出；右下側不生成任何新卡片。
      const fadeProgress = smoothStep((sample.offset - fadeStartOffset) / (fadeEndOffset - fadeStartOffset));
      opacity = 1 - fadeProgress;
      scale = sample.point.scale + (endScale - sample.point.scale) * fadeProgress;
      blur = fadeProgress * 3.4;
    } else {
      const opacityProgress = smoothStep(pathProgress);
      opacity = fromOpacity + (toOpacity - fromOpacity) * opacityProgress;
      scale = sample.point.scale;
      blur = (1 - opacity) * 2.6;
    }

    return {
      left: `${sample.point.x}%`,
      top: `${sample.point.y}%`,
      transform: `translate(-50%, -50%) scale(${scale})`,
      opacity: Math.max(0, Math.min(1, opacity)),
      filter: `blur(${blur.toFixed(2)}px)`,
      offset: index === 0 ? 0 : index === samples.length - 1 ? 1 : Math.max(0, Math.min(1, pathProgress))
    };
  });

  return { keyframes, lengthPx: totalLength, fromOffset, toOffset };
}

// 當瀏覽器沒有 Web Animations API 時，仍逐格使用相同弧線座標，不退回直線移動。
function playMotion(card, keyframes, duration) {
  if (typeof card.animate === 'function') {
    const animation = card.animate(keyframes, { duration, easing: 'linear', fill: 'forwards' });
    return { animation, promise: animation.finished.catch(() => {}) };
  }

  const numeric = (value) => Number.parseFloat(String(value)) || 0;
  const startedAt = performance.now();
  const promise = new Promise((resolve) => {
    const tick = (now) => {
      const progress = Math.min(1, (now - startedAt) / duration);
      let rightIndex = keyframes.findIndex((frame) => frame.offset >= progress);
      if (rightIndex < 0) rightIndex = keyframes.length - 1;
      const leftIndex = Math.max(0, rightIndex - 1);
      const left = keyframes[leftIndex];
      const right = keyframes[rightIndex];
      const span = Math.max(1e-6, right.offset - left.offset);
      const local = Math.max(0, Math.min(1, (progress - left.offset) / span));
      const lerp = (a, b) => numeric(a) + (numeric(b) - numeric(a)) * local;
      const leftScale = Number(left.transform.match(/scale\(([^)]+)\)/)?.[1] || 1);
      const rightScale = Number(right.transform.match(/scale\(([^)]+)\)/)?.[1] || 1);
      const leftBlur = Number(left.filter.match(/blur\(([^p]+)px\)/)?.[1] || 0);
      const rightBlur = Number(right.filter.match(/blur\(([^p]+)px\)/)?.[1] || 0);
      card.style.left = `${lerp(left.left, right.left)}%`;
      card.style.top = `${lerp(left.top, right.top)}%`;
      card.style.transform = `translate(-50%, -50%) scale(${leftScale + (rightScale - leftScale) * local})`;
      card.style.opacity = String(lerp(left.opacity, right.opacity));
      card.style.filter = `blur(${leftBlur + (rightBlur - leftBlur) * local}px)`;
      if (progress < 1) requestAnimationFrame(tick);
      else resolve();
    };
    requestAnimationFrame(tick);
  });
  return { animation: null, promise };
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
      if (visible) setCardPosition(card, getOrbitPositionAtOffset(offset, stage), !immediate);
    });
    updateIndex();
    expanded = true;
    stage.classList.remove('is-animating', 'has-selection');
    hint.textContent = '點擊花箋移至中央；再次點擊花精卡片，翻開她的故事';
  }

  // 正常輪轉：卡片在同一條滿月軌道上前進一個或數個位置。
  // 舊卡片從左上端沿圓弧離場，新卡片則由右下端沿同一圓弧進場。
  async function transitionCarousel(nextIndex) {
    if (switching || animating || !expanded || nextIndex === activeIndex) return;

    const previousActiveIndex = activeIndex;
    const radius = getVisibleRadius();
    const animations = [];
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
    hint.textContent = '花箋沿著滿月軌跡流轉…';
    updateIndex();

    cards.forEach((card) => {
      const oldOffset = oldOffsets.get(card);
      const newOffset = newOffsets.get(card);
      const wasVisible = Math.abs(oldOffset) <= radius;
      const willBeVisible = Math.abs(newOffset) <= radius;
      if (!wasVisible && !willBeVisible) return;

      const startOpacity = wasVisible ? (Math.abs(oldOffset) === radius ? .72 : 1) : 0;
      const endOpacity = willBeVisible ? (Math.abs(newOffset) === radius ? .72 : 1) : 0;
      const startPosition = getOrbitPositionAtOffset(oldOffset, stage);
      const isLeaving = wasVisible && !willBeVisible;
      // 離場卡片不在可視邊界立刻消失：先越過月牙端點，再沿滿月上弧多走兩段後淡出。
      // 正向輪轉（offset 減少）向 -5 走；反向輪轉則向 +5 走，兩者仍是同一條圓周。
      const exitOffset = isLeaving
        ? (newOffset < -radius ? newOffset - 2 : newOffset + 2)
        : newOffset;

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

      const motion = isLeaving
        ? buildOrbitMotion(oldOffset, exitOffset, stage, {
            collection: true,
            fadeStartOffset: newOffset,
            fadeEndOffset: exitOffset,
            endScale: .34
          })
        : buildOrbitMotion(oldOffset, newOffset, stage, { fromOpacity: startOpacity, toOpacity: endOpacity });
      // 離場卡片會多走上弧後才消失；時間依實際弧長計算，不會直線切出畫面。
      const duration = Math.max(760, Math.min(1680, Math.round(motion.lengthPx * 1.95)));
      const playback = playMotion(card, motion.keyframes, duration);
      animations.push({ ...playback, card });
    });

    await Promise.all(animations.map(({ promise }) => promise));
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

  // 點擊選中卡片後：主卡片留在前景；其餘可見卡片沿正常輪轉的同一條圓弧向上前進。
  // 收納模式只移動目前可見的卡片，不建立右下方的新進場卡片；每張卡片越過左上消失點後淡出，
  // 最後都沿上弧抵達圓頂附近，包含原本位於最上方的卡片。
  async function runEntranceAnimation(selectedIndex) {
    animating = true;
    expanded = false;
    stage.classList.add('is-animating');
    hint.textContent = '花箋沿著月軌收納…';

    const selected = cards[selectedIndex];
    const others = cards.filter((card) => card !== selected && !card.classList.contains('is-hidden'));
    const radius = getVisibleRadius();

    selected.classList.add('is-selected', 'is-front');
    selected.classList.remove('is-hidden');
    selected.style.visibility = 'visible';
    selected.style.opacity = '1';
    selected.style.zIndex = '1000';
    selected.style.transitionDuration = '.9s';
    selected.style.left = '50%';
    selected.style.top = '46%';
    selected.style.transform = 'translate(-50%, -50%) scale(1.23)';

    // 主卡片先成為視覺焦點，再啟動其餘卡片的同軌收納。
    await wait(760);

    // 所有非選中卡片沿輪轉的正向（offset 逐漸減少）移動到滿月軌道的上方消失區。
    // -2 是左上可視端點；-5 位於圓頂附近。各卡片走同一條軌跡，距離不同、抵達時間自然錯開。
    const collectionExitOffset = -5;
    const movementPromises = others.map((card, index) => {
      const startOffset = getCircularOffset(Number(card.dataset.index), selectedIndex, characters.length);
      const startPosition = getOrbitPositionAtOffset(startOffset, stage);
      card.classList.remove('is-hidden', 'is-gone');
      card.style.visibility = 'visible';
      // 所有收納卡片都在選中卡片下層；互相之間依原本的卡位決定順序。
      card.style.zIndex = String(40 + (radius - Math.abs(startOffset)));
      card.style.left = `${startPosition.x}%`;
      card.style.top = `${startPosition.y}%`;
      card.style.transform = `translate(-50%, -50%) scale(${startPosition.scale})`;
      card.style.opacity = '1';
      card.style.filter = 'blur(0px)';

      const motion = buildOrbitMotion(startOffset, collectionExitOffset, stage, {
        collection: true,
        fadeStartOffset: -2,
        fadeEndOffset: collectionExitOffset,
        endScale: .28
      });
      // 以同一個 px/sec 速度沿圓弧前進；較靠近上弧的卡片先消失，形成自然的跟隨收納。
      const duration = Math.max(680, Math.round(motion.lengthPx / .82));
      const playback = playMotion(card, motion.keyframes, duration);
      return playback.promise.then(() => {
        card.classList.add('is-gone');
        card.style.opacity = '0';
        card.style.visibility = 'hidden';
      });
    });

    await Promise.all(movementPromises);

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
