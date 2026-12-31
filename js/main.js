import * as THREE from 'three';
import { EffectComposer } from 'three/addons/postprocessing/EffectComposer.js';
import { RenderPass } from 'three/addons/postprocessing/RenderPass.js';
import { UnrealBloomPass } from 'three/addons/postprocessing/UnrealBloomPass.js';
import { OutputPass } from 'three/addons/postprocessing/OutputPass.js';
import { buildWorld, getWalkablePos, getZoneInfo, ZONE_PRESETS } from './world.js';
import { buildCreaturesAndFX } from './creatures_fx.js';

// === 1. URL Personalization Config ===
const q = new URLSearchParams(location.search);
const h = new URLSearchParams(location.hash.replace(/^#/, ''));
const CONFIG = {
  name: h.get('name') || q.get('name') || '你的名字',
  msg:  h.get('msg')  || q.get('msg')  || '明年也一起看吧',
  presetZone: q.has('zone') ? parseInt(q.get('zone'), 10) : null
};

function updatePersonalUI() {
  if (CONFIG.name && CONFIG.name !== '你的名字') {
    document.title = `送给 ${CONFIG.name} 的星穹浮城 · 2027`;
    const st = document.getElementById('splashTitle');
    if (st) st.textContent = `致 ${CONFIG.name} · 星穹浮城 2027`;
  }
}
updatePersonalUI();

// === 2. Renderer + ACES Filmic + UnrealBloom (with WeChat WebView safe fallback) ===
const renderer = new THREE.WebGLRenderer({ antialias: true, powerPreference: 'high-performance', preserveDrawingBuffer: true });
renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
renderer.setSize(window.innerWidth, window.innerHeight);
renderer.toneMapping = THREE.ACESFilmicToneMapping;
renderer.toneMappingExposure = 1.12;
document.body.appendChild(renderer.domElement);

const scene = new THREE.Scene();
const camera = new THREE.PerspectiveCamera(58, window.innerWidth / window.innerHeight, 0.2, 420);

let composer = null;
try {
  composer = new EffectComposer(renderer);
  composer.addPass(new RenderPass(scene, camera));
  const bloomPass = new UnrealBloomPass(
    new THREE.Vector2(window.innerWidth, window.innerHeight),
    0.62, 0.55, 0.72
  );
  composer.addPass(bloomPass);
  composer.addPass(new OutputPass());
} catch (e) {
  composer = null;
}

window.addEventListener('resize', () => {
  camera.aspect = window.innerWidth / window.innerHeight;
  camera.updateProjectionMatrix();
  renderer.setSize(window.innerWidth, window.innerHeight);
  if (composer) composer.setSize(window.innerWidth, window.innerHeight);
});

// === 3. Real Studio Audio Engine (Orchestral BGM + Real Fireworks MP3s) ===
let audioCtx = null, masterGain = null, soundOn = false, audioLoaded = false;
const sfxBufs = {};
let bgmSource = null, bgmIndex = 0;

async function initAudio() {
  if (!audioCtx) {
    const AC = window.AudioContext || window.webkitAudioContext;
    if (!AC) return;
    audioCtx = new AC();
    masterGain = audioCtx.createGain();
    masterGain.gain.value = 0.85;
    masterGain.connect(audioCtx.destination);
  }
  if (audioCtx.state === 'suspended') await audioCtx.resume();
  soundOn = true;
  document.getElementById('btnAudio').textContent = '🔊 音乐已开';
  if (!audioLoaded) {
    audioLoaded = true;
    const files = {
      bgm1: './audio/bgm_p1.mp3', bgm2: './audio/bgm_p2.mp3',
      boom: './audio/fw_boom.mp3', bursts: './audio/fw_bursts.mp3',
      whistle: './audio/fw_whistle.mp3', multi: './audio/fw_multi.mp3'
    };
    await Promise.all(Object.entries(files).map(async ([k, url]) => {
      try {
        const res = await fetch(url);
        const ab = await res.arrayBuffer();
        sfxBufs[k] = await audioCtx.decodeAudioData(ab);
      } catch (e) {}
    }));
    playNextBGM();
  } else if (!bgmSource) {
    playNextBGM();
  }
}

function playNextBGM() {
  if (!soundOn || !audioCtx) return;
  const key = bgmIndex % 2 === 0 ? 'bgm1' : 'bgm2';
  bgmIndex++;
  if (!sfxBufs[key]) return;
  const src = audioCtx.createBufferSource();
  src.buffer = sfxBufs[key];
  const g = audioCtx.createGain();
  g.gain.setValueAtTime(0.01, audioCtx.currentTime);
  g.gain.linearRampToValueAtTime(0.58, audioCtx.currentTime + 1.2);
  src.connect(g); g.connect(masterGain);
  src.onended = () => { if (bgmSource === src) { bgmSource = null; playNextBGM(); } };
  src.start();
  bgmSource = src;
}

function playSfx(name, vol = 0.45) {
  if (!soundOn || !audioCtx || !sfxBufs[name]) return;
  const src = audioCtx.createBufferSource();
  src.buffer = sfxBufs[name];
  src.playbackRate.value = 0.92 + Math.random() * 0.16;
  const g = audioCtx.createGain(); g.gain.value = vol;
  src.connect(g); g.connect(masterGain);
  src.start();
}

// === 4. Build World & Interactive Creatures/FX ===
const world = buildWorld(scene);
const fx = buildCreaturesAndFX(scene, CONFIG, playSfx);

// === 5. Free-Walk Player Controller (WASD + Drag Look + Mobile Joystick + Auto-Tour) ===
const player = { x: 0, y: 0.9, z: 36, yaw: 0, pitch: 0.08, eyeH: 1.75 };
let autoWalk = false, autoT = 0;

function teleportToZone(idx) {
  const z = ZONE_PRESETS[idx] || ZONE_PRESETS[0];
  player.x = z.pos[0]; player.y = z.pos[1]; player.z = z.pos[2];
  player.yaw = z.yaw; player.pitch = z.pitch;
  autoWalk = false;
  document.getElementById('btnAutoWalk').textContent = '🚶 自动漫游';
  updateZoneUI();
}

const keys = {};
window.addEventListener('keydown', e => {
  if (document.getElementById('modal').classList.contains('open')) return;
  keys[e.code] = true;
  if (['KeyW','KeyA','KeyS','KeyD','ArrowUp','ArrowDown','ArrowLeft','ArrowRight'].includes(e.code)) {
    autoWalk = false;
    document.getElementById('btnAutoWalk').textContent = '🚶 自动漫游';
  }
  if (e.code === 'Space') {
    e.preventDefault();
    fireInFront();
  }
  if (e.code === 'KeyE') {
    spawnLanternInFront();
  }
});
window.addEventListener('keyup', e => { keys[e.code] = false; });

function fireInFront() {
  const fxX = player.x - Math.sin(player.yaw) * 48 + (Math.random() - 0.5) * 18;
  const fxZ = player.z - Math.cos(player.yaw) * 48 + (Math.random() - 0.5) * 14;
  playSfx('whistle', 0.28);
  fx.launchFirework(fxX, 34 + Math.random() * 16, fxZ, true);
}
function spawnLanternInFront() {
  const lx = player.x - Math.sin(player.yaw) * 3.5;
  const lz = player.z - Math.cos(player.yaw) * 3.5;
  fx.spawnWishingLantern(lx, player.y + 0.5, lz);
}

// Mouse / Touch Drag Camera Look
let dragging = false, lastX = 0, lastY = 0;
renderer.domElement.addEventListener('pointerdown', e => {
  dragging = true; lastX = e.clientX; lastY = e.clientY;
});
window.addEventListener('pointermove', e => {
  if (!dragging) return;
  const dx = e.clientX - lastX, dy = e.clientY - lastY;
  lastX = e.clientX; lastY = e.clientY;
  player.yaw -= dx * 0.0042;
  player.pitch = Math.max(-0.55, Math.min(0.85, player.pitch - dy * 0.0036));
});
window.addEventListener('pointerup', () => { dragging = false; });

// Mobile Virtual Joystick
const joyWrap = document.getElementById('joy-wrap');
const joyKnob = document.getElementById('joy-knob');
let joyActive = false, joyVec = { x: 0, y: 0 };
joyWrap.addEventListener('pointerdown', e => {
  e.stopPropagation(); joyActive = true; autoWalk = false;
  updateJoy(e);
});
window.addEventListener('pointermove', e => { if (joyActive) updateJoy(e); });
window.addEventListener('pointerup', () => {
  if (!joyActive) return;
  joyActive = false; joyVec.x = 0; joyVec.y = 0;
  joyKnob.style.transform = 'translate(0px, 0px)';
});
function updateJoy(e) {
  const r = joyWrap.getBoundingClientRect();
  const cx = r.left + r.width / 2, cy = r.top + r.height / 2;
  let dx = e.clientX - cx, dy = e.clientY - cy;
  const d = Math.hypot(dx, dy), maxR = 38;
  if (d > maxR) { dx = dx / d * maxR; dy = dy / d * maxR; }
  joyKnob.style.transform = `translate(${dx}px, ${dy}px)`;
  joyVec.x = dx / maxR; joyVec.y = dy / maxR;
}

// === 6. UI Buttons & Custom Share Link Modal ===
const zoneBtns = [...document.querySelectorAll('.zone-btn')];
const zoneNameEl = document.getElementById('zone-name');
function updateZoneUI() {
  const info = getZoneInfo(player.x, player.z);
  zoneNameEl.textContent = info.name;
  zoneBtns.forEach((b, i) => b.classList.toggle('active', i === info.id));
}
zoneBtns.forEach(b => b.addEventListener('click', () => teleportToZone(parseInt(b.dataset.zone, 10))));

document.getElementById('btnEnter').addEventListener('click', () => {
  document.getElementById('splash').classList.add('hide');
  initAudio();
});
document.getElementById('btnFirework').addEventListener('click', fireInFront);
document.getElementById('btnLantern').addEventListener('click', spawnLanternInFront);
document.getElementById('btnAutoWalk').addEventListener('click', e => {
  autoWalk = !autoWalk;
  e.target.textContent = autoWalk ? '⏸ 停止漫游' : '🚶 自动漫游';
});
document.getElementById('btnAudio').addEventListener('click', () => {
  if (!soundOn) initAudio();
  else {
    soundOn = false;
    if (bgmSource) { try { bgmSource.stop(); } catch (e) {} bgmSource = null; }
    document.getElementById('btnAudio').textContent = '🔇 已静音';
  }
});

// Customization & One-Click Share Link
const modalEl = document.getElementById('modal');
const inpName = document.getElementById('inpName');
const inpMsg = document.getElementById('inpMsg');
const copyTip = document.getElementById('copy-tip');
function openModal() {
  inpName.value = CONFIG.name; inpMsg.value = CONFIG.msg; copyTip.textContent = '';
  modalEl.classList.add('open');
}
document.getElementById('btnCustom').addEventListener('click', openModal);
document.getElementById('btnSplashCustom').addEventListener('click', openModal);
document.getElementById('btnCancel').addEventListener('click', () => modalEl.classList.remove('open'));
document.getElementById('btnCopyLink').addEventListener('click', async () => {
  const nm = (inpName.value || '').trim() || '你的名字';
  const ms = (inpMsg.value || '').trim() || '明年也一起看吧';
  const base = location.origin && location.origin !== 'null'
    ? (location.origin + location.pathname) : location.href.split(/[?#]/)[0];
  const url = `${base}?name=${encodeURIComponent(nm)}&msg=${encodeURIComponent(ms)}`;
  try {
    if (navigator.clipboard && navigator.clipboard.writeText) {
      await navigator.clipboard.writeText(url);
      copyTip.textContent = '✓ 已复制专属链接！发给朋友直接打开';
      return;
    }
  } catch (e) {}
  try {
    const ta = document.createElement('textarea');
    ta.value = url; ta.style.position = 'fixed'; ta.style.opacity = '0';
    document.body.appendChild(ta); ta.select();
    const ok = document.execCommand('copy');
    document.body.removeChild(ta);
    copyTip.textContent = ok ? '✓ 已复制专属链接！发给朋友直接打开' : ('请手动复制：' + url);
  } catch (e) {
    prompt('请复制下方专属链接发给朋友：', url);
  }
});
document.getElementById('btnApply').addEventListener('click', () => {
  CONFIG.name = (inpName.value || '').trim() || '你的名字';
  CONFIG.msg  = (inpMsg.value || '').trim() || '明年也一起看吧';
  if (history.replaceState && location.protocol.startsWith('http')) {
    history.replaceState(null, '', `?name=${encodeURIComponent(CONFIG.name)}&msg=${encodeURIComponent(CONFIG.msg)}`);
  }
  updatePersonalUI();
  fx.refreshSkyText(CONFIG.name, CONFIG.msg);
  modalEl.classList.remove('open');
});

// Auto-tour waypoints smoothly strolling across all 4 scenic zones
const TOUR_PTS = [
  [0, 36], [0, 19], [0, 10], [-9, 4], [-18, -8], [-23, -12], [-18, -8], [-8, -6], [0, -14], [0, -32]
];

// === 7. Main 60 FPS Render Loop ===
if (CONFIG.presetZone !== null) {
  document.getElementById('splash').classList.add('hide');
  teleportToZone(CONFIG.presetZone);
}
const clock = new THREE.Clock();
let elapsed = 0;

function animate() {
  requestAnimationFrame(animate);
  const dt = Math.min(clock.getDelta(), 0.05);
  elapsed += dt;

  // Player Movement
  let fwd = (keys.KeyW || keys.ArrowUp ? 1 : 0) - (keys.KeyS || keys.ArrowDown ? 1 : 0) - joyVec.y;
  let right = (keys.KeyD || keys.ArrowRight ? 1 : 0) - (keys.KeyA || keys.ArrowLeft ? 1 : 0) + joyVec.x;

  if (autoWalk) {
    autoT = (autoT + dt * 0.085) % TOUR_PTS.length;
    const i0 = Math.floor(autoT), i1 = (i0 + 1) % TOUR_PTS.length;
    const u = autoT - i0;
    const tx = TOUR_PTS[i0][0] + (TOUR_PTS[i1][0] - TOUR_PTS[i0][0]) * u;
    const tz = TOUR_PTS[i0][1] + (TOUR_PTS[i1][1] - TOUR_PTS[i0][1]) * u;
    const dx = tx - player.x, dz = tz - player.z;
    const targetYaw = Math.atan2(-dx, -dz);
    let diff = ((targetYaw - player.yaw + Math.PI * 3) % (Math.PI * 2)) - Math.PI;
    player.yaw += diff * dt * 2.2;
    const moved = getWalkablePos(player.x + dx * dt * 1.4, player.z + dz * dt * 1.4, player.x, player.z);
    player.x = moved.x; player.z = moved.z; player.y += (moved.y - player.y) * Math.min(1, dt * 8);
    updateZoneUI();
  } else if (Math.abs(fwd) > 0.02 || Math.abs(right) > 0.02) {
    const spd = 8.2 * dt;
    const nx = player.x + (-Math.sin(player.yaw) * fwd + Math.cos(player.yaw) * right) * spd;
    const nz = player.z + (-Math.cos(player.yaw) * fwd - Math.sin(player.yaw) * right) * spd;
    const moved = getWalkablePos(nx, nz, player.x, player.z);
    player.x = moved.x; player.z = moved.z;
    player.y += (moved.y - player.y) * Math.min(1, dt * 10);
    updateZoneUI();
  }

  // Smooth walking bob & camera orientation
  const walking = autoWalk || Math.abs(fwd) > 0.05 || Math.abs(right) > 0.05;
  const bob = walking ? Math.sin(elapsed * 9.0) * 0.055 : 0;
  camera.position.set(player.x, player.y + player.eyeH + bob, player.z);
  camera.rotation.order = 'YXZ';
  camera.rotation.y = player.yaw;
  camera.rotation.x = player.pitch;

  world.update(elapsed, dt);
  fx.update(elapsed, dt, player);

  if (composer) {
    try { composer.render(); } catch (e) { composer = null; renderer.render(scene, camera); }
  } else {
    renderer.render(scene, camera);
  }
}
animate();
