// zones2.js — Görüldü v2 kalan mekânlar (mutfak, çalışma masası, ofis, oturma odası, saat köşesi, yemek masası, kafe, yatak odası,
// kalabalık masa, çalışma odası, balkon, durak, stüdyo). Aynı kurallar: ≥3 cm kalınlık, coplanar yok, katman-1 yalnız düz dekal/ışık.
import * as THREE from 'three';
import { makeBrain3D } from './brain.js';
import { lam, basic, tex, B, C, S, glow, plane, flat, shell, sofa, chair, table, shelf, plant, floorLamp, pendant, frameArt, windowFrame, wallClock, rugFlat, mug, monitor, woodTex, tileTex, stripeTex, plasterTex, carpetTex, skyTex, artTex } from './lib.js';

const ceilLights = (g, xs, y, z = -1.2, rgb = [2.6, 2.6, 2.4]) => xs.forEach((x) => { B(g, 1.5, 0.06, 0.3, x, y, z, '#ffffff', { cast: false }); glow(g, 0.05, x, y - 0.03, z, rgb); });

// ---------- 3: dumanlı mutfak ----------
export function kitchen(g, c) {
  shell(g, { floorTex: tileTex('#f0e6d2', '#d9c9a8', [10, 4], 4), wallTex: tileTex('#f6f1e4', '#e4dcc8', [14, 3], 4), ceil: '#fbf6ea', dado: '#d9703f', dadoH: 0.2, trim: '#f2e6c8', base: '#a8562c', crown: '#efe3c8', h: 4.0 });
  for (const x of [-5.2, -3.1, -1.0]) B(g, 1.9, 0.92, 0.7, x, 0.46, -4.0, '#f7f2e8'), B(g, 1.9, 0.06, 0.78, x, 0.95, -4.0, '#8a6a4a');
  for (const x of [-5.2, -3.1, -1.0, 4.4]) B(g, 1.9, 0.9, 0.42, x, 2.9, -4.2, '#e8913f'), B(g, 0.04, 0.8, 0.02, x, 2.9, -3.98, '#8a5a24', { cast: false });
  // ocak + davlumbaz
  B(g, 1.3, 0.92, 0.7, 1.4, 0.46, -4.0, '#dfe3e8'); B(g, 1.1, 0.04, 0.5, 1.4, 0.96, -4.0, '#2b2f38'); for (const dx of [-0.25, 0.25]) C(g, 0.15, 0.03, 1.4 + dx, 1.0, -4.0, '#4a4f5c', { seg: 16 });
  B(g, 1.4, 0.5, 0.5, 1.4, 3.2, -4.15, '#c9ced6');
  // buzdolabı
  B(g, 1.3, 2.7, 0.85, 6.4, 1.35, -3.9, '#e7edf2'); B(g, 0.05, 0.7, 0.06, 5.84, 1.9, -3.43, '#9aa3b0'); B(g, 0.05, 0.9, 0.06, 5.84, 0.9, -3.43, '#9aa3b0');
  windowFrame(g, 4.2, 2.2, -4.45, 1.8, 1.3, 'day', { curtain: '#e8913f' });
  table(g, 4.3, -0.8, 1.5, 0.9, 0.74, '#b8854e', '#3b2d26'); chair(g, 3.3, -0.3, '#c0593a'); chair(g, 5.3, -0.3, '#c0593a');
  pendant(g, 0.4, 3.3, -0.8, '#e8913f');
  c.light = { key: ['#ffefcf', 7.0], fill: ['#ffd9a8', 2.2], amb: ['#fff4e0', '#b59a78', 3.4] };
}

