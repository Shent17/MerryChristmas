/**
 * Main UI & Interactive Greeting Card Controller
 */
(function () {
  'use strict';

  const DEFAULT_GREETING = {
    to: '亲爱的三金',
    from: '你的申大宝',
    msg:
      '愿漫天星雪落满你的窗台，带走这一年的疲惫与尘埃。\n' +
      '愿你被温暖与好运包围，眼里有星辰，心中有热爱，\n' +
      '很幸运能遇见你，愿你在即将到来的新岁里，万事胜意，喜乐常安！'
  };

  const FORTUNES = [
    '✨【上上签 · 星运加满】2027年你的所有心愿都会像圣诞星光一样如期点亮！',
    '🎁【惊喜签 · 好运降临】近期将会收到一份意想不到的好消息或温暖小惊喜。',
    '❄️【治愈签 · 顺遂安康】冬日虽寒，但你身边总有热茶、好梦和懂你的人相伴。',
    '🌟【闪耀签 · 梦想成真】坚持的每一件小事，正在悄悄汇聚成令人惊艳的光芒。',
    '🔔【欢聚签 · 友情长青】最好的圣诞礼物不是铃铛和鹿车，而是始终在身旁的好友。',
    '🍀【锦鲤签 · 财运滚滚】新的一年钱包鼓鼓、烦恼清空，吃喝不胖、快乐加倍！',
    '🦌【奇遇签 · 浪漫满格】驯鹿正在派送专属浪漫，记得抬头看看属于你的那片星空。',
    '🕯️【暖阳签 · 岁月温柔】愿你永远保有孩子般的好奇与热爱，被世界温柔以待。',
    '🎆【高光签 · 乘风破浪】接下来的一年，你将迎来属于自己的高光时刻，所向披靡！',
    '🍪【甜蜜签 · 糖分超标】姜饼人和热可可已就位，你的生活即将甜度飙升！'
  ];

  // DOM References
  const canvas = document.getElementById('scene-canvas');
  const introOverlay = document.getElementById('intro-overlay');
  const btnIgnite = document.getElementById('btn-ignite');

  const topHud = document.getElementById('top-hud');
  const controlDock = document.getElementById('control-dock');
  const interactionGuide = document.getElementById('interaction-guide');
  const toastEl = document.getElementById('toast');

  const introRecipient = document.getElementById('intro-recipient');
  const hudRecipient = document.getElementById('hud-recipient');
  const cardRecipient = document.getElementById('card-recipient');
  const cardMessage = document.getElementById('card-message');
  const cardSender = document.getElementById('card-sender');

  const btnMusic = document.getElementById('btn-music');
  const musicIcon = document.getElementById('music-icon');
  const musicLabel = document.getElementById('music-label');
  const btnCustomize = document.getElementById('btn-customize');

  const btnOpenCard = document.getElementById('btn-open-card');
  const btnOpenGallery = document.getElementById('btn-open-gallery');
  const btnMorph = document.getElementById('btn-morph');
  const morphIcon = document.getElementById('morph-icon');
  const morphLabel = document.getElementById('morph-label');
  const btnTheme = document.getElementById('btn-theme');
  const themeLabel = document.getElementById('theme-label');
  const btnFireworks = document.getElementById('btn-fireworks');
  const btnSnow = document.getElementById('btn-snow');
  const snowLabel = document.getElementById('snow-label');

  // Card Modal
  const cardModal = document.getElementById('card-modal');
  const holoCard = document.getElementById('holo-card');
  const btnCloseCard = document.getElementById('btn-close-card');
  const btnDrawFortune = document.getElementById('btn-draw-fortune');
  const fortuneText = document.getElementById('fortune-text');

  // Customize Modal
  const customModal = document.getElementById('custom-modal');
  const btnCloseCustom = document.getElementById('btn-close-custom');
  const customForm = document.getElementById('custom-form');
  const inputTo = document.getElementById('input-to');
  const inputFrom = document.getElementById('input-from');
  const inputMsg = document.getElementById('input-msg');
  const btnCopyLink = document.getElementById('btn-copy-link');

  // State
  let greeting = loadGreeting();
  let lastFortuneIndex = -1;
  let toastTimer = null;

  // Engines
  const audio = new window.ChristmasAudioEngine();
  const photoWall = new window.ChristmasPhotoWall({
    audio,
    onToast: (msg) => showToast(msg)
  });
  const scene = new window.ChristmasScene(canvas, {
    onFireworkExplode: () => {
      audio.playFireworkPop();
    },
    onStarClicked: (theme) => {
      audio.playStarChime();
      themeLabel.textContent = theme.name;
      showToast(`⭐ 星光变幻 · 已切换「${theme.name}」主题`);
    },
    onTreePulse: () => {
      audio.playStarChime();
    },
    onModeChanged: (mode) => {
      audio.playStarChime();
      morphIcon.textContent = mode.icon;
      morphLabel.textContent = mode.label;
      showToast(`${mode.icon} 粒子形态已切换：${mode.label}`);
    }
  });

  // Apply initial greeting text
  renderGreeting();

  /* ========================
     Greeting Persistence
     ======================== */
  function loadGreeting() {
    const params = new URLSearchParams(window.location.search);
    const urlTo = params.get('to');
    const urlFrom = params.get('from');
    const urlMsg = params.get('msg');

    if (urlTo || urlFrom || urlMsg) {
      return {
        to: (urlTo || DEFAULT_GREETING.to).trim(),
        from: (urlFrom || DEFAULT_GREETING.from).trim(),
        msg: (urlMsg || DEFAULT_GREETING.msg).trim()
      };
    }

    try {
      const saved = localStorage.getItem('christmas_card_greeting_v1');
      if (saved) {
        const parsed = JSON.parse(saved);
        return {
          to: parsed.to || DEFAULT_GREETING.to,
          from: parsed.from || DEFAULT_GREETING.from,
          msg: parsed.msg || DEFAULT_GREETING.msg
        };
      }
    } catch (_) {
      // Ignore storage errors on restricted file:// contexts
    }
    return { ...DEFAULT_GREETING };
  }

  function saveGreeting(next) {
    greeting = next;
    renderGreeting();
    try {
      localStorage.setItem('christmas_card_greeting_v1', JSON.stringify(greeting));
    } catch (_) {
      // Ignore storage errors
    }
  }

  function renderGreeting() {
    introRecipient.textContent = greeting.to;
    hudRecipient.textContent = greeting.to;
    cardRecipient.textContent = greeting.to;
    cardMessage.textContent = greeting.msg;
    cardSender.textContent = greeting.from;
    document.title = `Merry Christmas ✨ 送给 ${greeting.to} 的圣诞星光贺卡`;
  }

  function buildShareUrl() {
    const url = new URL(window.location.href);
    url.searchParams.set('to', inputTo.value.trim() || DEFAULT_GREETING.to);
    url.searchParams.set('from', inputFrom.value.trim() || DEFAULT_GREETING.from);
    url.searchParams.set('msg', inputMsg.value.trim() || DEFAULT_GREETING.msg);
    return url.toString();
  }

  /* ========================
     Toast Helper
     ======================== */
  function showToast(text) {
    toastEl.textContent = text;
    toastEl.classList.add('is-visible');
    if (toastTimer) clearTimeout(toastTimer);
    toastTimer = setTimeout(() => {
      toastEl.classList.remove('is-visible');
    }, 2600);
  }

  function updateMusicUI(playing) {
    musicIcon.textContent = playing ? '🎵' : '🔇';
    musicLabel.textContent = playing ? '播放中' : '八音盒';
    btnMusic.classList.toggle('is-active', playing);
    btnMusic.setAttribute('aria-pressed', String(playing));
  }

  /* ========================
     Opening Ceremony Ignite
     ======================== */
  btnIgnite.addEventListener('click', () => {
    introOverlay.classList.add('is-hidden');
    audio.playIgniteChord();
    setTimeout(() => {
      audio.startMusic();
      updateMusicUI(true);
    }, 450);

    scene.ignite();

    setTimeout(() => {
      topHud.classList.remove('hidden-ui');
      controlDock.classList.remove('hidden-ui');
      interactionGuide.classList.remove('hidden-ui');
    }, 550);

    // Gently fade out guide after 11 seconds so view stays unobstructed
    setTimeout(() => {
      interactionGuide.classList.add('hidden-ui');
    }, 11500);
  });

  /* ========================
     Top HUD & Dock Controls
     ======================== */
  btnMusic.addEventListener('click', () => {
    const playing = audio.toggleMusic();
    updateMusicUI(playing);
    showToast(playing ? '🎵 圣诞八音盒已开启' : '🔇 音乐已暂停');
  });

  btnMorph.addEventListener('click', () => {
    audio.playStarChime();
    const mode = scene.cycleMode();
    morphIcon.textContent = mode.icon;
    morphLabel.textContent = mode.label;
    showToast(`${mode.icon} 已切换为「${mode.label}」形态`);
  });

  btnTheme.addEventListener('click', () => {
    audio.playStarChime();
    const theme = scene.cycleTheme();
    themeLabel.textContent = theme.name;
    showToast(`🎨 星光主题：${theme.name}`);
  });

  btnFireworks.addEventListener('click', () => {
    audio.init();
    scene.launchFireworkShow();
    showToast('🎆 圣诞星夜烟花秀开始！');
  });

  btnSnow.addEventListener('click', () => {
    const isBlizzard = scene.toggleSnow();
    snowLabel.textContent = isBlizzard ? '暴雪纷飞' : '漫天飞雪';
    showToast(isBlizzard ? '❄️ 已切换为暴雪纷飞模式' : '❄️ 已恢复温柔漫天飞雪');
  });

  /* ========================
     3D Holographic Card Modal
     ======================== */
  function openCardModal() {
    audio.playCardOpen();
    cardModal.classList.add('is-open');
    cardModal.setAttribute('aria-hidden', 'false');
  }

  function closeCardModal() {
    cardModal.classList.remove('is-open');
    cardModal.setAttribute('aria-hidden', 'true');
    resetCardTilt();
  }

  function resetCardTilt() {
    holoCard.style.setProperty('--rx', '0deg');
    holoCard.style.setProperty('--ry', '0deg');
    holoCard.style.setProperty('--mx', '50%');
    holoCard.style.setProperty('--my', '50%');
  }

  btnOpenCard.addEventListener('click', openCardModal);
  btnOpenGallery.addEventListener('click', () => photoWall.open());
  btnCloseCard.addEventListener('click', closeCardModal);

  cardModal.addEventListener('click', (e) => {
    if (e.target === cardModal) closeCardModal();
  });

  // 3D Mouse Tilt + Foil Sheen Tracking on Greeting Card
  holoCard.addEventListener('mousemove', (e) => {
    const rect = holoCard.getBoundingClientRect();
    const px = (e.clientX - rect.left) / rect.width;
    const py = (e.clientY - rect.top) / rect.height;
    const ry = (px - 0.5) * 16; // -8deg to +8deg
    const rx = (0.5 - py) * 14; // -7deg to +7deg

    holoCard.style.setProperty('--rx', `${rx.toFixed(2)}deg`);
    holoCard.style.setProperty('--ry', `${ry.toFixed(2)}deg`);
    holoCard.style.setProperty('--mx', `${(px * 100).toFixed(1)}%`);
    holoCard.style.setProperty('--my', `${(py * 100).toFixed(1)}%`);
  });

  holoCard.addEventListener('mouseleave', resetCardTilt);

  // Christmas Fortune Draw
  btnDrawFortune.addEventListener('click', () => {
    audio.playStarChime();
    let idx;
    do {
      idx = Math.floor(Math.random() * FORTUNES.length);
    } while (idx === lastFortuneIndex && FORTUNES.length > 1);
    lastFortuneIndex = idx;

    fortuneText.classList.add('is-flipping');
    setTimeout(() => {
      fortuneText.textContent = FORTUNES[idx];
      fortuneText.classList.remove('is-flipping');
    }, 180);
  });

  /* ========================
     Customize Modal
     ======================== */
  function openCustomModal() {
    inputTo.value = greeting.to;
    inputFrom.value = greeting.from;
    inputMsg.value = greeting.msg;
    customModal.classList.add('is-open');
    customModal.setAttribute('aria-hidden', 'false');
  }

  function closeCustomModal() {
    customModal.classList.remove('is-open');
    customModal.setAttribute('aria-hidden', 'true');
  }

  btnCustomize.addEventListener('click', openCustomModal);
  btnCloseCustom.addEventListener('click', closeCustomModal);
  customModal.addEventListener('click', (e) => {
    if (e.target === customModal) closeCustomModal();
  });

  customForm.addEventListener('submit', (e) => {
    e.preventDefault();
    saveGreeting({
      to: inputTo.value.trim() || DEFAULT_GREETING.to,
      from: inputFrom.value.trim() || DEFAULT_GREETING.from,
      msg: inputMsg.value.trim() || DEFAULT_GREETING.msg
    });
    closeCustomModal();
    showToast('✨ 专属祝福已更新，快拆开贺卡看看吧！');
  });

  btnCopyLink.addEventListener('click', async () => {
    const shareUrl = buildShareUrl();
    saveGreeting({
      to: inputTo.value.trim() || DEFAULT_GREETING.to,
      from: inputFrom.value.trim() || DEFAULT_GREETING.from,
      msg: inputMsg.value.trim() || DEFAULT_GREETING.msg
    });

    try {
      await navigator.clipboard.writeText(shareUrl);
      showToast('🔗 专属贺卡链接已复制！');
    } catch (_) {
      // Fallback for non-HTTPS / file://
      window.prompt('复制下方链接发送给朋友：', shareUrl);
    }
  });

  // Keyboard shortcuts
  window.addEventListener('keydown', (e) => {
    if (e.key === 'Escape') {
      closeCardModal();
      closeCustomModal();
    }
  });
})();
