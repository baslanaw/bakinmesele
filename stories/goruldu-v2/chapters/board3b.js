// board3b.js — Görüldü v3 sahne akışı, 2. yarı (171.7–480.22 s): mutfak alarmı → beyin taramaları → ofis/ev → saat →
// aile grubu → kafe → gece → aşırı uyum → alışkanlıklar → balkon → durak → stüdyo outro. Kurallar board3a ile aynı.
import { E, K } from './board3a.js';
const sm = (x) => { x = Math.max(0, Math.min(1, x)); return x * x * (3 - 2 * x); };
const HALF_PI = Math.PI / 2;

export const SCENES_B = [
  // ================= MUTFAK (171.7–190.4) =================
  { loc: 'kitchen', a: 171.7,
    cast: [
      { id: 'adam', x: -2.3, z: -3.0, e: 'smile', look: -0.3 },
      { id: 'mascot', x: 2.5, z: -1.5 },
    ],
    props: [
      { name: 'toaster', x: -3.1, y: 0.98, z: -3.95, abs: true, burnAt: 174.0, smokeAt: 176.9, rise: 1.6, reach: 1.7 },
      { name: 'alarm', x: -1.4, y: 3.97, z: -2.4, abs: true, at: 180.3, offAt: 191.5 },
      { name: 'towel', who: 'adam' },
      { name: 'coffee', x: 4.0, y: 0.77, z: -0.8 },
    ],
    events: [
      E(171.8, 'mascot', 'g', { g: 'explain', dur: 2.4 }), E(174.4, 'mascot', 'g', { g: 'pointL', dur: 2.2 }), E(176.8, 'mascot', 'look', { to: 'adam' }),
      E(172.0, 'adam', 'g', { g: 'hold', dur: 4.0 }), E(176.5, 'adam', 'phone', { title: 'Haberler', msgs: [{ txt: 'Günün özeti', own: false }] }),
      E(180.2, 'adam', 'phone_off'), E(180.3, 'adam', 'expr', { e: 'surprised' }), E(180.3, 'adam', 'jump'), E(180.6, 'adam', 'look', { to: -0.1 }),
      E(181.4, 'adam', 'walk', { x: -1.5, z: -2.3, dur: 1.4 }), E(182.9, 'adam', 'expr', { e: 'worried' }), E(183.1, 'adam', 'g', { g: 'towel', dur: 6.6 }), E(183.4, 'adam', 'sweat', { dur: 6 }),
      E(186.4, 'mascot', 'g', { g: 'pointUp', dur: 2.8 }), E(186.4, 'mascot', 'expr', { e: 'smug' }), E(189.2, 'mascot', 'walk', { x: 6.5, z: -1.4, dur: 1.5 }),
    ],
    cams: [
      K(171.7, [1.0, 1.75, 3.0, 0.6, 1.3, -2.2, 46]),
      K(176.7, [-3.0, 1.4, -2.1, -3.1, 1.2, -3.95, 34], { dur: 1.1 }),
      K(180.2, [-1.6, 2.4, -0.4, -1.4, 3.85, -2.4, 42], { dur: 0.9 }),
      K(183.0, [-0.9, 1.95, 2.0, -1.4, 2.15, -2.4, 46], { dur: 1.1 }),
      K(186.3, [0.6, 2.0, 3.2, 0.4, 1.8, -2.0, 50], { dur: 1.1 }),
    ] },

  // ================= ALARM AĞI / TARAMALAR (190.4–228.6) — fMRI kontrol odası =================
  { loc: 'mri', a: 190.4,
    cast: [
      { id: 'mascot', x: 3.3, z: -1.2 },
      { id: 'lieber', x: 6.4, z: -3.08, e: 'focused' },
    ],
    props: [
      { name: 'bigscreen', screen: 'brain', x: 5.3, y: 2.35, z: -3.42, w: 1.9, h: 1.12, abs: true, t0: 190.4, t1: 202.6, glow: (T) => 0.5 + 0.3 * Math.sin(T * 4), alarmRings: (T) => T > 191 ? 3 : 0, label: 'UYARI / ALARM AĞI', labelAt: 194.2, tag: 'SALIENCE' },
      { name: 'bigscreen', screen: 'scans', x: 5.3, y: 2.35, z: -3.42, w: 1.9, h: 1.12, t0: 202.6, t1: 212.0, mergeAt: 1.6, xAt: 5.4 },
      { name: 'bigscreen', screen: 'maps', x: 5.3, y: 2.35, z: -3.42, w: 1.9, h: 1.12, t0: 212.0, t1: 229.4, splitAt: 1.4 },
    ],
    events: [
      E(190.5, 'mascot', 'g', { g: 'presentL', dur: 2.6 }), E(193.9, 'mascot', 'g', { g: 'explain', dur: 4.0 }), E(198.2, 'mascot', 'g', { g: 'pointUp', dur: 3.6 }),
      E(203.0, 'mascot', 'walk', { x: 2.9, z: -0.8, dur: 1.2 }), E(204.4, 'mascot', 'g', { g: 'present', dur: 2.6 }), E(207.6, 'mascot', 'expr', { e: 'surprised' }), E(208.0, 'mascot', 'g', { g: 'shrug', dur: 3.0 }),
      E(212.4, 'mascot', 'g', { g: 'weigh', dur: 4.0 }), E(216.2, 'mascot', 'expr', { e: 'smile' }), E(216.4, 'mascot', 'g', { g: 'point', dur: 3.6 }),
      E(221.9, 'mascot', 'walk', { x: 2.6, z: -0.9, dur: 1.3 }), E(223.3, 'mascot', 'g', { g: 'thumb', dur: 2.2 }), E(226.2, 'mascot', 'g', { g: 'shrug', dur: 2.2 }), E(226.2, 'mascot', 'expr', { e: 'smug' }),
      E(194.0, 'lieber', 'g', { g: 'pointUp', dur: 2.0 }), E(202.0, 'lieber', 'walk', { x: 7.4, z: -3.08, dur: 1.0 }), E(221.0, 'lieber', 'walk', { x: 6.4, z: -3.08, dur: 1.2 }), E(207.6, 'lieber', 'shake'), E(212.5, 'lieber', 'nod'), E(216.5, 'lieber', 'g', { g: 'presentL', dur: 2.2 }),
    ],
    cams: [
      K(190.4, [3.9, 1.85, 2.6, 4.5, 1.9, -3.0, 44]),
      K(193.7, [4.6, 2.0, 0.9, 5.1, 2.2, -3.3, 38], { dur: 1.4 }),
      K(202.8, [5.1, 2.25, -0.4, 5.3, 2.35, -3.4, 33], { dur: 1.3 }),
      K(212.2, [4.9, 2.2, -0.1, 5.3, 2.33, -3.4, 34], { dur: 1.3 }),
      K(221.7, [3.2, 1.7, 2.6, 4.0, 1.75, -2.6, 44], { dur: 1.3 }),
    ] },

  // ================= AÇIK OFİS (228.6–240.8) — kadın çalışan, erkek müdür =================
  { loc: 'office', a: 228.6,
    cast: [
      { id: 'zeynep', x: 3.95, z: -2.1, sit: 'chair', seatCol: '#3b4658', e: 'focused', look: -0.4 },
      { id: 'mudur', x: -7.2, z: -1.35, hidden: true, e: 'neutral' },
    ],
    props: [
      { name: 'laptop', x: 3.32, y: 0.77, z: -2.12, ry: HALF_PI },
      { name: 'phoneTable', x: 2.45, y: 0.77, z: -1.97, abs: true, buzzAt: 231.7, rz: 0.3, t1: 232.55, ps: { notif: 1, notifFrom: 'Ozan', notifTxt: 'Akşam müsait misin?', time: '14:05' } },
      { name: 'phoneTable', x: 2.45, y: 0.77, z: -1.97, abs: true, flipAt: 238.95, rz: 0.3, t0: 237.9, ps: { lock: true, notif: 0, clock: '14:06' } },
      { name: 'files', who: 'mudur', abs: true, dropAt: 238.9, dx: 1.92, dy: 0.77, dz: -2.05, t0: 234.35 },
    ],
    events: [
      E(228.7, 'zeynep', 'g', { g: 'hold', dur: 3.0 }), E(231.8, 'zeynep', 'look', { to: -0.2 }), E(231.8, 'zeynep', 'brow', { v: 1, dur: 1.2 }), E(232.1, 'zeynep', 'lean', { v: 6 }),
      E(232.55, 'zeynep', 'phone', { title: 'Ozan', msgs: [{ txt: 'Akşam müsait misin?', own: false }], keyboard: false }), E(232.8, 'zeynep', 'lean', { v: 0 }), E(233.0, 'zeynep', 'expr', { e: 'smile' }),
      E(234.4, 'zeynep', 'phone', { keyboard: true, draft: 'Ev', typing: true }), E(235.6, 'zeynep', 'look', { to: 'mudur' }), E(235.8, 'zeynep', 'expr', { e: 'surprised' }),
      E(237.6, 'zeynep', 'phone_off'), E(237.8, 'zeynep', 'g', { g: 'hold', dur: 6 }), E(238.0, 'zeynep', 'expr', { e: 'worried' }), E(238.2, 'zeynep', 'look', { to: -0.4 }),
      E(234.3, 'mudur', 'walk', { x: 1.6, z: -1.35, show: true, dur: 3.0 }), E(237.4, 'mudur', 'g', { g: 'hold', dur: 1.6 }), E(235.95, 'mudur', 'talk', { dur: 1.1 }), E(239.4, 'mudur', 'walk', { x: -7.6, hide: true, dur: 3.6 }),
    ],
    cams: [
      K(228.6, [2.2, 1.75, 2.8, 2.9, 1.2, -2.1, 42]),
      K(231.5, [2.5, 1.4, -0.9, 2.45, 0.8, -1.97, 32], { dur: 0.8 }),
      K(232.7, [3.5, 1.45, 0.4, 3.85, 1.2, -2.1, 32], { dur: 0.9 }),
      K(234.6, [0.6, 1.8, 3.4, 1.5, 1.3, -1.9, 46], { dur: 1.3 }),
      K(237.9, [2.55, 1.38, -0.85, 2.45, 0.8, -1.97, 36], { dur: 0.7 }),
    ] },

  // ================= EVDEKİ ARKADAŞ (240.8–275.3) + ofis/ev yan yana =================
  { loc: 'living', a: 240.8,
    cast: [
      { id: 'ozan', x: -0.45, z: -2.72, sit: 'sofa', seatCol: '#2f6b72', e: 'neutral' },
      { id: 'zeynep', zo: -1, x: 3.95, z: -2.1, sit: 'chair', seatCol: '#3b4658', e: 'focused', look: -0.4 },
      { id: 'mascot', x: 6.8, z: -1.3, hidden: true },
    ],
    props: [
      { name: 'laptop', zo: -1, x: 3.32, y: 0.77, z: -2.12, ry: HALF_PI },
      { name: 'phoneTable', zo: -1, x: 2.45, y: 0.77, z: -1.97, abs: true, flipAt: 0, rz: 0.3, ps: {} },
      { name: 'files', dx: 1.92 - 16, dy: 0.77, dz: -2.05 },
      { name: 'clock', x: -1.3, y: 2.7, z: -4.36, r: 0.36, abs: true, min: -4.0, hour: 21, spin: [271.8, 275.0, 9] },
    ],
    events: [
      E(240.9, 'ozan', 'phone', { title: 'Zeynep', lastseen: 'son görülme 14:05', msg: 'Akşam müsait misin?', ticks: 'blue', spin: true }),
      E(243.2, 'ozan', 'expr', { e: 'worried' }), E(247.6, 'ozan', 'phone', { spin: false }), E(250, 'ozan', 'lid', { v: 0.2 }),
      E(258.6, 'ozan', 'phone', { spin: true }), E(262.4, 'ozan', 'phone', { spin: false, keyboard: true, typing: true, draft: 'Neden cevap' }), E(262.4, 'ozan', 'expr', { e: 'angry' }),
      E(266.3, 'ozan', 'phone', { draft: 'Neden cevap vermiyorsun' }), E(271.7, 'ozan', 'expr', { e: 'worried' }), E(271.8, 'ozan', 'sweat', { dur: 3.5 }), E(271.8, 'ozan', 'look', { to: 0.5 }),
      E(240.9, 'zeynep', 'g', { g: 'hold', dur: 40 }),
      E(248.3, 'mascot', 'walk', { x: 2.9, z: -1.0, show: true, dur: 1.8 }), E(250.2, 'mascot', 'g', { g: 'presentL', dur: 2.8 }), E(253.4, 'mascot', 'g', { g: 'explain', dur: 3.6 }), E(257.6, 'mascot', 'walk', { x: 7.2, hide: true, dur: 1.8 }),
    ],
    cams: [
      K(240.8, [-0.3, 1.5, 2.2, -0.4, 1.05, -2.7, 40]),
      K(243.4, [-0.3, 1.5, 2.2, -0.4, 1.05, -2.7, 40], { pov: 'ozan', povEnd: 246.8, dur: 0.5 }),
      K(248.2, [1.2, 1.65, 2.8, 1.2, 1.25, -2.4, 44], { dur: 1.2 }),
      K(258.6, [-6.2, 2.5, 7.0, -6.2, 1.15, -2.2, 52], { dur: 1.6 }),
      K(266.1, [-5.6, 2.3, 6.2, -6.6, 1.15, -2.2, 50], { dur: 3.5, drift: 0.01 }),
      K(271.6, [-0.6, 1.6, 1.0, -0.8, 1.55, -3.2, 40], { dur: 1.4 }),
    ] },

  // ================= SAAT KÖŞESİ (275.3–296.2) =================
  { loc: 'clock', a: 275.3,
    cast: [
      { id: 'ece', x: 0.75, z: -4.0, sit: 'chair', seatCol: '#41596a', e: 'worried' },
      { id: 'cem', x: 4.1, z: -2.2, e: 'smile', lean: -2 },
      { id: 'mascot', x: 8.0, z: -1.2, hidden: true },
    ],
    props: [
      { name: 'clock', x: 0, y: 2.75, z: -4.36, r: 0.9, abs: true, min: -2.6, hour: 9, spin: [276.4, 284.2, 18] },
    ],
    events: [
      E(275.4, 'ece', 'phone', { title: 'Ali', lastseen: 'son görülme 09:02', msg: 'Geldin mi?', ticks: 'blue', time: '' }), E(276.0, 'ece', 'look', { to: -0.1 }),
      E(279.5, 'ece', 'phone', { lastseen: 'son görülme 09:02', time: '09:14' }), E(282.0, 'ece', 'phone', { time: '09:22' }), E(280.0, 'ece', 'sweat', { dur: 4 }), E(283.0, 'ece', 'expr', { e: 'angry' }),
      E(285.3, 'cem', 'phone', { title: 'Can', lastseen: 'son görülme 18:00', msg: 'Akşam?', ticks: 'blue' }), E(285.6, 'cem', 'nod'), E(287.2, 'cem', 'talk', { dur: 2.0 }),
      E(289.6, 'cem', 'phone_off'), E(289.8, 'cem', 'g', { g: 'thumb', dur: 2.2 }),
      E(289.6, 'mascot', 'walk', { x: 2.4, z: -1.0, show: true, dur: 1.8 }), E(291.5, 'mascot', 'g', { g: 'weigh', dur: 3.4 }), E(295.0, 'mascot', 'walk', { x: 8.2, hide: true, dur: 1.6 }),
    ],
    cams: [
      K(275.3, [0.3, 1.75, 1.6, 0.2, 2.05, -3.6, 44]),
      K(278.0, [0.0, 2.6, -1.4, 0.0, 2.72, -4.36, 40], { dur: 1.6 }),
      K(281.6, [0.6, 1.35, -1.6, 0.75, 1.1, -4.0, 32], { dur: 1.2 }),
      K(285.2, [3.6, 1.55, 0.9, 4.1, 1.35, -2.2, 34], { dur: 1.1 }),
      K(290.0, [2.2, 1.85, 3.2, 2.0, 1.45, -2.4, 46], { dur: 1.3 }),
    ] },

  // ================= PAZAR AKŞAMI AİLE GRUBU (296.2–315.9) =================
  { loc: 'dinner', a: 296.2,
    cast: [
      { id: 'buse', x: 0.0, z: -3.15, sit: 'chair', seatCol: '#a8452c', e: 'neutral' },
      { id: 'mascot', x: 2.7, z: -0.5 },
    ],
    props: [
      { name: 'tea', x: 0.45, y: 0.82, z: -2.2 },
    ],
    events: [
      E(296.3, 'mascot', 'g', { g: 'explain', dur: 2.8 }), E(299.2, 'mascot', 'g', { g: 'presentL', dur: 2.0 }), E(301.4, 'mascot', 'walk', { x: 7.5, z: -0.6, hide: true, dur: 2.2 }),
      E(296.3, 'buse', 'look', { to: 0.3 }), E(298.5, 'buse', 'phone', { title: 'Aile', lastseen: 'Annem, Babam, Ablam, Mert, Ece', keyboard: true, typing: true, draft: 'Bu hafta' }),
      E(304.0, 'buse', 'phone', { draft: 'Bu hafta toplanıyor muyuz?' }),
      E(305.4, 'buse', 'phone', { keyboard: false, typing: false, draft: '', msg: 'Bu hafta toplanıyor muyuz?', ticks: 'blue' }),
      E(307.7, 'buse', 'phone', { seen: '5 kişi okudu' }), E(311.3, 'buse', 'phone', { reply: 'tamam', seen: '' }),
      E(312.2, 'buse', 'expr', { e: 'worried' }), E(312.4, 'buse', 'brow', { v: -1, dur: 2.4 }), E(313.0, 'buse', 'look', { to: 0 }),
    ],
    cams: [
      K(296.2, [1.0, 1.75, 2.6, 0.8, 1.2, -2.0, 44]),
      K(301.6, [0.2, 1.42, -0.6, 0.0, 1.12, -3.15, 34], { dur: 1.0 }),
      K(302.6, [0.2, 1.42, -0.6, 0.0, 1.12, -3.15, 34], { pov: 'buse', povEnd: 311.9, dur: 0.4 }),
      K(312.3, [0.1, 1.32, -1.5, 0.0, 1.18, -3.15, 30], { dur: 0.9 }),
    ] },

  // ================= KAFE (315.9–336.4) =================
  { loc: 'cafe', a: 315.9,
    cast: [
      { id: 'buse', x: -2.2, z: -1.64, sit: 'given', seatTop: 0.53, e: 'smile' },
      { id: 'abla', x: -0.6, z: -1.64, sit: 'given', seatTop: 0.53, e: 'smile' },
      { id: 'baba', x: -1.4, z: -2.75, e: 'smile' },
      { id: 'mascot', x: 6.5, z: -1.0, hidden: true },
    ],
    props: [
      { name: 'tea', x: -1.62, y: 0.77, z: -1.78 }, { name: 'tea', x: -1.18, y: 0.77, z: -1.98 }, { name: 'tea', x: -1.36, y: 0.77, z: -2.18 },
      { name: 'phoneTable', x: -1.4, y: 0.77, z: -1.62, rz: -0.25, ps: { title: 'Aile', msg: 'Bu hafta toplanıyor muyuz?', ticks: 'blue', time: '21:42' } },
    ],
    events: [
      E(316.0, 'buse', 'talk', { dur: 2.0 }), E(316.1, 'buse', 'g', { g: 'present', dur: 2.2 }), E(316.0, 'abla', 'look', { to: 'buse' }), E(316.0, 'baba', 'look', { to: 'buse' }),
      E(318.4, 'baba', 'talk', { dur: 1.6 }), E(318.4, 'baba', 'laugh', { dur: 1.4 }), E(318.6, 'baba', 'g', { g: 'thumb', dur: 2.0 }), E(318.5, 'buse', 'look', { to: 'baba' }),
      E(322.0, 'abla', 'brow', { v: 1, dur: 2.0 }), E(322.0, 'abla', 'expr', { e: 'smug' }), E(322.2, 'abla', 'look', { to: 'buse' }),
      E(322.95, 'baba', 'expr', { e: 'smile' }), E(323.0, 'baba', 'talk', { dur: 1.3 }), E(323.0, 'baba', 'g', { g: 'small', dur: 1.5 }), E(323.0, 'baba', 'lid', { v: 0.25 }), E(324.3, 'baba', 'lid', { v: 0 }),
      E(324.3, 'buse', 'look', { to: 'cam' }), E(324.4, 'buse', 'expr', { e: 'smug' }), E(325.6, 'buse', 'laugh', { dur: 1.4 }), E(325.6, 'abla', 'laugh', { dur: 1.4 }), E(325.65, 'baba', 'laugh', { dur: 1.4 }), E(327.1, 'buse', 'expr', { e: 'smile' }), E(327.1, 'abla', 'expr', { e: 'grin' }),
      E(328.4, 'mascot', 'walk', { x: 2.3, z: -0.9, show: true, dur: 1.6 }), E(330.0, 'mascot', 'g', { g: 'sweep', dur: 2.6 }),
      E(329.0, 'buse', 'stand'), E(329.0, 'abla', 'stand'), E(329.45, 'buse', 'walk', { x: -2.25, z: -0.72, dur: 0.8 }), E(330.25, 'buse', 'walk', { x: -7.6, z: -0.72, hide: true, dur: 3.0 }),
      E(329.6, 'abla', 'walk', { x: -0.55, z: -0.5, dur: 0.8 }), E(330.4, 'abla', 'walk', { x: -7.8, z: -0.5, hide: true, dur: 3.2 }), E(329.3, 'baba', 'walk', { x: -7.8, z: -2.75, hide: true, dur: 3.4 }),
      E(332.8, 'mascot', 'g', { g: 'pointL', dur: 2.8 }), E(332.8, 'mascot', 'expr', { e: 'worried' }),
    ],
    cams: [
      K(315.9, [-1.4, 1.5, 1.6, -1.4, 1.05, -2.0, 40]),
      K(321.75, [-0.7, 1.32, 0.05, -0.6, 1.18, -1.64, 30], { dur: 0.8 }),
      K(322.95, [-1.4, 1.62, -0.6, -1.4, 1.5, -2.75, 30], { dur: 0.7 }),
      K(324.3, [-2.3, 1.32, 0.05, -2.2, 1.18, -1.64, 30], { dur: 0.7 }),
      K(325.55, [-1.4, 1.5, 1.4, -1.4, 1.1, -2.0, 40], { dur: 0.9 }),
      K(328.3, [0.2, 1.75, 3.2, -0.4, 1.2, -1.8, 46], { dur: 1.2 }),
      K(331.0, [-1.4, 1.4, -0.75, -1.4, 0.78, -1.75, 34], { dur: 1.3 }),
    ] },

  // ================= GECE YATAK ODASI (336.4–357.3) =================
  { loc: 'bedroom', a: 336.4,
    cast: [
      { id: 'sen', x: -0.3, z: -3.2, sit: 'bed', seatTop: 0.9, e: 'worried', lid: 0.2 },
      { id: 'mascot', x: 6.5, z: -0.8, hidden: true },
    ],
    props: [],
    events: [
      E(336.4, 'sen', 'phone', { title: 'Melis', lastseen: 'son görülme 23:41', msg: 'Akşam konuşabilir miyiz?', ticks: 'blue', time: '' }),
      E(341.2, 'mascot', 'walk', { x: 2.4, z: -0.6, show: true, dur: 2.0 }), E(343.4, 'mascot', 'g', { g: 'presentL', dur: 2.6 }), E(346.4, 'mascot', 'g', { g: 'chest', dur: 2.6 }), E(349.2, 'mascot', 'walk', { x: 6.8, hide: true, dur: 1.8 }),
      E(349.9, 'sen', 'phone', { msg: '', msgs: [], title: '', lastseen: '', lock: true, clock: '23:48', notif: (T) => sm((T - 350.3) / 0.5), peek: (T) => sm((T - 351.6) / 1.1) * 0.62, notifFrom: 'Melis', notifTxt: 'Bence de konuşalım, ama...', notifFull: 'Bence de konuşalım, ama önce sana bir şey söylemem lazım...' }),
      E(353.5, 'sen', 'phone', { lock: false, notif: undefined, peek: 0, toggle: 'on', toggleK: (T) => 1 - sm((T - 354.85) / 0.35) }), E(356.6, 'sen', 'expr', { e: 'neutral' }),
    ],
    cams: [
      K(336.4, [0.7, 2.0, 2.6, -0.1, 1.1, -2.9, 42]),
      K(339.4, [-0.25, 1.55, -0.9, -0.3, 1.2, -3.2, 32], { dur: 2.0 }),
      K(341.4, [1.2, 1.85, 2.6, 0.8, 1.2, -2.3, 44], { dur: 1.2 }),
      K(349.4, [-0.25, 1.55, -0.9, -0.3, 1.2, -3.2, 32], { dur: 0.7 }),
      K(350.0, [-0.25, 1.55, -0.9, -0.3, 1.2, -3.2, 32], { pov: 'sen', povEnd: 356.4, dur: 0.6 }),
    ] },

  // ================= AŞIRI UYUM: GRUP MASASI (357.3–375.5) =================
  { loc: 'group', a: 357.3,
    cast: [
      { id: 'gul', x: -1.95, z: -3.25, sit: 'chair', seatCol: '#6a3a48', e: 'smile' },
      { id: 'tolga', x: -0.65, z: -3.25, sit: 'chair', seatCol: '#6a3a48', e: 'smile' },
      { id: 'arda', x: 0.65, z: -3.25, sit: 'chair', seatCol: '#6a3a48', e: 'neutral' },
      { id: 'deniz', x: 1.95, z: -3.25, sit: 'chair', seatCol: '#6a3a48', e: 'smile' },
      { id: 'vil', x: 7.0, z: -1.4, hidden: true },
    ],
    props: [],
    events: [
      E(357.4, 'gul', 'talk', { dur: 2.0 }), E(357.5, 'gul', 'g', { g: 'explain', dur: 2.4 }), E(360.0, 'arda', 'talk', { dur: 2.6 }), E(360.1, 'arda', 'g', { g: 'present', dur: 2.2 }),
      E(358.0, 'tolga', 'nod', { dur: 1.2 }), E(360.4, 'tolga', 'nod', { dur: 1.5 }), E(362.2, 'tolga', 'g', { g: 'clap', dur: 1.8 }), E(362.2, 'tolga', 'expr', { e: 'grin' }),
      E(364.2, 'deniz', 'talk', { dur: 2 }), E(364.4, 'tolga', 'g', { g: 'thumb', dur: 2.0 }), E(364.4, 'tolga', 'nod', { dur: 1.6 }), E(366.6, 'tolga', 'g', { g: 'cheer', dur: 1.6 }),
      E(364.6, 'gul', 'look', { to: 'tolga' }), E(365.0, 'arda', 'brow', { v: 1, dur: 2 }),
      E(360.2, 'vil', 'walk', { x: 3.6, z: -1.5, show: true, dur: 2.4 }), E(362.8, 'vil', 'g', { g: 'presentL', dur: 2.4 }), E(365.6, 'vil', 'nod'), E(366.4, 'vil', 'walk', { x: 7.4, hide: true, dur: 2.4 }),
      E(368.3, 'tolga', 'phone', { title: 'Hafta sonu', msgs: [{ txt: 'Cumartesi film?', own: false }] }),
      E(369.0, 'tolga', 'phone', { msgs: [{ txt: 'Cumartesi film?', own: false }, { txt: 'Olur :) :) :)', own: true, ticks: 'blue' }] }),
      E(370.6, 'tolga', 'phone', { msgs: [{ txt: 'Cumartesi film?', own: false }, { txt: 'Olur :) :) :)', own: true, ticks: 'blue' }, { txt: 'Pizza mı?', own: false }, { txt: 'Olur!! :D', own: true, ticks: 'blue' }] }),
      E(372.3, 'tolga', 'phone', { msgs: [{ txt: 'Olur :) :) :)', own: true, ticks: 'blue' }, { txt: 'Pizza mı?', own: false }, { txt: 'Olur!! :D', own: true, ticks: 'blue' }, { txt: 'Saat 8?', own: false }, { txt: 'Olur olur :)) süper', own: true, ticks: 'grey' }] }),
    ],
    cams: [
      K(357.3, [0.0, 1.55, 0.6, 0.0, 1.15, -3.1, 42]),
      K(360.3, [1.6, 1.6, 1.2, 1.1, 1.2, -2.6, 44], { dur: 1.4 }),
      K(364.1, [-0.6, 1.35, -0.9, -0.65, 1.15, -3.25, 32], { dur: 1.1 }),
      K(368.5, [-0.6, 1.35, -0.9, -0.65, 1.15, -3.25, 32], { pov: 'tolga', povEnd: 374.6, dur: 0.4 }),
    ] },

  // ================= ALIŞKANLIKLAR (375.5–397.2) =================
  { loc: 'work', a: 375.5,
    cast: [
      { id: 'deniz', x: 0.55, z: -4.0, sit: 'chair', seatCol: '#5a8a78', e: 'focused' },
      { id: 'mascot', x: 2.7, z: -1.4 },
      { id: 'zeynep', x: 7.2, z: -1.6, hidden: true },
    ],
    props: [
      { name: 'alarm', x: 0.55, y: 4.07, z: -3.2, abs: true, at: 384.6, offAt: 391.8 },
      { name: 'files', who: 'zeynep', abs: true, dropAt: 1e9, dx: 0, dy: 0, dz: 0, t0: 392.25, t1: 396.5 },
    ],
    events: [
      E(375.6, 'mascot', 'g', { g: 'explain', dur: 2.6 }), E(378.4, 'mascot', 'g', { g: 'small', dur: 2.4 }), E(381.0, 'mascot', 'walk', { x: 3.6, z: -1.6, dur: 1.0 }),
      E(375.6, 'deniz', 'phone', { title: 'Selin', lastseen: 'son görülme 14:02', msg: 'Yarın geliyor musun?', ticks: 'blue' }),
      E(382.0, 'deniz', 'phone', { lastseen: 'son görülme 14:05' }), E(382.9, 'deniz', 'phone', { lastseen: 'son görülme 14:09' }), E(383.8, 'deniz', 'phone', { lastseen: 'çevrimiçi' }),
      E(384.6, 'deniz', 'expr', { e: 'surprised' }), E(385.2, 'deniz', 'sweat', { dur: 4 }),
      E(387.3, 'deniz', 'expr', { e: 'angry' }), E(387.4, 'deniz', 'brow', { v: -1, dur: 3.6 }), E(388.0, 'deniz', 'look', { to: 0 }),
      E(387.4, 'mascot', 'g', { g: 'stop', dur: 2.6 }), E(390.2, 'mascot', 'shake'),
      E(392.2, 'zeynep', 'walk', { x: -7.6, z: -1.6, show: true, hide: true, dur: 4.4 }), E(392.2, 'zeynep', 'expr', { e: 'worried' }),
      E(392.4, 'zeynep', 'phone', { title: 'Grup', msgs: [{ txt: 'Toplantı notları?', own: false }] }),
      E(392.4, 'mascot', 'look', { to: 'zeynep' }), E(394.2, 'mascot', 'g', { g: 'facepalm', dur: 2.0 }),
    ],
    cams: [
      K(375.5, [1.6, 1.7, 2.6, 1.4, 1.3, -2.4, 44]),
      K(381.4, [0.6, 1.3, -1.25, 0.55, 1.05, -4.0, 34], { dur: 1.0 }),
      K(381.9, [0.6, 1.3, -1.25, 0.55, 1.05, -4.0, 34], { pov: 'deniz', povEnd: 384.3, dur: 0.4 }),
      K(384.9, [0.9, 2.0, 0.6, 0.6, 2.6, -3.4, 46], { dur: 0.8 }),
      K(387.2, [1.6, 1.5, 1.2, 1.6, 1.2, -2.6, 40], { dur: 1.0 }),
      K(392.1, [0.6, 1.75, 3.6, 0.6, 1.25, -2.0, 48], { dur: 1.1 }),
    ] },

  // ================= BALKON MOLASI (397.2–415.4) =================
  { loc: 'balcony', a: 397.2,
    cast: [
      { id: 'ece', x: 0.15, z: -2.45, sit: 'chair', seatCol: '#4a8a70', e: 'smile', lid: 0.3 },
      { id: 'mascot', x: 3.0, z: -1.0 },
    ],
    props: [ { name: 'coffee', x: 0.2, y: 0.75, z: -1.9 } ],
    events: [
      E(397.3, 'ece', 'g', { g: 'hold', dur: 3.6 }), E(398.2, 'ece', 'nod', { dur: 1.4 }), E(401.0, 'ece', 'lid', { v: 0 }),
      E(397.4, 'mascot', 'g', { g: 'presentL', dur: 2.6 }), E(401.2, 'mascot', 'g', { g: 'temple', dur: 2.6 }), E(404.4, 'mascot', 'g', { g: 'weigh', dur: 4.2 }),
      E(404.4, 'ece', 'look', { to: 'mascot' }), E(406.6, 'ece', 'expr', { e: 'focused' }),
      E(409.3, 'ece', 'phone', { title: 'Melis', msgs: [{ txt: 'Akşam konuşabilir miyiz?', own: false }], keyboard: true, typing: true, draft: 'Gördüm,' }),
      E(410.6, 'ece', 'phone', { draft: 'Gördüm, akşam yazacağım' }),
      E(411.8, 'ece', 'phone', { keyboard: false, typing: false, draft: '', msg: 'Gördüm, akşam yazacağım :)', ticks: 'blue' }),
      E(413.0, 'ece', 'phone', { reply: 'Tamam, kolay gelsin!' }), E(413.0, 'ece', 'expr', { e: 'smile' }),
    ],
    cams: [
      K(397.2, [1.2, 1.6, 2.4, 0.9, 1.15, -2.0, 42]),
      K(401.0, [1.8, 1.7, 3.0, 1.6, 1.3, -1.8, 46], { dur: 1.2 }),
      K(409.4, [0.25, 1.4, -0.4, 0.15, 1.1, -2.45, 32], { dur: 0.9 }),
      K(410.2, [0.25, 1.4, -0.4, 0.15, 1.1, -2.45, 32], { pov: 'ece', povEnd: 414.5, dur: 0.4 }),
    ] },

  // ================= GÜN BATIMI DURAĞI (415.4–452.8) =================
  { loc: 'stop', a: 415.4,
    cast: [
      { id: 'sen', x: 0.2, z: -2.6, sit: 'bench', seatTop: 0.61, e: 'neutral' },
      { id: 'mascot', x: -6.5, z: -1.0, hidden: true },
    ],
    props: [],
    events: [
      E(415.5, 'sen', 'phone', { title: 'Melis', lastseen: 'son görülme 18:40', msg: 'Akşam konuşabilir miyiz?', ticks: 'blue', time: '' }),
      E(422.6, 'sen', 'expr', { e: 'smile' }), E(423.0, 'sen', 'phone_off'), E(423.2, 'sen', 'g', { g: 'down', dur: 0.9 }), E(424.2, 'sen', 'look', { to: 0.55 }), E(424.2, 'sen', 'lean', { v: -3 }),
      E(426.2, 'mascot', 'walk', { x: -2.4, z: -0.9, show: true, dur: 2.0 }), E(428.3, 'mascot', 'g', { g: 'chest', dur: 2.6 }), E(431.0, 'mascot', 'g', { g: 'pointUp', dur: 1.8 }),
      E(432.7, 'mascot', 'g', { g: 'weigh', dur: 3.2 }), E(436.2, 'mascot', 'g', { g: 'stop', dur: 2.6 }), E(439.8, 'mascot', 'g', { g: 'chest2', dur: 2.0 }), E(441.9, 'mascot', 'g', { g: 'sweep', dur: 2.0 }),
      E(444.8, 'mascot', 'g', { g: 'temple', dur: 2.6 }), E(448.3, 'mascot', 'g', { g: 'raise', dur: 1.8 }), E(450.2, 'mascot', 'g', { g: 'thumb', dur: 2.4 }),
      E(440.0, 'sen', 'look', { to: 'mascot' }), E(444.0, 'sen', 'stand'), E(445.0, 'sen', 'nod'), E(449.8, 'sen', 'walk', { x: 6.8, z: -1.6, hide: true, dur: 3.2 }),
    ],
    cams: [
      K(415.4, [1.2, 1.7, 3.2, 0.4, 1.4, -2.6, 44]),
      K(419.6, [0.25, 1.3, -1.0, 0.2, 1.05, -2.62, 32], { dur: 1.0 }),
      K(420.1, [0.25, 1.3, -1.0, 0.2, 1.05, -2.62, 32], { pov: 'sen', povEnd: 421.9, dur: 0.3 }),
      K(422.6, [0.6, 1.4, 0.6, 0.3, 1.15, -2.6, 38], { dur: 0.9 }),
      K(426.3, [-1.0, 1.6, 2.6, -1.0, 1.35, -2.0, 44], { dur: 1.3 }),
      K(439.6, [-1.3, 1.5, 1.6, -1.2, 1.3, -1.8, 38], { dur: 2.0 }),
      K(447.5, [-0.4, 1.85, 4.0, -0.4, 1.6, -2.0, 50], { dur: 2.5 }),
    ] },

  // ================= STÜDYO OUTRO (452.8–480.22) =================
  { loc: 'studio', a: 452.8,
    cast: [ { id: 'mascot', x: -2.05, z: -1.2 } ],
    props: [],
    events: [
      E(453.0, 'mascot', 'g', { g: 'explain', dur: 2.8 }), E(456.2, 'mascot', 'g', { g: 'point', dur: 3.2 }), E(459.8, 'mascot', 'g', { g: 'point', dur: 3.4 }),
      E(464.2, 'mascot', 'g', { g: 'pointUp', dur: 3.4 }), E(468.2, 'mascot', 'g', { g: 'present', dur: 5.0 }), E(474.3, 'mascot', 'g', { g: 'point', dur: 3.6 }),
      E(479.4, 'mascot', 'g', { g: 'wave', dur: 1.3 }), E(479.4, 'mascot', 'expr', { e: 'smile' }), E(480.6, 'mascot', 'walk', { x: -7.2, z: -1.2, hide: true, dur: 2.2 }),
    ],
    cams: [ K(452.8, [-0.1, 1.5, 3.7, -0.1, 1.32, -1.4, 40]), K(466.0, [0.1, 1.5, 3.9, 0.1, 1.34, -1.4, 40], { dur: 10, drift: 0.01 }) ] },
];