// ---------- 4: nörobilim çalışma masası ----------
export function study(g, c) {
  shell(g, { floorTex: woodTex('#8f6a48', '#6a4a30', [8, 4]), wallTex: plasterTex('#cfd9de', [5, 2]), ceil: '#eef1f3', dado: '#334a66', dadoH: 1.1, trim: '#e9d3a0', base: '#2b3a50', crown: '#e6ecef', h: 4.2 });
  shelf(g, -6.8, -4.0, 1.8, 2.8, 5); shelf(g, 6.8, -4.0, 1.8, 2.8, 5);
  for (const [x, k] of [[-3.6, 0], [-1.2, 1], [1.2, 2], [3.6, 3]]) frameArt(g, x, 2.7, -4.45, 1.5, 1.05, k, '#2a2f3c');
  table(g, 0, -3.0, 5.0, 1.2, 0.78, '#7e5a3c', '#2d2118');
  // beyin modeli (kürelerden), kâğıt yığınları, lamba
  const bg = makeBrain3D(); bg.position.set(0.2, 1.06, -3.0); bg.scale.setScalar(0.7); bg.rotation.y = 1.22; g.add(bg);   // gerçekçi anatomik model (§17.14); sol yarıküre kameraya (yandan görünüm), önü sağa
  C(g, 0.18, 0.04, 0.2, 0.84, -3.0, '#2d2118'); for (const [x, z] of [[1.9, -2.8]]) { B(g, 0.5, 0.06, 0.38, x, 0.85, z, '#fffdf2'); B(g, 0.46, 0.05, 0.34, x + 0.03, 0.9, z + 0.02, '#f1eee0'); }
  floorLamp(g, 3.5, -3.6, '#ffd37a', 1.5); chair(g, -1.2, -1.9, '#2f6b72'); chair(g, 1.5, -1.9, '#8a4b3c');
  c.light = { key: ['#ffe9c4', 6.6], fill: ['#bcd4ff', 2.0], amb: ['#f2f5f8', '#9a8a78', 3.2] };
}

// ---------- 5: açık ofis ----------
export function office(g, c) {
  shell(g, { floorTex: carpetTex('#5a6a80', '#66788f', [12, 4]), wall: '#e5e9ee', ceil: '#f5f7fa', dado: '#2f4a6b', dadoH: 0.2, trim: '#c7ced8', base: '#26364c', crown: '#d6dce5', h: 4.0 });
  windowFrame(g, -4.2, 2.3, -4.45, 3.2, 1.8, 'day', { frame: '#d6dce5' }); windowFrame(g, 1.6, 2.3, -4.45, 3.2, 1.8, 'day', { frame: '#d6dce5' }); windowFrame(g, 6.4, 2.3, -4.45, 2.4, 1.8, 'day', { frame: '#d6dce5' });
  for (const [x, z] of [[-4.6, -2.2], [-1.0, -2.2], [2.6, -2.2], [5.8, -2.2]]) { table(g, x, z, 2.0, 0.9, 0.74, '#f1f3f6', '#3b4658'); B(g, 2.0, 0.9, 0.06, x, 1.2, z - 0.5, '#7e92ab'); const st = tex(256, 160, (gg, w, h) => { gg.fillStyle = '#dfe9f3'; gg.fillRect(0, 0, w, h); gg.fillStyle = '#4a79a8'; gg.fillRect(0, 0, w, 18); gg.fillStyle = '#fff'; gg.fillRect(18, 40, 140, 12); gg.fillRect(18, 64, 100, 12); }); monitor(g, x - 0.2, 0.78, z - 0.1, st, { w: 0.62, h: 0.38 }); B(g, 0.3, 0.015, 0.2, x + 0.4, 0.78, z + 0.1, '#2d3140'); }
  // müdür odası kapısı + su sebili + bitkiler
  B(g, 1.3, 2.6, 0.12, -7.2, 1.3, -4.4, '#7e5a3c'); B(g, 0.06, 0.2, 0.06, -6.68, 1.2, -4.3, '#d4b24a');
  C(g, 0.2, 0.9, 7.2, 0.55, -3.8, '#e8edf2'); C(g, 0.17, 0.5, 7.2, 1.25, -3.8, '#9ad0f0', { r2: 0.17, seg: 18 });
  plant(g, -5.6, -4.0, 1.4); plant(g, 7.4, -2.0, 1.2);
  ceilLights(g, [-5.5, -2.2, 1.0, 4.2, 7.0], 3.95);
  c.light = { key: ['#f4f8ff', 7.4], fill: ['#cfe0ff', 2.0], amb: ['#f2f6fb', '#8a96a8', 3.4] };
}

