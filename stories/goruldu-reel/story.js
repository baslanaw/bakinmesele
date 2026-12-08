// Görüldü — dikey REEL / Shorts (9:16, 50 sn). Uzun videonun (stories/goruldu-v2) dünyası ve akışı; sahneler DİKEY kadraja
// özel yeniden kuruldu (yeni kamera, yeni olay sırası, sıkı tempo). Referans stil §0.1: reel = aynı stil + daha çok ekran yazısı.
// Ses: voice/voice.wav (48.2 sn), kelime zamanları voice/words.json. Son 5 sn: kanaldaki uzun videoya yönlendirme kartı
// (uzun videonun kapağı + kanal + YouTube araması). Gömülü altyazı yok (§16.2).
import { createStage3 } from '../goruldu-v2/chapters/stage3.js';
import { flap } from '/engine/src/toon.js';
import { LOOKS } from '../goruldu-v2/chapters/cast3.js';
import { drawGfx } from '../goruldu-v2/chapters/gfx3.js';

export const NAME = 'goruldu-reel';
export const FPS = 30;
export const SS = 2;
export const LOOK = {};
// Sahne yavaşlatma (kullanıcı geri bildirimi): kısa kalan sahnelerin cümle aralarındaki sessizliklere ek süre eklendi.
// Ses (voice/voice.wav) bu aralıklara sessizlik eklenerek üretildi (orijinal: voice_orig.wav). Sahne/yazı zamanları ORİJİNAL
// ses zaman çizelgesinde (T) yazılı; video zamanı t → T doğrusal parça eşlemesiyle çevrilir (aralıkta hareket yavaşlar, durmaz).
const STRETCH = [[11.9, 12.5, 0.3], [17.2, 18.08, 0.8], [19.2, 19.98, 0.7], [22.0, 22.88, 0.5], [27.6, 28.55, 0.3], [32.3, 33.18, 0.8], [34.7, 35.53, 0.6], [37.3, 38.18, 0.6], [41.2, 42.08, 0.4]];   // [T0, T1, ek sn] — görüntü yavaşlar; mekân geçişi (sahne başı −0.4 sn) başlamadan biter
const PAUSE = [12.4, 18.2, 20.3, 23.15, 28.4, 33.35, 35.92, 38.3, 42.3];   // sese sessizlik eklenen anlar (orijinal ses zamanı), STRETCH ile aynı sırada
// video zamanı → orijinal ses zamanı (ağız senkronu için; eklenen sessizlikte duraklama anında kalır)
function audT(t) { let off = 0; for (let i = 0; i < PAUSE.length; i++) { const p = PAUSE[i] + off, d = STRETCH[i][2]; if (t < p) return t - off; if (t < p + d) return PAUSE[i]; off += d; } return t - off; }
const DUR_T = 49.8;
export const DUR = +(DUR_T + STRETCH.reduce((a, s) => a + s[2], 0)).toFixed(2);   // 54.8 sn
export const WORDS = 'voice/words_reel.json';
function toT(t) { let off = 0; for (const [g0, g1, d] of STRETCH) { const n0 = g0 + off, n1 = g1 + off + d; if (t < n0) return t - off; if (t <= n1) return g0 + (t - n0) * (g1 - g0) / (n1 - n0); off += d; } return t - off; }
function toNew(T) { let off = 0; for (const [g0, g1, d] of STRETCH) { if (T < g0) return T + off; if (T <= g1) return g0 + off + (T - g0) * (g1 - g0 + d) / (g1 - g0); off += d; } return T + off; }
const E = (t, who, act, o = {}) => ({ t, who, act, ...o });
const K = (t, c, o = {}) => ({ t, c, ...o });
const sm = (x) => { x = Math.max(0, Math.min(1, x)); return x * x * (3 - 2 * x); };
const BENCH = 0.56, HALF_PI = Math.PI / 2;
const MSG = 'Dünkü konuşma için kusura bakma. Akşam konuşabilir miyiz?';

