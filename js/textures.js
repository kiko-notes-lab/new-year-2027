import * as THREE from 'three';

function makeCanvas(w, h, drawFn) {
  const c = document.createElement('canvas');
  c.width = w; c.height = h;
  drawFn(c.getContext('2d'), w, h);
  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.wrapS = tex.wrapT = THREE.RepeatWrapping;
  return tex;
}

// 1. Snow-dusted Glazed Palace Roof Tiles (青黛雪顶琉璃瓦)
export function createRoofTexture() {
  const tex = makeCanvas(512, 512, (ctx, w, h) => {
    const grad = ctx.createLinearGradient(0, 0, 0, h);
    grad.addColorStop(0, '#c8e0f4');
    grad.addColorStop(0.28, '#3b5878');
    grad.addColorStop(0.75, '#192a44');
    grad.addColorStop(1, '#0e192c');
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, w, h);

    // Vertical glazed bamboo-style tile ridges
    const cols = 16;
    const cw = w / cols;
    for (let i = 0; i < cols; i++) {
      const x = i * cw;
      const g = ctx.createLinearGradient(x, 0, x + cw, 0);
      g.addColorStop(0, 'rgba(6,12,24,0.65)');
      g.addColorStop(0.35, 'rgba(130,185,235,0.28)');
      g.addColorStop(0.55, 'rgba(215,240,255,0.42)');
      g.addColorStop(1, 'rgba(6,12,24,0.65)');
      ctx.fillStyle = g;
      ctx.fillRect(x, 0, cw, h);
    }
    // Horizontal overlapping tile rows + frost snow rim
    for (let y = 0; y < h; y += 32) {
      ctx.fillStyle = 'rgba(0,0,0,0.35)';
      ctx.fillRect(0, y, w, 3);
      const snowA = y < h * 0.45 ? 0.55 : 0.22;
      ctx.fillStyle = `rgba(225,242,255,${snowA})`;
      ctx.fillRect(0, y + 3, w, 5);
    }
    // Golden glazed eave trim at bottom edge
    ctx.fillStyle = '#e8b658';
    ctx.fillRect(0, h - 18, w, 18);
  });
  tex.repeat.set(3, 2);
  return tex;
}

// 2. Warm Illuminated Chinese Lattice Window (雕花暖光宫窗)
export function createWindowTexture() {
  return makeCanvas(256, 256, (ctx, w, h) => {
    const g = ctx.createRadialGradient(w * 0.5, h * 0.45, 14, w * 0.5, h * 0.5, w * 0.72);
    g.addColorStop(0, '#fff5cc');
    g.addColorStop(0.45, '#ffbe55');
    g.addColorStop(0.85, '#d96b1f');
    g.addColorStop(1, '#5a1e0c');
    ctx.fillStyle = g;
    ctx.fillRect(0, 0, w, h);

    // Ornate wooden lattice grid
    ctx.strokeStyle = '#38120c';
    ctx.lineWidth = 10;
    ctx.strokeRect(5, 5, w - 10, h - 10);
    ctx.lineWidth = 5;
    for (let i = 1; i < 4; i++) {
      ctx.beginPath(); ctx.moveTo(i * w / 4, 0); ctx.lineTo(i * w / 4, h); ctx.stroke();
      ctx.beginPath(); ctx.moveTo(0, i * h / 4); ctx.lineTo(w, i * h / 4); ctx.stroke();
    }
    ctx.strokeStyle = '#6e2816';
    ctx.lineWidth = 3;
    ctx.strokeRect(24, 24, w - 48, h - 48);
  });
}

// 3. White Marble / Frost Stone Paving (汉白玉霜雪地砖)
export function createMarbleTexture() {
  const tex = makeCanvas(512, 512, (ctx, w, h) => {
    ctx.fillStyle = '#c9d8ea';
    ctx.fillRect(0, 0, w, h);
    for (let i = 0; i < 900; i++) {
      const x = Math.random() * w, y = Math.random() * h;
      const r = 4 + Math.random() * 26;
      ctx.fillStyle = Math.random() > 0.5 ? 'rgba(255,255,255,0.16)' : 'rgba(95,125,165,0.12)';
      ctx.beginPath(); ctx.arc(x, y, r, 0, Math.PI * 2); ctx.fill();
    }
    ctx.strokeStyle = 'rgba(70,95,130,0.35)';
    ctx.lineWidth = 3;
    const step = 64;
    for (let y = 0; y < h; y += step) {
      for (let x = 0; x < w; x += step) {
        ctx.strokeRect(x, y, step, step);
      }
    }
  });
  tex.repeat.set(4, 4);
  return tex;
}