// ---------- 6: oturma odası (arkadaşın koltuğu) ----------
export function living(g, c) {
  shell(g, { floorTex: woodTex('#a07a52', '#7a5a3a', [8, 4]), wallTex: stripeTex('#efe0c8', '#e7d2b2', [14, 1]), ceil: '#f8f1e4', dado: '#6a3b3b', dadoH: 1.0, trim: '#e9d6a8', base: '#3c2a22', crown: '#f1e6d0', h: 4.1 });
  sofa(g, 0, -2.9, '#2f6b72', { cushion: '#3f8791', w: 2.8 }); sofa(g, 5.2, -3.1, '#b0563a', { w: 2.0, cushion: '#c9694a' });
  rugFlat(g, 4.4, 2.6, 0, -0.9, '#8c3f3f', '#e8c97a'); table(g, 0, -1.2, 1.5, 0.8, 0.45, '#6a4a30', '#2d2118'); mug(g, -0.3, 0.5, -1.2, '#fff'); mug(g, 0.3, 0.5, -1.15, '#e8913f');
  windowFrame(g, -4.8, 2.4, -4.45, 2.4, 1.7, 'night', { curtain: '#a64b4b' }); frameArt(g, 2.2, 2.6, -4.45, 1.3, 0.95, 1, '#2d2118'); frameArt(g, 3.9, 2.6, -4.45, 0.9, 0.7, 3, '#2d2118');
  shelf(g, -7.2, -4.0, 1.6, 2.4, 4); floorLamp(g, -2.4, -3.8, '#ffcf70', 1.7); plant(g, 7.2, -3.6, 1.3);
  c.light = { key: ['#ffdca8', 6.0], fill: ['#8fa8ff', 1.6], amb: ['#ffe7c8', '#8a6a52', 2.8] };
}

// ---------- 7: saat köşesi ----------
export function clockroom(g, c) {
  shell(g, { floorTex: woodTex('#8a6a4a', '#664a30', [8, 4]), wallTex: plasterTex('#e4e0d2', [5, 2]), ceil: '#f2efe6', dado: '#41596a', dadoH: 1.0, trim: '#e8d6a6', base: '#2f3e4a', crown: '#e9e4d6', h: 4.2 });
  table(g, 0, -3.3, 3.0, 1.0, 0.76, '#7e5a3c', '#2d2118'); const st = tex(256, 160, (gg, w, h) => { gg.fillStyle = '#d6e4f2'; gg.fillRect(0, 0, w, h); gg.fillStyle = '#4a79a8'; gg.fillRect(0, 0, w, 20); gg.fillStyle = '#fff'; gg.fillRect(20, 50, 150, 14); }); monitor(g, -0.7, 0.8, -3.4, st, { w: 0.8, h: 0.5 });
  chair(g, 0.9, -2.1, '#41596a'); floorLamp(g, -3.4, -3.8, '#ffcf70', 1.6); frameArt(g, -3.4, 2.6, -4.45, 1.2, 0.9, 0, '#2d2118'); frameArt(g, 3.5, 2.6, -4.45, 1.2, 0.9, 2, '#2d2118');
  windowFrame(g, 6.0, 2.4, -4.45, 2.0, 1.6, 'dusk', { curtain: '#7e4a4a' }); plant(g, -6.4, -3.6, 1.2);
  c.light = { key: ['#ffe2b0', 6.0], fill: ['#a8c0ff', 1.8], amb: ['#f4ead4', '#9a8668', 3.0] };
}

