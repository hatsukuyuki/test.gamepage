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
    '-2': { x: 24, y: 19, scale: .68 },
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

// 取得月牙軌跡上任意偏移量的位置。超出最外側卡位時沿切線自然延伸，
// 讓離場卡片可以繼續走弧線淡出，而不是從一個卡位直線切到另一個卡位。
function getArcPositionAtOffset(offset) {
  const radius = getVisibleRadius();
  const nodes = [];
  for (let value = -radius; value <= radius; value += 1) nodes.push(getArcPosition(value));

  if (offset < -radius) {
    const first = nodes[0];
    const next = nodes[1];
    const distance = offset + radius;
    return {
      x: first.x + distance * (next.x - first.x),
      y: first.y + distance * (next.y - first.y),
      scale: Math.max(.42, first.scale + distance * (next.scale - first.scale) * .42)
    };
  }
  if (offset > radius) {
    const last = nodes[nodes.length - 1];
    const previous = nodes[nodes.length - 2];
    const distance = offset - radius;
    return {
      x: last.x + distance * (last.x - previous.x),
      y: last.y + distance * (last.y - previous.y),
      scale: Math.max(.42, last.scale + distance * (last.scale - previous.scale) * .42)
    };
  }

  const shifted = offset + radius;
  const segment = Math.min(nodes.length - 2, Math.floor(shifted));
  const t = shifted - segment;
  const p0 = nodes[Math.max(0, segment - 1)];
  const p1 = nodes[segment];
  const p2 = nodes[segment + 1];
  const p3 = nodes[Math.min(nodes.length - 1, segment + 2)];
  const point = catmullRom(p0, p1, p2, p3, t);
  return {
    x: point.x,
    y: point.y,
    scale: catmullRomValue(p0.scale, p1.scale, p2.scale, p3.scale, t)
  };
}

// 建立卡片切換的弧線影格。離開可視範圍的卡片沿弧線向外走，並同步淡出；
// 新進入可視範圍的卡片則從弧線外側淡入，讓整體輪播不會像位置瞬間交換。
function buildCarouselMotion(fromOffset, toOffset, fromOpacity, toOpacity) {
  const distance = Math.abs(toOffset - fromOffset);
  const samples = Math.max(18, Math.ceil(distance * 24));
  const keyframes = [];

  for (let index = 0; index <= samples; index += 1) {
    const progress = index / samples;
    const offset = fromOffset + (toOffset - fromOffset) * progress;
    const point = getArcPositionAtOffset(offset);
    const fadeProgress = progress * progress * (3 - 2 * progress);
    const opacity = fromOpacity + (toOpacity - fromOpacity) * fadeProgress;
    const blur = (1 - Math.min(1, opacity)) * 2.6;
    keyframes.push({
      left: `${point.x}%`,
      top: `${point.y}%`,
      transform: `translate(-50%, -50%) scale(${point.scale})`,
      opacity: Math.max(0, Math.min(1, opacity)),
      filter: `blur(${blur.toFixed(2)}px)`,
      offset: progress
    });
  }
  return keyframes;
}