// ---------- ekran grafikleri ----------
export const GFX_B = [
  { kind: 'compare', title: 'ALARM NE ZAMAN ÖTER?', a: 'ALEV', am: '✓', b: 'EN KÜÇÜK DUMAN', bm: '✓', ac: '#e2504a', bc: '#e8913f', t0: 186.5, t1: 190.2, at: 0.2, bt: 1.4, vs: false, y: 0.74 },
  { kind: 'list', title: 'ALARM AĞI NELERDE ÇALAR?', items: ['Ağrı', 'Ani ses', 'Parlak ışık', 'Beklenmedik dokunuş'], at: [195.6, 197.0, 198.4, 199.8], t0: 194.4, t1: 202.4, side: 'L', y: 0.2 },
  { kind: 'pill', year: '2011', text: 'Legrain · Iannetti · Mouraux', t0: 194.0, t1: 199.8 },
  { kind: 'pill', year: '2013', text: 'Cacioppo ve ekibi', t0: 203.0, t1: 207.4 },
  { kind: 'callout', text: 'AĞRI AĞI TUTARLI YANMIYOR', t0: 208.0, t1: 211.8, fs: 0.05, y: 0.84 },
  { kind: 'pill', year: '2014', text: 'Woo ve ekibi', t0: 212.4, t1: 216.8 },
  { kind: 'compare', a: 'KIRIK KEMİK DEVRESİ', am: '✕', b: 'ALARM AĞI', bm: '✓', t0: 221.8, t1: 226.0, at: 0.3, bt: 1.6, vs: false, y: 0.74 },
  { kind: 'bubble', who: 'mudur', text: 'Şu dosyalar acil!', t0: 235.9, t1: 237.15 },
  { kind: 'pill', year: '2017', text: 'Hoyle ve ekibi', t0: 248.6, t1: 254.0 },
  { kind: 'callout', text: 'OKUNDU + CEVAPSIZ = DAHA OLUMSUZ', t0: 252.6, t1: 257.6, fs: 0.05, y: 0.82 },
  { kind: 'compare', title: 'AYNI SESSİZLİK, İKİ OKUMA', a: 'ALICI: İŞTE', am: '', b: 'GÖNDEREN: REDDEDİLDİM', bm: '', ac: '#3f7fc1', bc: '#e2504a', t0: 258.8, t1: 265.4, at: 0.4, bt: 3.6, vs: false, y: 0.73 },
  { kind: 'bubble', who: 'ozan', text: 'Kesin bana kızdı!', think: true, t0: 266.4, t1: 270.6 },
  { kind: 'compare', a: 'HEP 2 DAKİKA', am: '', b: '20 DAKİKA SESSİZ', bm: '!', ac: '#2f9a5a', bc: '#e2504a', t0: 277.6, t1: 284.4, at: 0.2, bt: 4.0, vs: false, y: 0.76 },
  { kind: 'bubble', who: 'cem', text: 'Akşam yazar zaten.', t0: 287.2, t1: 289.8 },
  { kind: 'callout', text: 'SESSİZLİK = ALIŞILMIŞ HIZA GÖRE', t0: 290.4, t1: 295.0, fs: 0.05, y: 0.82 },
  { kind: 'bubble', who: 'buse', text: '“tamam” ne demek şimdi?', think: true, t0: 312.6, t1: 315.7 },
  { kind: 'bubble', who: 'buse', text: 'Bu hafta toplanıyor muyuz?', t0: 316.0, t1: 318.3 },
  { kind: 'bubble', who: 'baba', text: 'Tamam kızım, gelin!', t0: 318.4, t1: 321.4 },
  { kind: 'list', title: 'YÜZ YÜZE', items: ['Kalkan kaş', 'Yumuşak ses', 'Yarım gülümseme'], at: [321.95, 323.05, 324.45], marks: [], t0: 321.7, t1: 328.4, side: 'R', y: 0.2 },
  { kind: 'list', title: 'EKRANDA', items: ['Kalkan kaş', 'Yumuşak ses', 'Yarım gülümseme'], at: [328.8, 329.2, 329.6], marks: ['✕', '✕', '✕'], t0: 328.6, t1: 331.0, side: 'R', y: 0.2 },
  { kind: 'callout', text: 'GERİYE: SAAT + ✓✓', t0: 331.4, t1: 335.6, fs: 0.05, y: 0.82 },
  { kind: 'pill', year: '2015', text: 'Mai ve arkadaşları', t0: 341.6, t1: 346.6 },
  { kind: 'callout', text: 'GÖRÜLDÜ + CEVAPSIZ = DİJİTAL DIŞLANMA', t0: 345.0, t1: 349.4, fs: 0.046, y: 0.82 },
  { kind: 'pill', year: '2000', text: 'Williams · 2. deney', t0: 360.5, t1: 365.6 },
  { kind: 'callout', text: 'AŞIRI UYUM', t0: 362.4, t1: 367.8, fs: 0.06, y: 0.82 },
  { kind: 'list', title: 'KÜÇÜK ALIŞKANLIKLAR', items: ['Son görülmeyi kovalamak', 'Her gecikmeyi kasıt saymak', 'Açıp cevapsız bırakmak'], w: 0.36, at: [381.6, 387.4, 392.4], marks: ['✕', '✕', '✕'], t0: 378.4, t1: 396.6, side: 'R', y: 0.14 },
  { kind: 'bubble', who: 'deniz', text: 'Bilerek bekletiyor!', think: true, t0: 387.6, t1: 391.4 },
  { kind: 'compare', title: 'İLK SIKIŞMADA SOR', a: 'GERÇEKTEN ACİL Mİ?', am: '', b: 'ALIŞKANLIK MI BÜYÜTÜYOR?', bm: '', ac: '#3f7fc1', bc: '#8a63d2', t0: 401.3, t1: 408.9, at: 2.9, bt: 4.6, vs: false, y: 0.75 },
  { kind: 'callout', text: 'TEK SATIR, SENARYO KAPANIR', t0: 412.4, t1: 415.2, fs: 0.05, y: 0.84 },
  { kind: 'callout', text: 'SIZI GERÇEK', t0: 426.6, t1: 428.4, fs: 0.06, y: 0.82 },
  { kind: 'list', title: 'SARSILAN', items: ['Aidiyet', 'Kontrol'], cols: ['#e2504a', '#4a8fe0'], at: [429.2, 430.2], t0: 428.4, t1: 432.4, side: 'R', y: 0.2 },
  { kind: 'compare', a: '“DIŞLANDIM”', am: '', b: 'YANLIŞ ALARM', bm: '!', ac: '#e2504a', bc: '#e8913f', t0: 433.0, t1: 439.4, at: 1.0, bt: 4.6, vs: false, y: 0.74 },
  { kind: 'compare', a: 'DUYGU: GERÇEK', am: '✓', b: 'FELAKET: KURGU', bm: '✕', ac: '#2f9a5a', bc: '#e2504a', t0: 439.8, t1: 444.2, at: 0.2, bt: 1.8, vs: false, y: 0.74 },
  { kind: 'callout', text: 'ALARM ≠ YANGIN', t0: 448.3, t1: 452.6, fs: 0.08, y: 0.78 },
];
