import * as THREE from 'three';
import { Toon, MASCOT_LOOK, flap, blinkAt } from '/engine/src/toon.js';
import { talkGesture } from '/engine/src/motion.js';
import { CamPath } from '/engine/src/camera.js';
import { scaleX, charScaleForFormat, camForFormat } from '/engine/src/aspect.js';

function disposeToon(toon, scene) {
  if (!toon) return;
  for (const obj of [toon.mesh, toon.shadow, toon.caster]) {
    if (!obj) continue;
    if (obj.geometry) obj.geometry.dispose();
    if (obj.material) {
      if (obj.material.map) obj.material.map.dispose();
      obj.material.dispose();
    }
    scene.remove(obj);
  }
  if (Array.isArray(scene.userData.shadowOnly)) {
    scene.userData.shadowOnly = scene.userData.shadowOnly.filter((c) => c !== toon.caster);
  }
}

function makeBoardTexture(bgTop, bgBot, accent) {
  const c = document.createElement('canvas');
  c.width = 512; c.height = 256;
  const g = c.getContext('2d');
  const gr = g.createLinearGradient(0, 0, 0, 256);
  gr.addColorStop(0, bgTop || '#36488a');
  gr.addColorStop(1, bgBot || '#4c4284');
  g.fillStyle = gr;
  g.fillRect(0, 0, 512, 256);

  // İnce mor/lacivert ızgara çizgileri (saf siyah yok)
  g.strokeStyle = 'rgba(216, 226, 255, 0.22)';
  g.lineWidth = 2;
  for (let x = 32; x < 512; x += 48) {
    g.beginPath(); g.moveTo(x, 16); g.lineTo(x, 240); g.stroke();
  }
  for (let y = 32; y < 256; y += 48) {
    g.beginPath(); g.moveTo(16, y); g.lineTo(496, y); g.stroke();
  }
  // Üst şerit ve grafik eğrisi
  g.fillStyle = accent || '#ffcb66';
  g.fillRect(28, 28, 160, 12);
  g.strokeStyle = '#7ce2ec';
  g.lineWidth = 5;
  g.beginPath();
  g.moveTo(42, 198);
  g.bezierCurveTo(150, 180, 240, 96, 468, 72);
  g.stroke();

  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.NoColorSpace;
  return tex;
}

