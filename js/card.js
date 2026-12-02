// 建立單張月令花精卡片。正面是花精檔案，背面是對應月份的植物紋章。
export function createCard(character, backImage, onActivate) {
  const card = document.createElement('div');
  card.className = 'character-card is-hidden';
  card.dataset.characterId = String(character.id);
  card.dataset.index = String(character.id - 1);
  card.style.setProperty('--card-accent', character.color);
  card.style.setProperty('--card-accent-deep', character.deep);
  card.tabIndex = 0;
  card.setAttribute('role', 'button');
  card.setAttribute('aria-label', `選擇${character.month}${character.flower}花精`);
  card.innerHTML = `
    <div class="character-card__inner">
      <div class="character-card__face character-card__face--back">
        <img class="character-card__back-ground" src="${backImage}" alt="" draggable="false">
        <span class="character-card__back-month">${character.month}</span>
        <img class="character-card__flower-mark" src="${character.flowerMark}" alt="${character.flower}紋章" draggable="false">
        <span class="character-card__back-flower">${character.flower}</span>
        <span class="character-card__back-caption">${character.en}</span>
      </div>
      <div class="character-card__face character-card__face--front">
        <img class="character-card__portrait" src="${character.image}" alt="${character.flower}花精" draggable="false">
        <img class="character-card__front-flower" src="${character.flowerMark}" alt="" draggable="false">
        <span class="character-card__number">${character.month} · NO. ${String(character.id).padStart(2,'0')}</span>
        <span class="character-card__label">${character.flower}</span>
        <span class="character-card__flower-name">花精</span>
      </div>
    </div>`;
  card.addEventListener('click', (event) => {
    if (card.dataset.suppressClick === 'true') {
      card.dataset.suppressClick = 'false';
      event.preventDefault();
      return;
    }
    onActivate(character.id - 1);
  });
  card.addEventListener('keydown', (event) => {
    if (event.key === 'Enter' || event.key === ' ') {
      event.preventDefault();
      onActivate(character.id - 1);
    }
  });
  return card;
}
