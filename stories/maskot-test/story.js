// maskot-test — @bakinmesele sabit anlatıcı maskot doğrulama sahnesi
// t = 0..3.6 s : kamera hareketli, anlatıcı pozunda test klibi
// t = 10, 11, 12, 13 s : 4 statik poz (önden, hafif yandan, eller göğüste, eller yanda)
import * as THREE from 'three';
import { woodTex, stoneTex, painted, flat } from '/engine/src/paint.js';
import { Toon, MASCOT_LOOK, blinkAt } from '/engine/src/toon.js';
import { CamPath } from '/engine/src/camera.js';

export const NAME = 'maskot-test';
export const FPS = 30;
export const DUR = 3.6;
export const CUES = [];
export const LOOK = { mascot: MASCOT_LOOK };

let mascot, cp, keyPos;

export async function setup({ scene }) {
  scene.background = new THREE.Color('#dfe5ee');

  // Temiz, nötr-sıcak stüdyo sahnesi (titreme/z-fighting yok, sabit ışık)
  const floor = new THREE.Mesh(
    new THREE.PlaneGeometry(14, 14),
    painted(woodTex({ base: '#c9b89c', grain: '#a89476', rep: [4, 4] }))
  );
  floor.rotation.x = -Math.PI / 2;
  floor.receiveShadow = true;
  scene.add(floor);

  const wall = new THREE.Mesh(
    new THREE.PlaneGeometry(14, 7),
    painted(stoneTex({ base: '#d9e0ea', seam: '#bcc6d4', rep: [4, 2] }))
  );
  wall.position.set(0, 3.5, -2.6);
  wall.receiveShadow = true;
  scene.add(wall);

  // Süpürgelik (duvardan 5 cm önde — titreme/z-fighting önlemi)
  const trim = new THREE.Mesh(new THREE.BoxGeometry(14, 0.16, 0.08), flat('#8d99ac'));
  trim.position.set(0, 0.08, -2.55);
  trim.receiveShadow = true;
  scene.add(trim);

  // Sabit, nötr ışıklandırma (mor parıltı veya glow yok)
  scene.add(new THREE.HemisphereLight('#f2f6ff', '#b8bcc4', 1.75));
  keyPos = new THREE.Vector3(2.8, 4.2, 3.4);
  const key = new THREE.DirectionalLight('#fff6e8', 2.2);
  key.position.copy(keyPos);
  key.castShadow = true;
  key.shadow.mapSize.set(2048, 2048);
  Object.assign(key.shadow.camera, { left: -3.5, right: 3.5, top: 3.5, bottom: -3.5, near: 0.5, far: 14 });
  key.shadow.bias = -0.0005;
  key.shadow.normalBias = 0.02;
  key.shadow.radius = 3;
  scene.add(key);

  mascot = new Toon(MASCOT_LOOK, scene);

  // Sürekli akan kamera hareketi (3.6 sn boyunca kesintisiz glide; ani zıplama yok)
  cp = new CamPath([
    { t: 0.0, pos: [-0.42, 1.04, 3.28], look: [0.0, 0.96, 0.0], fov: 42, creep: 0.05, drift: 0 },
    { t: 1.8, pos: [0.30,  1.02, 2.98], look: [0.0, 0.98, 0.0], fov: 41, move: 'glide', dur: 1.8, creep: 0.05, drift: 0 },
    { t: 3.6, pos: [-0.04, 1.00, 2.74], look: [0.0, 0.99, 0.0], fov: 40, move: 'glide', dur: 1.8, creep: 0.05, drift: 0 },
  ], { fps: FPS, creep: 0.05, drift: 0 });
}

export function frame(t, { cam }) {
  // 5 statik poz modu (t = 10..14)
  if (t >= 9.5) {
    const idx = Math.round(t) - 10;
    const poses = [
      { camPos: [0.0,   1.00, 3.22], look:  0.22, pose: 'chest',   expr: 'neutral',   lean:  0,   mouth: 0    }, // 10: eller göğüste
      { camPos: [0.0,   1.00, 3.22], look:  0.00, pose: 'side',    expr: 'neutral',   lean:  0,   mouth: 0    }, // 11: eller yanda
      { camPos: [-0.25, 1.00, 3.22], look:  0.46, pose: 'point',   expr: 'smug',      lean:  1.5, mouth: 0    }, // 12: işaret eden tek kol (yana)
      { camPos: [0.0,   1.00, 3.28], look:  0.12, pose: 'explain', expr: 'smile',     lean:  0,   mouth: 0.35 }, // 13: açıklama pozu (yana açık)
      { camPos: [0.22,  1.00, 3.25], look: -0.28, pose: 'react',   expr: 'surprised', lean: -2.0, mouth: 0.55 }, // 14: tepki pozu
    ];
    const cfg = poses[Math.max(0, Math.min(poses.length - 1, idx))];
    cam.fov = 41;
    cam.updateProjectionMatrix();
    cam.position.set(...cfg.camPos);
    cam.lookAt(0, 0.94, 0);

    mascot.place(0, 0, 0, cam, [1, 1, 1], 1, 0);
    mascot.castFrom(keyPos);
    mascot.draw({
      expr: cfg.expr,
      look: cfg.look,
      pose: cfg.pose,
      lean: cfg.lean,
      mouth: cfg.mouth,
      blink: 0,
    });
    return {
      captions: false,
      bloom: 0,
      sat: 1.04,
      contrast: 1.02,
      vignette: 0.08,
      lift: [0.03, 0.03, 0.035],
    };
  }

  // 3.6 sn kamera hareketli anlatıcı test klibi
  cp.apply(cam, t);
  mascot.place(0, 0, 0, cam, [1, 1, 1], 1, 0);
  mascot.castFrom(keyPos);

  // Sentetik anlatıcı dudak hareketi + doğal göz kırpma + belirgin poz geçişleri
  const talking = (t > 0.2 && t < 3.4) ? Math.max(0, Math.sin(t * 17) * 0.45 + Math.sin(t * 29) * 0.35 + 0.25) : 0;
  const pose = t < 1.1 ? 'chest' : (t < 2.2 ? 'explain' : (t < 3.0 ? 'point' : 'chest'));
  const expr = t < 1.5 ? 'neutral' : (t < 2.8 ? 'smug' : 'smile');
  const gesture = Math.sin(t * 3.0) * 0.6;

  mascot.draw({
    expr,
    look: 0.22 - Math.sin(t * 0.85) * 0.14,
    pose,
    gesture,
    mouth: talking * 0.7,
    blink: blinkAt(t, 3, [1.5, 2.8], FPS),
  });

  return {
    captions: false,
    bloom: 0,
    sat: 1.04,
    contrast: 1.02,
    vignette: 0.1,
    lift: [0.03, 0.03, 0.035],
  };
}
