/* 月令花精 V10 - 單檔 classic bundle，由 tools/build-bundle.mjs 產生。 */
(function () {
  'use strict';

  // ---- data.js ----

  // 十二月令花精資料集中管理。月份花卉採用故宮博物院「十二月令花神」其中一種常見列法；各地與文獻版本可能不同。
  // 角色姓名及花精故事為本網站的示範設定，可直接在此檔案替換。
  const characters = [
    {"id": 1, "name": "星見・澄", "month": "正月", "identity": "正月花精", "flower": "梅花", "en": "PLUM BLOSSOM", "season": "冬末・初春", "language": "堅韌・清雅", "personality": "安靜、細心", "color": "#d9a6a7", "deep": "#7f4c58", "role": "THE PLUM BLOSSOM SPIRIT", "title": "寒枝傳春", "symbol": "五瓣梅影", "tagline": "「寒意未盡時，第一縷花香已替春天抵達。」", "intro": "正月的梅花花精，守候在冬雪將融的山徑。她不急著催促萬物甦醒，只把一點清香留在枝頭，提醒旅人：即使季節仍冷，新的篇章也已悄悄開始。", "story": "傳說每年第一場春風來臨前，山谷深處會有一枝梅先行開放。澄便在那枝花下醒來，收集冬日最後的霜色，將它們釀成送給新年的第一封信。她相信堅韌並非不畏寒冷，而是在寒冷裡仍願意留下香氣。", "notes": "花形以五瓣為主要識別，枝條疏朗而有節奏。她珍藏一枚霜白花箋，常替迷路的人標記回家的方向。", "image": "assets/images/characters/character-01.svg", "portrait": "assets/images/characters/character-01.svg", "flowerMark": "assets/images/flowers/flower-01.svg", "cardBack": "assets/images/card-back.svg"},
    {"id": 2, "name": "月白・凜", "month": "二月", "identity": "二月花精", "flower": "杏花", "en": "APRICOT BLOSSOM", "season": "早春", "language": "溫柔・甦醒", "personality": "沉著、敏銳", "color": "#e8b79b", "deep": "#98634e", "role": "THE APRICOT BLOSSOM SPIRIT", "title": "晴窗新信", "symbol": "暖粉杏瓣", "tagline": "「雨停以後，枝頭便有了柔軟的消息。」", "intro": "二月的杏花花精，住在春雨初歇的庭院。她擅長辨認雲縫裡的光，也懂得讓尚未說出口的心意慢慢成形。", "story": "她曾在一座古院裡等待一封遲遲未到的信。某日雨停，杏枝一夜染上淡粉，她才明白有些回音不會從遠方傳來，而是會在自己心中開花。", "notes": "喜歡把短箋繫在花枝上。她的花色像雨後的薄霞，安靜卻不黯淡。", "image": "assets/images/characters/character-02.svg", "portrait": "assets/images/characters/character-02.svg", "flowerMark": "assets/images/flowers/flower-02.svg", "cardBack": "assets/images/card-back.svg"},
    {"id": 3, "name": "青蘅", "month": "三月", "identity": "三月花精", "flower": "桃花", "en": "PEACH BLOSSOM", "season": "仲春", "language": "明麗・相逢", "personality": "溫和、好奇", "color": "#e8a0a9", "deep": "#9d5969", "role": "THE PEACH BLOSSOM SPIRIT", "title": "春溪照影", "symbol": "桃色花潮", "tagline": "「每一次相逢，都像春水重新流過心上。」", "intro": "三月的桃花花精，沿著春溪行走。她把每一次相遇都看成枝頭新生的花，願意讓旅人帶走一片花瓣，作為重新出發的祝福。", "story": "桃林深處有一座只在花期出現的小橋。青蘅守著橋邊，替久別的人指引方向，也替初次相遇的人記下名字。她相信緣分不必被挽留，只要曾經盛開，便已留下色彩。", "notes": "花瓣柔圓，色彩從淡粉漸深。她常沿溪收集落花，將它們壓進旅人的行囊。", "image": "assets/images/characters/character-03.svg", "portrait": "assets/images/characters/character-03.svg", "flowerMark": "assets/images/flowers/flower-03.svg", "cardBack": "assets/images/card-back.svg"},
    {"id": 4, "name": "焰羽", "month": "四月", "identity": "四月花精", "flower": "牡丹", "en": "PEONY", "season": "暮春", "language": "雍容・豐盈", "personality": "爽朗、堅定", "color": "#d98c9d", "deep": "#8d465a", "role": "THE PEONY SPIRIT", "title": "錦庭盛放", "symbol": "重瓣花冠", "tagline": "「盛放不是為了被看見，而是坦然成為自己。」", "intro": "四月的牡丹花精，掌管暮春庭院的盛景。她明亮而坦率，懂得欣賞繁盛，也不以繁盛衡量生命的價值。", "story": "舊日花園曾以牡丹為中心，每年暮春邀人共賞。當園門關閉後，焰羽仍在無人庭中細心照料每一株花。她讓花朵重新盛開，不是為了復原往昔，而是想證明美好仍能在新的地方發生。", "notes": "花冠層疊飽滿，色彩濃淡交錯。她喜歡在花開最盛時，為庭院留下新的畫稿。", "image": "assets/images/characters/character-04.svg", "portrait": "assets/images/characters/character-04.svg", "flowerMark": "assets/images/flowers/flower-04.svg", "cardBack": "assets/images/card-back.svg"},
    {"id": 5, "name": "霧島・千尋", "month": "五月", "identity": "五月花精", "flower": "石榴花", "en": "POMEGRANATE BLOSSOM", "season": "初夏", "language": "熱烈・守護", "personality": "理性、內斂", "color": "#df7659", "deep": "#8f4331", "role": "THE POMEGRANATE BLOSSOM SPIRIT", "title": "丹火照夏", "symbol": "朱紅花盞", "tagline": "「把熱意藏進心裡，便能照亮漫長的路。」", "intro": "五月的石榴花精，守著初夏的庭牆。她外表沉靜，內心卻有明亮而持久的熱度，總在需要勇氣的時刻給人一點力量。", "story": "初夏的風掠過古牆時，石榴花便像小小的火焰亮起。千尋將每一簇花視為守護的燈，沿著城牆巡行，記住每一扇仍有人等待的窗。", "notes": "花形如燃起的朱紅小盞。她擅長繪製庭院地圖，並在每個需要停留的地方標上一朵花。", "image": "assets/images/characters/character-05.svg", "portrait": "assets/images/characters/character-05.svg", "flowerMark": "assets/images/flowers/flower-05.svg", "cardBack": "assets/images/card-back.svg"},
    {"id": 6, "name": "緋音", "month": "六月", "identity": "六月花精", "flower": "荷花", "en": "LOTUS", "season": "盛夏", "language": "清澄・自持", "personality": "堅毅、寡言", "color": "#8db9ad", "deep": "#426b62", "role": "THE LOTUS SPIRIT", "title": "清池映心", "symbol": "碧葉蓮心", "tagline": "「不必逃離塵泥，也能守住心中的清明。」", "intro": "六月的荷花花精，居於盛夏清池。她沉穩而寡言，總能在喧鬧之中留下一處安靜，讓人重新聽見自己的心聲。", "story": "池水曾因久旱而逐漸乾涸，緋音仍守著最後一片蓮葉。她把晨露留在葉心，等待雨季歸來。後來池塘重新盈滿，她才知道守護不是拒絕變化，而是在變化中不忘本心。", "notes": "以蓮瓣、蓮蓬與圓葉為主要意象。她喜歡清晨巡池，將落在水面的花瓣輕輕送回岸邊。", "image": "assets/images/characters/character-06.svg", "portrait": "assets/images/characters/character-06.svg", "flowerMark": "assets/images/flowers/flower-06.svg", "cardBack": "assets/images/card-back.svg"},
    {"id": 7, "name": "白露", "month": "七月", "identity": "七月花精", "flower": "蜀葵", "en": "HOLLYHOCK", "season": "盛夏・夏末", "language": "昂然・堅定", "personality": "明朗、體貼", "color": "#d88ca5", "deep": "#87445e", "role": "THE HOLLYHOCK SPIRIT", "title": "向陽長歌", "symbol": "高枝花序", "tagline": "「向著光生長，也要記得自己的根。」", "intro": "七月的蜀葵花精，沿著高牆與庭院生長。她明朗熱心，總能把盛夏的光分給身邊的人，也不忘照料那些尚未開花的枝梢。", "story": "蜀葵沿著古城牆一節節向上，白露便在花序間傳遞消息。她走過不同院落，替每個尚未被看見的願望留下一個位置。她相信成長不需要與誰比較，只要持續向光，便會找到自己的高度。", "notes": "花朵沿著花莖依序綻放。她的衣飾常有細長葉片與垂落花穗的線條。", "image": "assets/images/characters/character-07.svg", "portrait": "assets/images/characters/character-07.svg", "flowerMark": "assets/images/flowers/flower-07.svg", "cardBack": "assets/images/card-back.svg"},
    {"id": 8, "name": "玄夜", "month": "八月", "identity": "八月花精", "flower": "桂花", "en": "OSMANTHUS", "season": "初秋", "language": "溫暖・思念", "personality": "神秘、柔軟", "color": "#d6b36d", "deep": "#7f6534", "role": "THE OSMANTHUS SPIRIT", "title": "月下聞香", "symbol": "金桂細簇", "tagline": "「有些香氣很輕，卻能把遠方帶回身旁。」", "intro": "八月的桂花花精，出現在秋意初起的月夜。她不常現身，卻會讓一座庭院在不經意間充滿熟悉的香氣，使遠行的人想起歸途。", "story": "每逢桂香飄起，玄夜便把人們寄不出去的思念收進一只小匣。她沿著月色巡行，讓香氣替沉默的人傳話。她知道思念未必需要答案，有時只要被溫柔記得就足夠。", "notes": "花朵細小成簇，色澤像微暖的金。她喜歡在月下整理花箋，將不同地方的桂香分別收藏。", "image": "assets/images/characters/character-08.svg", "portrait": "assets/images/characters/character-08.svg", "flowerMark": "assets/images/flowers/flower-08.svg", "cardBack": "assets/images/card-back.svg"},
    {"id": 9, "name": "蒼岑", "month": "九月", "identity": "九月花精", "flower": "菊花", "en": "CHRYSANTHEMUM", "season": "深秋", "language": "清朗・從容", "personality": "穩重、可靠", "color": "#cbb77c", "deep": "#70603c", "role": "THE CHRYSANTHEMUM SPIRIT", "title": "秋庭守序", "symbol": "層瓣金菊", "tagline": "「季節更替時，仍能安然站立便是一種力量。」", "intro": "九月的菊花花精，守望著秋日庭園。她不追逐最熱鬧的季節，反而喜歡在清風裡整理枝葉，讓每一朵花都以自己的節奏盛開。", "story": "秋庭的花期總比別處晚一些，蒼岑便留下來陪伴最後一批花。她記錄天色、風向與露水，讓庭園在季節交替時仍井然有序。她相信從容不是停滯，而是理解何時盛放、何時休息。", "notes": "花瓣細長而層層舒展。她喜歡清晨的薄霧，也擅長整理散亂的花圃。", "image": "assets/images/characters/character-09.svg", "portrait": "assets/images/characters/character-09.svg", "flowerMark": "assets/images/flowers/flower-09.svg", "cardBack": "assets/images/card-back.svg"},
    {"id": 10, "name": "琉璃", "month": "十月", "identity": "十月花精", "flower": "木芙蓉", "en": "HIBISCUS MUTABILIS", "season": "晚秋", "language": "變化・柔韌", "personality": "自由、感性", "color": "#c58d9c", "deep": "#764b61", "role": "THE HIBISCUS SPIRIT", "title": "晚照三色", "symbol": "柔瓣芙蓉", "tagline": "「今日的顏色不同，也仍然是完整的自己。」", "intro": "十月的木芙蓉花精，隨晚秋光線變換衣色。她自由而敏感，從不害怕改變，並教會旅人接納不同時刻的自己。", "story": "木芙蓉的花色會隨著開花時間呈現變化，琉璃便把每一種色彩收進透明花瓶。她走過秋日水岸，提醒人們不必永遠維持同一種模樣，變化也能成為生命的美。", "notes": "以柔和重瓣和漸層花色為意象。她收藏不同時刻的花影，並將它們拼成一冊季節畫譜。", "image": "assets/images/characters/character-10.svg", "portrait": "assets/images/characters/character-10.svg", "flowerMark": "assets/images/flowers/flower-10.svg", "cardBack": "assets/images/card-back.svg"},
    {"id": 11, "name": "金盞", "month": "十一月", "identity": "十一月花精", "flower": "山茶花", "en": "CAMELLIA", "season": "初冬", "language": "含蓄・堅貞", "personality": "熱心、專注", "color": "#b96f79", "deep": "#713b49", "role": "THE CAMELLIA SPIRIT", "title": "霜庭藏色", "symbol": "厚瓣山茶", "tagline": "「不喧嘩的盛開，也有自己的光彩。」", "intro": "十一月的山茶花精，在初冬庭院中靜靜盛開。她專注而熱心，懂得把溫柔藏在細節裡，讓每一次照料都成為長久的承諾。", "story": "初冬的庭園逐漸安靜，金盞卻仍每日整理花徑。山茶花在冷意中展開厚實花瓣，她便將這份安定送給仍在等待的人。她不追求耀眼，只希望每一份心意都能被妥善保存。", "notes": "花瓣飽滿、層次緊密，適合以胭脂紅與墨綠呈現。她喜歡修復舊花器，讓每段往事都能有新的容身之處。", "image": "assets/images/characters/character-11.svg", "portrait": "assets/images/characters/character-11.svg", "flowerMark": "assets/images/flowers/flower-11.svg", "cardBack": "assets/images/card-back.svg"},
    {"id": 12, "name": "無音", "month": "十二月", "identity": "十二月花精", "flower": "水仙", "en": "NARCISSUS", "season": "隆冬", "language": "清雅・迎新", "personality": "安靜、敏感", "color": "#d8d6a7", "deep": "#78794d", "role": "THE NARCISSUS SPIRIT", "title": "凌波迎歲", "symbol": "水盞金心", "tagline": "「在最靜的時節，也能為新年留一盞光。」", "intro": "十二月的水仙花精，居於清水與寒冬之間。她安靜而敏銳，總在歲末替人整理未完成的心願，並把希望放在來年的第一道晨光裡。", "story": "冬日的水面映著微光，無音在水盞旁守候。她將一年中未能完成的願望寫成小小的花籤，等到新年時再交還給每一個願意重新開始的人。", "notes": "以六瓣花冠與金色副冠作為識別。她珍藏一只白瓷水盞，常在歲末替花籤換上新的絲線。", "image": "assets/images/characters/character-12.svg", "portrait": "assets/images/characters/character-12.svg", "flowerMark": "assets/images/flowers/flower-12.svg", "cardBack": "assets/images/card-back.svg"},
  ];


  // ---- card.js ----

  // 建立單張月令花精卡片。正面是花精檔案，背面是對應月份的植物紋章。
  function createCard(character, backImage, onActivate) {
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


  // ---- character.js ----

  // 負責將月令花精資料同步填入立繪、月份、花語與故事內容。
  function initCharacterPanel(characters) {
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


  // ---- intro.js ----

  // 控制全螢幕主視覺淡出。整個畫面皆可點擊，也支援 Enter／空白鍵進入。
  function initIntro({ onEnter }) {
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


  // ---- cursor.js ----

  // 桌面游標花瓣尾跡。依月份主題使用柔粉、杏白、淡金與葉綠色，不再使用星光或氣泡。
  function initCursor() {
    const layer = document.querySelector('#cursorLayer');
    if (!layer || !window.matchMedia('(hover: hover) and (pointer: fine)').matches) return;
    const maxParticles = 54;
    const palette = ['#e9b5b4', '#f0d8c0', '#e1c78b', '#e9cbd3', '#c4d0ad'];
    let lastX = 0, lastY = 0, lastTime = 0, particleCount = 0;

    window.addEventListener('pointermove', (event) => {
      const now = performance.now();
      if (now - lastTime < 18) return;
      const dx = event.clientX - lastX, dy = event.clientY - lastY;
      if (Math.hypot(dx, dy) < 3.2) return;
      lastX = event.clientX; lastY = event.clientY; lastTime = now;

      const petal = document.createElement('span');
      const isBlossom = particleCount % 8 === 4;
      const size = isBlossom ? 9 + Math.random() * 5 : 7 + Math.random() * 8;
      const life = 1050 + Math.random() * 700;
      petal.className = `cursor-petal${isBlossom ? ' cursor-petal--blossom' : ''}`;
      petal.style.left = `${event.clientX}px`;
      petal.style.top = `${event.clientY}px`;
      petal.style.setProperty('--petal-size', `${size}px`);
      petal.style.setProperty('--petal-life', `${life}ms`);
      petal.style.setProperty('--petal-color', palette[Math.floor(Math.random() * palette.length)]);
      petal.style.setProperty('--petal-rotate', `${Math.random() * 360}deg`);
      petal.style.setProperty('--petal-drift', `${(Math.random() - .5) * 54}px`);
      petal.style.setProperty('--petal-rise', `${18 + Math.random() * 38}px`);
      layer.appendChild(petal);
      particleCount += 1;
      while (layer.childElementCount > maxParticles) layer.firstElementChild?.remove();
      petal.addEventListener('animationend', () => petal.remove(), { once: true });
    }, { passive: true });
  }


  // ---- petals.js ----

  // 背景中的少量自然飄落花瓣，與游標尾跡分開，避免干擾卡片互動。
  function initPetals() {
    const layer = document.querySelector('#ambientPetals');
    if (!layer) return;
    const palette = ['#e3b6b3', '#e9d4b8', '#d4c28c', '#d2a9b6', '#b8c5a6'];
    const count = window.matchMedia('(max-width: 760px)').matches ? 10 : 18;
    for (let i = 0; i < count; i += 1) {
      const petal = document.createElement('span');
      petal.className = 'ambient-petal';
      petal.style.left = `${Math.random() * 100}%`;
      petal.style.setProperty('--petal-size', `${7 + Math.random() * 11}px`);
      petal.style.setProperty('--petal-duration', `${17 + Math.random() * 24}s`);
      petal.style.setProperty('--petal-delay', `${-Math.random() * 30}s`);
      petal.style.setProperty('--petal-color', palette[i % palette.length]);
      petal.style.setProperty('--petal-sway', `${-45 + Math.random() * 90}px`);
      layer.appendChild(petal);
    }
  }


  // ---- carousel.js ----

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

  function initCarousel() {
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


  // ---- app.js ----

  // 網站入口：集中初始化各功能模組，避免功能彼此混在一起。
  const carousel = initCarousel();
  initIntro({ onEnter: () => carousel.enable() });
  initCursor();
  initPetals();


})();
