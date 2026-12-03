import { initIntro } from './intro.js';
import { initCarousel } from './carousel.js';
import { initCursor } from './cursor.js';
import { initPetals } from './petals.js';

// 網站入口：集中初始化各功能模組，避免功能彼此混在一起。
const carousel = initCarousel();
initIntro({ onEnter: () => carousel.enable() });
initCursor();
initPetals();
