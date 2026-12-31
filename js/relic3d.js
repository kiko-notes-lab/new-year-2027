// Jewelry-Grade Interactive 3D Relic: Celestial Armillary Astrolabe × Iridescent Crystal Lotus × Star Gem
// Self-hosted Three.js (zero external CDN), PMREM studio reflections (zero plastic look!), 360° drag + zoom + click pulse
import * as THREE from 'three';

export function createInteractiveRelic3D(container, onPulse) {
  let renderer, scene, camera, root, innerLotus, rings = [], gem, dustPts;
  let active = false, pulseEnergy = 0;
  let rotY = 0.25, rotX = 0.22, velY = 0.004, velX = 0;
  let targetZ = 11.2, curZ = 11.2;

  try {
    renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true, powerPreference: 'high-performance', preserveDrawingBuffer: true });
    renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
    renderer.setSize(window.innerWidth, window.innerHeight);
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    renderer.toneMappingExposure = 1.28;
    container.appendChild(renderer.domElement);

    scene = new THREE.Scene();
    camera = new THREE.PerspectiveCamera(42, window.innerWidth / window.innerHeight, 0.1, 100);
    camera.position.set(0, 0.2, curZ);

    // Procedural Studio PMREM Environment Map -> Authentic Luxury Gold & Crystal Reflections!
    const pmrem = new THREE.PMREMGenerator(renderer);
    const envScene = new THREE.Scene();
    envScene.background = new THREE.Color(0x091226);
    const panelSpecs = [
      { pos: [6, 6, 6],   sc: [8, 5, 0.2], col: 0xffe4b2 }, // Warm 2600K studio softbox
      { pos: [-7, 5, 4],  sc: [7, 5, 0.2], col: 0x8cd8ff }, // Cool moonlight rim softbox
      { pos: [0, -6, 4],  sc: [9, 3, 0.2], col: 0xffb26b }, // Warm river bounce reflection
      { pos: [0, 8, -5],  sc: [10, 4, 0.2], col: 0xd8f0ff } // Overhead starlight strip
    ];
    for (const p of panelSpecs) {
      const m = new THREE.Mesh(new THREE.BoxGeometry(...p.sc), new THREE.MeshBasicMaterial({ color: p.col }));
      m.position.set(...p.pos); m.lookAt(0, 0, 0); envScene.add(m);
    }
    scene.environment = pmrem.fromScene(envScene, 0.04).texture;
    pmrem.dispose();

    // Precision Studio 3-Point Lights
    const keyLight = new THREE.DirectionalLight(0xffe1a8, 2.8); keyLight.position.set(6, 8, 7); scene.add(keyLight);
    const rimLight = new THREE.DirectionalLight(0x74d8ff, 2.2); rimLight.position.set(-7, 4, -5); scene.add(rimLight);
    const corePt = new THREE.PointLight(0xffb86c, 16, 18, 1.6); corePt.position.set(0, 0.6, 0.5); scene.add(corePt);

    // Luxury PBR Materials (NO flat plastic!)
    const matGold = new THREE.MeshPhysicalMaterial({
      color: 0xf4c468, metalness: 0.96, roughness: 0.16, clearcoat: 0.8, clearcoatRoughness: 0.12
    });
    const matRoseGold = new THREE.MeshPhysicalMaterial({
      color: 0xf0a68a, metalness: 0.92, roughness: 0.20, clearcoat: 0.7
    });
    const matCrystalOuter = new THREE.MeshPhysicalMaterial({
      color: 0xaeeeff, metalness: 0.06, roughness: 0.06,
      transmission: 0.78, thickness: 1.4, ior: 1.52,
      iridescence: 0.95, iridescenceIOR: 1.38, clearcoat: 1.0,
      emissive: 0x165e88, emissiveIntensity: 0.35
    });
    const matCrystalInner = new THREE.MeshPhysicalMaterial({
      color: 0xffc6df, metalness: 0.05, roughness: 0.07,
      transmission: 0.72, thickness: 1.1, ior: 1.50,
      iridescence: 0.9, clearcoat: 1.0,
      emissive: 0x9c2c64, emissiveIntensity: 0.42
    });
    const matGem = new THREE.MeshPhysicalMaterial({
      color: 0xfff4cc, metalness: 0.15, roughness: 0.04,
      emissive: 0xffbe48, emissiveIntensity: 1.25, clearcoat: 1.0
    });

    root = new THREE.Group();
    root.position.y = -0.35;
    scene.add(root);

    // 1. Three Precision Engraved Celestial Armillary Rings (浑天星轨金环)
    const ringSpecs = [
      { r: 3.15, tube: 0.055, mat: matGold,     tilt: [0.35, 0.0, 0.15], ticks: 24 },
      { r: 2.62, tube: 0.045, mat: matRoseGold, tilt: [-0.65, 0.4, 0.25], ticks: 16 },
      { r: 2.12, tube: 0.036, mat: matGold,     tilt: [1.15, -0.3, 0.1], ticks: 12 }
    ];
    for (const rs of ringSpecs) {
      const rg = new THREE.Group();
      rg.rotation.set(...rs.tilt);
      const torus = new THREE.Mesh(new THREE.TorusGeometry(rs.r, rs.tube, 20, 128), rs.mat);
      rg.add(torus);
      // Fine engraved meridian beads & star markers around each ring
      for (let i = 0; i < rs.ticks; i++) {
        const a = (i / rs.ticks) * Math.PI * 2;
        const bead = new THREE.Mesh(new THREE.OctahedronGeometry(i % 4 === 0 ? 0.11 : 0.055, 0), i % 4 === 0 ? matGem : rs.mat);
        bead.position.set(Math.cos(a) * rs.r, Math.sin(a) * rs.r, 0);
        rg.add(bead);
      }
      root.add(rg);
      rings.push(rg);
    }

    // 2. Sculpted Multi-Tier Iridescent Crystal Lotus Core (冰晶千瓣圣莲)
    innerLotus = new THREE.Group();
    innerLotus.position.y = -0.55;
    const pShape = new THREE.Shape();
    pShape.moveTo(0, 0);
    pShape.bezierCurveTo(0.42, 0.35, 0.38, 1.05, 0, 1.55);
    pShape.bezierCurveTo(-0.38, 1.05, -0.42, 0.35, 0, 0);
    const pGeo = new THREE.ExtrudeGeometry(pShape, { depth: 0.05, bevelEnabled: true, bevelThickness: 0.035, bevelSize: 0.035, curveSegments: 16 });
    pGeo.translate(0, 0, -0.025);

    const tiers = [
      { n: 10, sc: 1.08, tilt: 1.12, mat: matCrystalOuter },
      { n: 8,  sc: 0.86, tilt: 0.78, mat: matCrystalInner },
      { n: 6,  sc: 0.62, tilt: 0.44, mat: matCrystalInner }
    ];
    for (let ti = 0; ti < tiers.length; ti++) {
      const tr = tiers[ti];
      for (let i = 0; i < tr.n; i++) {
        const holder = new THREE.Group();
        holder.rotation.y = (i / tr.n) * Math.PI * 2 + ti * 0.32;
        const pm = new THREE.Mesh(pGeo, tr.mat);
        pm.scale.setScalar(tr.sc);
        pm.rotation.x = tr.tilt;
        holder.add(pm);
        innerLotus.add(holder);
      }
    }
    // Floating Faceted Star-Diamond Core
    gem = new THREE.Mesh(new THREE.OctahedronGeometry(0.44, 0), matGem);
    gem.position.y = 0.88;
    innerLotus.add(gem);
    root.add(innerLotus);

    // 3. Delicate Orbiting Gold & Cyan Stardust Halo (450 fine particles)
    const dN = 450, dPos = new Float32Array(dN * 3), dCol = new Float32Array(dN * 3);
    for (let i = 0; i < dN; i++) {
      const r = 1.6 + Math.random() * 2.4;
      const a = Math.random() * Math.PI * 2;
      const el = (Math.random() - 0.5) * 2.4;
      dPos[i * 3] = Math.cos(a) * r; dPos[i * 3 + 1] = el; dPos[i * 3 + 2] = Math.sin(a) * r;
      const gold = i % 2 === 0;
      dCol[i * 3] = gold ? 1.0 : 0.62; dCol[i * 3 + 1] = gold ? 0.84 : 0.94; dCol[i * 3 + 2] = gold ? 0.46 : 1.0;
    }
    const dGeo = new THREE.BufferGeometry();
    dGeo.setAttribute('position', new THREE.BufferAttribute(dPos, 3));
    dGeo.setAttribute('color', new THREE.BufferAttribute(dCol, 3));
    dustPts = new THREE.Points(dGeo, new THREE.PointsMaterial({
      size: 0.055, vertexColors: true, transparent: true, opacity: 0.85, blending: THREE.AdditiveBlending, depthWrite: false
    }));
    root.add(dustPts);

    // === Intuitive 360° Drag + Zoom + Click-Pulse Interaction ===
    let dragging = false, moved = 0, lx = 0, ly = 0;
    let pinchDist = 0;
    const dom = renderer.domElement;

    dom.addEventListener('pointerdown', e => {
      if (!active) return;
      dragging = true; moved = 0; lx = e.clientX; ly = e.clientY;
    });
    window.addEventListener('pointermove', e => {
      if (!dragging || !active) return;
      const dx = e.clientX - lx, dy = e.clientY - ly;
      lx = e.clientX; ly = e.clientY;
      moved += Math.hypot(dx, dy);
      velY = dx * 0.0085; velX = dy * 0.0075;
      rotY += velY; rotX = Math.max(-1.1, Math.min(1.1, rotX + velX));
    });
    window.addEventListener('pointerup', e => {
      if (!dragging) return;
      dragging = false;
      if (active && moved < 9) triggerPulse(e.clientX, e.clientY);
    });
    dom.addEventListener('wheel', e => {
      if (!active) return;
      e.preventDefault();
      targetZ = Math.max(6.4, Math.min(15.5, targetZ + e.deltaY * 0.008));
    }, { passive: false });
    dom.addEventListener('touchstart', e => {
      if (e.touches.length === 2) {
        pinchDist = Math.hypot(e.touches[0].clientX - e.touches[1].clientX, e.touches[0].clientY - e.touches[1].clientY);
      }
    }, { passive: true });
    dom.addEventListener('touchmove', e => {
      if (e.touches.length === 2 && pinchDist > 0) {
        const d = Math.hypot(e.touches[0].clientX - e.touches[1].clientX, e.touches[0].clientY - e.touches[1].clientY);
        targetZ = Math.max(6.4, Math.min(15.5, targetZ + (pinchDist - d) * 0.02));
        pinchDist = d;
      }
    }, { passive: true });

    window.addEventListener('resize', () => {
      if (!renderer) return;
      camera.aspect = window.innerWidth / window.innerHeight;
      camera.updateProjectionMatrix();
      renderer.setSize(window.innerWidth, window.innerHeight);
    });
  } catch (e) {
    renderer = null;
  }

  function triggerPulse(cx, cy) {
    pulseEnergy = 1.0;
    velY += 0.055;
    if (onPulse) onPulse(cx, cy);
  }

  return {
    setActive(v) {
      active = v;
      container.classList.toggle('active', v);
    },
    isActive: () => active,
    triggerPulse,
    render(t, dt) {
      if (!renderer || !active) return;
      if (pulseEnergy > 0) pulseEnergy = Math.max(0, pulseEnergy - dt * 1.4);
      rotY += velY;
      velY = velY * 0.96 + 0.0035 * 0.04;
      velX *= 0.92;
      curZ += (targetZ - curZ) * Math.min(1, dt * 6);
      camera.position.z = curZ;

      const sc = 1.0 + Math.sin(pulseEnergy * Math.PI) * 0.14;
      root.scale.setScalar(sc);
      root.rotation.y = rotY;
      root.rotation.x = rotX + Math.sin(t * 0.8) * 0.04;
      root.position.y = -0.35 + Math.sin(t * 1.3) * 0.12;

      const boost = 1 + pulseEnergy * 5.0;
      rings[0].rotation.z += dt * 0.22 * boost;
      rings[1].rotation.x -= dt * 0.30 * boost;
      rings[2].rotation.y += dt * 0.38 * boost;
      innerLotus.rotation.y -= dt * 0.18 * boost;
      gem.rotation.y += dt * 0.95 * boost;
      gem.position.y = 0.88 + Math.sin(t * 2.4) * 0.08 + pulseEnergy * 0.22;
      dustPts.rotation.y += dt * 0.12;

      renderer.render(scene, camera);
    }
  };
}