// ---------------- sahneler (reel zamanı) ----------------
const SCENES = [
  // 0–6.6 · İki mavi tik → göğüste sıkışma → klavyede bekleyen parmak (otobüs)
  { loc: 'bus', a: 0,
    cast: [
      { id: 'sen', x: -3.3, z: -3.55, sit: 'bench', seatTop: BENCH, e: 'focused', look: 0.1 },
      { id: 'teyze', x: -6.2, z: -3.55, sit: 'bench', seatTop: BENCH, e: 'neutral', look: 0.3, lid: 0.5 },
      { id: 'ogr', x: 1.5, z: -3.55, sit: 'bench', seatTop: BENCH, e: 'focused' },
    ],
    props: [ { name: 'squeeze', x: -3.3, y: 0.92, z: -3.3, t0: 1.3, t1: 3.7 } ],
    events: [
      E(0, 'sen', 'phone', { title: 'Melis', lastseen: 'son görülme 08:15', msg: MSG, ticks: 'grey', time: '08:15', blueAt: 0.62 }),
      E(1.0, 'sen', 'phone_off'), E(1.0, 'sen', 'expr', { e: 'worried' }), E(1.15, 'sen', 'g', { g: 'chest', dur: 2.5 }), E(1.2, 'sen', 'lid', { v: 0.25 }),
      E(3.55, 'sen', 'lid', { v: 0 }),
      E(3.6, 'sen', 'phone', { ticks: 'blue', blueAt: undefined, keyboard: true, cursor: true, time: '' }),
      E(5.0, 'sen', 'phone', { time: '08:22' }), E(5.7, 'sen', 'phone', { time: '08:27' }),
      E(0, 'ogr', 'phone', { title: 'Ders grubu', msgs: [{ txt: 'Sınav kaçta?', own: false }] }),
    ],
    cams: [
      K(0, [-3.3, 1.2, -1.15, -3.3, 0.98, -3.55, 50], { pov: 'sen', povEnd: 0.95, dur: 0.02 }),
      K(1.25, [-3.3, 1.2, -1.55, -3.3, 1.08, -3.55, 52], { dur: 0.55 }),
      K(3.5, [-3.3, 1.2, -1.15, -3.3, 0.98, -3.55, 50], { pov: 'sen', povEnd: 6.35, dur: 0.5 }),
    ] },

  // 6.6–18.5 · Cyberball 2000: harita → dışlanan Mert → dört kule yıkılır (lab)
  { loc: 'lab', a: 6.6,
    cast: [
      { id: 'mert', x: 4.6, z: -1.78, sit: 'chair', seatCol: '#3c5a7c', e: 'smile', look: -0.1, lid: 0.2 },
      { id: 'vil', x: -7.6, z: -1.6, hidden: true }, { id: 'cheung', x: -8.3, z: -2.1, hidden: true }, { id: 'choi', x: -9.0, z: -1.6, hidden: true },
      { id: 'mascot', x: 8.6, z: -1.45, hidden: true },
    ],
    props: [
      { name: 'board', draw: 'map', x: -5.7, y: 1.85, z: -2.9, w: 1.9, h: 1.15, stand: true, abs: true, at: 6.9 },
      { name: 'desk', x: 4.7, z: -1.05, w: 1.6, d: 0.7, h: 0.74, col: '#c8ab83' },
      { name: 'laptop', x: 4.6, y: 0.77, z: -1.15, ry: Math.PI },
      { name: 'towers', x: 1.15, y: 0.79, z: -2.25, s: 0.85, abs: true, showAt: [14.55, 15.45, 16.2, 16.85], fallAt: [17.45, 17.75, 18.0, 18.25] },
    ],
    events: [
      E(6.7, 'vil', 'walk', { x: -4.3, show: true, dur: 1.3 }), E(6.9, 'cheung', 'walk', { x: -3.3, z: -2.1, show: true, dur: 1.4 }), E(7.1, 'choi', 'walk', { x: -2.4, show: true, dur: 1.4 }),
      E(8.0, 'vil', 'g', { g: 'pointL', dur: 2.6 }), E(8.1, 'vil', 'talk', { dur: 1.8 }), E(9.0, 'choi', 'g', { g: 'presentL', dur: 2.0 }), E(9.6, 'cheung', 'nod'),
      E(10.9, 'vil', 'look', { to: 0.4 }), E(11.1, 'vil', 'g', { g: 'present', dur: 1.4 }),
      E(6.6, 'mert', 'g', { g: 'hold', dur: 8 }), E(12.8, 'mert', 'look', { to: 0 }), E(13.4, 'mert', 'expr', { e: 'surprised' }),
      E(13.9, 'mert', 'expr', { e: 'worried' }), E(14.1, 'mert', 'g', { g: 'slump', dur: 4.2 }), E(14.1, 'mert', 'lean', { v: -5 }), E(14.6, 'mert', 'sweat', { dur: 3 }),
      E(13.6, 'mascot', 'walk', { x: 2.55, z: -1.35, show: true, dur: 1.2 }), E(14.6, 'mascot', 'g', { g: 'pointL', dur: 2.6 }), E(14.6, 'mascot', 'look', { to: -0.6 }),
      E(17.3, 'mascot', 'expr', { e: 'surprised' }), E(17.5, 'mascot', 'g', { g: 'facepalm', dur: 1.2 }),
    ],
    cams: [
      K(6.6, [-5.0, 1.65, 1.5, -5.0, 1.5, -2.6, 62]),
      K(9.4, [-4.9, 1.6, 0.95, -4.9, 1.55, -2.7, 60], { dur: 2.8 }),
      K(12.55, [4.6, 1.62, 0.75, 4.6, 1.12, -1.8, 52], { dur: 0.6 }),
      K(14.25, [1.3, 1.5, 1.75, 1.25, 1.25, -2.25, 58], { dur: 0.55 }),
      K(16.9, [1.3, 1.45, 1.4, 1.25, 1.2, -2.25, 58], { dur: 1.5 }),
    ] },

  // 18.5–20.4 · Bot olduklarını bilse bile (ofis köşesi)
  { loc: 'work', a: 18.5,
    cast: [ { id: 'selin', x: 0.55, z: -4.0, sit: 'chair', seatCol: '#5a8a78', e: 'focused' } ],
    props: [
      { name: 'laptop', x: 0.55, y: 0.79, z: -3.15, ry: Math.PI },
      { name: 'board', draw: 'cyber', x: -1.15, y: 1.75, z: -3.4, w: 1.5, h: 0.94, stand: true, abs: true, botAt: 18.85, exAt: 19.5, res: [512, 320] },
    ],
    events: [
      E(18.6, 'selin', 'g', { g: 'hold', dur: 1.0 }), E(19.4, 'selin', 'expr', { e: 'worried' }), E(19.5, 'selin', 'g', { g: 'cross', dur: 1.2 }), E(19.6, 'selin', 'sweat', { dur: 1.2 }),
    ],
    cams: [ K(18.5, [-0.4, 1.6, 0.9, -0.4, 1.4, -3.6, 62]) ] },

  // 20.4–23.3 · Dışlanmak para kazandırsa bile (çalışma odası)
  { loc: 'study', a: 20.4,
    cast: [ { id: 'kerem', x: -1.5, z: -3.98, sit: 'chair', seatCol: '#2f6b72', e: 'smile', lid: 0.2 } ],
    props: [
      { name: 'laptop', x: -1.5, y: 0.81, z: -3.05, ry: Math.PI },
      { name: 'coins', x: -0.95, y: 0.81, z: -2.8, abs: true, count: (T) => 6 + Math.floor(sm((T - 20.6) / 1.8) * 24) },
      { name: 'squeeze', x: -1.5, y: 0.98, z: -3.8, t0: 22.1, t1: 23.6 },
    ],
    events: [
      E(20.5, 'kerem', 'g', { g: 'hold', dur: 1.4 }), E(21.3, 'kerem', 'look', { to: 0.3 }),
      E(21.95, 'kerem', 'expr', { e: 'worried' }), E(22.0, 'kerem', 'g', { g: 'chest', dur: 1.6 }), E(22.0, 'kerem', 'lid', { v: 0.3 }), E(22.0, 'kerem', 'look', { to: 0 }),
    ],
    cams: [ K(20.4, [-1.25, 1.35, -1.35, -1.25, 1.02, -3.6, 54]) ] },

  // 23.3–31.0 · fMRI: "kırılan kemik" sözü → aslında alarm ağı (tarama odası)
  { loc: 'mri', a: 23.3,
    cast: [
      { id: 'efe', x: 1.55, z: -1.02, e: 'neutral', look: 0.4 },
      { id: 'eisen', x: 4.45, z: -2.9, e: 'focused' }, { id: 'lieber', x: 6.15, z: -2.9, e: 'neutral' },
      { id: 'mascot', x: 9.0, z: -1.0, hidden: true },
    ],
    props: [
      { name: 'mrpad', who: 'efe', x: 0.5, y: 1.0, z: -1.7, x0: 0.55, dx: -0.92 },
      { name: 'bigscreen', screen: 'brain', x: 5.3, y: 2.35, z: -3.42, w: 1.9, h: 1.12, abs: true,
        glow: (T) => T < 28.6 ? 0.25 : 0.6 + 0.4 * Math.sin(T * 6), label: 'ALARM AĞI', labelAt: 29.4,
        pain: (T) => (T > 25.7 && T < 28.55) ? sm((T - 25.7) / 0.5) * sm((28.55 - T) / 0.3) : 0 },
    ],
    events: [
      E(23.4, 'efe', 'look', { to: 'cam' }), E(23.7, 'efe', 'slide', { x: 1.5, z: -1.3, y: 1.22, dur: 0.7 }), E(23.7, 'efe', 'roll', { v: 88, dur: 0.7 }),
      E(24.4, 'efe', 'slide', { x: -0.3, dur: 1.6 }), E(25.0, 'efe', 'lid', { v: 0.15 }),
      E(23.5, 'eisen', 'g', { g: 'presentL', dur: 1.6 }), E(25.8, 'eisen', 'g', { g: 'pointUp', dur: 2.4 }), E(26.0, 'lieber', 'look', { to: 'eisen' }), E(26.3, 'lieber', 'g', { g: 'chest', dur: 1.8 }),
      E(28.7, 'eisen', 'expr', { e: 'surprised' }), E(28.9, 'lieber', 'expr', { e: 'surprised' }),
      E(28.6, 'mascot', 'walk', { x: 4.35, z: -2.15, show: true, dur: 1.0 }), E(29.6, 'mascot', 'g', { g: 'pointUp', dur: 1.4 }), E(29.6, 'mascot', 'expr', { e: 'smug' }),
    ],
    cams: [
      K(23.3, [0.75, 1.75, 1.9, 0.55, 1.1, -1.4, 58]),
      K(25.35, [5.3, 2.0, 1.35, 5.3, 1.9, -3.4, 56], { dur: 0.7 }),
      K(28.6, [5.3, 1.95, 0.75, 5.3, 2.0, -3.4, 54], { dur: 1.8 }),
    ] },

  // 31.0–33.6 · tost dumanına öten duman alarmı (mutfak)
  { loc: 'kitchen', a: 31.0,
    cast: [ { id: 'adam', x: -1.5, z: -2.3, e: 'smile', look: -0.3 } ],
    props: [
      { name: 'toaster', x: -3.1, y: 0.98, z: -3.95, abs: true, burnAt: 29.0, smokeAt: 30.6, rise: 1.6, reach: 1.7 },
      { name: 'alarm', x: -1.4, y: 3.97, z: -2.4, abs: true, at: 31.75, offAt: 41.3 },
      { name: 'towel', who: 'adam' },
    ],
    events: [
      E(31.0, 'adam', 'look', { to: -0.6 }), E(31.75, 'adam', 'expr', { e: 'surprised' }), E(31.75, 'adam', 'jump'), E(32.1, 'adam', 'look', { to: 'cam' }),
      E(32.5, 'adam', 'expr', { e: 'worried' }), E(32.6, 'adam', 'g', { g: 'towel', dur: 3.0 }), E(32.7, 'adam', 'sweat', { dur: 2 }),
    ],
    cams: [ K(31.0, [-1.6, 1.15, 1.5, -1.75, 2.6, -2.6, 68]) ] },

  // 33.6–35.95 · alıcı: "işteyim" (ofis) — telefon masada yüzüstü, müdür dosyayla gelir
  { loc: 'office', a: 33.6,
    cast: [
      { id: 'zeynep', x: 3.95, z: -2.1, sit: 'chair', seatCol: '#3b4658', e: 'focused', look: -0.4 },
      { id: 'mudur', x: 1.6, z: -1.35, e: 'neutral' },
    ],
    props: [
      { name: 'laptop', x: 3.32, y: 0.77, z: -2.12, ry: HALF_PI },
      { name: 'phoneTable', x: 2.45, y: 0.77, z: -1.97, abs: true, flipAt: 0, rz: 0.3, ps: { lock: true, notif: 0, clock: '14:06' } },
      { name: 'files', who: 'mudur', abs: true, dropAt: 34.6, dx: 1.92, dy: 0.77, dz: -2.05, t0: 0 },
    ],
    events: [
      E(33.6, 'mudur', 'g', { g: 'hold', dur: 1.0 }), E(33.7, 'mudur', 'talk', { dur: 0.9 }), E(33.7, 'zeynep', 'look', { to: 'mudur' }),
      E(34.7, 'zeynep', 'g', { g: 'hold', dur: 2 }), E(34.8, 'zeynep', 'look', { to: -0.4 }), E(34.9, 'mudur', 'g', { g: 'explain', dur: 1.2 }),
    ],
    cams: [ K(33.6, [3.25, 1.55, 1.7, 3.3, 1.25, -2.0, 62]) ] },

  // 35.95–38.6 · gönderen: "reddedildim" (oturma odası)
  { loc: 'living', a: 35.95,
    cast: [ { id: 'ozan', x: -0.45, z: -2.72, sit: 'sofa', seatCol: '#2f6b72', e: 'worried' } ],
    props: [],
    events: [
      E(35.95, 'ozan', 'phone', { title: 'Zeynep', lastseen: 'son görülme 14:05', msg: 'Akşam müsait misin?', ticks: 'blue', spin: false }),
      E(36.4, 'ozan', 'lid', { v: 0.2 }), E(37.4, 'ozan', 'sweat', { dur: 1.2 }),
    ],
    cams: [ K(35.95, [-0.4, 1.4, 0.75, -0.45, 1.2, -2.7, 54]), K(38.2, [-0.4, 1.38, 0.45, -0.45, 1.2, -2.7, 52], { dur: 2.0 }) ] },

  // 38.6–42.5 · sızı gerçek ama yanlış alarm: mutfağa dönüş, alarm susar (maskot)
  { loc: 'kitchen', a: 38.6,
    cast: [
      { id: 'adam', x: -1.5, z: -2.3, e: 'worried', look: 'cam' },
      { id: 'mascot', x: 0.15, z: -1.7, e: 'neutral' },
    ],
    props: [
      { name: 'toaster', x: -3.1, y: 0.98, z: -3.95, abs: true, burnAt: 29.0, smokeAt: 30.6, rise: 1.6, reach: 1.7 },
      { name: 'alarm', x: -1.4, y: 3.97, z: -2.4, abs: true, at: 31.75, offAt: 41.3 },
      { name: 'towel', who: 'adam' },
    ],
    events: [
      E(38.6, 'adam', 'g', { g: 'towel', dur: 2.6 }), E(38.7, 'mascot', 'look', { to: 'adam' }), E(38.8, 'mascot', 'g', { g: 'chest', dur: 1.2 }),
      E(40.0, 'mascot', 'g', { g: 'pointUp', dur: 1.4 }), E(41.3, 'adam', 'expr', { e: 'smile' }), E(41.3, 'adam', 'look', { to: 0.3 }),
      E(41.35, 'mascot', 'expr', { e: 'smug' }), E(41.4, 'mascot', 'g', { g: 'shrug', dur: 1.2 }), E(41.4, 'mascot', 'look', { to: 'cam' }),
    ],
    cams: [ K(38.6, [-0.65, 1.45, 2.4, -0.7, 1.9, -2.2, 64]), K(41.2, [-0.6, 1.4, 2.7, -0.65, 1.75, -2.0, 62], { dur: 1.2 }) ] },

  // 42.5–50 · kanala yönlendirme: stüdyoda maskot + uzun video kartı
  { loc: 'studio', a: 42.5,
    cast: [ { id: 'mascot', x: 0.0, z: -1.2, e: 'smile' } ],
    props: [],
    events: [
      E(42.8, 'mascot', 'g', { g: 'pointUp', dur: 2.6 }), E(45.6, 'mascot', 'g', { g: 'present', dur: 2.2 }), E(47.9, 'mascot', 'g', { g: 'wave', dur: 1.8 }),
    ],
    cams: [ K(42.5, [0.0, 1.45, 3.4, 0.0, 3.1, -1.2, 58]) ] },
];

