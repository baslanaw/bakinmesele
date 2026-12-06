import * as THREE from 'three';
import { Toon, MASCOT_LOOK, flap, blinkAt } from '/engine/src/toon.js';
import { talkGesture } from '/engine/src/motion.js';
import { CamPath } from '/engine/src/camera.js';
import { scaleX, fovForFormat } from '/engine/src/aspect.js';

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

export function buildChapterScene(ctx, cfg) {
  const { scene } = ctx;
  const g = new THREE.Group();
  scene.add(g);

  const mat = (col, extra = {}) => new THREE.MeshLambertMaterial({ color: col, ...extra });
  const w = 14, h = 6.0, d = 14;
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

  // Masa (ayrık parçalar — coplanar sıfır)
  const tableTop = new THREE.Mesh(new THREE.BoxGeometry(2.4, 0.12, 1.1), mat(cfg.accent));
  tableTop.position.set(0, 0.88, -1.6); tableTop.castShadow = true; tableTop.receiveShadow = true; g.add(tableTop);
  const tableBase = new THREE.Mesh(new THREE.BoxGeometry(0.40, 0.82, 0.40), mat(cfg.trim));
  tableBase.position.set(0, 0.41, -1.6); tableBase.castShadow = true; g.add(tableBase);

  // Duvar çerçevesi (5 cm önde)
  const board = new THREE.Mesh(new THREE.BoxGeometry(3.2, 1.6, 0.08), mat(cfg.board));
  board.position.set(0, 2.85, -d / 2 + 0.09); g.add(board);

  // Görünür tavan lambası + sıcak/soğuk ışık dengesi
  const lampCord = new THREE.Mesh(new THREE.CylinderGeometry(0.025, 0.025, 1.8, 8), mat('#303846'));
  lampCord.position.set(0, 4.9, -0.5); g.add(lampCord);
  const lampShade = new THREE.Mesh(new THREE.ConeGeometry(0.45, 0.35, 16, 1, true), mat(cfg.trim, { side: THREE.DoubleSide }));
  lampShade.position.set(0, 4.05, -0.5); g.add(lampShade);
  const bulb = new THREE.Mesh(new THREE.SphereGeometry(0.18, 12, 10), new THREE.MeshBasicMaterial({ color: new THREE.Color().setRGB(2.4, 1.9, 1.0) }));
  bulb.position.set(0, 3.88, -0.5); bulb.layers.set(1); g.add(bulb);

  const hemi = new THREE.HemisphereLight('#a4c4ff', '#5c72a8', 1.35);
  g.add(hemi);
  const key = new THREE.SpotLight('#ffe0a4', 6.8, 26, Math.PI / 2.8, 0.45, 1);
  key.position.set(1.6, 4.6, 2.2);
  key.castShadow = true;
  key.shadow.mapSize.set(1024, 1024);
  g.add(key);
  g.add(key.target);

  const mascot = new Toon(MASCOT_LOOK, scene);
  const sideChar = new Toon(cfg.sideLook, scene);

  const baseFov = fovForFormat(44, ctx);
  const camPath = new CamPath([
    { t: 0, pos: [0, 1.48, 5.4], look: [0, 1.15, -0.5], fov: baseFov, creep: 0.14, drift: 0.10 },
    { t: 1.5, pos: [0.30, 1.50, 5.1], look: [0, 1.15, -0.5], fov: baseFov - 1.8, move: 'glide', dur: 1.5, creep: 0.12 },
    { t: 3.0, pos: [-0.20, 1.48, 4.95], look: [0, 1.15, -0.5], fov: baseFov - 2.6, move: 'glide', dur: 1.5, creep: 0.10 },
  ], { fps: ctx.fps || 30 });

  return {
    group: g,
    frame(tLocal) {
      camPath.apply(ctx.cam, tLocal);
      const mx = scaleX(cfg.mascotX, ctx);
      const sx = scaleX(cfg.sideX, ctx);
      const mouth = flap(ctx.env, tLocal);
      const mg = talkGesture(tLocal, mouth, 5, [0, 2, 1, 5, 0]);

      mascot.place(mx, 0, -0.25, ctx.cam, [1, 1, 1], 0.84, 0);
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

      sideChar.place(sx, 0, -0.55, ctx.cam, [1, 1, 1], 0.86, 0);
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

      return { focus: 5.5, coc: 0, sat: 1.08, lift: [0.055, 0.045, 0.09], tint: [1, 1, 1], bloom: 0.25, vignette: 0.22 };
    },
    dispose() {
      disposeToon(mascot, scene);
      disposeToon(sideChar, scene);
      g.traverse((o) => {
        if (o.geometry) o.geometry.dispose();
        const ms = Array.isArray(o.material) ? o.material : [o.material];
        for (const m of ms) if (m) m.dispose();
      });
      scene.remove(g);
    },
  };
}
