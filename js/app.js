import { createAudioEngine } from './audio.js';
import { createCinema2D } from './cinema2d.js';
import { createInteractiveRelic3D } from './relic3d.js';

// === 1. Personalization Config (URL params) ===
const q = new URLSearchParams(location.search);
const h = new URLSearchParams(location.hash.replace(/^#/, ''));
const CONFIG = {
  name: h.get('name') || q.get('name') || '你的名字',
  msg:  h.get('msg')  || q.get('msg')  || '明年也一起看吧',
  snapT: q.has('snap') ? parseFloat(q.get('snap')) : null
};

const elName = document.getElementById('t-name');
const elYear = document.getElementById('t-year');
const elMsg  = document.getElementById('t-msg');
const elCode = document.getElementById('code-hud');
const elSplash = document.getElementById('splash');
const elSplashTitle = document.getElementById('splashTitle');
const elHud = document.getElementById('hud');
const elRelicTip = document.getElementById('relic-tip');
const elWishToast = document.getElementById('wish-toast');
const btnToggle3D = document.getElementById('btnToggle3D');

function syncTexts() {
  elName.textContent = CONFIG.name === '你的名字' ? '致 你的名字' : `致 ${CONFIG.name}`;
  elMsg.textContent = CONFIG.msg;
  if (CONFIG.name && CONFIG.name !== '你的名字') {
    document.title = `送给 ${CONFIG.name} 的星穹破维 · 2027`;
    elSplashTitle.textContent = `致 ${CONFIG.name} · 破维 2027`;
  } else {
    document.title = '星穹破维 · 2027 跨年';
    elSplashTitle.textContent = '星穹破维 · 2027';
  }
}
syncTexts();

// === 2. Initialize Audio, 2D Cinema Engine & 3D Interactive Relic ===
const audio = createAudioEngine();
const cinemaCanvas = document.getElementById('cinema');
const cinema = createCinema2D(cinemaCanvas, audio);

const WISHES = [
  '✦ 愿 2027 所念皆星河，所行皆坦途 ✦',
  '✦ 岁岁常欢愉，万事皆胜意 ✦',
  '✦ 烟火向星辰，所愿皆成真 ✦',
  '✦ 新岁平安喜乐，长伴良辰美景 ✦'
];
let wishIdx = 0, toastTimer = null;

const relic3d = createInteractiveRelic3D(document.getElementById('stage3d'), (cx, cy) => {
  // Clicking the 3D Relic fires twin celebratory fireworks in the live night sky + shows New Year wish!
  const w = window.innerWidth, ht = window.innerHeight;
  cinema.launchRocket(w * (0.22 + Math.random() * 0.2), ht * (0.14 + Math.random() * 0.14), false, true);
  cinema.launchRocket(w * (0.58 + Math.random() * 0.2), ht * (0.14 + Math.random() * 0.14), false, true);
  elWishToast.textContent = `${CONFIG.name === '你的名字' ? '' : CONFIG.name + ' · '}${WISHES[wishIdx++ % WISHES.length]}`;
  elWishToast.classList.add('show');
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => elWishToast.classList.remove('show'), 3600);
});

// === 3. Live Cyber-Code Typewriter for Act I (0 - 8.5s) ===
const CODE_FULL =
`// 2026.12.31 23:59:52 :: INIT_STARRY_REALM
const recipient = "${CONFIG.name}";
function breakDimension(pixelWorld) {
  const pulse = Math.sin(midnight * Math.PI);
  return reality.materialize(waterTown, 2027);
}`;

let started = CONFIG.snapT !== null;
let showT = CONFIG.snapT !== null ? CONFIG.snapT : 0;
let manual3D = false;

function setRelicMode(on) {
  relic3d.setActive(on);
  elRelicTip.classList.toggle('show', on);
  btnToggle3D.textContent = on ? '🌌 隐藏 3D 星仪' : '💎 3D 互动星仪';
}

function updateStoryOverlays(t) {
  // Act I Cyber Code
  if (t < 8.5) {
    elCode.classList.add('show');
    const chars = Math.floor(Math.min(CODE_FULL.length, t * 28));
    elCode.textContent = CODE_FULL.slice(0, chars) + (Math.floor(t * 3) % 2 === 0 ? '_' : ' ');
  } else {
    elCode.classList.remove('show');
  }

  // Cinematic Titles Choreographed across the 3 Wallpaper Angles (ZERO creature/moon overlap!)
  const titlesEl = document.getElementById('titles');
  if (t >= 14.5 && t < 19.5) {
    // Low-Angle Phoenix plate: place blazing "2027" in the spacious lower-right dark sky below the phoenix wing!
    titlesEl.style.top = '48%';
    titlesEl.style.left = '60%';
  } else {
    titlesEl.style.top = '10%';
    titlesEl.style.left = '50%';
  }
  const showName = (t >= 9.6 && t < 14.3) || (t >= 21.0 && t < 24.4);
  const showYear = (t >= 14.7 && t < 19.3) || (t >= 21.4 && t < 24.4);
  const showMsg  = (t >= 19.9 && t < 24.4);

  elName.classList.toggle('show', showName);
  elYear.classList.toggle('show', showYear);
  elMsg.classList.toggle('show', showMsg);

  // At 24.6s, seamlessly unveil the Interactive 3D Relic!
  if (!manual3D && t >= 24.6 && !relic3d.isActive()) {
    setRelicMode(true);
  }
}

// === 4. Controls & Share Modal ===
async function startJourney() {
  elSplash.classList.add('hide');
  elHud.classList.add('show');
  started = true;
  manual3D = false;
  showT = 0;
  setRelicMode(false);
  cinema.resetShow(0);
  audio.resetCues(0);
  await audio.unlockAndLoad();
  audio.startShowMusic(0);
}

document.getElementById('btnStart').addEventListener('click', startJourney);
document.getElementById('btnReplay').addEventListener('click', startJourney);

btnToggle3D.addEventListener('click', () => {
  manual3D = true;
  if (!relic3d.isActive() && showT < 24.6) showT = 25.0;
  setRelicMode(!relic3d.isActive());
});

document.getElementById('btnFw').addEventListener('click', () => {
  cinema.launchRocket(undefined, undefined, showT < 8.5, true);
});

cinemaCanvas.addEventListener('click', e => {
  if (!started) return;
  cinema.launchRocket(e.clientX, Math.min(e.clientY, window.innerHeight * 0.56), showT < 8.5, true);
});

document.getElementById('btnSound').addEventListener('click', async e => {
  const next = !audio.isSoundOn();
  audio.setSoundOn(next);
  e.target.textContent = next ? '🔊 音乐开' : '🔇 已静音';
  if (next) { await audio.unlockAndLoad(); audio.startShowMusic(showT); }
});

// Customization & WeChat-safe Copy Share Link
const modal = document.getElementById('modal');
const inpName = document.getElementById('inpName');
const inpMsg  = document.getElementById('inpMsg');
const copyTip = document.getElementById('copy-tip');

function openModal() {
  inpName.value = CONFIG.name; inpMsg.value = CONFIG.msg; copyTip.textContent = '';
  modal.classList.add('open');
}
document.getElementById('btnCustom').addEventListener('click', openModal);
document.getElementById('btnSplashCustom').addEventListener('click', openModal);
document.getElementById('btnCancel').addEventListener('click', () => modal.classList.remove('open'));

document.getElementById('btnCopy').addEventListener('click', async () => {
  const nm = (inpName.value || '').trim() || '你的名字';
  const ms = (inpMsg.value || '').trim() || '明年也一起看吧';
  const base = location.origin && location.origin !== 'null'
    ? (location.origin + location.pathname) : location.href.split(/[?#]/)[0];
  const url = `${base}?name=${encodeURIComponent(nm)}&msg=${encodeURIComponent(ms)}`;
  try {
    if (navigator.clipboard && navigator.clipboard.writeText) {
      await navigator.clipboard.writeText(url);
      copyTip.textContent = '✓ 已复制专属链接，直接发给微信好友即可！';
      return;
    }
  } catch (e) {}
  try {
    const ta = document.createElement('textarea');
    ta.value = url; ta.style.position = 'fixed'; ta.style.opacity = '0';
    document.body.appendChild(ta); ta.select();
    const ok = document.execCommand('copy');
    document.body.removeChild(ta);
    copyTip.textContent = ok ? '✓ 已复制专属链接，直接发给微信好友即可！' : ('请复制：' + url);
  } catch (e) {
    prompt('请复制下方专属链接：', url);
  }
});

document.getElementById('btnApply').addEventListener('click', () => {
  CONFIG.name = (inpName.value || '').trim() || '你的名字';
  CONFIG.msg  = (inpMsg.value || '').trim() || '明年也一起看吧';
  syncTexts();
  try {
    if (history.replaceState && location.protocol.startsWith('http')) {
      history.replaceState(null, '', `?name=${encodeURIComponent(CONFIG.name)}&msg=${encodeURIComponent(CONFIG.msg)}`);
    }
  } catch (e) {}
  modal.classList.remove('open');
});

// === 5. Main 60 FPS Render Loop (plus static snapshot mode for verification) ===
if (CONFIG.snapT !== null) {
  elSplash.classList.add('hide');
  elHud.classList.add('show');
  updateStoryOverlays(showT);
  setTimeout(() => {
    cinema.seedSnapshotBursts(showT);
  }, 450);
}

let lastMs = performance.now();
function loop(nowMs) {
  requestAnimationFrame(loop);
  const dt = Math.min((nowMs - lastMs) / 1000, 0.05);
  lastMs = nowMs;
  if (started && CONFIG.snapT === null) {
    showT += dt;
    audio.updateCues(showT);
    updateStoryOverlays(showT);
  }
  cinema.render(showT, dt, relic3d.isActive(), started && CONFIG.snapT === null);
  relic3d.render(showT, dt);
}
requestAnimationFrame(loop);
