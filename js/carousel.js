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

// 以完整橢圓軌道配置卡位：可見卡片落在軌道左半側，右半側保留為輪轉路徑。
// 軌道最上端固定對齊畫面右上方的花瓣聚集位置，讓卡片輪轉時像沿完整圓環運行。
function getOrbitConfig() {
  const mobile = window.matchMedia('(max-width: 760px)').matches;
  return mobile
    // 手機舞台較窄，調整百分比讓軌道換算成實際像素後仍接近正圓；三個可見卡位沿左側半圈排列。
    ? { centerX: 72, centerY: 52, radiusX: 26, radiusY: 20, angleStep: Math.PI / 2 }
    // 桌面版的 44% × 64% 軌道在常見寬螢幕比例下接近正圓。
    : { centerX: 74, centerY: 52, radiusX: 22, radiusY: 32, angleStep: Math.PI / 4 };
}

// 卡片索引偏移量換算成橢圓上的角度。
// offset -2 位於花瓣位置（圓環頂端），offset 0 位於左側中央，offset +2 位於圓環底端；
// offset -3 至 +3 則會自然落在右半邊，讓輪轉軌跡真正形成完整一圈。
function getOrbitPosition(offset) {
  const { centerX, centerY, radiusX, radiusY, angleStep } = getOrbitConfig();
  const angle = -Math.PI - offset * angleStep;
  const scale = Math.max(.46, 1 - Math.abs(offset) * .16);
  return {
    x: centerX + radiusX * Math.cos(angle),
    y: centerY + radiusY * Math.sin(angle),
    scale
  };
}

function getArcPosition(offset) {
  return getOrbitPosition(offset);
}

function setCardPosition(card, position, duration = true) {
  card.style.transitionDuration = duration ? '' : '0ms';
  card.style.left = `${position.x}%`;
  card.style.top = `${position.y}%`;
  card.style.transform = `translate(-50%, -50%) scale(${position.scale})`;
}

// 使用 Catmull-Rom 曲線讓收納中的卡片沿著橢圓左半弧平順移動。
// 控制點直接取自圓環卡位，從下方卡位一路收向最上端的花瓣位置。
function catmullRom(p0, p1, p2, p3, t) {
  const t2 = t * t;
  const t3 = t2 * t;
  return {
    x: 0.5 * ((2 * p1.x) + (-p0.x + p2.x) * t + (2*p0.x - 5*p1.x + 4*p2.x - p3.x) * t2 + (-p0.x + 3*p1.x - 3*p2.x + p3.x) * t3),
    y: 0.5 * ((2 * p1.y) + (-p0.y + p2.y) * t + (2*p0.y - 5*p1.y + 4*p2.y - p3.y) * t2 + (-p0.y + 3*p1.y - 3*p2.y + p3.y) * t3)
  };
}