// ---------------- ekran yazıları (reel: daha çok yazı) ----------------
// üst pop yazı: [t0, t1, satırlar, vurgulu satırlar]
const TOP = [
  [0.0, 3.6, ['İKİ MAVİ TİK', 'NEDEN ACITIR?'], [1]],
  [3.75, 6.55, ['TEK HARF', 'GELMİYOR'], [1]],
  [9.9, 12.5, ['62 ÜLKE', '1.486 KİŞİ'], [1]],
  [14.4, 18.45, ['4 TEMEL İHTİYAÇ', 'SARSILDI'], [1]],
  [18.85, 20.4, ['BOT OLSA', 'BİLE'], [1]],
  [20.5, 23.3, ['PARA KAZANSA', 'BİLE'], [1]],
  [28.7, 31.0, ['BEYİNDE', 'ALARM AĞI'], [1]],
  [31.05, 33.55, ['TOST DUMANINA', 'ÖTEN ALARM'], [1]],
  [33.75, 35.85, ['AYNI SESSİZLİK', 'İKİ OKUMA'], [1]],
  [38.75, 42.4, ['SIZI GERÇEK', 'AMA YANLIŞ ALARM'], [1]],
];
// küçük hap rozet: [t0, t1, yıl, yazı]
const PILLS = [
  [7.0, 11.0, '2000', 'Kipling Williams'],
  [11.05, 12.55, null, 'CYBERBALL'],
  [23.7, 25.3, '2003', 'fMRI taraması'],
];
const BUBBLES = [
  { kind: 'bubble', who: 'mudur', text: 'Şu dosyalar acil!', t0: 33.65, t1: 34.6, fs: 0.03 },
  { kind: 'bubble', who: 'zeynep', text: '“İşteyim, sonra yazarım.”', think: true, t0: 34.7, t1: 35.95, fs: 0.03 },
  { kind: 'bubble', who: 'ozan', text: '“Reddedildim...”', think: true, t0: 36.45, t1: 38.5, fs: 0.034 },
];
const INSERTS = [
  { kind: 'insert', screen: 'cyber', abs: true, p: { exAt: 13.3 }, t0: 12.75, t1: 14.3, side: 'R', title: 'TOP GELMİYOR', w: 0.7, y: 0.6 },
];

