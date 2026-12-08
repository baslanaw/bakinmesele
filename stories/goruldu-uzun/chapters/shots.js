// shots.js — her bölümün çekim listesi. Zamanlar beats.js'ten gelir (sesteki kelimelere bağlı).
import { BEATS } from './beats.js';

const CAMS = {
  wide: [0, 1.5, 5.4, 0, 1.7, -3, 46],
  left: [-3.6, 1.6, 4.6, 0.8, 1.8, -3, 46],
  right: [3.6, 1.6, 4.6, -0.8, 1.8, -3, 46],
  tvclose: [0, 1.7, 5.0, 0, 2.1, -3.5, 42],
  medL: [-1.2, 1.45, 3.4, 0.4, 1.4, 0, 42],
  medR: [1.8, 1.45, 3.4, -0.2, 1.4, 0, 42],
  close: [0.5, 1.45, 2.3, 0.4, 1.35, 0, 38],
  low: [0.4, 0.9, 3.8, 0.4, 1.6, -1, 50],
  over: [2.6, 1.9, 4.4, -0.6, 1.5, -1.5, 46],
};
const bob = (ts) => ({ bob: Math.sin(ts * 2) * 3 });
const shake = (ts) => ({ dx: Math.sin(ts * 18) * 0.02, bob: Math.abs(Math.sin(ts * 9)) * -6 });
const H = (x, z, a = {}) => ['hero', x, z, { anim: bob, ...a }];
const F = (x, z, a = {}) => ['otherF', x, z, { anim: bob, ...a }];
const N = (x, z, a = {}) => ['otherM', x, z, { anim: bob, ...a }];
const M = (a = {}) => ['mascot', -3.2, 1.0, { talk: true, e: 'smile', look: 0.5, armR: [75, 15], ...a }];

