import * as THREE from 'three';
import { Toon, MASCOT_LOOK } from '/engine/src/toon.js';
export const NAME = 'pose-test'; export const FPS = 30; export let DUR = 10; export const LOOK = {}; export const CUES = [];
const P = [
  ['idle', { armL: [14, 8], armR: [14, 8] }], ['think', { armR: [150, 120], armL: [40, 70] }], ['think2', { armR: [130, 140], armL: [14, 8] }],
  ['cross', { armL: [60, 100], armR: [60, 100] }], ['hips', { armL: [40, -60], armR: [40, -60] }], ['facepalm', { armR: [160, 100], armL: [14, 8] }],
  ['explain', { armL: [70, -30], armR: [70, -30] }], ['raise', { armR: [175, 0], armL: [14, 8] }], ['reach', { armR: [95, -10], armL: [14, 8] }],
  ['wave', { armR: [150, -18] }], ['typing', { armL: [70, 70], armR: [70, 70] }], ['cheek', { armL: [140, 80], armR: [140, 80] }],
];
let toons = [];
export async function setup(ctx) {
  const { scene, cam } = ctx; scene.background = new THREE.Color('#d8d0e8'); scene.add(new THREE.HemisphereLight('#fff', '#888', 3));
  const look = { body: 'dress', cloth: '#3c7a4e', lashes: true, blush: true, hairStyle: 'long', hairColor: '#6b3a1e', height: 1.62 };
  const lookM = { cloth: '#c4503c', hairStyle: 'short', hairColor: '#2a2018', height: 1.74 };
  P.forEach((p, i) => { const t = new Toon(i % 2 ? lookM : look, scene); toons.push(t); });
  cam.position.set(0, 0.6, 7.2); cam.lookAt(0, 1.0, 0); cam.fov = 50; cam.updateProjectionMatrix();
}
export function frame(t, ctx) {
  const seated = t > 5;
  P.forEach(([n, p], i) => { const x = (i % 6 - 2.5) * 1.25, y = i < 6 ? 0.85 : -1.25; const T = toons[i]; T.show(); T.place(x, y, 0, ctx.cam, [1, 1, 1], 0.8); T.draw({ mouth: 0, blink: 0, expr: 'neutral', look: 0.3, ...p, seated, free: true }); });
  return { captions: false };
}
export function overlay(g, t, ctx) { g.fillStyle = '#000'; g.font = '700 24px sans-serif'; P.forEach(([n], i) => { g.fillText(n, ((i % 6) * 1.4 / 8.4 + 0.08) * ctx.W, i < 6 ? 60 : 600); }); }
