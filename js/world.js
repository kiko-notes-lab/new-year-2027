import * as THREE from 'three';
import { Reflector } from 'three/addons/objects/Reflector.js';
import {
  createRoofTexture, createWindowTexture, createMarbleTexture,
  createMoonTexture, createGlowSprite
} from './textures.js';

// Walkable ground height & boundary clamp across all 4 connected scenic zones
export function getWalkablePos(nx, nz, ox, oz) {
  // Check if (x, z) is on any valid terrace, bridge, walkway, or island
  function evalH(x, z) {
    // 1. South Arrival Plaza
    if (Math.abs(x) <= 13 && z >= 28 && z <= 44) return 0.9;
    // 2. Arched Jade Bridge (z: 10..28, width 7.2)
    if (Math.abs(x) <= 3.4 && z >= 10 && z <= 28) {
      const u = (z - 10) / 18;
      return 0.9 + Math.sin(u * Math.PI) * 2.5;
    }
    // 3. Central Lotus Ring Terrace (outer r=13.5, inner water pool r=5.8)
    const rCenter = Math.hypot(x, z);
    if (rCenter <= 13.5 && rCenter >= 5.8) return 0.9;
    // 4. West Boardwalk to Stag Wishing Island (z around -4..-14 diagonal)
    const dx = -25 - (-11), dz = -14 - (-2);
    const len2 = dx * dx + dz * dz;
    const t = Math.max(0, Math.min(1, ((x - (-11)) * dx + (z - (-2)) * dz) / len2));
    const px = -11 + t * dx, pz = -2 + t * dz;
    if (Math.hypot(x - px, z - pz) <= 2.4) return 0.9;
    // 5. West Stag Wishing Forest Island (center -27, -15, r=12)
    if (Math.hypot(x + 27, z + 15) <= 11.5) return 0.95;
    // 6. North Causeway & Grand Staircase (z: -12..-27)
    if (Math.abs(x) <= 3.6 && z <= -12 && z >= -27) {
      const u = Math.max(0, Math.min(1, (-12 - z) / 15));
      return 0.9 + u * 3.7;
    }
    // 7. North Stargazing & Firework Altar (center 0, -35, r=11.5, y=4.6)
    if (Math.hypot(x, z + 35) <= 11.2) return 4.6;
    return null;
  }

  let h = evalH(nx, nz);
  if (h !== null) return { x: nx, z: nz, y: h };
  // Slide along X or Z if hitting a railing edge
  h = evalH(nx, oz);
  if (h !== null) return { x: nx, z: oz, y: h };
  h = evalH(ox, nz);
  if (h !== null) return { x: ox, z: nz, y: h };
  return { x: ox, z: oz, y: evalH(ox, oz) ?? 0.9 };
}

export function getZoneInfo(x, z) {
  if (z > 13) return { id: 0, name: '🏯 琉璃雪殿长桥 · 踏雪寻星' };
  if (x < -15) return { id: 2, name: '🦌 星辉神鹿祈愿林 · 放飞祈愿灯' };
  if (z < -22) return { id: 3, name: '🎆 观星祈年高台 · 2027 烟花盛典' };
  return { id: 1, name: '🪷 冰晶莲华圣湖 · 镜水映星河' };
}

export const ZONE_PRESETS = [
  { pos: [0, 0.9, 36],        yaw: 0,    pitch: 0.08, name: '琉璃雪殿长桥' },
  { pos: [0, 0.9, 10.5],      yaw: 0,    pitch: 0.06, name: '冰晶莲华圣湖' },
  { pos: [-22.6, 0.95, -11.6], yaw: 0.72, pitch: 0.04, name: '星辉神鹿祈愿林' },
  { pos: [0, 4.6, -29.5],     yaw: 0,    pitch: 0.14, name: '观星祈年烟花台' }
];

