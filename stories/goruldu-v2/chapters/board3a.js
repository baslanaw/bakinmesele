// board3a.js — Görüldü v3 sahne akışı, 1. yarı (0–171.7 s): otobüs → Cyberball lab → Zadro → van Beest → fMRI.
// Her cümle ekranda oynanır (cümle zamanları voice/words.json'dan; tmp/v2_sents.txt). Kamera anahtarları sahne-yerel x'le
// yazılır (stage3 bölge ofsetini ekler). Oturanlar kameraya dönük, masa/bank ÖNLERİNDE; ekran içeriği yakın plan kartıyla.
export const E = (t, who, act, o = {}) => ({ t, who, act, ...o });
export const K = (t, c, o = {}) => ({ t, c, ...o });
const sm = (x) => { x = Math.max(0, Math.min(1, x)); return x * x * (3 - 2 * x); };
const BENCH = 0.56;

export const SCENES_A = [
  // ================= OTOBÜS (0–41.5) =================
  { loc: 'bus', a: 0,
    cast: [
      { id: 'sen', x: -3.3, z: -3.55, sit: 'bench', seatTop: BENCH, e: 'focused', look: 0.15 },
      { id: 'teyze', x: -6.2, z: -3.55, sit: 'bench', seatTop: BENCH, e: 'neutral', look: 0.3 },
      { id: 'ogr', x: 1.5, z: -3.55, sit: 'bench', seatTop: BENCH, e: 'focused' },
      { id: 'yolcu', x: 2.55, z: -3.55, sit: 'bench', seatTop: BENCH, e: 'neutral' },
      { id: 'memur', x: -0.7, z: -1.9, e: 'focused' },
      { id: 'mascot', x: 7.8, z: -2.3, hidden: true },
    ],
    props: [
      { name: 'squeeze', x: -3.3, y: 0.92, z: -3.3, t0: 16.8, t1: 20.6 },
      { name: 'board', draw: 'stat', x: 6.2, y: 1.8, z: -3.25, w: 1.7, h: 1.05, stand: true, abs: true, at: 27.3, value: 90, kicker: 'TÜİK · 2026', label: 'MESAJLAŞMA UYGULAMASI', t0: 0 },
    ],
    events: [
      E(0, 'sen', 'phone', { title: 'Melis', lastseen: 'çevrimiçi', typing: true, keyboard: true, draft: 'Dünkü konuşma için', msgs: [{ txt: 'Günaydın :)', own: false }] }),
      E(2.0, 'sen', 'phone', { draft: 'Dünkü konuşma için kusura..' }),
      E(3.9, 'sen', 'phone', { typing: false, keyboard: false, draft: '', msg: 'Dünkü konuşma için kusura bakma. Akşam konuşabilir miyiz?', ticks: 'grey', time: '08:15' }),
      E(5.0, 'sen', 'phone', { lastseen: 'son görülme 08:15', blueAt: 7.2, time: '08:17' }),
      E(9.4, 'sen', 'phone', { keyboard: true, cursor: true, time: '' }),
      E(12.9, 'sen', 'phone', { keyboard: false, time: '08:22' }), E(13.5, 'sen', 'phone', { time: '08:27' }), E(14.1, 'sen', 'phone', { time: '08:32' }),
      E(15.3, 'sen', 'phone_off'), E(15.5, 'sen', 'expr', { e: 'worried' }), E(16.3, 'sen', 'g', { g: 'chest', dur: 3.8 }), E(16.4, 'sen', 'lid', { v: 0.25 }),
      E(20.6, 'sen', 'lid', { v: 0 }), E(20.7, 'sen', 'look', { to: 0.5 }), E(20.7, 'sen', 'expr', { e: 'neutral' }), E(22.3, 'sen', 'look', { to: 'ogr' }), E(24.3, 'sen', 'look', { to: 'memur' }),
      E(26.2, 'sen', 'phone', { title: 'Melis', lastseen: 'son görülme 08:17', msg: 'Dünkü konuşma için kusura bakma. Akşam konuşabilir miyiz?', ticks: 'blue', time: '', keyboard: false, blueAt: undefined }), E(26.2, 'sen', 'look', { to: 0.1 }),
      E(38.6, 'sen', 'expr', { e: 'worried' }),
      E(0, 'ogr', 'phone', { title: 'Ders grubu', msgs: [{ txt: 'Sınav kaçta?', own: false }, { txt: 'Bilmiyorum', own: true, ticks: 'blue' }], typing: true }),
      E(22.7, 'ogr', 'nod'), E(23.0, 'ogr', 'brow', { v: 1, dur: 1.2 }), E(30.0, 'ogr', 'phone', { typing: false, msgs: [{ txt: 'Okundu ama cevap yok', own: false }] }),
      E(0, 'memur', 'phone', { title: 'Müdürlük', msgs: [{ txt: 'Toplantı 9:00', own: false }], spin: false }), E(24.5, 'memur', 'brow', { v: 1, dur: 1.6 }),
      E(0, 'yolcu', 'phone', { title: 'Müzik', msgs: [{ txt: '♪ ♪', own: false }] }), E(4, 'yolcu', 'nod', { dur: 3 }), E(19, 'yolcu', 'nod', { dur: 3 }), E(32, 'yolcu', 'nod', { dur: 3 }),
      E(0, 'teyze', 'lid', { v: 0.55 }), E(21.2, 'teyze', 'lid', { v: 0 }), E(21.2, 'teyze', 'look', { to: 'sen' }), E(27, 'teyze', 'phone', { title: 'Torunum', msgs: [{ txt: 'Babaanne geldim', own: false }] }),
      E(26.0, 'mascot', 'walk', { x: 4.5, z: -2.3, show: true, dur: 2.2 }), E(28.3, 'mascot', 'g', { g: 'present', dur: 2.6 }), E(31.1, 'mascot', 'g', { g: 'explain', dur: 2.2 }),
      E(34.0, 'mascot', 'g', { g: 'pointL', dur: 3.2 }), E(38.9, 'mascot', 'g', { g: 'raise', dur: 2.0 }), E(38.9, 'mascot', 'expr', { e: 'smug' }),
    ],
    cams: [
      K(0, [-1.4, 1.65, 2.0, -3.1, 1.0, -3.7, 40]),
      K(3.7, [-3.15, 1.12, -1.45, -3.3, 0.95, -3.55, 30], { dur: 3.4 }),
      K(5.4, [-3.15, 1.12, -1.45, -3.3, 0.95, -3.55, 30], { pov: 'sen', povEnd: 14.6, dur: 0.6 }),
      K(15.4, [-2.95, 1.22, -0.9, -3.3, 1.0, -3.55, 34], { dur: 0.9 }),
      K(20.9, [-2.6, 1.35, 0.7, 0.2, 1.05, -3.0, 42], { dur: 1.5 }),
      K(22.3, [1.3, 1.22, -1.25, 1.5, 1.0, -3.55, 32], { dur: 0.85 }),
      K(24.3, [-0.25, 1.55, 0.35, -0.7, 1.42, -1.9, 32], { dur: 0.85 }),
      K(26.9, [4.3, 1.6, 2.0, 5.1, 1.55, -2.8, 40], { dur: 1.4 }),
      K(33.8, [0.2, 1.9, 3.4, 0.2, 1.25, -3.0, 50], { dur: 1.5 }),
      K(38.8, [-3.2, 1.15, -1.35, -3.3, 0.98, -3.55, 32], { dur: 2.0 }),
    ] },

  // ================= CYBERBALL LAB 2000 (41.5–94.3) =================
  { loc: 'lab', a: 41.5,
    cast: [
      { id: 'mert', x: 4.6, z: -1.78, sit: 'chair', seatCol: '#3c5a7c', e: 'smile', look: -0.1, lid: 0.2 },
      { id: 'vil', x: -7.6, z: -1.6, hidden: true }, { id: 'cheung', x: -8.3, z: -2.1, hidden: true }, { id: 'choi', x: -9.0, z: -1.6, hidden: true },
      { id: 'mascot', x: 8.6, z: -1.45, hidden: true },
    ],
    props: [
      { name: 'board', draw: 'map', x: -5.7, y: 1.85, z: -2.9, w: 1.9, h: 1.15, stand: true, abs: true, at: 46.6 },
      { name: 'desk', x: 4.7, z: -1.05, w: 1.6, d: 0.7, h: 0.74, col: '#c8ab83' },
      { name: 'laptop', x: 4.6, y: 0.77, z: -1.15, ry: Math.PI },
      { name: 'towers', x: 1.15, y: 0.79, z: -2.25, s: 0.85, abs: true, showAt: [85.9, 86.9, 87.8, 88.8], fallAt: [91.0, 91.6, 92.2, 92.8] },
    ],
    events: [
      E(41.5, 'mert', 'g', { g: 'hold', dur: 32 }), E(57.8, 'mert', 'nod', { dur: 1.2 }), E(59.2, 'mert', 'laugh', { dur: 1.2 }), E(61.8, 'mert', 'brow', { v: 1, dur: 2 }),
      E(66.9, 'mert', 'expr', { e: 'neutral' }), E(68.3, 'mert', 'expr', { e: 'surprised' }), E(70.7, 'mert', 'expr', { e: 'worried' }), E(70.9, 'mert', 'g', { g: 'shrug', dur: 2.3 }),
      E(73.9, 'mert', 'g', { g: 'slump', dur: 5.6 }), E(73.9, 'mert', 'lean', { v: -5 }), E(77.4, 'mert', 'gaze', { dur: 2.2, f: 7, amp: 1 }), E(77.4, 'mert', 'look', { to: 0 }),
      E(79.8, 'mert', 'g', { g: 'head', dur: 3.4 }), E(80.0, 'mert', 'sweat', { dur: 3 }), E(83.3, 'mert', 'lean', { v: 0 }),
      E(44.2, 'vil', 'walk', { x: -4.3, show: true }), E(44.4, 'cheung', 'walk', { x: -3.15, z: -2.1, show: true }), E(44.6, 'choi', 'walk', { x: -1.95, show: true }),
      E(48.0, 'vil', 'g', { g: 'pointL', dur: 2.6 }), E(48.2, 'vil', 'talk', { dur: 2.2 }), E(49.2, 'choi', 'g', { g: 'presentL', dur: 2.2 }), E(50.6, 'cheung', 'nod'), E(51.0, 'cheung', 'g', { g: 'thumb', dur: 1.6 }),
      E(56.0, 'vil', 'walk', { x: -2.9, z: -1.2 }), E(56.0, 'choi', 'walk', { x: -1.6, z: -1.3 }), E(58, 'vil', 'look', { to: 'mert' }), E(58, 'choi', 'look', { to: 'mert' }),
      E(79.6, 'vil', 'walk', { x: -8.4, hide: true }), E(79.8, 'choi', 'walk', { x: -9.0, hide: true }), E(80.0, 'cheung', 'walk', { x: -9.6, hide: true }),
      E(82.0, 'mascot', 'walk', { x: 2.85, z: -1.45, show: true, dur: 1.6 }), E(83.4, 'mascot', 'g', { g: 'presentL', dur: 2.2 }), E(85.8, 'mascot', 'g', { g: 'pointL', dur: 4.6 }),
      E(90.9, 'mascot', 'expr', { e: 'surprised' }), E(91.4, 'mascot', 'g', { g: 'facepalm', dur: 2.0 }), E(93.4, 'mascot', 'expr', { e: 'smile' }),
    ],
    cams: [
      K(41.5, [0.2, 2.0, 4.3, 0.8, 1.3, -2.2, 48]),
      K(45.0, [-3.6, 1.6, 2.0, -4.0, 1.5, -2.3, 40], { dur: 1.4 }),
      K(53.1, [-0.5, 1.37, 0.2, -0.5, 1.37, -2.4, 30], { dur: 1.3 }),
      K(57.7, [2.3, 1.45, 2.0, 3.6, 1.05, -1.7, 36], { dur: 1.3 }),
      K(64.3, [3.4, 1.3, 0.7, 4.3, 1.05, -1.6, 32], { dur: 1.2 }),
      K(73.8, [4.55, 1.22, 0.2, 4.6, 1.02, -1.75, 30], { dur: 0.9 }),
      K(74.9, [5.0, 1.35, 0.6, 5.3, 1.05, -1.78, 34], { dur: 0.8 }),
      K(77.4, [4.6, 1.32, -0.2, 4.6, 1.2, -1.75, 26], { dur: 0.75 }),
      K(79.8, [3.4, 1.45, 1.7, 4.3, 1.05, -1.7, 36], { dur: 1.2 }),
      K(82.6, [1.8, 1.5, 1.6, 1.7, 1.05, -2.0, 38], { dur: 1.4 }),
      K(85.6, [1.3, 1.45, 0.9, 1.25, 1.22, -2.3, 34], { dur: 1.5 }),
      K(90.6, [1.7, 1.45, 1.4, 1.7, 1.0, -2.1, 36], { dur: 0.8 }),
    ] },

  // ================= ZADRO 2004 (94.3–115.8) =================
  { loc: 'work', a: 94.3,
    cast: [
      { id: 'selin', x: 0.55, z: -4.0, sit: 'chair', seatCol: '#5a8a78', e: 'smug' },
      { id: 'zadro', x: 6.8, z: -2.2, hidden: true },
    ],
    props: [
      { name: 'laptop', x: 0.55, y: 0.79, z: -3.15, ry: Math.PI },
      { name: 'board', draw: 'cyber', x: -2.7, y: 1.6, z: -2.6, w: 1.5, h: 0.94, stand: true, abs: true, botAt: 104.5, exAt: 105.9, res: [512, 320] },
      { name: 'paperbars', x: 1.05, y: 0.79, z: -3.05, abs: true, dropAt: 112.0 },
    ],
    events: [
      E(94.4, 'selin', 'talk', { dur: 3.0 }), E(94.6, 'selin', 'g', { g: 'shrug', dur: 2.6 }), E(97.8, 'selin', 'expr', { e: 'smile' }),
      E(98.2, 'zadro', 'walk', { x: 2.1, z: -2.3, show: true }), E(98.6, 'selin', 'look', { to: 'zadro' }), E(100.4, 'zadro', 'g', { g: 'presentL', dur: 1.4 }),
      E(101.8, 'zadro', 'g', { g: 'pointL', dur: 3.6 }), E(104.3, 'zadro', 'talk', { dur: 1.2 }), E(104.3, 'zadro', 'brow', { v: 1, dur: 1.4 }), E(104.7, 'selin', 'nod'),
      E(102.3, 'selin', 'look', { to: -0.45 }), E(105.9, 'selin', 'expr', { e: 'focused' }), E(106.0, 'selin', 'g', { g: 'hold', dur: 1.6 }),
      E(107.7, 'selin', 'expr', { e: 'worried' }), E(107.8, 'selin', 'g', { g: 'cross', dur: 2.8 }), E(108.0, 'selin', 'sweat', { dur: 2.6 }), E(107.8, 'selin', 'lean', { v: -4 }), E(107.8, 'selin', 'look', { to: 0 }),
      E(110.6, 'selin', 'lean', { v: 0 }), E(110.7, 'selin', 'expr', { e: 'angry' }), E(108.5, 'zadro', 'g', { g: 'small', dur: 2.0 }),
    ],
    cams: [
      K(94.3, [0.6, 1.3, -1.25, 0.55, 1.05, -4.0, 34]),
      K(98.0, [0.6, 1.7, 2.6, 0.5, 1.2, -3.0, 44], { dur: 1.4 }),
      K(101.6, [-0.3, 1.6, 2.3, -0.3, 1.35, -2.6, 44], { dur: 1.2 }),
      K(106.0, [-2.6, 1.6, -0.3, -2.7, 1.6, -2.6, 34], { dur: 0.6 }),
      K(107.6, [0.6, 1.25, -1.6, 0.55, 1.02, -4.0, 30], { dur: 1.0 }),
      K(110.6, [1.05, 1.62, -2.5, 1.05, 0.79, -3.05, 34], { dur: 1.0 }),
    ] },

  // ================= VAN BEEST 2006 (115.8–136.9) =================
  { loc: 'study', a: 115.8,
    cast: [
      { id: 'kerem', x: -1.5, z: -3.98, sit: 'chair', seatCol: '#2f6b72', e: 'focused', lid: 0.2 },
      { id: 'vil', x: 3.1, z: -2.0, e: 'neutral' }, { id: 'beest', x: 2.15, z: -2.15, e: 'smile' },
      { id: 'mascot', x: -7.4, z: -1.9, hidden: true },
    ],
    props: [
      { name: 'laptop', x: -1.5, y: 0.81, z: -3.05, ry: Math.PI },
      { name: 'coins', x: -0.72, y: 0.81, z: -2.75, abs: true, count: (T) => T < 119 ? 6 : 6 + Math.floor(sm((T - 121) / 10) * 24) },
      { name: 'squeeze', x: -1.5, y: 0.98, z: -3.8, t0: 129.8, t1: 132.8 },
      { name: 'rings', x: 0.2, y: 1.15, z: -3.0, t0: 133.6, t1: 137.6, col: '#ff7a4a' },
    ],
    events: [
      E(116.0, 'vil', 'g', { g: 'presentL', dur: 2.0 }), E(116.2, 'beest', 'g', { g: 'explain', dur: 3.0 }), E(116.2, 'beest', 'talk', { dur: 2.0 }),
      E(118.9, 'beest', 'g', { g: 'pointL', dur: 2.4 }), E(121.6, 'vil', 'g', { g: 'weigh', dur: 3.0 }), E(124.8, 'beest', 'nod'),
      E(116.5, 'kerem', 'g', { g: 'hold', dur: 9.0 }), E(119.0, 'kerem', 'look', { to: 0.25 }), E(123.6, 'kerem', 'expr', { e: 'smile' }),
      E(125.9, 'kerem', 'expr', { e: 'worried' }), E(126.0, 'kerem', 'g', { g: 'slump', dur: 3.3 }), E(126.0, 'kerem', 'look', { to: 0 }),
      E(129.6, 'kerem', 'g', { g: 'chest', dur: 3.2 }), E(133.0, 'kerem', 'g', { g: 'temple', dur: 3.6 }), E(133.0, 'kerem', 'lid', { v: 0.3 }),
      E(132.4, 'mascot', 'walk', { x: -3.7, show: true, dur: 1.8 }), E(134.3, 'mascot', 'g', { g: 'temple', dur: 2.4 }), E(134.3, 'mascot', 'expr', { e: 'smug' }),
      E(126.5, 'vil', 'look', { to: 'kerem' }), E(126.5, 'beest', 'look', { to: 'kerem' }), E(127.0, 'beest', 'expr', { e: 'surprised' }),
    ],
    cams: [
      K(115.8, [0.6, 1.75, 3.0, 0.6, 1.25, -2.6, 46]),
      K(118.6, [-1.3, 1.32, -0.9, -1.2, 1.0, -3.4, 36], { dur: 1.2 }),
      K(123.4, [-0.72, 1.4, -1.75, -0.72, 0.86, -2.75, 32], { dur: 1.0 }),
      K(125.8, [-1.5, 1.22, -1.65, -1.5, 1.05, -3.98, 30], { dur: 1.0 }),
      K(132.8, [-2.4, 1.45, 1.0, -2.1, 1.15, -2.9, 40], { dur: 1.3 }),
    ] },

  // ================= fMRI 2003 (136.9–171.7) =================
  { loc: 'mri', a: 136.9,
    cast: [
      { id: 'efe', x: 2.3, z: -0.55, e: 'neutral', look: 0.4 },
      { id: 'eisen', x: 4.5, z: -3.08, e: 'focused' }, { id: 'lieber', x: 6.1, z: -3.08, e: 'neutral' },
      { id: 'mascot', x: 9.0, z: -1.0, hidden: true },
    ],
    props: [
      { name: 'mrpad', who: 'efe', x: 0.5, y: 1.0, z: -1.7, x0: 0.55, dx: -0.92 },
      { name: 'bigscreen', screen: 'brain', x: 5.3, y: 2.35, z: -3.42, w: 1.9, h: 1.12, abs: true, glow: (T) => T < 149.5 ? 0.08 : 0.55 + 0.45 * Math.sin(T * 5), label: 'ÖN SİNGULAT KORTEKS', labelAt: 154.0, pain: (T) => T > 160.8 ? sm((T - 160.8) / 0.6) : 0, sub: 'FİZİKSEL AĞRI DEVRESİ', subAt: 161.2 },
    ],
    events: [
      E(137.6, 'efe', 'walk', { x: 1.55, z: -1.02, dur: 1.2 }), E(138.9, 'efe', 'look', { to: 'cam' }), E(139.3, 'efe', 'slide', { x: 1.5, z: -1.3, y: 1.22, dur: 0.85 }), E(139.3, 'efe', 'roll', { v: 88, dur: 0.85 }),
      E(141.3, 'efe', 'slide', { x: -0.3, dur: 3.0 }), E(144.5, 'efe', 'lid', { v: 0.15 }), E(149.6, 'efe', 'expr', { e: 'worried' }),
      E(137.4, 'eisen', 'g', { g: 'presentL', dur: 2.0 }), E(137.4, 'eisen', 'look', { to: 'efe' }), E(140.5, 'lieber', 'nod'), E(149.6, 'eisen', 'expr', { e: 'surprised' }), E(150.0, 'eisen', 'g', { g: 'pointUp', dur: 3.2 }),
      E(150.2, 'lieber', 'look', { to: 'eisen' }), E(154.2, 'lieber', 'g', { g: 'pointUp', dur: 2.0 }), E(156.4, 'eisen', 'g', { g: 'explain', dur: 3.4 }), E(156.4, 'eisen', 'talk', { dur: 3.2 }),
      E(160.9, 'lieber', 'g', { g: 'chest', dur: 2.6 }), E(161.0, 'eisen', 'nod'),
      E(163.8, 'mascot', 'walk', { x: 2.9, z: -0.9, show: true, dur: 2.2 }), E(166.2, 'mascot', 'g', { g: 'stop', dur: 2.6 }), E(166.0, 'mascot', 'expr', { e: 'smug' }), E(168.9, 'mascot', 'g', { g: 'shrug', dur: 2.4 }),
    ],
    cams: [
      K(136.9, [0.9, 1.95, 4.2, 1.6, 1.3, -1.8, 48]),
      K(139.0, [1.0, 1.6, 1.9, 0.7, 1.15, -1.4, 40], { dur: 1.0 }),
      K(141.6, [0.5, 1.65, 1.4, 0.1, 1.1, -1.5, 38], { dur: 1.2 }),
      K(144.3, [-0.6, 1.55, 0.5, -1.1, 1.2, -1.7, 32], { dur: 1.3 }),
      K(149.3, [4.4, 1.9, 1.5, 5.3, 2.05, -3.3, 42], { dur: 1.0 }),
      K(153.7, [5.1, 2.25, -0.5, 5.3, 2.35, -3.4, 32], { dur: 1.1 }),
      K(156.2, [3.9, 1.75, 2.0, 4.9, 1.65, -3.0, 42], { dur: 1.2 }),
      K(163.9, [3.2, 1.6, 2.6, 4.0, 1.6, -2.4, 42], { dur: 1.3 }),
    ] },
];

