// 控制全螢幕主視覺淡出。整個畫面皆可點擊，也支援 Enter／空白鍵進入。
export function initIntro({ onEnter }) {
  const intro = document.querySelector('#intro');
  const experience = document.querySelector('#experience');
  if (!intro || !experience) {
    console.error('[月令花精] 找不到主視覺或輪播主容器，無法初始化入口。');
    return;
  }

  let entered = false;
  function enterSite(event) {
    if (event?.type === 'keydown') {
      if (event.key !== 'Enter' && event.key !== ' ') return;
      event.preventDefault();
    }
    if (entered) return;
    entered = true;

    intro.classList.add('is-leaving');
    intro.setAttribute('aria-hidden', 'true');
    intro.setAttribute('tabindex', '-1');
    document.body.classList.remove('is-intro');
    document.body.classList.add('is-entered');
    experience.setAttribute('aria-hidden', 'false');

    // 完成主視覺淡出後才移除入口，並啟用卡片初始動畫。
    window.setTimeout(() => {
      intro.hidden = true;
      intro.style.display = 'none';
      if (typeof onEnter === 'function') onEnter();
    }, 1050);
  }

  document.body.classList.add('is-intro');
  intro.hidden = false;
  intro.style.display = '';
  intro.addEventListener('click', enterSite);
  intro.addEventListener('keydown', enterSite);
}
