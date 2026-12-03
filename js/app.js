import { initIntro } from './intro.js';
import { initCarousel } from './carousel.js';
import { initCursor } from './cursor.js';
import { initPetals } from './petals.js';
import { loadContent, applyStaticContent } from './content.js';
import { buildCharacters } from './data.js';
import { prepareTextAssets } from './text-assets.js';

// 先初始化主視覺點擊，避免 JSON 或 SVG 載入較慢時，使用者點擊沒有反應。
let carousel = null;
let carouselReady = false;
let introAlreadyEntered = false;

initIntro({ onEnter: () => {
  introAlreadyEntered = true;
  if (carouselReady) carousel.enable();
}});
initCursor();
initPetals();

async function initializeWebsite() {
  try {
    const content = await loadContent();
    applyStaticContent(content);
    const assetUrls = await prepareTextAssets(content);
    const characters = buildCharacters(content, assetUrls);
    carousel = initCarousel({
      content,
      characters,
      cardBack: assetUrls.get('assets/images/card-back.svg')
    });
    carouselReady = true;
    if (introAlreadyEntered) carousel.enable();
  } catch (error) {
    console.error('[月令花精] 網站文字資料載入失敗，請確認 content.json 與素材路徑。', error);
  }
}

initializeWebsite();