export function buildChapterScene(ctx, cfg) {
  const { scene } = ctx;
  const isLong = ctx.format === 'long';
  const g = new THREE.Group();
  scene.add(g);

  const mat = (col, extra = {}) => new THREE.MeshLambertMaterial({ color: col, ...extra });
  const w = 13, h = 5.6, d = 8.4;
  const wallM = mat(cfg.wall);
  const sideM = mat(cfg.sideWall);
  const floorM = mat(cfg.floor);
  const ceilM = mat(cfg.ceil);

  const fl = new THREE.Mesh(new THREE.PlaneGeometry(w, d), floorM);
  fl.rotation.x = -Math.PI / 2; fl.receiveShadow = true; g.add(fl);
  const cl = new THREE.Mesh(new THREE.PlaneGeometry(w, d), ceilM);
  cl.rotation.x = Math.PI / 2; cl.position.y = h; g.add(cl);
  const back = new THREE.Mesh(new THREE.PlaneGeometry(w, h), wallM);
  back.position.set(0, h / 2, -d / 2); back.receiveShadow = true; g.add(back);
  const front = new THREE.Mesh(new THREE.PlaneGeometry(w, h), wallM);
  front.rotation.y = Math.PI; front.position.set(0, h / 2, d / 2); g.add(front);
  const left = new THREE.Mesh(new THREE.PlaneGeometry(d, h), sideM);
  left.rotation.y = Math.PI / 2; left.position.set(-w / 2, h / 2, 0); left.receiveShadow = true; g.add(left);
  const right = new THREE.Mesh(new THREE.PlaneGeometry(d, h), sideM);
  right.rotation.y = -Math.PI / 2; right.position.set(w / 2, h / 2, 0); right.receiveShadow = true; g.add(right);

  // Masa (ayrık parçalar — coplanar sıfır; dikeyde daha kompakt)
  const tableW = isLong ? 2.4 : 1.55;
  const tableTop = new THREE.Mesh(new THREE.BoxGeometry(tableW, 0.12, 1.0), mat(cfg.accent));
  tableTop.position.set(0, 0.88, -1.45); tableTop.castShadow = true; tableTop.receiveShadow = true; g.add(tableTop);
  const tableBase = new THREE.Mesh(new THREE.BoxGeometry(0.36, 0.82, 0.36), mat(cfg.trim));
  tableBase.position.set(0, 0.41, -1.45); tableBase.castShadow = true; g.add(tableBase);

  // Işık alan lacivert/mor çerçeveli arka pano (karakterlerin arkasında, üst bandın içinde)
  const bw = isLong ? 3.2 : 1.80;
  const bh = isLong ? 1.45 : 0.88;
  const by = isLong ? 2.65 : 2.38;
  const bz = -d / 2 + 0.10;
  const boardFrame = new THREE.Mesh(new THREE.BoxGeometry(bw + 0.18, bh + 0.18, 0.08), mat('#342c64'));
  boardFrame.position.set(0, by, bz); boardFrame.receiveShadow = true; g.add(boardFrame);
  const boardTex = makeBoardTexture(cfg.boardTop || '#3c4c90', cfg.boardBot || '#52448c', cfg.accent);
  const boardFace = new THREE.Mesh(new THREE.PlaneGeometry(bw, bh), mat('#ffffff', { map: boardTex }));
  boardFace.position.set(0, by, bz + 0.05); g.add(boardFace);

  // Görünür tavan lambası + sıcak/soğuk ışık dengesi (saf siyah yok)
  const lampCord = new THREE.Mesh(new THREE.CylinderGeometry(0.025, 0.025, 1.7, 8), mat('#2d3354'));
  lampCord.position.set(0, 4.75, -0.5); g.add(lampCord);
  const lampShade = new THREE.Mesh(new THREE.ConeGeometry(0.42, 0.32, 16, 1, true), mat(cfg.trim, { side: THREE.DoubleSide }));
  lampShade.position.set(0, 3.95, -0.5); g.add(lampShade);
  const bulb = new THREE.Mesh(new THREE.SphereGeometry(0.17, 12, 10), new THREE.MeshBasicMaterial({ color: new THREE.Color().setRGB(2.4, 1.9, 1.0) }));
  bulb.position.set(0, 3.80, -0.5); bulb.layers.set(1); g.add(bulb);

  const hemi = new THREE.HemisphereLight('#a8c8ff', '#5c72a8', 1.40);
  g.add(hemi);
  const wallLight = new THREE.PointLight('#cddcff', 2.4, 10, 1);
  wallLight.position.set(0, by + 0.3, -2.1);
  g.add(wallLight);
  const key = new THREE.SpotLight('#ffe0a4', 6.8, 26, Math.PI / 2.8, 0.45, 1);
  key.position.set(1.6, 4.5, 2.2);
  key.castShadow = true;
  key.shadow.mapSize.set(1024, 1024);
  g.add(key);
  g.add(key.target);

  const mascot = new Toon(MASCOT_LOOK, scene);
  const sideChar = new Toon(cfg.sideLook, scene);

  const baseKeys = [
    { t: 0, pos: [0, 1.48, 5.4], look: [0, 1.15, -0.4], fov: 44, creep: 0.14, drift: 0.10 },
    { t: 1.5, pos: [0.30, 1.50, 5.1], look: [0, 1.15, -0.4], fov: 42.2, move: 'glide', dur: 1.5, creep: 0.12 },
    { t: 3.0, pos: [-0.20, 1.48, 4.95], look: [0, 1.15, -0.4], fov: 41.4, move: 'glide', dur: 1.5, creep: 0.10 },
  ];
  const camPath = new CamPath(
    baseKeys.map((k) => camForFormat(k, ctx, { chestY: 1.05 })),
    { fps: ctx.fps || 30 }
  );

  const mascotScale = charScaleForFormat(0.84, ctx);
  const sideScale = charScaleForFormat(0.86, ctx);

  return {
    group: g,
    frame(tLocal) {
      camPath.apply(ctx.cam, tLocal);
      const mx = scaleX(cfg.mascotX, ctx);
      const sx = scaleX(cfg.sideX, ctx);
      const mouth = flap(ctx.env, tLocal);
      const mg = talkGesture(tLocal, mouth, 5, [0, 2, 1, 5, 0]);

      mascot.place(mx, 0, -0.25, ctx.cam, [1, 1, 1], mascotScale, 0);
      mascot.castFrom(key.position);
      mascot.draw({
        ...mg,
        mouth,
        blink: blinkAt(tLocal, cfg.seed, [1.2, 2.4]),
        expr: tLocal < 1.5 ? 'focused' : 'smile',
        look: mx < 0 ? 0.30 : -0.30,
        lit: 1,
        shade: '#cdd4ec',
      });

      sideChar.place(sx, 0, -0.55, ctx.cam, [1, 1, 1], sideScale, 0);
      sideChar.castFrom(key.position);
      sideChar.draw({
        mouth: 0,
        blink: blinkAt(tLocal, cfg.seed + 19, [0.9, 2.1]),
        expr: cfg.sideExpr || 'neutral',
        look: sx < 0 ? 0.35 : -0.35,
        armL: [14, -48 + 8 * Math.sin(tLocal * 2.5)],
        armR: [12, -52 + 8 * Math.cos(tLocal * 2.5)],
        lit: 1,
        shade: '#cdd4ec',
      });

      return { focus: 5.5, coc: 0, sat: 1.08, lift: [0.055, 0.045, 0.09], tint: [1, 1, 1], bloom: 0.25, vignette: 0.20 };
    },
    dispose() {
      disposeToon(mascot, scene);
      disposeToon(sideChar, scene);
      g.traverse((o) => {
        if (o.geometry) o.geometry.dispose();
        const ms = Array.isArray(o.material) ? o.material : [o.material];
        for (const m of ms) {
          if (!m) continue;
          if (m.map) m.map.dispose();
          m.dispose();
        }
      });
      scene.remove(g);
    },
  };
}
