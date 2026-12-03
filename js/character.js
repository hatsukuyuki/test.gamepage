import { getContentText } from './content.js';

// 負責將月令花精資料同步填入既有角色介紹節點；只替換文字，不更動版面結構。
export function initCharacterPanel(characters, content) {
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
      art.alt = getContentText(content, '介面模板｜角色立繪替代文字', character);
      nodes.role.textContent = character.role;
      nodes.name.textContent = character.flower;
      nodes.flowerLine.textContent = getContentText(content, '介面模板｜角色花名行', character);
      nodes.tagline.textContent = character.tagline;
      nodes.intro.textContent = character.intro;
      nodes.identity.textContent = character.identity;
      nodes.personality.textContent = character.season;
      nodes.symbol.textContent = character.language;
      nodes.story.textContent = character.story;
      nodes.notes.textContent = character.notes;
      nodes.artIndex.textContent = getContentText(content, '介面模板｜角色立繪月份角標', character);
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