// ---------- 8: pazar akşamı yemek masası ----------
export function dinner(g, c) {
  shell(g, { floorTex: woodTex('#b08a60', '#8a6a44', [8, 4]), wallTex: plasterTex('#f1dfc4', [5, 2]), ceil: '#fbf1dc', dado: '#9a4a38', dadoH: 1.0, trim: '#f0d8a0', base: '#3a2a22', crown: '#f6e8cc', h: 4.1 });
  // yuvarlak masa + tabaklar + 5 sandalye
  C(g, 1.3, 0.08, 0, 0.78, -1.6, '#8a5a38', { seg: 30 }); C(g, 0.18, 0.74, 0, 0.38, -1.6, '#3a2a22', { seg: 12 }); C(g, 0.6, 0.06, 0, 0.04, -1.6, '#3a2a22', { seg: 20 });
  for (let i = 0; i < 5; i++) { const a = i / 5 * 6.283 + 0.3; C(g, 0.22, 0.03, Math.sin(a) * 0.85, 0.84, -1.6 + Math.cos(a) * 0.85 * 0.8, '#ffffff', { seg: 20 }); }
  C(g, 0.16, 0.22, 0, 0.94, -1.6, '#e8913f', { r2: 0.12 }); pendant(g, 0, 3.1, -1.6, '#d9a441');
  for (const [x, z, ry] of [[-2.0, -1.4, 0], [2.0, -1.4, 0], [-1.0, -3.0, 0], [1.0, -3.0, 0]]) chair(g, x, z, '#a8452c', { ry });
  B(g, 3.2, 0.9, 0.5, -5.2, 0.45, -4.0, '#7a5230'); frameArt(g, -5.2, 2.3, -4.45, 1.0, 0.75, 1); frameArt(g, -3.8, 2.3, -4.45, 0.8, 0.6, 0); frameArt(g, -6.5, 2.2, -4.45, 0.8, 0.6, 2);
  windowFrame(g, 5.4, 2.3, -4.45, 2.6, 1.6, 'night', { curtain: '#9a3a2c' }); plant(g, 7.0, -3.4, 1.3); floorLamp(g, 3.8, -3.9, '#ffcf70', 1.6);
  c.light = { key: ['#ffd9a0', 7.0], fill: ['#ffb07a', 1.8], amb: ['#ffe2c0', '#8a5a40', 2.8] };
}

// ---------- 9: mahalle kafesi ----------
export function cafe(g, c) {
  shell(g, { floorTex: tileTex('#d8c7a8', '#b89c76', [10, 3], 4), wallTex: tileTex('#efe3cd', '#e2d3b4', [14, 3], 4), ceil: '#f6ecd6', dado: '#3f6f5a', dadoH: 1.15, trim: '#f0e0b0', base: '#2f4a3c', crown: '#ede0c0', h: 4.1 });
  B(g, 4.6, 1.05, 0.7, 5.2, 0.52, -4.0, '#8a5a38'); B(g, 4.8, 0.08, 0.85, 5.2, 1.08, -4.0, '#d8c7a8'); B(g, 0.7, 0.45, 0.5, 6.2, 1.34, -4.0, '#c9ced6'); C(g, 0.15, 0.3, 4.4, 1.27, -4.0, '#f4f0e8');
  for (const [x, z] of [[-4.4, -1.4], [-1.4, -1.9], [1.8, -1.5]]) { C(g, 0.5, 0.06, x, 0.74, z, '#c8a070', { seg: 24 }); C(g, 0.06, 0.7, x, 0.36, z, '#3a2a22', { seg: 8 }); C(g, 0.25, 0.04, x, 0.03, z, '#3a2a22', { seg: 14 }); for (const sx of [-0.8, 0.8]) { C(g, 0.22, 0.05, x + sx, 0.5, z, '#b0472c', { seg: 16 }); C(g, 0.03, 0.5, x + sx, 0.25, z, '#3a2a22', { seg: 8 }); } B(g, 0.08, 0.12, 0.08, x, 0.84, z, '#fff'); }
  for (const x of [-4.4, -1.4, 1.8]) { pendant(g, x, 3.0, -1.6, '#d9a441'); }
  windowFrame(g, -5.2, 2.4, -4.45, 3.0, 1.9, 'day', { curtain: '#3f6f5a' }); frameArt(g, 0.6, 2.7, -4.45, 1.2, 0.9, 3); frameArt(g, 2.5, 2.7, -4.45, 1.2, 0.9, 1); plant(g, -7.2, -3.4, 1.4);
  c.light = { key: ['#ffe4b0', 6.8], fill: ['#d6ffe0', 1.8], amb: ['#fff0d4', '#a08a68', 3.2] };
}

