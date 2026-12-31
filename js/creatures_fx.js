import * as THREE from 'three';
import { createGlowSprite, createSkyTextTexture } from './textures.js';

export function buildCreaturesAndFX(scene, config, playSfx) {
  const glowTex = createGlowSprite();

  // === 1. Celestial Crystal Stag (West Wishing Island: 3/4 graceful hero pose!) ===
  const stag = new THREE.Group();
  stag.position.set(-28.4, 0.95, -15.8);
  stag.rotation.y = 1.65;

  const matStagBody = new THREE.MeshPhysicalMaterial({
    color: 0xffe4a8, emissive: 0xff9a38, emissiveIntensity: 0.72,
    roughness: 0.25, metalness: 0.2, transparent: true, opacity: 0.92, clearcoat: 1.0
  });
  const matAntler = new THREE.MeshStandardMaterial({
    color: 0x8ef4ff, emissive: 0x38d8ff, emissiveIntensity: 1.85, roughness: 0.2
  });

  // Torso
  const torso = new THREE.Mesh(new THREE.CapsuleGeometry(0.62, 1.55, 8, 16), matStagBody);
  torso.rotation.x = Math.PI / 2; torso.position.set(0, 1.95, 0); stag.add(torso);
  // Neck & Head Group (turns toward player!)
  const stagHeadGrp = new THREE.Group();
  stagHeadGrp.position.set(0, 2.3, 0.95);
  const neck = new THREE.Mesh(new THREE.CylinderGeometry(0.24, 0.42, 1.35, 12), matStagBody);
  neck.position.set(0, 0.55, 0.22); neck.rotation.x = 0.35; stagHeadGrp.add(neck);
  const head = new THREE.Mesh(new THREE.ConeGeometry(0.32, 0.95, 12), matStagBody);
  head.rotation.x = Math.PI * 0.42; head.position.set(0, 1.15, 0.62); stagHeadGrp.add(head);
  // Branching Luminous Antlers
  for (let side of [-1, 1]) {
    const beam = new THREE.Mesh(new THREE.CylinderGeometry(0.04, 0.08, 1.85, 8), matAntler);
    beam.position.set(side * 0.45, 2.0, 0.25);
    beam.rotation.set(-0.35, 0, -side * 0.45);
    stagHeadGrp.add(beam);
    for (let b = 0; b < 3; b++) {
      const tine = new THREE.Mesh(new THREE.CylinderGeometry(0.02, 0.05, 0.72, 6), matAntler);
      tine.position.set(side * (0.48 + b * 0.22), 1.95 + b * 0.38, 0.38 - b * 0.14);
      tine.rotation.set(0.3, 0, -side * 0.2);
      stagHeadGrp.add(tine);
    }
  }
  stag.add(stagHeadGrp);
  // 4 Slender Legs
  const legPos = [[-0.36, 0.85], [0.36, 0.85], [-0.36, -0.85], [0.36, -0.85]];
  for (let [lx, lz] of legPos) {
    const leg = new THREE.Mesh(new THREE.CylinderGeometry(0.09, 0.14, 1.85, 8), matStagBody);
    leg.position.set(lx, 0.92, lz); stag.add(leg);
  }
  const stagLight = new THREE.PointLight(0x88eeff, 10, 22, 1.6);
  stagLight.position.set(0, 3.6, 0.5); stag.add(stagLight);
  scene.add(stag);

  // === 2. Soaring Ice-Fire Celestial Phoenix (Circles above Altar & Moon) ===
  const phoenix = new THREE.Group();
  const matPhxBody = new THREE.MeshStandardMaterial({
    color: 0x9ef4ff, emissive: 0x2ec8ff, emissiveIntensity: 1.45, roughness: 0.2
  });
  const matPhxGold = new THREE.MeshStandardMaterial({
    color: 0xffd268, emissive: 0xff9824, emissiveIntensity: 1.75, roughness: 0.2
  });
  const pBody = new THREE.Mesh(new THREE.ConeGeometry(0.65, 4.2, 12), matPhxBody);
  pBody.rotation.x = Math.PI / 2; phoenix.add(pBody);

  const wingShape = new THREE.Shape();
  wingShape.moveTo(0, 0);
  wingShape.quadraticCurveTo(3.2, 1.6, 7.2, -1.2);
  wingShape.quadraticCurveTo(4.2, -2.4, 0, -2.8);
  const wingGeo = new THREE.ExtrudeGeometry(wingShape, { depth: 0.12, bevelEnabled: false });
  wingGeo.rotateX(Math.PI / 2);

  const wingL = new THREE.Mesh(wingGeo, matPhxBody);
  wingL.position.set(0.3, 0.1, 0.6); phoenix.add(wingL);
  const wingR = new THREE.Mesh(wingGeo, matPhxBody);
  wingR.scale.x = -1; wingR.position.set(-0.3, 0.1, 0.6); phoenix.add(wingR);

  // 5 Trailing Fire-Gold Tail Plumes
  const tailRibbons = [];
  for (let i = -2; i <= 2; i++) {
    const tr = new THREE.Mesh(new THREE.BoxGeometry(0.22, 0.06, 9.5 - Math.abs(i) * 1.4), i % 2 === 0 ? matPhxGold : matPhxBody);
    tr.position.set(i * 0.45, 0, -5.8);
    phoenix.add(tr);
    tailRibbons.push(tr);
  }
  scene.add(phoenix);

  // === 3. Giant Glowing 3D Sky Blessing Banner (Name + 2027 + Message) ===
  const skyTextMat = new THREE.MeshBasicMaterial({
    map: createSkyTextTexture(config.name, '2027', config.msg),
    transparent: true, opacity: 0.96, side: THREE.DoubleSide,
    blending: THREE.AdditiveBlending, depthWrite: false
  });
  const skyBanner = new THREE.Mesh(new THREE.PlaneGeometry(58, 22), skyTextMat);
  skyBanner.position.set(0, 31, -86);
  scene.add(skyBanner);

  function refreshSkyText(name, msg) {
    if (skyTextMat.map) skyTextMat.map.dispose();
    skyTextMat.map = createSkyTextTexture(name, '2027', msg);
    skyTextMat.needsUpdate = true;
  }

  // === 4. Floating Wishing Sky Lanterns (Interactive E / Button) ===
  const skyLanterns = [];
  const matSkyLantern = new THREE.MeshStandardMaterial({
    color: 0xffaa44, emissive: 0xff7722, emissiveIntensity: 2.2, roughness: 0.4, side: THREE.DoubleSide
  });
  function spawnWishingLantern(px, py, pz) {
    const g = new THREE.Group();
    g.position.set(px, py + 1.1, pz);
    const cone = new THREE.Mesh(new THREE.CylinderGeometry(0.42, 0.26, 0.72, 8, 1, true), matSkyLantern);
    g.add(cone);
    const core = new THREE.Mesh(new THREE.SphereGeometry(0.12, 8, 8), new THREE.MeshBasicMaterial({ color: 0xfff8cc }));
    core.position.y = -0.18; g.add(core);
    scene.add(g);
    skyLanterns.push({ mesh: g, vy: 1.4 + Math.random() * 0.8, drift: Math.random() * 6.28, age: 0 });
  }
  // Pre-seed 16 floating sky lanterns in the night sky for instant romantic ambiance
  for (let i = 0; i < 16; i++) {
    spawnWishingLantern((Math.random() - 0.5) * 75, 10 + Math.random() * 34, -20 - Math.random() * 60);
  }

  // === 5. High-Craft 3D Physics Fireworks + Real-Time Palace Flash Light ===
  const fwFlash = new THREE.PointLight(0xffcc66, 0, 140, 1.3);
  fwFlash.position.set(0, 38, -55);
  scene.add(fwFlash);

  const FW_PALETTES = [
    [0xffd25a, 0xff7e2b], // Molten Gold
    [0xff3d8b, 0xffc857], // Sakura Magenta & Gold
    [0x45f0ff, 0xa855ff], // Neon Cyan & Amethyst
    [0xff82b2, 0xfff2a6], // Rose Champagne
    [0x5cffcb, 0xffd56b]  // Jade Emerald & Gold
  ];
  const activeBursts = [];

  function launchFirework(tx, ty, tz, playAudio = true) {
    const pal = FW_PALETTES[Math.floor(Math.random() * FW_PALETTES.length)];
    const c1 = new THREE.Color(pal[0]), c2 = new THREE.Color(pal[1]);
    const count = 180;
    const pos = new Float32Array(count * 3);
    const col = new Float32Array(count * 3);
    const vel = [];
    const isRing = Math.random() < 0.28;

    for (let i = 0; i < count; i++) {
      pos[i * 3] = tx; pos[i * 3 + 1] = ty; pos[i * 3 + 2] = tz;
      const c = i % 3 === 0 ? c2 : c1;
      col[i * 3] = c.r; col[i * 3 + 1] = c.g; col[i * 3 + 2] = c.b;
      if (isRing && i < 110) {
        const a = (i / 110) * Math.PI * 2;
        const spd = 16 + Math.random() * 2;
        vel.push(Math.cos(a) * spd, (Math.random() - 0.5) * 2.5, Math.sin(a) * spd);
      } else {
        const u = Math.random() * 2 - 1, a = Math.random() * Math.PI * 2;
        const s = Math.sqrt(1 - u * u);
        const spd = (isRing ? 8 : 13) + Math.random() * 10;
        vel.push(s * Math.cos(a) * spd, u * spd + 2.0, s * Math.sin(a) * spd);
      }
    }
    const geo = new THREE.BufferGeometry();
    geo.setAttribute('position', new THREE.BufferAttribute(pos, 3));
    geo.setAttribute('color', new THREE.BufferAttribute(col, 3));
    const mat = new THREE.PointsMaterial({
      size: 1.55, map: glowTex, vertexColors: true, transparent: true, opacity: 1.0,
      blending: THREE.AdditiveBlending, depthWrite: false
    });
    const pts = new THREE.Points(geo, mat);
    scene.add(pts);
    activeBursts.push({ pts, geo, mat, vel, age: 0, maxAge: 2.6 + Math.random() * 0.7 });

    // Illuminate the snow palaces & lake with firework color!
    fwFlash.position.set(tx, ty, tz);
    fwFlash.color.copy(c1);
    fwFlash.intensity = 42;
    if (playAudio && playSfx) {
      playSfx(Math.random() < 0.45 ? 'bursts' : 'boom', 0.52);
    }
  }

  // Pre-seed 5 vibrant multi-altitude bursts so both bridge & altar views look immediately breathtaking
  launchFirework(-22, 42, -68, false);
  launchFirework( 24, 44, -64, false);
  launchFirework(  2, 48, -74, false);
  launchFirework(-16, 32, -82, false);
  launchFirework( 18, 34, -80, false);

  let nextAutoFw = 1.8;

  return {
    refreshSkyText,
    spawnWishingLantern,
    launchFirework,
    update(t, dt, playerPos) {
      // Stag gentle breathing + turns head toward nearby player
      stag.position.y = 0.95 + Math.sin(t * 2.1) * 0.04;
      const distStag = Math.hypot(playerPos.x - stag.position.x, playerPos.z - stag.position.z);
      if (distStag < 16) {
        const ang = Math.atan2(playerPos.x - stag.position.x, playerPos.z - stag.position.z) - stag.rotation.y;
        stagHeadGrp.rotation.y += (Math.max(-0.85, Math.min(0.85, ang)) - stagHeadGrp.rotation.y) * Math.min(1, dt * 3);
      } else {
        stagHeadGrp.rotation.y = Math.sin(t * 0.7) * 0.35;
      }

      // Phoenix graceful circular soaring above the palace & moon
      const pa = t * 0.28;
      const pr = 34;
      const px = Math.cos(pa) * pr, pz = -26 + Math.sin(pa) * pr * 0.85;
      const py = 27 + Math.sin(t * 0.85) * 3.5;
      phoenix.position.set(px, py, pz);
      phoenix.rotation.y = Math.atan2(-Math.sin(pa) * pr, Math.cos(pa) * pr * 0.85);
      phoenix.rotation.z = 0.24;
      const flap = Math.sin(t * 4.8) * 0.45;
      wingL.rotation.z = flap; wingR.rotation.z = -flap;
      for (let i = 0; i < tailRibbons.length; i++) {
        tailRibbons[i].rotation.x = Math.sin(t * 5.2 + i * 0.6) * 0.14;
      }

      // Sky Banner subtle hover
      skyBanner.position.y = 31.5 + Math.sin(t * 0.9) * 0.65;

      // Wishing Lanterns float up
      for (let i = skyLanterns.length - 1; i >= 0; i--) {
        const l = skyLanterns[i];
        l.age += dt;
        l.mesh.position.y += l.vy * dt;
        l.mesh.position.x += Math.sin(t * 0.7 + l.drift) * 0.45 * dt;
        if (l.mesh.position.y > 78) {
          l.mesh.position.y = 6 + Math.random() * 6;
        }
      }

      // Auto festive fireworks
      nextAutoFw -= dt;
      if (nextAutoFw <= 0) {
        nextAutoFw = 1.6 + Math.random() * 1.9;
        launchFirework((Math.random() - 0.5) * 68, 34 + Math.random() * 18, -56 - Math.random() * 34, true);
      }

      // Update active firework bursts
      fwFlash.intensity = Math.max(0, fwFlash.intensity - dt * 55);
      for (let i = activeBursts.length - 1; i >= 0; i--) {
        const b = activeBursts[i];
        b.age += dt;
        if (b.age >= b.maxAge) {
          scene.remove(b.pts); b.geo.dispose(); b.mat.dispose();
          activeBursts.splice(i, 1);
          continue;
        }
        const arr = b.geo.attributes.position.array;
        const drag = Math.exp(-1.15 * dt);
        for (let k = 0; k < b.vel.length; k += 3) {
          b.vel[k] *= drag;
          b.vel[k + 1] = b.vel[k + 1] * drag - 5.2 * dt;
          b.vel[k + 2] *= drag;
          arr[k] += b.vel[k] * dt;
          arr[k + 1] += b.vel[k + 1] * dt;
          arr[k + 2] += b.vel[k + 2] * dt;
        }
        b.geo.attributes.position.needsUpdate = true;
        b.mat.opacity = Math.max(0, 1 - Math.pow(b.age / b.maxAge, 1.8));
      }
    }
  };
}