// [beat, tv, cam, cast[], extra]
const PLAN = {
  ch01: [
    ['bus_phone', null, 'left', [H(0.3, 0.4, { e: 'neutral' }), M()], { phone: { who: 'hero', msg: "Toplantı 10'da mı?", ticks: 'grey', who2: 'Müdür' } }],
    ['blue_ticks', null, 'close', [H(0.5, 0.6, { e: 'worried' })], { phone: { who: 'hero', msg: "Toplantı 10'da mı?", blueAt: 0.9, scale: 1.7, dx: 70, dy: 430, lift: 0.3 } }],
    ['waiting', 'waiting', 'wide', [H(1.2, 0.7, { e: 'worried', look: -0.4 }), M()], { phone: { who: 'hero', msg: "Toplantı 10'da mı?", ticks: 'blue', time: '5 dk' } }],
    ['stat90', 'stat90', 'tvclose', [H(1.5, 0.6, { e: 'surprised', look: -0.5 }), F(-1.6, 0.3, { e: 'smile' }), N(0.2, 0.2, { e: 'neutral' }), M({ armR: [115, -20] })], {}],
    ['chest', 'chest', 'medR', [H(0.6, 0.5, { e: 'worried', armL: [92, 10], armR: [92, 10] })], {}],
    ['teaser', 'teaser', 'right', [H(0.2, 0.8, { e: 'surprised' }), F(-1.4, 0.2), N(1.8, 0.1), M()], {}],
  ],
  ch02: [
    ['teaser2', 'teaser2', 'wide', [H(-0.6, 0.9, { e: 'surprised' }), N(2.2, 0.4, { e: 'smug' }), M()], {}],
    ['cyber_in', 'cyber_in', 'tvclose', [H(1.5, 0.3, { e: 'neutral', look: -0.5 }), F(-1.5, 0.3, { e: 'smile', look: 0.5 })], {}],
    ['cyber_ball', 'cyber_ball', 'left', [H(1.0, 0.6, { e: 'worried', look: -0.5 }), M({ e: 'neutral' })], {}],
    ['needs', 'needs', 'wide', [H(1.4, 0.8, { e: 'worried', anim: shake }), N(-1.4, 0.5, { e: 'focused', armR: [118, -25] })], {}],
    ['bots', 'bots', 'right', [H(0.4, 0.9, { e: 'worried' }), N(-1.8, 0.2, { e: 'smug', armL: [30, 40], armR: [30, 40] }), M()], {}],
    ['coins', 'coins', 'tvclose', [H(1.6, 0.4, { e: 'worried', look: -0.5 }), F(-1.4, 0.4, { e: 'surprised' })], {}],
    ['alarm', 'alarm', 'wide', [H(0.4, 0.9, { e: 'surprised', anim: shake }), M({ armR: [110, -20] })], {}],
  ],
  ch03: [
    ['myth', 'myth', 'wide', [N(2.4, -1.6, { e: 'smug', armR: [118, -20] }), H(-1.2, 1.2, { e: 'focused' }), F(0.4, 1.7, { e: 'neutral' }), M()], {}],
    ['source', 'source', 'tvclose', [N(2.4, -1.6, { e: 'neutral', armR: [118, -20] }), H(-1.2, 1.4, { e: 'focused' })], {}],
    ['scan', 'scan', 'left', [N(2.4, -1.6, { e: 'proud', armR: [118, -20] }), H(-1.6, 1.4, { e: 'surprised' }), M()], {}],
    ['studies', 'studies', 'right', [N(2.4, -1.6, { e: 'focused' }), H(-0.6, 1.4, { e: 'worried' }), F(0.8, 1.7, { e: 'neutral' })], {}],
    ['smoke', 'smoke', 'wide', [N(2.4, -1.6, { e: 'smug' }), H(-1.0, 1.2, { e: 'smile' }), M({ e: 'smug' })], {}],
    ['brain_alarm', 'brain_alarm', 'tvclose', [N(2.4, -1.6, { e: 'proud', armR: [118, -20] }), H(-1.2, 1.4, { e: 'surprised' })], {}],
  ],
  ch04: [
    ['office', 'office', 'wide', [H(-0.8, 0.8, { e: 'surprised' }), N(4.2, 1.6, { e: 'neutral' })], { phone: { who: 'hero', msg: 'Hemen cevap ver!', ticks: null, dx: 56, dy: 440 } }],
    ['sender', 'sender', 'left', [H(-0.4, 0.6, { e: 'neutral', look: 0.5 }), F(1.2, 0.2, { e: 'worried' }), M()], {}],
    ['twosided', 'twosided', 'tvclose', [H(-1.6, 0.8, { e: 'neutral' }), F(1.6, 0.8, { e: 'worried' })], {}],
    ['speed', 'speed', 'right', [H(-0.4, 0.8, { e: 'focused', look: -0.5 }), N(-2.2, 0.2, { e: 'neutral', armR: [110, -20] }), M()], {}],
    ['misread', 'misread', 'wide', [H(-0.4, 0.8, { e: 'smile' }), F(1.4, 0.6, { e: 'surprised' }), M({ e: 'smug' })], {}],
  ],
  ch05: [
    ['family', 'family', 'wide', [H(-0.4, 0.6, { e: 'worried' }), N(2.1, 0.3, { e: 'neutral' }), F(-2.2, 0.3, { e: 'neutral' })], { phone: { who: 'hero', msg: 'Bu hafta toplanıyor muyuz?', ticks: 'blue', who2: 'Aile Grubu' } }],
    ['tamam', 'tamam', 'left', [H(-0.2, 0.8, { e: 'worried' }), M({ e: 'neutral' })], { phone: { who: 'hero', msg: 'Pazar toplanalım mı?', reply: 'tamam', ticks: 'blue' } }],
    ['face', 'face', 'tvclose', [H(-1.4, 0.6, { e: 'smile' }), N(1.5, 0.6, { e: 'smug' })], {}],
    ['receipts', 'receipts', 'right', [H(-0.3, 0.8, { e: 'focused' }), M()], {}],
    ['fill', 'fill', 'over', [H(-0.9, 0.5, { e: 'worried', anim: shake }), M()], {}],
  ],
  ch06: [
    ['split', 'split', 'wide', [H(-0.6, 0.8, { e: 'smile' }), N(2.4, 0.4, { e: 'proud', armR: [118, -20] }), M()], {}],
    ['dont', 'dont', 'tvclose', [H(-1.5, 0.6, { e: 'worried' }), N(1.6, 0.6, { e: 'angry' })], {}],
    ['selfq', 'selfq', 'left', [H(0.2, 0.8, { e: 'focused' }), M({ e: 'smile' })], {}],
    ['note', 'note', 'right', [H(-0.4, 0.8, { e: 'smile', look: -0.4 }), F(-1.8, 0.2, { e: 'surprised' })], { phone: { who: 'hero', msg: 'Gördüm, akşam yazacağım', ticks: 'grey', dx: 56, dy: 450 } }],
  ],
  ch07: [
    ['recall', 'recall', 'wide', [H(0.2, 0.8, { e: 'focused' }), M()], {}],
    ['balance', 'balance', 'tvclose', [H(-1.4, 0.8, { e: 'neutral' }), N(1.6, 0.6, { e: 'proud' })], {}],
    ['heart', 'heart', 'medR', [H(0.8, 0.6, { e: 'worried', armL: [92, 10], armR: [92, 10] })], {}],
    ['falsetale', 'falsetale', 'right', [H(-0.5, 0.8, { e: 'surprised' }), M({ e: 'smug' })], {}],
    ['noFire', 'noFire', 'wide', [H(0.6, 0.8, { e: 'smile' }), M({ e: 'proud', armR: [115, -20] })], {}],
  ],
};

export function shotsFor(id) {
  const times = Object.fromEntries(BEATS[id].map(([t, n]) => [n, t]));
  return PLAN[id].map(([beat, tv, cam, cast, extra]) => ({ t: times[beat] ?? 0, tv, cam: CAMS[cam], cast, ...extra }));
}