// ses efekti işaretleri (render cues.json'a yazar; mix.py sentezler)
const CUES_T = [
  { t: 0, type: 'rain', dur: 6.6 }, { t: 0.62, type: 'tick', dur: 1.0 }, { t: 1.2, type: 'thud', dur: 1.0 }, { t: 3.7, type: 'keys', dur: 2.6 },
  { t: 6.55, type: 'whoosh', dur: 1.0 }, { t: 7.7, type: 'shimmer', dur: 1.0 }, { t: 12.5, type: 'whoosh', dur: 1.0 }, { t: 13.3, type: 'cut', dur: 1.0 },
  { t: 14.2, type: 'whoosh', dur: 1.0 }, { t: 14.55, type: 'pop', dur: 1.0 }, { t: 15.45, type: 'pop', dur: 1.0 }, { t: 16.2, type: 'pop', dur: 1.0 }, { t: 16.85, type: 'pop', dur: 1.0 },
  { t: 17.45, type: 'thud', dur: 1.0 }, { t: 18.0, type: 'thud', dur: 1.0 }, { t: 18.45, type: 'whoosh', dur: 1.0 }, { t: 18.85, type: 'lock', dur: 1.0 },
  { t: 20.35, type: 'whoosh', dur: 1.0 }, { t: 20.7, type: 'coin', dur: 1.0 }, { t: 21.2, type: 'coin', dur: 1.0 }, { t: 21.7, type: 'coin', dur: 1.0 },
  { t: 23.25, type: 'whoosh', dur: 1.0 }, { t: 23.6, type: 'hum', dur: 7.0 }, { t: 25.9, type: 'thud', dur: 1.0 }, { t: 29.4, type: 'shimmer', dur: 1.0 },
  { t: 30.95, type: 'whoosh', dur: 1.0 }, { t: 30.9, type: 'simmer', dur: 2.6 }, { t: 31.75, type: 'alarm', dur: 1.9 },
  { t: 33.55, type: 'whoosh', dur: 1.0 }, { t: 34.6, type: 'thud', dur: 1.0 }, { t: 35.9, type: 'whoosh', dur: 1.0 }, { t: 36.0, type: 'tick', dur: 1.0 },
  { t: 38.55, type: 'whoosh', dur: 1.0 }, { t: 38.7, type: 'alarm', dur: 2.6 }, { t: 41.3, type: 'shimmer', dur: 1.0 },
  { t: 42.45, type: 'whoosh', dur: 1.0 }, { t: 42.9, type: 'pop', dur: 1.0 }, { t: 46.2, type: 'pop', dur: 1.0 }, { t: 46.6, type: 'keys', dur: 1.1 },
];