// ---------- 10: gece yatak odası ----------
export function bedroom(g, c) {
  shell(g, { floorTex: woodTex('#9a7a56', '#74583a', [8, 4]), wallTex: plasterTex('#c7c0e0', [5, 2]), ceil: '#e6e0f2', dado: '#4a3e7a', dadoH: 0.9, trim: '#e8dcf6', base: '#2f2850', crown: '#d9d2ec', h: 4.0 });
  B(g, 2.6, 0.45, 3.0, 0, 0.26, -2.6, '#6a4a30'); B(g, 2.5, 0.34, 2.9, 0, 0.62, -2.6, '#f4f0ec'); B(g, 2.5, 0.24, 1.6, 0, 0.82, -2.2, '#6f86c9'); B(g, 1.0, 0.18, 0.5, -0.5, 0.88, -3.7, '#fff'); B(g, 1.0, 0.18, 0.5, 0.6, 0.88, -3.7, '#fff'); B(g, 2.6, 1.3, 0.12, 0, 1.0, -4.15, '#5a3e28');
  for (const sx of [-1, 1]) { B(g, 0.7, 0.62, 0.55, sx * 2.1, 0.31, -3.8, '#6a4a30'); C(g, 0.18, 0.05, sx * 2.1, 0.68, -3.8, '#e8c88a', { seg: 14 }); C(g, 0.12, 0.22, sx * 2.1, 0.82, -3.8, '#ffcf70', { r2: 0.16, seg: 16 }); glow(g, 0.07, sx * 2.1, 0.84, -3.8); }
  windowFrame(g, -5.6, 2.3, -4.45, 2.6, 1.7, 'night', { curtain: '#4a3e7a' }); B(g, 1.6, 2.5, 0.7, 5.5, 1.25, -4.0, '#8a6a46'); frameArt(g, 3.0, 2.4, -4.45, 1.0, 0.75, 3); rugFlat(g, 3.6, 2.2, 0, -0.6, '#5a4a96', '#e8d8f0'); plant(g, -3.6, -3.7, 1.2);
  c.light = { key: ['#aab8ff', 4.4], fill: ['#ffd9a0', 1.4], amb: ['#c8cff0', '#6a608a', 2.4] };
}

// ---------- 11: kalabalık sohbet masası ----------
export function group(g, c) {
  shell(g, { floorTex: woodTex('#8a6a48', '#664a30', [8, 4]), wallTex: plasterTex('#e8d2c0', [5, 2]), ceil: '#f6ebdc', dado: '#7a3e4a', dadoH: 1.0, trim: '#f0d0a0', base: '#3a242a', crown: '#f1dfc4', h: 4.1 });
  table(g, 0, -2.4, 5.2, 1.2, 0.76, '#a87a4c', '#3b2d26'); for (const x of [-2, -0.7, 0.7, 2]) { chair(g, x, -3.4, '#6a3a48'); chair(g, x, -1.3, '#6a3a48', { ry: Math.PI }); }
  for (const x of [-1.6, 0.4, 2.2]) { C(g, 0.06, 0.1, x, 0.84, -2.4, '#ffffff', { r2: 0.05 }); }
  for (let i = 0; i < 12; i++) glow(g, 0.05, -5.5 + i * 1.0, 3.6 - Math.sin(i * 0.9) * 0.15, -4.35, [3, 2.2, 1.0]); B(g, 12.2, 0.03, 0.03, 0, 3.7, -4.36, '#2a2420', { cast: false });
  frameArt(g, -4.6, 2.4, -4.45, 1.3, 0.95, 2); frameArt(g, 4.6, 2.4, -4.45, 1.3, 0.95, 0); plant(g, -7.0, -3.4, 1.3); plant(g, 7.0, -3.4, 1.3); pendant(g, 0, 3.2, -2.4, '#d9a441');
  c.light = { key: ['#ffd8a8', 6.6], fill: ['#ffb0c0', 1.8], amb: ['#ffe4cc', '#8a6048', 3.0] };
}

