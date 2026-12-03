// 負責將月令花精資料同步填入立繪、月份、花語與故事內容。
export function initCharacterPanel(characters) {
  const section = document.querySelector('#characterSection');
  const art = document.querySelector('#characterArt');
  const artWrap = document.querySelector('.character-art-wrap');
  const nodes = {
    role: document.querySelector('#characterRole'), name: document.querySelector('#characterName'),
    flowerLine: document.querySelector('#characterFlowerLine'), tagline: document.querySelector('#characterTagline'),
    intro: document.querySelector('#characterIntro'), identity: document.querySelector('#characterIdentity'),
    personality: document.querySelector('#characterPersonality'), symbol: document.querySelector('#characterSymbol'),
    story: document.querySelector('#characterStory'), notes: document.querySelector('#characterNotes'), artIndex: document.querySelector('#characterArtIndex')
  };

  function showCharacter(index, reveal = true) {
    const character = characters[index];
    if (!character) return;
    art.classList.add('is-changing');
    window.setTimeout(() => {
      art.src = character.portrait;
      art.alt = `${character.flower}花精立繪`;
      nodes.role.textContent = character.role;
      nodes.name.textContent = character.flower;
      nodes.flowerLine.textContent = `${character.month}・${character.flower}｜${character.title}`;
      nodes.tagline.textContent = character.tagline;
      nodes.intro.textContent = character.intro;
      nodes.identity.textContent = character.identity;
      nodes.personality.textContent = character.season;
      nodes.symbol.textContent = character.language;
      nodes.story.textContent = character.story;
      nodes.notes.textContent = character.notes;
      nodes.artIndex.textContent = `${character.month}  /  ${character.flower}`;
      document.documentElement.style.setProperty('--character-accent', character.color);
      document.documentElement.style.setProperty('--character-accent-deep', character.deep);
      artWrap.style.setProperty('--flower-mark-image', `url("${character.flowerMark}")`);
      art.classList.remove('is-changing');
    }, 220);

    if (reveal) {
      section.classList.add('is-visible', 'is-revealing');
      section.setAttribute('aria-hidden', 'false');
      window.setTimeout(() => section.classList.remove('is-revealing'), 1200);
    }
  }
  return { showCharacter };
}