let inst = null;
const IMG = {};
async function img(k, src) { const i = new Image(); i.src = src; try { await i.decode(); IMG[k] = i; } catch (e) { IMG[k] = null; } }
export async function setup(ctx) {
  inst = createStage3(ctx, SCENES, LOOKS, { mascotTalk: (T) => flap(ctx.env, audT(toNew(T))), charScale: 1, povFov: 64, povLift: 0.02 });
  await img('logo', '/stories/goruldu-v2/assets/kanal_logo.jpg');
  await img('thumb', '/stories/goruldu-reel/assets/uzun_kapak.jpg');
}
export const CUES = CUES_T.map((c) => ({ ...c, t: +toNew(c.t).toFixed(3), dur: +Math.max(c.dur, toNew(c.t + c.dur) - toNew(c.t)).toFixed(3) }));
export function frame(t, ctx) { return inst.frame(toT(t), ctx); }

// ---------------- 2B katman ----------------
const GOLD = '#ffcb66', NAVY = '#1a1d4a', INK = '#1a1220', RED = '#e8322e';
const FONT = (fs, wt = 900) => `${wt} ${Math.round(fs)}px "Segoe UI Black", "Arial Black", sans-serif`;
const clamp = (x, a, b) => Math.max(a, Math.min(b, x));
const ease = (x) => 1 - Math.pow(1 - clamp(x, 0, 1), 3);
const rr = (g, x, y, w, h, r) => { g.beginPath(); g.roundRect(x, y, w, h, r); };
const popS = (p) => 1 + 2.4 * Math.pow(p - 1, 3) + 1.7 * Math.pow(p - 1, 2);