// ---------- 12: aydınlık çalışma odası ----------
export function work(g, c) {
  shell(g, { floorTex: woodTex('#c4a47a', '#9a7c54', [8, 4]), wallTex: plasterTex('#eef2f0', [5, 2]), ceil: '#ffffff', dado: '#5a8a78', dadoH: 1.0, trim: '#f4eed8', base: '#3a5a4c', crown: '#f3f5f2', h: 4.1 });
  windowFrame(g, 0, 2.4, -4.45, 4.0, 1.9, 'day', { curtain: '#e8e0c8' }); table(g, 0, -3.3, 2.8, 1.0, 0.76, '#d1b48a', '#40372f'); const st = tex(256, 160, (gg, w, h) => { gg.fillStyle = '#dce9f3'; gg.fillRect(0, 0, w, h); gg.fillStyle = '#4a79a8'; gg.fillRect(0, 0, w, 18); gg.fillStyle = '#fff'; gg.fillRect(20, 50, 150, 14); }); monitor(g, -0.5, 0.8, -3.4, st, { w: 0.8, h: 0.5 }); chair(g, 0.8, -2.2, '#5a8a78');
  shelf(g, -5.6, -4.0, 2.0, 2.6, 5); shelf(g, 5.6, -4.0, 2.0, 2.6, 5); plant(g, -3.4, -3.6, 1.5); plant(g, 3.6, -3.6, 1.5); frameArt(g, -2.8, 3.1, -4.45, 0.9, 0.65, 1);
  c.light = { key: ['#fff7e4', 7.4], fill: ['#d6e9ff', 2.2], amb: ['#ffffff', '#b8b0a0', 3.6] };
}

// ---------- 13: balkon ----------
export function balcony(g, c) {
  shell(g, { floorTex: tileTex('#c9a98a', '#b08f70', [10, 3], 4), wallTex: skyTex('day', 1024, 384), ceil: '#e9eef2', base: '#6a5a4a', crown: '#d6c9b8', h: 4.2 });
  B(g, 16, 1.0, 0.1, 0, 0.5, -3.7, '#7a5a3a', { cast: false }); B(g, 16, 0.08, 0.16, 0, 1.04, -3.7, '#5a4028', { cast: false });
  table(g, 0.6, -1.7, 1.0, 0.8, 0.72, '#b08a60', '#3b2d26'); mug(g, 0.4, 0.76, -1.7, '#fff'); mug(g, 0.9, 0.76, -1.6, '#e8913f'); chair(g, -0.6, -1.6, '#4a8a70'); chair(g, 1.8, -1.5, '#4a8a70');
  plant(g, -4.6, -2.2, 1.6); plant(g, -3.4, -3.0, 1.0); plant(g, 5.8, -2.6, 1.6); plant(g, 6.8, -1.8, 1.0, '#5aa84f');
  glow(g, 0.7, 5.4, 3.2, -4.4, [3.2, 2.7, 1.2]);
  c.light = { key: ['#fff0c8', 8.0], fill: ['#bde0ff', 2.4], amb: ['#f4fbff', '#c8b898', 3.8] };
}