// ---------- ekran grafikleri (mutlak zaman) ----------
export const GFX_A = [
  { kind: 'bubble', who: 'sen', text: '...', think: true, t0: 10.0, t1: 12.4, type: false, fs: 0.05 },
  { kind: 'pill', text: 'TÜİK · 2026', year: null, t0: 26.8, t1: 32.8 },
  { kind: 'ticks', t0: 33.7, t1: 38.3, value: 40, prefix: '', suffix: ' MİLYON ✓✓' },
  { kind: 'pill', year: '2000', text: 'Williams · Cheung · Choi', t0: 45.0, t1: 52.4 },
  { kind: 'pill', text: 'CYBERBALL', t0: 55.9, t1: 58.6, side: 'R' },
  { kind: 'insert', screen: 'cyber', abs: true, p: { exAt: 66.84, botAt: 64.5, botEnd: 66.6, botTxt: 'YAZILIM' }, t0: 58.2, t1: 73.5, side: 'L', title: 'MERT\'İN EKRANI', w: 0.4 },
  { kind: 'bubble', who: 'mert', text: 'Karşımda iki gerçek kişi var.', think: true, t0: 61.9, t1: 64.3 },
  { kind: 'insert', screen: 'mouse', abs: true, p: { freezeAt: 75.6, sleeve: '#d0a32c' }, t0: 74.5, t1: 78.4, side: 'R', title: 'MERT\'İN ELİ', w: 0.36, id: 'mouse' },
  { kind: 'callout', text: 'FARE ÜSTÜNDE PARMAK DONDU', t0: 75.5, t1: 77.6, fs: 0.05, y: 0.82 },
  { kind: 'pill', text: '4 TEMEL İHTİYAÇ', t0: 80.0, t1: 85.2 },
  { kind: 'bubble', who: 'selin', text: 'Bilgisayar olduğunu bilsem takmam!', t0: 94.5, t1: 97.9 },
  { kind: 'pill', year: '2004', text: 'Zadro ve ekibi', t0: 98.4, t1: 103.2 },
  { kind: 'bubble', who: 'zadro', text: 'Bunlar sadece bot.', t0: 104.2, t1: 105.55 },
  { kind: 'callout', text: 'BİLE BİLE: PUANLAR YİNE DÜŞTÜ', t0: 111.6, t1: 115.2, fs: 0.05, y: 0.82 },
  { kind: 'pill', year: '2006', text: 'van Beest · Williams', t0: 116.0, t1: 121.0 },
  { kind: 'compare', title: 'YENİ KURAL', a: 'TOP GELİRSE', am: '−₺', b: 'GELMEZSE', bm: '+₺', t0: 119.0, t1: 125.3, at: 0.3, bt: 2.2, vs: false, y: 0.74 },
  { kind: 'insert', screen: 'money', abs: true, p: { value: (T) => 120 + Math.max(0, T - 121) * 22, delta: (T) => (Math.floor(T * 1.3) % 2 ? 1 : 0) }, t0: 125.6, t1: 132.4, side: 'R', title: 'KASA', w: 0.3 },
  { kind: 'bubble', who: 'kerem', text: 'Bu sadece bir oyun...', think: true, t0: 133.2, t1: 136.8 },
  { kind: 'pill', year: '2003', text: 'Eisenberger · Lieberman · Williams', t0: 137.3, t1: 142.6 },
  { kind: 'stat', value: 13, label: 'ÖĞRENCİ fMRI CİHAZINDA', kicker: 'DENEY', t0: 139.2, t1: 143.8, side: 'R', y: 0.24 },
  { kind: 'insert', screen: 'cyber', abs: true, p: { exAt: 149.5, youLabel: true }, t0: 144.6, t1: 149.4, side: 'R', title: 'TEPEDEKİ AYNADAN', w: 0.32, id: 'mri' },
  { kind: 'insert', screen: 'graph', t0: 156.4, t1: 160.6, side: 'L', title: 'SIKINTI ↔ AKTİVİTE', w: 0.32 },
  { kind: 'quote', text: 'Görüldü yiyince beynin, kırılan kemikle aynı yeri yanar.', by: 'sosyal medya', stamp: 'EKSİK', t0: 164.6, t1: 171.4, side: 'L' },
];