// 4. Cratered Supermoon Texture (高精月海环形山贴图)
export function createMoonTexture() {
  return makeCanvas(512, 512, (ctx, w, h) => {
    const g = ctx.createRadialGradient(w * 0.45, h * 0.42, 30, w * 0.5, h * 0.5, w * 0.52);
    g.addColorStop(0, '#f4f9ff');
    g.addColorStop(0.65, '#c4d8f2');
    g.addColorStop(1, '#7999c4');
    ctx.fillStyle = g;
    ctx.fillRect(0, 0, w, h);
    // Lunar Maria & subtle craters
    for (let i = 0; i < 42; i++) {
      const x = Math.random() * w, y = Math.random() * h;
      const r = 12 + Math.random() * 52;
      const cg = ctx.createRadialGradient(x, y, 2, x, y, r);
      cg.addColorStop(0, 'rgba(62,84,122,0.32)');
      cg.addColorStop(0.78, 'rgba(84,108,148,0.14)');
      cg.addColorStop(1, 'rgba(255,255,255,0)');
      ctx.fillStyle = cg;
      ctx.beginPath(); ctx.arc(x, y, r, 0, Math.PI * 2); ctx.fill();
    }
  });
}

// 5. Soft Glowing Bokeh Sprite for Snow, Embers, Fireworks
export function createGlowSprite() {
  const c = document.createElement('canvas');
  c.width = 128; c.height = 128;
  const ctx = c.getContext('2d');
  const g = ctx.createRadialGradient(64, 64, 2, 64, 64, 62);
  g.addColorStop(0, 'rgba(255,255,255,1)');
  g.addColorStop(0.22, 'rgba(255,252,240,0.85)');
  g.addColorStop(0.55, 'rgba(180,225,255,0.28)');
  g.addColorStop(1, 'rgba(0,0,0,0)');
  ctx.fillStyle = g;
  ctx.fillRect(0, 0, 128, 128);
  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

// 6. Crisp High-Res Glowing Calligraphy Text Banner Texture
export function createSkyTextTexture(line1, line2, line3) {
  const c = document.createElement('canvas');
  c.width = 2048; c.height = 768;
  const ctx = c.getContext('2d');
  ctx.clearRect(0, 0, c.width, c.height);
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';

  // Top line: Recipient Name (Ice-Cyan to Rose Gold)
  ctx.save();
  ctx.font = '700 132px "Songti SC","STSong","KaiTi","PingFang SC","Microsoft YaHei",serif';
  ctx.shadowColor = 'rgba(105, 232, 255, 0.95)';
  ctx.shadowBlur = 34;
  const g1 = ctx.createLinearGradient(500, 100, 1548, 220);
  g1.addColorStop(0, '#9cf6ff');
  g1.addColorStop(0.5, '#ffffff');
  g1.addColorStop(1, '#ffc4e1');
  ctx.fillStyle = g1;
  ctx.fillText(line1, 1024, 160);
  ctx.restore();

  // Center line: Molten Gold 2027
  ctx.save();
  ctx.font = '800 220px "Georgia","Times New Roman","Songti SC",serif';
  ctx.shadowColor = 'rgba(255, 185, 65, 0.95)';
  ctx.shadowBlur = 46;
  const g2 = ctx.createLinearGradient(0, 260, 0, 480);
  g2.addColorStop(0, '#fff9d6');
  g2.addColorStop(0.45, '#ffd466');
  g2.addColorStop(1, '#ff8e2b');
  ctx.fillStyle = g2;
  ctx.fillText(line2, 1024, 388);
  ctx.restore();

  // Bottom line: Blessing Message
  ctx.save();
  ctx.font = '600 94px "Songti SC","STSong","KaiTi","PingFang SC","Microsoft YaHei",serif';
  ctx.shadowColor = 'rgba(255, 200, 115, 0.85)';
  ctx.shadowBlur = 26;
  ctx.fillStyle = '#fff1cf';
  ctx.fillText(line3, 1024, 608);
  ctx.restore();

  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}
