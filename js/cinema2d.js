// Canvas 2D Cinematic Engine: Cyber-Pixel Tech -> Dimensional Reality Shockwave -> 3 Wallpaper-Grade Cinema Angles + Flowing River + Long-Exposure Fireworks
export function createCinema2D(canvas, audio) {
  const ctx = canvas.getContext('2d');
  let W = 0, H = 0, DPR = 1;

  // Load 3 verified wallpaper-grade cinema plates
  const imgs = { town: new Image(), phoenix: new Image(), lotus: new Image() };
  const ready = { town: false, phoenix: false, lotus: false };
  const off = {
    town: document.createElement('canvas'),
    phoenix: document.createElement('canvas'),
    lotus: document.createElement('canvas'),
    pixel: document.createElement('canvas')
  };
  let buffersDirty = true;

  for (const k of ['town', 'phoenix', 'lotus']) {
    imgs[k].onload = () => { ready[k] = true; buffersDirty = true; };
    imgs[k].src = `./assets/bg_${k}.jpg`;
  }

  function resize() {
    DPR = Math.min(window.devicePixelRatio || 1, 2);
    W = window.innerWidth || 1280;
    H = window.innerHeight || 720;
    canvas.width = Math.floor(W * DPR);
    canvas.height = Math.floor(H * DPR);
    ctx.setTransform(DPR, 0, 0, DPR, 0, 0);
    buffersDirty = true;
  }
  resize();
  window.addEventListener('resize', resize);

  function drawCover(targetCtx, img, zoom = 1.0, panX = 0, panY = 0) {
    const imgAsp = 16 / 9, winAsp = W / H;
    let rw, rh;
    if (winAsp > imgAsp) { rw = W * zoom; rh = rw / imgAsp; }
    else { rh = H * zoom; rw = rh * imgAsp; }
    const rx = (W - rw) * 0.5 + panX;
    const ry = (H - rh) * 0.5 + panY;
    targetCtx.drawImage(img, rx, ry, rw, rh);
    return { rx, ry, rw, rh };
  }

  // Pre-build high-craft Cyber-Pixel Matrix plate from bg_town.jpg (100% aligned with real scene!)
  function rebuildBuffers() {
    if (!ready.town) return;
    for (const k of ['town', 'phoenix', 'lotus']) {
      if (!ready[k]) continue;
      off[k].width = W; off[k].height = H;
      drawCover(off[k].getContext('2d'), imgs[k], 1.02, 0, 0);
    }
    // Build luminous Cyber-Pixel Tech Matrix canvas
    const pCan = off.pixel;
    pCan.width = W; pCan.height = H;
    const pCtx = pCan.getContext('2d');
    pCtx.fillStyle = '#030816';
    pCtx.fillRect(0, 0, W, H);

    const cell = Math.max(8, Math.round(Math.min(W, H) / 68));
    const cols = Math.ceil(W / cell), rows = Math.ceil(H / cell);
    const sampleCan = document.createElement('canvas');
    sampleCan.width = cols; sampleCan.height = rows;
    const sCtx = sampleCan.getContext('2d');
    sCtx.drawImage(off.town, 0, 0, cols, rows);
    const data = sCtx.getImageData(0, 0, cols, rows).data;

    for (let y = 0; y < rows; y++) {
      for (let x = 0; x < cols; x++) {
        const i = (y * cols + x) * 4;
        const r = data[i], g = data[i + 1], b = data[i + 2];
        const lum = (r * 0.299 + g * 0.587 + b * 0.114) / 255;
        if (lum < 0.045) continue;
        // Stylize warm lantern pixels as amber-gold and cool night/snow roof pixels as cyber-cyan!
        const warm = r > b + 28;
        let cr, cg, cb;
        if (warm) {
          cr = Math.min(255, Math.round(r * 1.18 + 30));
          cg = Math.min(255, Math.round(g * 1.05 + 15));
          cb = Math.round(b * 0.65);
        } else {
          cr = Math.round(lum * 85);
          cg = Math.min(255, Math.round(lum * 225 + 22));
          cb = Math.min(255, Math.round(lum * 255 + 35));
        }
        const sz = Math.max(2, (cell - 2) * (0.42 + lum * 0.62));
        const ox = x * cell + (cell - sz) * 0.5;
        const oy = y * cell + (cell - sz) * 0.5;
        pCtx.fillStyle = `rgba(${cr},${cg},${cb},${(0.45 + lum * 0.55).toFixed(2)})`;
        pCtx.fillRect(ox, oy, sz, sz);
      }
    }
    // Subtle cyber coordinate grid overlay
    pCtx.strokeStyle = 'rgba(70, 200, 255, 0.07)';
    pCtx.lineWidth = 1;
    for (let x = 0; x < W; x += cell * 4) { pCtx.beginPath(); pCtx.moveTo(x, 0); pCtx.lineTo(x, H); pCtx.stroke(); }
    for (let y = 0; y < H; y += cell * 4) { pCtx.beginPath(); pCtx.moveTo(0, y); pCtx.lineTo(W, y); pCtx.stroke(); }
    buffersDirty = false;
  }

  // Particles: Fireworks (pixel & realistic long-exposure), Flashes, Snow, Lanterns
  const PAL = [
    ['#ffe2a6', '#e89036'], ['#ffd28c', '#ff6b52'],
    ['#ffc4d8', '#f29e58'], ['#d2f2ff', '#7cc8ff'], ['#ffebb8', '#f2b44e']
  ];
  const sparks = [], rockets = [], flashes = [], snows = [], lanterns = [];
  for (let i = 0; i < 60; i++) {
    snows.push({
      x: Math.random() * 1600, y: Math.random() * 900,
      r: 0.7 + Math.random() * 1.6, vy: 0.4 + Math.random() * 0.75, ph: Math.random() * 6.28
    });
  }

  function explode(x, y, pal, isPixel, withSfx) {
    const count = W < 640 ? 46 : 68;
    if (sparks.length > 420) sparks.splice(0, count);
    const willow = Math.random() < 0.55;
    for (let i = 0; i < count; i++) {
      const a = (i / count) * Math.PI * 2 + (Math.random() - 0.5) * 0.14;
      const spd = (willow ? 1.5 : 2.1) + Math.random() * (willow ? 3.0 : 3.5);
      sparks.push({
        x, y, trail: [[x, y], [x, y], [x, y], [x, y], [x, y]],
        vx: Math.cos(a) * spd, vy: Math.sin(a) * spd - 0.35,
        grav: willow ? 0.048 : 0.032, drag: willow ? 0.980 : 0.972,
        life: 1.0, decay: (willow ? 0.0095 : 0.013) + Math.random() * 0.007,
        col: isPixel ? (i % 2 === 0 ? '#6ef4ff' : '#ffd875') : (i % 3 === 0 ? pal[1] : pal[0]),
        w: isPixel ? 2.4 : (1.0 + Math.random() * 0.9), pixel: isPixel
      });
    }
    if (!isPixel) flashes.push({ x, y, life: 1.0, rad: Math.min(W, H) * 0.22 });
    if (withSfx && audio) audio.playSfx(Math.random() < 0.45 ? 'bursts' : 'boom', 0.48);
  }

  function launchRocket(tx, ty, isPixel = false, withSfx = true) {
    const x = tx !== undefined ? tx : (0.24 + Math.random() * 0.54) * W;
    const y = ty !== undefined ? ty : (0.10 + Math.random() * 0.24) * H;
    const pal = PAL[Math.floor(Math.random() * PAL.length)];
    rockets.push({ x: x + (Math.random() - 0.5) * 20, y: H * 0.65, tx: x, ty: y, pal, isPixel, withSfx, p: 0 });
    if (withSfx && audio && Math.random() < 0.4) audio.playSfx('whistle', 0.20);
  }

  function drawFlowingTown(t, zoom) {
    // Draw live zooming town upper half + 60fps flowing horizontal river ripples lower half!
    const wy = Math.floor(H * 0.645);
    ctx.save();
    ctx.translate(W * 0.5, H * 0.5);
    ctx.scale(zoom, zoom);
    ctx.translate(-W * 0.5, -H * 0.5);
    ctx.drawImage(off.town, 0, 0, W, wy, 0, 0, W, wy);
    const band = 3;
    for (let y = wy; y < H; y += band) {
      const depth = (y - wy) / Math.max(1, H - wy);
      const amp = 1.2 + depth * 4.0;
      const sh = Math.sin(y * 0.11 - t * 2.5) * amp + Math.cos(y * 0.045 + t * 1.5) * amp * 0.5;
      const hs = Math.min(band, H - y);
      ctx.drawImage(off.town, 0, y, W, hs, sh, y, W, hs);
    }
    ctx.restore();
  }

  const smooth = (a, b, x) => { const u = Math.max(0, Math.min(1, (x - a) / (b - a))); return u * u * (3 - 2 * u); };

  // Choreographed beat-locked fireworks for the 25s show
  const SHOW_FW = [
    { t: 3.4, x: 0.34, y: 0.22, px: true, done: false },
    { t: 5.2, x: 0.68, y: 0.20, px: true, done: false },
    { t: 7.0, x: 0.50, y: 0.18, px: true, done: false },
    { t: 8.7, x: 0.56, y: 0.18, px: false, done: false },
    { t: 10.6, x: 0.34, y: 0.20, px: false, done: false },
    { t: 12.2, x: 0.72, y: 0.17, px: false, done: false },
    { t: 14.7, x: 0.66, y: 0.20, px: false, done: false },
    { t: 16.0, x: 0.36, y: 0.22, px: false, done: false },
    { t: 17.4, x: 0.74, y: 0.26, px: false, done: false },
    { t: 20.0, x: 0.32, y: 0.20, px: false, done: false },
    { t: 21.6, x: 0.68, y: 0.19, px: false, done: false },
    { t: 23.2, x: 0.50, y: 0.16, px: false, done: false }
  ];

  function resetShow(t = 0) {
    sparks.length = 0; rockets.length = 0; flashes.length = 0;
    for (const f of SHOW_FW) f.done = f.t < t;
  }

  function seedSnapshotBursts(t) {
    sparks.length = 0; flashes.length = 0;
    if (t < 8.5) {
      explode(W * 0.66, H * 0.22, PAL[3], true, false);
    } else if (t < 14.5) {
      explode(W * 0.62, H * 0.19, PAL[0], false, false);
      explode(W * 0.34, H * 0.22, PAL[2], false, false);
    } else if (t < 19.5) {
      explode(W * 0.72, H * 0.22, PAL[0], false, false);
      explode(W * 0.58, H * 0.16, PAL[1], false, false);
    } else {
      explode(W * 0.32, H * 0.20, PAL[2], false, false);
      explode(W * 0.68, H * 0.18, PAL[0], false, false);
    }
    // Advance burst 12 frames so long-exposure trails are beautifully visible on static snapshots!
    for (let step = 0; step < 12; step++) {
      for (const sp of sparks) {
        sp.vx *= sp.drag; sp.vy = sp.vy * sp.drag + sp.grav;
        sp.x += sp.vx; sp.y += sp.vy;
        sp.trail.pop(); sp.trail.unshift([sp.x, sp.y]);
      }
    }
  }

  let nextIdleFw = 2.4;

  function render(t, dt, is3DMode, allowAudio) {
    if (buffersDirty) rebuildBuffers();
    if (!ready.town) {
      ctx.fillStyle = '#040814'; ctx.fillRect(0, 0, W, H);
      return;
    }

    // Trigger choreographed show fireworks
    for (const f of SHOW_FW) {
      if (!f.done && t >= f.t && t < f.t + 0.5) {
        f.done = true;
        explode(W * f.x, H * f.y, PAL[Math.floor(Math.random() * PAL.length)], f.px, allowAudio);
      }
    }
    if (t > 24.5) {
      nextIdleFw -= dt;
      if (nextIdleFw <= 0) {
        nextIdleFw = 2.4 + Math.random() * 2.2;
        launchRocket(undefined, undefined, false, allowAudio);
      }
    }

    // === 1. Render Act Background (Pixel -> Shockwave Reality Morph -> 3 Wallpaper Angles!) ===
    const reveal = smooth(8.55, 10.65, t);
    const z1 = 1.0 + smooth(0, 14.5, t) * 0.06;

    if (t < 8.55) {
      // ACT I: Pure Cyber-Pixel Tech World + Holographic Scanline
      ctx.save();
      ctx.translate(W * 0.5, H * 0.5); ctx.scale(z1, z1); ctx.translate(-W * 0.5, -H * 0.5);
      ctx.drawImage(off.pixel, 0, 0, W, H);
      ctx.restore();
      const scanY = ((t * 145) % (H + 80)) - 40;
      const sg = ctx.createLinearGradient(0, scanY - 26, 0, scanY + 26);
      sg.addColorStop(0, 'rgba(70, 230, 255, 0)');
      sg.addColorStop(0.5, 'rgba(110, 240, 255, 0.24)');
      sg.addColorStop(1, 'rgba(70, 230, 255, 0)');
      ctx.fillStyle = sg; ctx.fillRect(0, scanY - 26, W, 52);
    } else if (t < 10.7) {
      // ACT II: DIMENSIONAL SHOCKWAVE — Pixel World Morphing into Real Kodak 500T Cinema Town!
      ctx.save();
      ctx.translate(W * 0.5, H * 0.5); ctx.scale(z1, z1); ctx.translate(-W * 0.5, -H * 0.5);
      ctx.drawImage(off.pixel, 0, 0, W, H);
      ctx.restore();

      const cx = W * 0.39, cy = H * 0.56;
      const maxR = Math.hypot(W, H) * 0.95;
      const rad = reveal * maxR;

      ctx.save();
      ctx.beginPath();
      ctx.arc(cx, cy, Math.max(1, rad), 0, Math.PI * 2);
      ctx.clip();
      drawFlowingTown(t, z1);
      ctx.restore();

      // Sleek iridescent cyan-gold shockwave frontier ring
      const edgeA = Math.sin(reveal * Math.PI);
      if (edgeA > 0.02) {
        ctx.save();
        ctx.globalCompositeOperation = 'lighter';
        ctx.strokeStyle = `rgba(110, 242, 255, ${(edgeA * 0.92).toFixed(3)})`;
        ctx.lineWidth = 10;
        ctx.beginPath(); ctx.arc(cx, cy, rad, 0, Math.PI * 2); ctx.stroke();
        ctx.strokeStyle = `rgba(255, 214, 128, ${(edgeA * 0.78).toFixed(3)})`;
        ctx.lineWidth = 24;
        ctx.beginPath(); ctx.arc(cx, cy, rad, 0, Math.PI * 2); ctx.stroke();
        ctx.restore();
      }
    } else if (t < 14.5) {
      // ACT III-A: Kodak 500T Snow Water-Town + 60fps Flowing River
      drawFlowingTown(t, z1);
    } else if (t < 19.5) {
      // ACT III-B: 45° Low-Angle Ice-Fire Phoenix & Supermoon Cinema Plate!
      const z2 = 1.0 + smooth(14.5, 19.5, t) * 0.07;
      ctx.save();
      ctx.translate(W * 0.5, H * 0.5); ctx.scale(z2, z2); ctx.translate(-W * 0.5, -H * 0.5);
      if (ready.phoenix) ctx.drawImage(off.phoenix, 0, 0, W, H);
      ctx.restore();
    } else if (t < 24.5) {
      // ACT III-C: 65° High-Angle Aerial Snow Canyon & Crystal Lotus!
      const mix = smooth(19.5, 20.6, t);
      const z3 = 1.0 + smooth(19.5, 24.5, t) * 0.07;
      if (mix < 0.99 && ready.phoenix) ctx.drawImage(off.phoenix, 0, 0, W, H);
      ctx.save();
      ctx.globalAlpha = mix;
      ctx.translate(W * 0.5, H * 0.5); ctx.scale(z3, z3); ctx.translate(-W * 0.5, -H * 0.5);
      if (ready.lotus) ctx.drawImage(off.lotus, 0, 0, W, H);
      ctx.restore();
      // Expanding concentric ripple glow around the aerial crystal lotus
      ctx.save();
      ctx.globalCompositeOperation = 'lighter';
      for (let r = 0; r < 2; r++) {
        const u = (t * 0.35 + r * 0.5) % 1;
        ctx.strokeStyle = `rgba(130, 232, 255, ${((1 - u) * 0.28 * mix).toFixed(3)})`;
        ctx.lineWidth = 2.5;
        ctx.beginPath();
        ctx.ellipse(W * 0.5, H * 0.67, (45 + u * 165) * (W / 1280), (20 + u * 72) * (W / 1280), 0, 0, Math.PI * 2);
        ctx.stroke();
      }
      ctx.restore();
    } else {
      // ACT IV (3D Interactive Relic Backdrop): Return softly to the warm Cinema Water-Town with subtle cinematic vignette!
      const fadeToTown = smooth(24.5, 25.8, t);
      if (fadeToTown < 0.99 && ready.lotus) ctx.drawImage(off.lotus, 0, 0, W, H);
      ctx.save();
      ctx.globalAlpha = fadeToTown;
      drawFlowingTown(t, 1.04 + Math.sin(t * 0.2) * 0.008);
      ctx.restore();
      if (is3DMode) {
        const vig = ctx.createRadialGradient(W * 0.5, H * 0.5, Math.min(W, H) * 0.12, W * 0.5, H * 0.5, Math.max(W, H) * 0.68);
        vig.addColorStop(0, 'rgba(4, 10, 22, 0.36)');
        vig.addColorStop(1, 'rgba(2, 6, 16, 0.56)');
        ctx.fillStyle = vig; ctx.fillRect(0, 0, W, H);
      }
    }

    // Beat Cut Anamorphic Flash (8.6s / 14.5s / 19.5s)
    const cutGlow = Math.exp(-Math.pow((t - 8.6) / 0.16, 2)) * 0.42
                  + Math.exp(-Math.pow((t - 14.5) / 0.15, 2)) * 0.50
                  + Math.exp(-Math.pow((t - 19.5) / 0.16, 2)) * 0.38;
    if (cutGlow > 0.01) {
      ctx.fillStyle = `rgba(255, 236, 198, ${cutGlow.toFixed(3)})`;
      ctx.fillRect(0, 0, W, H);
    }

    // === 2. Fireworks, Reflections & Snow ===
    ctx.save();
    ctx.globalCompositeOperation = 'lighter';
    for (let f = flashes.length - 1; f >= 0; f--) {
      const fl = flashes[f]; fl.life -= dt * 2.2;
      if (fl.life <= 0) { flashes.splice(f, 1); continue; }
      const g = ctx.createRadialGradient(fl.x, fl.y, 2, fl.x, fl.y, fl.rad);
      g.addColorStop(0, `rgba(255, 222, 160, ${(fl.life * 0.11).toFixed(3)})`);
      g.addColorStop(1, 'rgba(255, 200, 120, 0)');
      ctx.fillStyle = g; ctx.beginPath(); ctx.arc(fl.x, fl.y, fl.rad, 0, Math.PI * 2); ctx.fill();
    }
    for (let r = rockets.length - 1; r >= 0; r--) {
      const rk = rockets[r]; rk.p += dt * 1.55;
      const e = 1 - Math.pow(1 - Math.min(1, rk.p), 2.2);
      const cx = rk.x + (rk.tx - rk.x) * e, cy = rk.y + (rk.ty - rk.y) * e;
      ctx.strokeStyle = 'rgba(255, 225, 168, 0.75)'; ctx.lineWidth = 1.6;
      ctx.beginPath(); ctx.moveTo(cx, cy); ctx.lineTo(cx, cy + 16); ctx.stroke();
      if (rk.p >= 1) { explode(rk.tx, rk.ty, rk.pal, rk.isPixel, rk.withSfx); rockets.splice(r, 1); }
    }
    const wy = H * 0.645;
    const hasWater = t < 14.5 || t >= 24.5;
    ctx.lineCap = 'round';
    for (let k = sparks.length - 1; k >= 0; k--) {
      const sp = sparks[k];
      sp.vx *= sp.drag; sp.vy = sp.vy * sp.drag + sp.grav;
      sp.x += sp.vx; sp.y += sp.vy;
      sp.trail.pop(); sp.trail.unshift([sp.x, sp.y]);
      sp.life -= sp.decay;
      if (sp.life <= 0) { sparks.splice(k, 1); continue; }
      const strobe = sp.life < 0.35 ? (0.5 + 0.5 * Math.sin(t * 38 + k)) : 1.0;
      ctx.globalAlpha = sp.life * strobe * 0.90;
      if (sp.pixel) {
        ctx.fillStyle = sp.col;
        ctx.fillRect(sp.x - sp.w, sp.y - sp.w, sp.w * 2, sp.w * 2);
      } else {
        ctx.strokeStyle = sp.col; ctx.lineWidth = sp.w * (0.45 + sp.life * 0.55);
        ctx.beginPath();
        ctx.moveTo(sp.trail[sp.trail.length - 1][0], sp.trail[sp.trail.length - 1][1]);
        for (let ti = sp.trail.length - 2; ti >= 0; ti--) ctx.lineTo(sp.trail[ti][0], sp.trail[ti][1]);
        ctx.stroke();
        ctx.fillStyle = '#fffaf0';
        ctx.beginPath(); ctx.arc(sp.x, sp.y, sp.w * 0.5, 0, Math.PI * 2); ctx.fill();
      }
      if (hasWater && sp.y < wy) {
        const ry = wy + (wy - sp.y) * 0.45;
        if (ry < H) {
          const rx = sp.x + Math.sin(ry * 0.14 - t * 2.8) * 5;
          ctx.globalAlpha = sp.life * strobe * 0.22;
          ctx.fillStyle = sp.col; ctx.fillRect(rx - 2, ry, 4.5, 1.8);
        }
      }
    }
    ctx.restore();

    // Soft Snowflakes (cinema phase)
    if (t > 8.6) {
      ctx.fillStyle = 'rgba(242, 248, 255, 0.58)';
      for (const sn of snows) {
        sn.y += sn.vy; sn.x += Math.sin(t * 0.7 + sn.ph) * 0.35;
        if (sn.y > H) { sn.y = -4; sn.x = Math.random() * W; }
        ctx.beginPath(); ctx.arc(sn.x % W, sn.y, sn.r, 0, Math.PI * 2); ctx.fill();
      }
    }
  }

  return { render, launchRocket, explode, resetShow, seedSnapshotBursts };
}