// 將收納路徑沿著 V8 原本的月牙卡位做高密度曲線取樣。
// 注意：這裡只控制「收納動畫」，不會改動 getArcPosition() 的五個原始卡位。
// 方向固定為右側 +2 → +1 → 中央 0 → 左側 -1 → 最上端 -2。
function buildCollectionPath(points, startIndex, startScale, stageWidth, stageHeight, endScale = 0.42) {
  const densePoints = [];
  const lastIndex = points.length - 1;
  const samplesPerSegment = 48;

  for (let segment = startIndex; segment < lastIndex; segment += 1) {
    const p0 = points[Math.max(0, segment - 1)];
    const p1 = points[segment];
    const p2 = points[segment + 1];
    const p3 = points[Math.min(lastIndex, segment + 2)];

    for (let sample = 0; sample < samplesPerSegment; sample += 1) {
      const t = sample / samplesPerSegment;
      const position = catmullRom(p0, p1, p2, p3, t);
      const scale = catmullRomValue(p0.scale, p1.scale, p2.scale, p3.scale, t);
      densePoints.push({ x: position.x, y: position.y, scale });
    }
  }
  densePoints.push({ x: points[lastIndex].x, y: points[lastIndex].y, scale: points[lastIndex].scale });

  // 以實際舞台像素計算路徑長度，避免寬螢幕與手機的速度感不同。
  let totalLength = 0;
  const distances = [0];
  for (let index = 1; index < densePoints.length; index += 1) {
    const dx = (densePoints[index].x - densePoints[index - 1].x) * stageWidth / 100;
    const dy = (densePoints[index].y - densePoints[index - 1].y) * stageHeight / 100;
    totalLength += Math.hypot(dx, dy);
    distances.push(totalLength);
  }

  const keyframes = densePoints.map((point, index) => {
    const progress = totalLength > 0
      ? distances[index] / totalLength
      : index / Math.max(1, densePoints.length - 1);
    const eased = progress * progress * (3 - 2 * progress);
    const scale = startScale + (endScale - startScale) * eased;

    return {
      left: `${point.x}%`,
      top: `${point.y}%`,
      transform: `translate(-50%, -50%) scale(${scale})`,
      // 從離開原卡位開始逐漸淡出，抵達最上方收納點時 alpha 必定為 0。
      opacity: Math.max(0, 1 - progress),
      filter: `blur(${(progress * 2.8).toFixed(2)}px)`,
      offset: progress
    };
  });

  return { keyframes, length: totalLength };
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

  // 卡片切換不直接交換 left/top，而是沿著月牙曲線走到下一個卡位。
  // 任何離開五張可視卡片範圍的卡片，都會沿曲線繼續移動並同步淡出。
  async function transitionCarousel(nextIndex) {
    if (switching || animating || !expanded || nextIndex === activeIndex) return;

    const previousActiveIndex = activeIndex;
    const radius = getVisibleRadius();
    const animations = [];

    // 先記錄新舊索引偏移，避免更新 activeIndex 後失去原本的弧線位置。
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

      // 新進場卡片先放在月弧外側、透明度為 0；其他卡片從目前位置開始。
      card.style.left = `${startPosition.x}%`;
      card.style.top = `${startPosition.y}%`;
      card.style.transform = `translate(-50%, -50%) scale(${startPosition.scale})`;
      card.style.opacity = String(startOpacity);
      card.style.filter = `blur(${((1 - startOpacity) * 2.6).toFixed(2)}px)`;

      const distance = Math.abs(endOffset - startOffset);
      // 至少略長於卡片翻面時間，避免動畫剛結束時正面仍未完全顯示。
      const duration = Math.max(840, Math.min(1160, 630 + distance * 220));
      const keyframes = buildCarouselMotion(startOffset, endOffset, startOpacity, endOpacity);

      if (typeof card.animate === 'function') {
        const animation = card.animate(keyframes, {
          duration,
          easing: 'linear',
          fill: 'forwards'
        });
        animations.push({ animation, card });
      } else {
        // 不支援 Web Animations API 的瀏覽器以 requestAnimationFrame 逐格沿曲線計算，
        // 保留弧線路徑，而不是退回 left/top 的直線 transition。
        const startedAt = performance.now();
        const fallback = new Promise((resolve) => {
          const tick = (now) => {
            const progress = Math.min(1, (now - startedAt) / duration);
            const frameIndex = Math.min(keyframes.length - 1, Math.round(progress * (keyframes.length - 1)));
            const frame = keyframes[frameIndex];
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

    // 先取消動畫效果，再用正式卡位重新渲染，避免 WAAPI 的 fill 狀態殘留。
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

  // 點擊選中卡片後：主卡片移至中央；其他卡片沿月牙本身的輪播方向
  //（右側 → 中央舊卡位 → 左側 → 最上端）收攏到最上方卡片的位置，再一起消失。
  async function runEntranceAnimation(selectedIndex) {
    animating = true;
    expanded = false;
    stage.classList.add('is-animating');
    hint.textContent = '花箋正在展開…';

    const selected = cards[selectedIndex];
    const others = cards.filter((card) => card !== selected && !card.classList.contains('is-hidden'));
    const originalPositions = new Map();
    const stageRect = stage.getBoundingClientRect();

    // 先記錄所有目前可見卡片的實際畫面位置，避免動畫開始時發生跳位。
    cards.forEach((card) => {
      const rect = card.getBoundingClientRect();
      originalPositions.set(card, {
        x: ((rect.left + rect.width / 2 - stageRect.left) / stageRect.width) * 100,
        y: ((rect.top + rect.height / 2 - stageRect.top) / stageRect.height) * 100
      });
      card.classList.add('is-entering');
    });

    // 主卡片先移到中央並放大，層級高於其他收納中的卡片。
    selected.classList.add('is-selected', 'is-front');
    selected.classList.remove('is-hidden');
    selected.style.visibility = 'visible';
    selected.style.opacity = '1';
    // 主卡片固定在最上層；收納中的卡片即使重疊，也不能蓋過它。
    selected.style.zIndex = '1000';
    selected.style.transitionDuration = '.9s';
    selected.style.left = '50%';
    selected.style.top = '46%';
    selected.style.transform = 'translate(-50%, -50%) scale(1.23)';

    // 等主卡片定位完成，再讓其他卡片沿原本月牙的方向開始移動。
    await wait(760);

    const radius = getVisibleRadius();
    // 桌面路徑：+2 → +1 → 0 → -1 → -2；手機路徑：+1 → 0 → -1。
    // 最後一個控制點就是草圖箭頭指向的「最上面那張卡片」位置。
    const pathOffsets = Array.from({ length: radius * 2 + 1 }, (_, index) => radius - index);
    const pathPoints = pathOffsets.map((offset) => ({ ...getArcPosition(offset) }));

    // 以 DOM 實際位置覆蓋控制點，確保起點與目前畫面完全接合。
    pathOffsets.forEach((offset, pointIndex) => {
      const matchingCard = cards.find((card) =>
        getCircularOffset(Number(card.dataset.index), selectedIndex, characters.length) === offset
      );
      if (matchingCard && originalPositions.has(matchingCard)) {
        pathPoints[pointIndex] = { ...pathPoints[pointIndex], ...originalPositions.get(matchingCard) };
      }
    });

    const anchorOffset = -radius;
    const anchorIndex = pathOffsets.length - 1;
    const anchorCard = cards.find((card) =>
      getCircularOffset(Number(card.dataset.index), selectedIndex, characters.length) === anchorOffset
    );

    // 建立每張卡片的同一條月牙曲線切片。
    // 不是各自朝終點拉直線，而是從自己的原始卡位沿同一方向逐段走到最上方卡位。
    const stageWidth = stageRect.width;
    const stageHeight = stageRect.height;
    const movementItems = others
      .filter((card) => card !== anchorCard)
      .map((card) => {
        const offset = getCircularOffset(Number(card.dataset.index), selectedIndex, characters.length);
        const pathIndex = pathOffsets.indexOf(offset);
        if (pathIndex < 0 || pathIndex >= anchorIndex) return null;

        const startScale = pathPoints[pathIndex].scale ?? getArcPosition(offset).scale;
        const path = buildCollectionPath(pathPoints, pathIndex, startScale, stageWidth, stageHeight);
        // 路徑越長，移動時間越長；統一使用像素速度，保持弧線運動自然。
        const duration = Math.max(480, Math.min(1320, Math.round(path.length * 1.12)));
        return { card, path, pathIndex, duration };
      })
      .filter(Boolean)
      .sort((a, b) => a.pathIndex - b.pathIndex);

    const longestDuration = Math.max(720, ...movementItems.map((item) => item.duration));
    // 讓卡片像沿著月牙軌道依序追隨：右側長路徑先出發，靠近頂端的卡片稍後跟上，
    // 各卡片抵達頂端的時間只略微錯開，形成連續的旋轉收納，而不是同時直線聚攏。
    const arrivalGap = window.matchMedia('(max-width: 760px)').matches ? 58 : 72;
    movementItems.forEach((item, order) => {
      item.delay = Math.max(0, longestDuration - item.duration) + order * arrivalGap;
      // 所有收納卡片都在選中主卡之下；越靠近收納點的卡片疊放層級略高。
      item.card.style.zIndex = String(24 + item.pathIndex);
      item.card.style.visibility = 'visible';
    });

    const totalCollectionDuration = Math.max(
      760,
      ...movementItems.map((item) => item.delay + item.duration)
    );

    // 最上方原有卡片就是匯聚位置。它留在原位，邊等待其他卡片沿弧線到來，邊同步縮小淡出。
    // 因此所有卡片都以同一個位置為終點，最後整疊一起消失。
    let anchorPromise = Promise.resolve();
    if (anchorCard && anchorCard !== selected) {
      const anchorPosition = pathPoints[anchorIndex];
      const anchorScale = anchorPosition.scale ?? getArcPosition(anchorOffset).scale;
      anchorCard.style.zIndex = '12';
      anchorCard.style.visibility = 'visible';

      if (typeof anchorCard.animate === 'function') {
        const anchorAnimation = anchorCard.animate([
          {
            left: `${anchorPosition.x}%`,
            top: `${anchorPosition.y}%`,
            transform: `translate(-50%, -50%) scale(${anchorScale})`,
            opacity: 1,
            filter: 'blur(0px)',
            offset: 0
          },
          {
            left: `${anchorPosition.x}%`,
            top: `${anchorPosition.y}%`,
            transform: 'translate(-50%, -50%) scale(.72)',
            opacity: .48,
            filter: 'blur(1.2px)',
            offset: .68
          },
          {
            left: `${anchorPosition.x}%`,
            top: `${anchorPosition.y}%`,
            transform: 'translate(-50%, -50%) scale(.34)',
            opacity: 0,
            filter: 'blur(3px)',
            offset: 1
          }
        ], { duration: totalCollectionDuration, easing: 'linear', fill: 'forwards' });
        anchorPromise = anchorAnimation.finished.catch(() => {});
      } else {
        const startedAt = performance.now();
        anchorPromise = new Promise((resolve) => {
          const tick = (now) => {
            const progress = Math.min(1, (now - startedAt) / totalCollectionDuration);
            const eased = progress * progress * (3 - 2 * progress);
            anchorCard.style.transform = `translate(-50%, -50%) scale(${anchorScale + (.34 - anchorScale) * eased})`;
            anchorCard.style.opacity = String(1 - progress);
            anchorCard.style.filter = `blur(${(progress * 3).toFixed(2)}px)`;
            if (progress < 1) requestAnimationFrame(tick);
            else resolve();
          };
          requestAnimationFrame(tick);
        });
      }
    }

    // 每張卡片都沿著同一條月牙曲線切片移動，卡片本身保持直立，不會傾斜或翻轉。
    const movementPromises = movementItems.map(({ card, path, duration, delay }) => {
      if (typeof card.animate === 'function') {
        const animation = card.animate(path.keyframes, {
          duration,
          delay,
          easing: 'linear',
          fill: 'forwards'
        });
        return animation.finished.catch(() => {});
      }

      // Safari 舊版或不支援 Web Animations API 時，使用 requestAnimationFrame 重播同一條曲線。
      const startedAt = performance.now() + delay;
      return new Promise((resolve) => {
        const tick = (now) => {
          const elapsed = now - startedAt;
          if (elapsed < 0) {
            requestAnimationFrame(tick);
            return;
          }
          const progress = Math.min(1, elapsed / duration);
          const frameIndex = Math.min(path.keyframes.length - 1,
            Math.round(progress * (path.keyframes.length - 1)));
          const frame = path.keyframes[frameIndex];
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
    });

    // 每張卡片都在移動途中同步淡出；完成時都已抵達 V8 月牙最上方卡位，透明度為 0。
    await Promise.all([...movementPromises, anchorPromise]);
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