// ---------- 14: akşamüstü otobüs durağı ----------
export function stop(g, c) {
  shell(g, { extR: 4, floorTex: tileTex('#8a8d96', '#7a7d88', [12, 3], 4), wallTex: skyTex('dusk', 1024, 384), ceil: '#e6a07a', base: '#5a5560', crown: '#d68a6a', h: 4.6 });
  // durak: cam kabin, bank, tabela direği, sokak lambası
  B(g, 3.6, 0.12, 1.4, 0, 3.0, -2.6, '#d85a4a'); for (const sx of [-1, 1]) B(g, 0.1, 3.0, 0.1, sx * 1.7, 1.5, -3.1, '#4a4f5c'); B(g, 3.4, 2.4, 0.06, 0, 1.6, -3.3, '#a8d4e6', { cast: false, mat: lam('#a8d4e6', { transparent: true, opacity: 0.45 }) });
  B(g, 2.4, 0.12, 0.5, 0, 0.55, -2.9, '#8a6a46'); for (const sx of [-0.9, 0.9]) B(g, 0.08, 0.5, 0.4, sx, 0.28, -2.9, '#3a3f4a');
  C(g, 0.05, 3.6, 3.4, 1.8, -2.4, '#3a3f4a', { seg: 8 }); B(g, 0.7, 0.9, 0.1, 3.4, 3.4, -2.4, '#e8b83f'); C(g, 0.06, 3.8, -3.6, 1.9, -2.4, '#3a3f4a', { seg: 8 }); B(g, 0.7, 0.14, 0.2, -3.6, 3.8, -2.2, '#ffe9a0', { cast: false }); glow(g, 0.12, -3.6, 3.72, -2.2);
  B(g, 14, 0.05, 2.2, 0, 0.03, 3.0, '#43464f', { cast: false }); for (let x = -6; x <= 6; x += 2) B(g, 0.9, 0.02, 0.12, x, 0.07, 3.0, '#f4eed8', { cast: false });
  c.light = { key: ['#ffb98a', 6.4], fill: ['#8a9cff', 2.0], amb: ['#ffd6b0', '#7a6a78', 3.0] };
}

// ---------- 15: stüdyo (outro) ----------
export function studio(g, c) {
  shell(g, { extR: 9, floorTex: woodTex('#a8845c', '#7e603e', [8, 4]), wallTex: plasterTex('#e8d8f0', [5, 2]), ceil: '#f6f0fa', dado: '#2f2a5a', dadoH: 1.0, trim: '#f4c46a', base: '#1f1c40', crown: '#e9dff4', h: 4.2 });
  table(g, 0, -3.2, 3.2, 1.1, 0.78, '#6a4a7a', '#2a1f33'); const st = tex(256, 160, (gg, w, h) => { gg.fillStyle = '#e6eef8'; gg.fillRect(0, 0, w, h); gg.fillStyle = '#4a79a8'; gg.fillRect(0, 0, w, 18); gg.fillStyle = '#d9fdd3'; gg.fillRect(120, 50, 120, 36); }); monitor(g, -0.9, 0.8, -3.3, st, { w: 0.8, h: 0.5 });
  // iki mavi tikli telefon + alarm saati (konuya bağ)
  B(g, 0.22, 0.03, 0.4, 0.8, 0.84, -3.0, '#2b2d42'); C(g, 0.18, 0.2, 1.4, 0.92, -3.2, '#d83a3a', { seg: 20 }); C(g, 0.1, 0.04, 1.4, 1.06, -3.2, '#ffc84a', { seg: 14 });
  shelf(g, -5.6, -4.0, 2.0, 2.8, 5); shelf(g, 5.6, -4.0, 2.0, 2.8, 5); plant(g, -3.4, -3.6, 1.4); plant(g, 3.6, -3.6, 1.4); frameArt(g, -2.2, 2.9, -4.45, 1.3, 0.95, 3, '#f4c46a'); frameArt(g, 2.2, 2.9, -4.45, 1.3, 0.95, 1, '#f4c46a');
  pendant(g, -1.6, 3.2, -1.2, '#f4c46a'); pendant(g, 1.6, 3.2, -1.2, '#f4c46a');
  c.light = { key: ['#ffe4b0', 7.4], fill: ['#c8a8ff', 2.4], amb: ['#f4e8ff', '#8a7aa0', 3.4] };
}