// 取得完整橢圓軌道上任意偏移量的位置。
// 不再於可視卡位外使用直線外插；卡片離開左側可視弧線後，仍會沿圓環右側繼續運行。
function getArcPositionAtOffset(offset) {
  return getOrbitPosition(offset);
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

// 建立從目前卡位一路走到圓環頂端花瓣位置的動畫影格，並以路徑長度決定動畫時間。
function buildCollectionPath(points, startIndex, startScale, endScale = 0.46) {
  const densePoints = [];
  const lastIndex = points.length - 1;
  const samplesPerSegment = 14;

  for (let segment = startIndex; segment < lastIndex; segment += 1) {
    const p0 = points[Math.max(0, segment - 1)];
    const p1 = points[segment];
    const p2 = points[segment + 1];
    const p3 = points[Math.min(lastIndex, segment + 2)];
    for (let sample = 0; sample < samplesPerSegment; sample += 1) {
      densePoints.push(catmullRom(p0, p1, p2, p3, sample / samplesPerSegment));
    }
  }
  densePoints.push({ x: points[lastIndex].x, y: points[lastIndex].y });

  let totalLength = 0;
  const distances = [0];
  for (let index = 1; index < densePoints.length; index += 1) {
    const dx = densePoints[index].x - densePoints[index - 1].x;
    const dy = densePoints[index].y - densePoints[index - 1].y;
    totalLength += Math.hypot(dx, dy);
    distances.push(totalLength);
  }

  const keyframes = densePoints.map((point, index) => {
    const progress = totalLength > 0 ? distances[index] / totalLength : index / (densePoints.length - 1);
    const eased = progress * progress * (3 - 2 * progress);
    const scale = startScale + (endScale - startScale) * eased;
    return {
      left: `${point.x}%`,
      top: `${point.y}%`,
      transform: `translate(-50%, -50%) scale(${scale})`,
      // 卡片沿路徑移動時同步淡出；抵達最上端收納點時透明度剛好為 0。
      opacity: Math.max(0, 1 - Math.pow(progress, 1.15)),
      // 越接近收納點越柔化，讓消失過程更像沉入背景。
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

  // 卡片切換不直接交換 left/top，而是沿完整橢圓軌道走到下一個卡位。
  // 可視範圍外的卡片會沿圓環右半側繼續運行，並在離場途中同步淡出。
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
    hint.textContent = '花箋沿著圓環流轉…';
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

      // 新進場卡片先放在完整圓環的右側路徑、透明度為 0；其他卡片從目前位置開始。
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
      // 第一段操作：點擊卡背只會沿完整圓環輪轉至中央，不會直接打開角色介紹。
      transitionCarousel(index);
      return;
    }

    // 第二段操作：只有再次點擊中央正面卡片，才開始角色登場動畫與介紹。
    runEntranceAnimation(index);
  }

  // 點擊選中卡片後：主卡片移至中央；其他卡片沿圓環左半側由下往上
  // 收攏到右上方花瓣所在的軌道頂點，再於抵達時完全淡出。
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

    // 等主卡片定位完成，再讓其他卡片沿圓環左半弧開始收納。
    await wait(760);

    const radius = getVisibleRadius();
    // 桌面收納路徑：圓環底端 → 左下 → 左側中央 → 左上 → 右上花瓣位置。
    // 手機則保留三張卡片，沿相同橢圓的左側弧線收向軌道頂點。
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

    // 讓最上端卡片留在原位，稍微縮小成為其他卡片匯聚的落點。
    const anchorStart = getArcPosition(anchorOffset);
    const longestDuration = Math.max(760, ...others.map((card) => {
      const offset = getCircularOffset(Number(card.dataset.index), selectedIndex, characters.length);
      const pathIndex = pathOffsets.indexOf(offset);
      if (pathIndex < 0 || pathIndex >= anchorIndex) return 760;
      const path = buildCollectionPath(pathPoints, pathIndex, getArcPosition(offset).scale);
      return Math.max(520, Math.round(path.length * 15));
    }));

    let anchorPromise = Promise.resolve();
    if (anchorCard && anchorCard !== selected) {
      anchorCard.style.zIndex = '10';
      // 最上端原有的卡片就是收納終點；它也同步縮小、淡出，
      // 不會等其他卡片抵達後才突然消失。
      if (typeof anchorCard.animate === 'function') {
        const anchorAnimation = anchorCard.animate([
          {
            left: `${pathPoints[anchorIndex].x}%`,
            top: `${pathPoints[anchorIndex].y}%`,
            transform: `translate(-50%, -50%) scale(${anchorStart.scale})`,
            opacity: 1,
            filter: 'blur(0px)'
          },
          {
            left: `${pathPoints[anchorIndex].x}%`,
            top: `${pathPoints[anchorIndex].y}%`,
            transform: 'translate(-50%, -50%) scale(.34)',
            opacity: 0,
            filter: 'blur(3px)'
          }
        ], { duration: longestDuration, easing: 'ease-out', fill: 'forwards' });
        anchorPromise = anchorAnimation.finished.catch(() => {});
      } else {
        anchorCard.style.transition = `transform ${longestDuration}ms ease-out, opacity ${longestDuration}ms ease-out, filter ${longestDuration}ms ease-out`;
        anchorCard.style.transform = 'translate(-50%, -50%) scale(.34)';
        anchorCard.style.opacity = '0';
        anchorCard.style.filter = 'blur(3px)';
        anchorPromise = wait(longestDuration);
      }
    }

    // 其他卡片沿同一條橢圓弧線前進；越靠下方的卡片會經過越多弧線距離，
    // 因此自然形成沿圓環向右上方花瓣位置流轉的收納效果。
    const movementPromises = others
      .filter((card) => card !== anchorCard)
      .map((card) => {
        const offset = getCircularOffset(Number(card.dataset.index), selectedIndex, characters.length);
        const pathIndex = pathOffsets.indexOf(offset);
        if (pathIndex < 0 || pathIndex >= anchorIndex) return Promise.resolve();

        const startScale = getArcPosition(offset).scale;
        const path = buildCollectionPath(pathPoints, pathIndex, startScale);
        const duration = Math.max(520, Math.round(path.length * 15));
        // 收納卡片全部放在主卡片下層；其餘卡片依路徑順序安排疊放層級。
        card.style.zIndex = String(20 + pathIndex);

        if (typeof card.animate === 'function') {
          const animation = card.animate(path.keyframes, {
            duration,
            easing: 'linear',
            fill: 'forwards'
          });
          return animation.finished.catch(() => {});
        }

        // 舊版瀏覽器的保底處理：仍會移至正確收納位置，但不保證曲線中間態。
        card.style.transition = `left ${duration}ms ease, top ${duration}ms ease, transform ${duration}ms ease, opacity ${duration}ms ease, filter ${duration}ms ease`;
        const lastFrame = path.keyframes[path.keyframes.length - 1];
        requestAnimationFrame(() => {
          card.style.left = lastFrame.left;
          card.style.top = lastFrame.top;
          card.style.transform = lastFrame.transform;
          card.style.opacity = String(lastFrame.opacity);
          card.style.filter = lastFrame.filter;
        });
        return wait(duration);
      });

    // 每張卡片都在移動途中同步淡出；Promise 完成時應已到達終點且透明度為 0。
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