export function buildWorld(scene) {
  const roofTex = createRoofTexture();
  const winTex = createWindowTexture();
  const marbleTex = createMarbleTexture();
  const glowTex = createGlowSprite();

  // Shared high-craft PBR materials
  const matMarble = new THREE.MeshStandardMaterial({
    map: marbleTex, color: 0xdbe9f8, roughness: 0.42, metalness: 0.08
  });
  const matGold = new THREE.MeshStandardMaterial({
    color: 0xffcf70, roughness: 0.28, metalness: 0.85, emissive: 0x3a2406, emissiveIntensity: 0.35
  });
  const matPillar = new THREE.MeshStandardMaterial({
    color: 0x7c1d1d, roughness: 0.45, metalness: 0.15
  });
  const matRoof = new THREE.MeshStandardMaterial({
    map: roofTex, roughness: 0.32, metalness: 0.25
  });
  const matWin = new THREE.MeshStandardMaterial({
    map: winTex, emissiveMap: winTex, emissive: new THREE.Color(0xffaa44),
    emissiveIntensity: 1.55, roughness: 0.4
  });
  const matLantern = new THREE.MeshStandardMaterial({
    color: 0xff5a2b, emissive: 0xff6e24, emissiveIntensity: 2.1, roughness: 0.35
  });
  const matSnow = new THREE.MeshStandardMaterial({
    color: 0xe6f2ff, roughness: 0.65, metalness: 0.05
  });

  // === 1. Atmospheric Lighting & Midnight Sky Dome ===
  scene.fog = new THREE.FogExp2(0x060f24, 0.0058);
  const hemi = new THREE.HemisphereLight(0x74a8ff, 0x162442, 0.95);
  scene.add(hemi);
  const moonDir = new THREE.DirectionalLight(0x9ecaff, 1.35);
  moonDir.position.set(-40, 75, -80);
  scene.add(moonDir);

  // Gradient Sky Dome
  const skyGeo = new THREE.SphereGeometry(240, 32, 24);
  const skyMat = new THREE.ShaderMaterial({
    side: THREE.BackSide, depthWrite: false,
    uniforms: {},
    vertexShader: `varying vec3 vPos; void main(){ vPos = position; gl_Position = projectionMatrix * modelViewMatrix * vec4(position,1.0); }`,
    fragmentShader: `
      varying vec3 vPos;
      void main() {
        float h = normalize(vPos).y;
        vec3 zenith = vec3(0.012, 0.024, 0.075);
        vec3 mid = vec3(0.035, 0.075, 0.175);
        vec3 horiz = vec3(0.085, 0.145, 0.275);
        vec3 col = mix(horiz, mid, smoothstep(-0.05, 0.25, h));
        col = mix(col, zenith, smoothstep(0.22, 0.78, h));
        gl_FragColor = vec4(col, 1.0);
      }
    `
  });
  scene.add(new THREE.Mesh(skyGeo, skyMat));

  // Starfield + Milky Way Band (4500 stars)
  const starPos = [], starCol = [];
  for (let i = 0; i < 4500; i++) {
    const th = Math.random() * Math.PI * 2;
    const ph = Math.acos(Math.random() * 0.92 + 0.02);
    const r = 185 + Math.random() * 35;
    const x = r * Math.sin(ph) * Math.cos(th);
    const y = r * Math.cos(ph);
    const z = r * Math.sin(ph) * Math.sin(th);
    starPos.push(x, y, z);
    const c = new THREE.Color().setHSL(0.56 + Math.random() * 0.12, 0.45, 0.75 + Math.random() * 0.25);
    if (Math.random() < 0.22) c.setHSL(0.11, 0.85, 0.82);
    starCol.push(c.r, c.g, c.b);
  }
  const starGeo = new THREE.BufferGeometry();
  starGeo.setAttribute('position', new THREE.Float32BufferAttribute(starPos, 3));
  starGeo.setAttribute('color', new THREE.Float32BufferAttribute(starCol, 3));
  scene.add(new THREE.Points(starGeo, new THREE.PointsMaterial({
    size: 1.5, map: glowTex, vertexColors: true, transparent: true, opacity: 0.92,
    blending: THREE.AdditiveBlending, depthWrite: false
  })));

  // Flowing Silk Aurora Borealis Curtains (2 ribbons in northern sky)
  const auroraMat = new THREE.ShaderMaterial({
    transparent: true, depthWrite: false, side: THREE.DoubleSide, blending: THREE.AdditiveBlending,
    uniforms: { uTime: { value: 0 } },
    vertexShader: `
      uniform float uTime; varying vec2 vUv;
      void main() {
        vUv = uv;
        vec3 p = position;
        p.z += sin(uv.x * 9.0 + uTime * 0.45) * 14.0 + cos(uv.x * 16.0 - uTime * 0.65) * 6.0;
        p.y += sin(uv.x * 6.0 - uTime * 0.3) * 5.0;
        gl_Position = projectionMatrix * modelViewMatrix * vec4(p, 1.0);
      }
    `,
    fragmentShader: `
      uniform float uTime; varying vec2 vUv;
      void main() {
        float bands = sin(vUv.x * 28.0 + uTime * 0.9) * 0.5 + 0.5;
        float fine = sin(vUv.x * 64.0 - uTime * 1.4) * 0.5 + 0.5;
        float fadeX = smoothstep(0.0, 0.18, vUv.x) * (1.0 - smoothstep(0.82, 1.0, vUv.x));
        float fadeY = smoothstep(0.0, 0.25, vUv.y) * (1.0 - smoothstep(0.55, 1.0, vUv.y));
        vec3 c1 = vec3(0.10, 0.95, 0.72);
        vec3 c2 = vec3(0.28, 0.62, 1.0);
        vec3 c3 = vec3(0.75, 0.28, 0.95);
        vec3 col = mix(c1, c2, smoothstep(0.15, 0.65, vUv.y));
        col = mix(col, c3, smoothstep(0.55, 0.95, vUv.y));
        float alpha = fadeX * fadeY * (0.16 + 0.24 * bands + 0.12 * fine);
        gl_FragColor = vec4(col, alpha * 0.48);
      }
    `
  });
  const aurora1 = new THREE.Mesh(new THREE.PlaneGeometry(230, 42, 96, 8), auroraMat);
  aurora1.position.set(0, 74, -135);
  scene.add(aurora1);
  const aurora2 = new THREE.Mesh(new THREE.PlaneGeometry(190, 34, 80, 8), auroraMat);
  aurora2.position.set(22, 66, -118); aurora2.rotation.y = -0.18;
  scene.add(aurora2);

  // Cratered Ringed Supermoon with Soft Radial Dust Ring
  const moonGroup = new THREE.Group();
  moonGroup.position.set(-34, 58, -118);
  const moonMesh = new THREE.Mesh(
    new THREE.SphereGeometry(12.2, 48, 48),
    new THREE.MeshBasicMaterial({ map: createMoonTexture(), color: 0xe6f2ff })
  );
  moonGroup.add(moonMesh);
  const ringCanvas = document.createElement('canvas');
  ringCanvas.width = 256; ringCanvas.height = 32;
  const rctx = ringCanvas.getContext('2d');
  const rg = rctx.createLinearGradient(0, 0, 256, 0);
  rg.addColorStop(0, 'rgba(255,220,140,0)');
  rg.addColorStop(0.28, 'rgba(255,224,150,0.55)');
  rg.addColorStop(0.52, 'rgba(155,235,255,0.38)');
  rg.addColorStop(0.76, 'rgba(255,212,128,0.48)');
  rg.addColorStop(1, 'rgba(255,220,140,0)');
  rctx.fillStyle = rg; rctx.fillRect(0, 0, 256, 32);
  const ringTex = new THREE.CanvasTexture(ringCanvas);
  const moonRingGeo = new THREE.RingGeometry(15.5, 25.0, 96, 1);
  const rPos = moonRingGeo.attributes.position, rUv = moonRingGeo.attributes.uv;
  for (let i = 0; i < rPos.count; i++) {
    const r = Math.hypot(rPos.getX(i), rPos.getY(i));
    rUv.setXY(i, (r - 15.5) / 9.5, 0.5);
  }
  const ringMesh = new THREE.Mesh(moonRingGeo, new THREE.MeshBasicMaterial({
    map: ringTex, transparent: true, opacity: 0.72, side: THREE.DoubleSide,
    blending: THREE.AdditiveBlending, depthWrite: false
  }));
  ringMesh.rotation.set(1.24, 0.26, 0.16);
  moonGroup.add(ringMesh);
  const moonHalo = new THREE.Sprite(new THREE.SpriteMaterial({
    map: glowTex, color: 0x7bc6ff, transparent: true, opacity: 0.42, blending: THREE.AdditiveBlending
  }));
  moonHalo.scale.set(50, 50, 1);
  moonGroup.add(moonHalo);
  scene.add(moonGroup);

  // Continuous Organic 360° Moonlit Snowy Mountain Horizon Range (NO low-poly cones!)
  const mtGeo = new THREE.CylinderGeometry(138, 152, 1, 180, 12, true);
  const mp = mtGeo.attributes.position;
  const mCol = new Float32Array(mp.count * 3);
  for (let i = 0; i < mp.count; i++) {
    const x = mp.getX(i), y = mp.getY(i), z = mp.getZ(i);
    const ang = Math.atan2(z, x);
    const ridge = 14 + Math.sin(ang * 5.0) * 6.5 + Math.cos(ang * 11.0 + 1.3) * 4.2
                + Math.sin(ang * 23.0 - 0.7) * 2.1 + Math.cos(ang * 37.0) * 0.9;
    const ny = (y + 0.5) * ridge;
    mp.setY(i, ny - 1.5);
    const snowK = Math.max(0, Math.min(1, (y + 0.5 - 0.52) / 0.45));
    mCol[i * 3]     = 0.06 + snowK * 0.34;
    mCol[i * 3 + 1] = 0.11 + snowK * 0.44;
    mCol[i * 3 + 2] = 0.22 + snowK * 0.52;
  }
  mtGeo.setAttribute('color', new THREE.BufferAttribute(mCol, 3));
  mtGeo.computeVertexNormals();
  const mtMesh = new THREE.Mesh(mtGeo, new THREE.MeshBasicMaterial({
    vertexColors: true, side: THREE.BackSide, fog: true
  }));
  scene.add(mtMesh);

  // === 2. Real-Time Mirror Lake (Reflector + Rippled Water Overlay) ===
  const reflector = new Reflector(new THREE.CircleGeometry(130, 64), {
    clipBias: 0.003,
    textureWidth: Math.min(1024, Math.floor(window.innerWidth * 0.75)),
    textureHeight: Math.min(1024, Math.floor(window.innerHeight * 0.75)),
    color: 0x5c7ca3
  });
  reflector.rotation.x = -Math.PI / 2;
  reflector.position.y = 0.0;
  scene.add(reflector);

  const waterTint = new THREE.Mesh(
    new THREE.CircleGeometry(130, 64),
    new THREE.MeshPhysicalMaterial({
      color: 0x091830, transparent: true, opacity: 0.46, roughness: 0.14, metalness: 0.15
    })
  );
  waterTint.rotation.x = -Math.PI / 2;
  waterTint.position.y = 0.03;
  scene.add(waterTint);

  // === 3. Helper: Lantern Post, Palace Pavilion, Bridge, Walkways ===
  const lanterns = [];
  function addLantern(x, y, z, addLight = false) {
    const g = new THREE.Group();
    g.position.set(x, y, z);
    const body = new THREE.Mesh(new THREE.SphereGeometry(0.36, 12, 10), matLantern);
    body.scale.set(1, 1.25, 1);
    g.add(body);
    const capTop = new THREE.Mesh(new THREE.CylinderGeometry(0.22, 0.28, 0.12, 10), matGold);
    capTop.position.y = 0.44; g.add(capTop);
    const capBot = new THREE.Mesh(new THREE.CylinderGeometry(0.26, 0.18, 0.12, 10), matGold);
    capBot.position.y = -0.44; g.add(capBot);
    if (addLight) {
      const pl = new THREE.PointLight(0xff8c3a, 5.5, 18, 1.6);
      g.add(pl);
    }
    scene.add(g);
    lanterns.push({ mesh: g, baseX: x, ph: Math.random() * 6.28 });
  }

  function addPost(x, y, z, h = 3.2, withLight = false) {
    const p = new THREE.Mesh(new THREE.CylinderGeometry(0.12, 0.16, h, 8), matMarble);
    p.position.set(x, y + h * 0.5, z); scene.add(p);
    const arm = new THREE.Mesh(new THREE.BoxGeometry(0.7, 0.08, 0.08), matGold);
    arm.position.set(x + (x < 0 ? 0.3 : -0.3), y + h - 0.15, z); scene.add(arm);
    addLantern(x + (x < 0 ? 0.58 : -0.58), y + h - 0.65, z, withLight);
  }

  function addPagoda(cx, cz, baseW, tiers, rotY = 0) {
    const grp = new THREE.Group();
    grp.position.set(cx, 0, cz);
    grp.rotation.y = rotY;

    // Marble terrace foundation
    const base = new THREE.Mesh(new THREE.BoxGeometry(baseW * 1.45, 1.5, baseW * 1.45), matMarble);
    base.position.y = 0.75; grp.add(base);
    let curY = 1.5;

    for (let t = 0; t < tiers; t++) {
      const sc = Math.pow(0.76, t);
      const w = baseW * sc;
      const h = 4.2 - t * 0.45;
      // Glowing carved window core
      const core = new THREE.Mesh(new THREE.BoxGeometry(w, h, w), matWin);
      core.position.y = curY + h * 0.5; grp.add(core);
      // 4 Crimson corner columns
      for (let sx of [-1, 1]) for (let sz of [-1, 1]) {
        const col = new THREE.Mesh(new THREE.CylinderGeometry(0.24 * sc, 0.28 * sc, h, 10), matPillar);
        col.position.set(sx * w * 0.52, curY + h * 0.5, sz * w * 0.52);
        grp.add(col);
      }
      // Swooping Glazed Snow Roof (4-sided pyramid + upturned gold tips)
      const roofH = 2.6 * sc;
      const roof = new THREE.Mesh(new THREE.ConeGeometry(w * 1.15, roofH, 4), matRoof);
      roof.rotation.y = Math.PI / 4;
      roof.position.y = curY + h + roofH * 0.45;
      grp.add(roof);
      // Hanging corner lanterns on ground tier
      if (t === 0) {
        for (let sx of [-1, 1]) for (let sz of [-1, 1]) {
          const lx = sx * w * 0.78, lz = sz * w * 0.78;
          const lMesh = new THREE.Mesh(new THREE.SphereGeometry(0.32, 10, 8), matLantern);
          lMesh.position.set(lx, curY + h - 0.55, lz);
          grp.add(lMesh);
        }
        const glow = new THREE.PointLight(0xff9a44, 14, 34, 1.5);
        glow.position.set(0, curY + h * 0.8, 0);
        grp.add(glow);
      }
      curY += h + roofH * 0.78;
    }
    // Golden Spire Finial
    const spire = new THREE.Mesh(new THREE.ConeGeometry(0.35, 3.2, 8), matGold);
    spire.position.y = curY + 1.5; grp.add(spire);
    scene.add(grp);
  }

  // Place 4 Grand Snow Palaces flanking the Mirror Lake
  addPagoda(-25, 19, 8.8, 3, 0.12);
  addPagoda( 25, 19, 8.8, 3, -0.12);
  addPagoda(-28, 3, 7.6, 2, 0.25);
  addPagoda( 28, -2, 9.6, 4, -0.22);

  // South Arrival Plaza (z: 28..44)
  const southPlaza = new THREE.Mesh(new THREE.BoxGeometry(27, 1.8, 16.5), matMarble);
  southPlaza.position.set(0, 0, 36.2); scene.add(southPlaza);
  for (let x of [-10, -4.5, 4.5, 10]) addPost(x, 0.9, 29.2, 3.2, Math.abs(x) < 6);

  // Zone 1: Arched Jade Bridge (z: 10..28)
  const segs = 24;
  for (let i = 0; i < segs; i++) {
    const u0 = i / segs, u1 = (i + 1) / segs, um = (u0 + u1) * 0.5;
    const z0 = 10 + u0 * 18, z1 = 10 + u1 * 18, zm = (z0 + z1) * 0.5;
    const y0 = 0.9 + Math.sin(u0 * Math.PI) * 2.5;
    const y1 = 0.9 + Math.sin(u1 * Math.PI) * 2.5;
    const ym = (y0 + y1) * 0.5;
    const slope = Math.atan2(y1 - y0, z1 - z0);
    const step = new THREE.Mesh(new THREE.BoxGeometry(7.2, 0.55, 1.05), matMarble);
    step.position.set(0, ym - 0.25, zm); step.rotation.x = -slope;
    scene.add(step);
    // Carved marble balustrades
    for (let sx of [-3.4, 3.4]) {
      const rail = new THREE.Mesh(new THREE.BoxGeometry(0.24, 0.95, 1.05), matMarble);
      rail.position.set(sx, ym + 0.45, zm); rail.rotation.x = -slope;
      scene.add(rail);
      if (i % 6 === 3) addPost(sx, ym, zm, 2.2, i === 9);
    }
  }

  // === 4. Zone 2: Central Ring Terrace & Giant Glowing Crystal Lotus ===
  const ringShape = new THREE.Shape();
  ringShape.absarc(0, 0, 13.8, 0, Math.PI * 2, false);
  const hole = new THREE.Path();
  hole.absarc(0, 0, 5.7, 0, Math.PI * 2, true);
  ringShape.holes.push(hole);
  const ringGeo = new THREE.ExtrudeGeometry(ringShape, { depth: 1.4, bevelEnabled: true, bevelThickness: 0.12, bevelSize: 0.12 });
  ringGeo.rotateX(Math.PI / 2);
  const ringMeshFloor = new THREE.Mesh(ringGeo, matMarble);
  ringMeshFloor.position.y = 0.9;
  scene.add(ringMeshFloor);

  // Giant Translucent Glowing Crystal Lotus in the Center Pool!
  const lotusGroup = new THREE.Group();
  lotusGroup.position.set(0, 0.15, 0);
  const petalShape = new THREE.Shape();
  petalShape.moveTo(0, 0);
  petalShape.quadraticCurveTo(1.25, 1.4, 0, 4.2);
  petalShape.quadraticCurveTo(-1.25, 1.4, 0, 0);
  const petalGeo = new THREE.ExtrudeGeometry(petalShape, { depth: 0.14, bevelEnabled: true, bevelThickness: 0.08, bevelSize: 0.08 });
  petalGeo.translate(0, 0, -0.07);

  const lotusTiers = [
    { n: 12, sc: 1.25, tilt: 1.22, col: 0x38d8ff, em: 0x1688cc, ei: 0.95 },
    { n: 10, sc: 1.02, tilt: 0.92, col: 0xff72b6, em: 0xd93684, ei: 1.15 },
    { n:  8, sc: 0.78, tilt: 0.62, col: 0xffa6d0, em: 0xff5a9c, ei: 1.35 },
    { n:  6, sc: 0.54, tilt: 0.34, col: 0xffe48a, em: 0xffaa28, ei: 1.65 }
  ];
  const lotusRings = [];
  for (let tr of lotusTiers) {
    const tierGrp = new THREE.Group();
    const matP = new THREE.MeshPhysicalMaterial({
      color: tr.col, emissive: tr.em, emissiveIntensity: tr.ei,
      roughness: 0.15, metalness: 0.1, transparent: true, opacity: 0.88, clearcoat: 1.0
    });
    for (let i = 0; i < tr.n; i++) {
      const holder = new THREE.Group();
      holder.rotation.y = (i / tr.n) * Math.PI * 2;
      const pm = new THREE.Mesh(petalGeo, matP);
      pm.scale.setScalar(tr.sc);
      pm.rotation.x = tr.tilt;
      holder.add(pm);
      tierGrp.add(holder);
    }
    lotusGroup.add(tierGrp);
    lotusRings.push(tierGrp);
  }
  const lotusCore = new THREE.Mesh(
    new THREE.SphereGeometry(1.15, 24, 24),
    new THREE.MeshBasicMaterial({ color: 0xfff2b2 })
  );
  lotusCore.position.y = 1.4;
  lotusGroup.add(lotusCore);
  const lotusLight = new THREE.PointLight(0xff88cc, 18, 32, 1.5);
  lotusLight.position.set(0, 3.2, 0);
  lotusGroup.add(lotusLight);
  scene.add(lotusGroup);

  // Expanding glowing water ripple rings around the Lotus
  const rippleRings = [];
  for (let i = 0; i < 3; i++) {
    const rm = new THREE.Mesh(
      new THREE.RingGeometry(4.2, 4.45, 64),
      new THREE.MeshBasicMaterial({
        color: 0x72eaff, transparent: true, opacity: 0.55, side: THREE.DoubleSide,
        blending: THREE.AdditiveBlending, depthWrite: false
      })
    );
    rm.rotation.x = -Math.PI / 2; rm.position.y = 0.08;
    scene.add(rm);
    rippleRings.push({ mesh: rm, ph: i / 3 });
  }

  // === 5. Zone 3: West Boardwalk & Stag Wishing Sakura-Frost Forest ===
  const bw = new THREE.Mesh(new THREE.BoxGeometry(5.0, 0.45, 21), matMarble);
  bw.position.set(-18, 0.72, -8); bw.rotation.y = Math.atan2(-14, -12);
  scene.add(bw);
  const westIsland = new THREE.Mesh(new THREE.CylinderGeometry(12.2, 13.5, 1.9, 32), matSnow);
  westIsland.position.set(-27, 0, -15); scene.add(westIsland);

  const matBark = new THREE.MeshStandardMaterial({ color: 0x2d1e2b, roughness: 0.88 });
  const petalPositions = [], petalColors = [];
  for (let i = 0; i < 11; i++) {
    const a = (i / 11) * Math.PI * 2 + 0.18;
    const rad = 7.4 + (i % 3) * 1.6;
    const tx = -27 + Math.cos(a) * rad, tz = -15 + Math.sin(a) * rad;
    const tree = new THREE.Group();
    tree.position.set(tx, 0.95, tz);
    const trunk = new THREE.Mesh(new THREE.CylinderGeometry(0.14, 0.30, 4.6, 8), matBark);
    trunk.position.y = 2.3; trunk.rotation.z = (i % 2 === 0 ? 1 : -1) * 0.08; tree.add(trunk);
    // 3 Graceful spreading branches
    for (let b = 0; b < 3; b++) {
      const ba = b * 2.1 + i;
      const br = new THREE.Mesh(new THREE.CylinderGeometry(0.05, 0.12, 2.8, 6), matBark);
      br.position.set(Math.cos(ba) * 0.9, 4.3, Math.sin(ba) * 0.9);
      br.rotation.set(Math.sin(ba) * 0.65, 0, -Math.cos(ba) * 0.65);
      tree.add(br);
    }
    scene.add(tree);
    // Delicate luminous sakura / frost-crystal particle canopy (240 soft glowing clusters per tree!)
    const isPink = i % 2 === 0;
    for (let k = 0; k < 240; k++) {
      const u = Math.random() * Math.PI * 2, v = Math.acos(2 * Math.random() - 1);
      const cr = 1.2 + Math.pow(Math.random(), 0.6) * 2.6;
      const px = tx + Math.sin(v) * Math.cos(u) * cr * 1.15;
      const py = 5.4 + Math.cos(v) * cr * 0.72;
      const pz = tz + Math.sin(v) * Math.sin(u) * cr * 1.15;
      petalPositions.push(px, py, pz);
      if (isPink) petalColors.push(1.0, 0.68 + Math.random() * 0.24, 0.86 + Math.random() * 0.14);
      else petalColors.push(0.55 + Math.random() * 0.25, 0.90 + Math.random() * 0.1, 1.0);
    }
    if (i % 3 === 0) addLantern(tx + 0.9, 3.8, tz, i === 0);
  }
  const treeCanopyGeo = new THREE.BufferGeometry();
  treeCanopyGeo.setAttribute('position', new THREE.Float32BufferAttribute(petalPositions, 3));
  treeCanopyGeo.setAttribute('color', new THREE.Float32BufferAttribute(petalColors, 3));
  scene.add(new THREE.Points(treeCanopyGeo, new THREE.PointsMaterial({
    size: 0.85, map: glowTex, vertexColors: true, transparent: true, opacity: 0.78,
    depthWrite: false
  })));

  // Luminous Golden Wishing Crystal Pedestal (positioned cleanly beside the Stag!)
  const ped = new THREE.Mesh(new THREE.CylinderGeometry(0.65, 1.0, 1.35, 12), matMarble);
  ped.position.set(-24.2, 1.62, -17.5); scene.add(ped);
  const matCrystalOrb = new THREE.MeshStandardMaterial({
    color: 0xffe49e, emissive: 0xffaa33, emissiveIntensity: 1.85, roughness: 0.15, metalness: 0.3
  });
  const orb = new THREE.Mesh(new THREE.OctahedronGeometry(0.55, 0), matCrystalOrb);
  orb.position.set(-24.2, 2.9, -17.5); scene.add(orb);
  const pedLight = new THREE.PointLight(0xffcc66, 12, 22, 1.5);
  pedLight.position.set(-24.2, 3.2, -17.5); scene.add(pedLight);

  // === 6. Zone 4: North Grand Staircase & Stargazing Firework Altar ===
  for (let i = 0; i < 18; i++) {
    const u = i / 17;
    const st = new THREE.Mesh(new THREE.BoxGeometry(7.6, 0.42, 1.05), matMarble);
    st.position.set(0, 0.8 + u * 3.7, -12.5 - u * 14.5);
    scene.add(st);
    if (i % 6 === 0) {
      addPost(-3.6, 0.9 + u * 3.7, -12.5 - u * 14.5, 2.4, i === 12);
      addPost( 3.6, 0.9 + u * 3.7, -12.5 - u * 14.5, 2.4, false);
    }
  }
  const altar = new THREE.Mesh(new THREE.CylinderGeometry(11.8, 13.0, 9.2, 32), matMarble);
  altar.position.set(0, 0, -35); scene.add(altar);
  const altarRing = new THREE.Mesh(new THREE.TorusGeometry(11.4, 0.22, 12, 64), matGold);
  altarRing.rotation.x = Math.PI / 2; altarRing.position.set(0, 4.68, -35); scene.add(altarRing);
  // Grand Celestial Astrolabe Archway framing the 2027 Sky Blessing cleanly inside!
  const archOuter = new THREE.Mesh(new THREE.TorusGeometry(11.6, 0.20, 12, 64, Math.PI), matGold);
  archOuter.position.set(0, 4.6, -42.5); scene.add(archOuter);
  const archInner = new THREE.Mesh(new THREE.TorusGeometry(10.6, 0.09, 10, 64, Math.PI), new THREE.MeshBasicMaterial({ color: 0x72eaff }));
  archInner.position.set(0, 4.6, -42.5); scene.add(archInner);
  for (let i = 0; i < 8; i++) {
    const a = (i / 8) * Math.PI * 2 + 0.39;
    addPost(Math.cos(a) * 10.6, 4.6, -35 + Math.sin(a) * 10.6, 3.0, i % 4 === 0);
  }

  // === 7. Atmospheric Falling Snowflakes & Rising Golden Embers ===
  const snowN = 1400, sPos = new Float32Array(snowN * 3), sCol = new Float32Array(snowN * 3);
  for (let i = 0; i < snowN; i++) {
    sPos[i * 3] = (Math.random() - 0.5) * 120;
    sPos[i * 3 + 1] = Math.random() * 48;
    sPos[i * 3 + 2] = (Math.random() - 0.5) * 120;
    const ember = i % 5 === 0;
    sCol[i * 3] = ember ? 1.0 : 0.85;
    sCol[i * 3 + 1] = ember ? 0.78 : 0.95;
    sCol[i * 3 + 2] = ember ? 0.32 : 1.0;
  }
  const snowGeo = new THREE.BufferGeometry();
  snowGeo.setAttribute('position', new THREE.BufferAttribute(sPos, 3));
  snowGeo.setAttribute('color', new THREE.BufferAttribute(sCol, 3));
  const snowPts = new THREE.Points(snowGeo, new THREE.PointsMaterial({
    size: 0.42, map: glowTex, vertexColors: true, transparent: true, opacity: 0.82,
    blending: THREE.AdditiveBlending, depthWrite: false
  }));
  scene.add(snowPts);

  return {
    update(t, dt) {
      auroraMat.uniforms.uTime.value = t;
      ringMesh.rotation.z = t * 0.06;
      orb.rotation.y = t * 1.4;
      orb.position.y = 2.9 + Math.sin(t * 2.2) * 0.22;
      for (let i = 0; i < lotusRings.length; i++) {
        lotusRings[i].rotation.y = t * (i % 2 === 0 ? 0.08 : -0.06);
      }
      for (let r of rippleRings) {
        const u = (t * 0.28 + r.ph) % 1;
        const sc = 0.85 + u * 1.45;
        r.mesh.scale.set(sc, sc, 1);
        r.mesh.material.opacity = (1 - u) * 0.55;
      }
      for (let l of lanterns) {
        l.mesh.rotation.z = Math.sin(t * 1.6 + l.ph) * 0.06;
      }
      const p = snowGeo.attributes.position.array;
      for (let i = 0; i < snowN; i++) {
        const ember = i % 5 === 0;
        p[i * 3 + 1] += (ember ? 1.4 : -1.8) * dt;
        p[i * 3] += Math.sin(t * 0.7 + i) * 0.35 * dt;
        if (p[i * 3 + 1] < 0.2) p[i * 3 + 1] = 48;
        if (p[i * 3 + 1] > 48) p[i * 3 + 1] = 0.5;
      }
      snowGeo.attributes.position.needsUpdate = true;
    }
  };
}