function topText(g, W, H, t) {
  for (const [t0, t1, lines, hi] of TOP) {
    if (t < t0 || t > t1) continue;
    const p = Math.min(1, (t - t0) / 0.28), out = Math.min(1, (t1 - t) / 0.16), a = Math.min(1, p * 1.6) * Math.min(1, out * 1.6), s = popS(p);
    g.save(); g.globalAlpha = a; g.textAlign = 'center'; g.textBaseline = 'middle'; g.lineJoin = 'round';
    let fs = Math.round(W * 0.092); g.font = FONT(fs); const wm = Math.max(...lines.map((l) => g.measureText(l).width)); if (wm > W * 0.9) { fs = Math.floor(fs * W * 0.9 / wm); g.font = FONT(fs); }
    lines.forEach((ln, i) => {
      const y = H * 0.165 + i * fs * 1.1; g.save(); g.translate(W / 2, y); g.scale(s, s);
      g.lineWidth = fs * 0.2; g.strokeStyle = INK; g.strokeText(ln, 0, 0); g.fillStyle = hi.includes(i) ? GOLD : '#fff'; g.fillText(ln, 0, 0); g.restore();
    });
    g.restore();
  }
}
function pills(g, W, H, t) {
  for (const [t0, t1, year, text] of PILLS) {
    if (t < t0 - 0.01 || t > t1) continue;
    const k = Math.min(ease((t - t0) / 0.35), ease((t1 - t) / 0.3)); const bh = W * 0.085, fs = bh * 0.46;
    g.save(); g.font = FONT(fs); const yw = year ? bh * 1.75 : 0; const bw = g.measureText(text).width + bh * 1.0 + yw; const x = (W - bw) / 2, y = H * 0.3;
    g.translate(0, (1 - k) * H * 0.02); g.globalAlpha = k;
    g.shadowColor = 'rgba(10,8,30,.4)'; g.shadowBlur = 20; g.shadowOffsetY = 6; g.fillStyle = 'rgba(26,29,74,.95)'; rr(g, x, y, bw, bh, bh / 2); g.fill(); g.shadowColor = 'transparent';
    g.strokeStyle = GOLD; g.lineWidth = W * 0.004; g.stroke();
    let tx = x + bh * 0.5; g.textBaseline = 'middle';
    if (year) { g.fillStyle = GOLD; rr(g, x + 6, y + 6, yw - 6, bh - 12, (bh - 12) / 2); g.fill(); g.fillStyle = NAVY; g.textAlign = 'center'; g.fillText(year, x + 3 + yw / 2, y + bh / 2 + 1); tx = x + yw + bh * 0.32; }
    g.fillStyle = GOLD; g.textAlign = 'left'; g.fillText(text, tx, y + bh / 2 + 1);
    g.restore();
  }
}
function quote(g, W, H, t) {   // "kırılan kemikle aynı yer yanar" — sosyal medya sözü, EKSİK damgası
  const t0 = 25.0, t1 = 28.55; if (t < t0 || t > t1) return;
  const k = Math.min(ease((t - t0) / 0.35), ease((t1 - t) / 0.3)); const w = W * 0.86, x = (W - w) / 2, y = H * 0.115, fs = W * 0.058;
  g.save(); g.globalAlpha = k; g.translate(0, (1 - k) * -H * 0.03); g.font = FONT(fs, 900);
  const lines = ['“Görüldü yiyince beyin,', 'kırılan kemikle aynı', 'yeri yakar.”']; const h = fs * 1.25 * lines.length + fs * 2.2;
  g.shadowColor = 'rgba(10,8,30,.45)'; g.shadowBlur = 24; g.shadowOffsetY = 8; g.fillStyle = 'rgba(26,29,74,.94)'; rr(g, x, y, w, h, fs * 0.6); g.fill(); g.shadowColor = 'transparent'; g.strokeStyle = GOLD; g.lineWidth = W * 0.005; g.stroke();
  g.fillStyle = '#fff'; g.textAlign = 'left'; g.textBaseline = 'middle'; lines.forEach((l, i) => g.fillText(l, x + fs * 0.8, y + fs * 1.1 + i * fs * 1.25));
  g.fillStyle = GOLD; g.font = FONT(fs * 0.62, 800); g.fillText('— sosyal medya', x + fs * 0.8, y + fs * 1.15 + lines.length * fs * 1.25);
  const sk = ease((t - 27.0) / 0.25);
  if (sk > 0) { g.save(); g.translate(x + w * 0.76, y + h * 0.74); g.rotate(-0.16); g.scale(1.6 - 0.6 * sk, 1.6 - 0.6 * sk); g.globalAlpha = k * sk; g.strokeStyle = '#ff5a4a'; g.lineWidth = W * 0.007; g.font = FONT(fs * 0.9); const sw = g.measureText('EKSİK').width + fs; rr(g, -sw / 2, -fs * 0.75, sw, fs * 1.5, 10); g.stroke(); g.fillStyle = '#ff5a4a'; g.textAlign = 'center'; g.fillText('EKSİK', 0, 2); g.restore(); }
  g.restore();
}
function playIcon(g, cx, cy, s) {   // jenerik kırmızı oynat simgesi (resmî logo değil)
  g.fillStyle = RED; rr(g, cx - s * 0.72, cy - s * 0.5, s * 1.44, s, s * 0.28); g.fill();
  g.fillStyle = '#fff'; g.beginPath(); g.moveTo(cx - s * 0.2, cy - s * 0.27); g.lineTo(cx + s * 0.3, cy); g.lineTo(cx - s * 0.2, cy + s * 0.27); g.closePath(); g.fill();
}
function outro(g, W, H, t) {
  const t0 = 42.75; if (t < t0) return;
  const k = ease((t - t0) / 0.5), bob = Math.sin(t * 2.2) * H * 0.003;
  g.save(); g.globalAlpha = k;
  // üst: TAM VİDEO pop yazı
  { const p = Math.min(1, (t - t0) / 0.3), s = popS(p), fs = W * 0.088; g.save(); g.translate(W / 2, H * 0.105); g.scale(s, s); g.font = FONT(fs); g.textAlign = 'center'; g.textBaseline = 'middle'; g.lineJoin = 'round';
    g.lineWidth = fs * 0.2; g.strokeStyle = INK; g.strokeText('TAM VİDEO', 0, 0); g.fillStyle = '#fff'; g.fillText('TAM VİDEO', 0, 0);
    g.translate(0, fs * 1.1); g.strokeText('YOUTUBE’DA', 0, 0); g.fillStyle = GOLD; g.fillText('YOUTUBE’DA', 0, 0); g.restore(); }
  // kart: uzun videonun kapağı + başlık + kanal
  const cw = W * 0.86, cx = (W - cw) / 2, cy = H * 0.235 + (1 - k) * H * 0.04 + bob, th = cw * 9 / 16, pad = W * 0.03, ch = th + pad * 2 + W * 0.3;
  g.shadowColor = 'rgba(8,6,24,.55)'; g.shadowBlur = 40; g.shadowOffsetY = 14; g.fillStyle = '#ffffff'; rr(g, cx, cy, cw, ch, W * 0.04); g.fill(); g.shadowColor = 'transparent';
  const tx = cx + pad, ty = cy + pad, tw = cw - pad * 2, thh = tw * 9 / 16;
  g.save(); rr(g, tx, ty, tw, thh, W * 0.025); g.clip(); if (IMG.thumb) g.drawImage(IMG.thumb, tx, ty, tw, thh); else { g.fillStyle = NAVY; g.fillRect(tx, ty, tw, thh); } g.restore();
  playIcon(g, tx + tw / 2, ty + thh / 2, W * 0.13);
  { g.font = FONT(W * 0.03, 800); const d = '8:09', dw = g.measureText(d).width + W * 0.03; g.fillStyle = 'rgba(0,0,0,.78)'; rr(g, tx + tw - dw - W * 0.02, ty + thh - W * 0.065, dw, W * 0.048, W * 0.01); g.fill(); g.fillStyle = '#fff'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText(d, tx + tw - dw / 2 - W * 0.02, ty + thh - W * 0.041); }
  // başlık + kanal satırı
  const ay = ty + thh + W * 0.08, ar = W * 0.05;
  g.save(); g.beginPath(); g.arc(tx + ar, ay + ar * 0.2, ar, 0, 7); g.clip(); if (IMG.logo) g.drawImage(IMG.logo, tx, ay - ar * 0.8, ar * 2, ar * 2); else { g.fillStyle = NAVY; g.fill(); } g.restore();
  g.beginPath(); g.arc(tx + ar, ay + ar * 0.2, ar, 0, 7); g.strokeStyle = GOLD; g.lineWidth = W * 0.004; g.stroke();
  g.textAlign = 'left'; g.textBaseline = 'middle'; g.fillStyle = '#14162e'; g.font = FONT(W * 0.041, 900);
  g.fillText('Görüldü Bırakılmak Seni', tx + ar * 2 + W * 0.03, ay - W * 0.01); g.fillText('Neden Bu Kadar Acıtır?', tx + ar * 2 + W * 0.03, ay + W * 0.043);
  g.fillStyle = '#5b6074'; g.font = FONT(W * 0.03, 700); g.fillText('Bakın, mesele... • 8 dk', tx + ar * 2 + W * 0.03, ay + W * 0.1);
  // arama çubuğu: kırmızı oynat simgesi + "Bakın, mesele" yazılır
  const sy = cy + ch + H * 0.022, sh = W * 0.12, sw = cw, sx = cx, kq = ease((t - 46.0) / 0.4);
  if (kq > 0) {
    g.globalAlpha = k * kq; g.translate(0, (1 - kq) * H * 0.02);
    g.shadowColor = 'rgba(8,6,24,.45)'; g.shadowBlur = 26; g.shadowOffsetY = 8; g.fillStyle = '#ffffff'; rr(g, sx, sy, sw, sh, sh / 2); g.fill(); g.shadowColor = 'transparent';
    g.strokeStyle = RED; g.lineWidth = W * 0.006; g.stroke();
    playIcon(g, sx + sh * 0.62, sy + sh / 2, sh * 0.46);
    const q = 'Bakın, mesele...', n = Math.floor(clamp((t - 46.4) / 1.15, 0, 1) * q.length), typed = q.slice(0, n);
    g.fillStyle = '#14162e'; g.font = FONT(sh * 0.36, 800); g.textAlign = 'left'; g.fillText(typed + ((Math.floor(t * 2.5) % 2 && n < q.length + 1) ? '|' : ''), sx + sh * 1.15, sy + sh / 2 + 1);
    // büyüteç
    const mx = sx + sw - sh * 0.55, my = sy + sh / 2; g.strokeStyle = '#14162e'; g.lineWidth = W * 0.0075; g.beginPath(); g.arc(mx - sh * 0.05, my - sh * 0.05, sh * 0.16, 0, 7); g.stroke(); g.beginPath(); g.moveTo(mx + sh * 0.07, my + sh * 0.07); g.lineTo(mx + sh * 0.2, my + sh * 0.2); g.stroke();
  }
  g.restore();
}

export function overlay(g, tv, ctx) {
  const W = ctx.W, H = ctx.H, t = toT(tv);
  drawGfx(g, t, ctx, INSERTS);
  drawGfx(g, t, ctx, BUBBLES);
  quote(g, W, H, t);
  pills(g, W, H, t);
  topText(g, W, H, t);
  outro(g, W, H, t);
}
