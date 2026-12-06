// motion.js — eklem tabanlı hareket kütüphanesi (MASTER-KURALLAR §4.6 - §4.8)
//   danceMove   8 farklı dans stili: her biri kolları, bacakları, gövdeyi ve başı bağımsız hareket ettirir
//   talkGesture maskotun (ve anlatıcıların) konuşurken eklem eklem jest animasyonu
//   playDrum / playLute  müzisyenin kolları gerçekten çalar
//   faintAt     çok fazlı gerçekçi düşme: sersemleme -> dizler boşalır -> devrilme -> çarpma/sekme -> gevşek yatış
// Açı kuralı (toon.js): a1 = omuzdan aşağıya göre açı (+ = vücuttan uzağa), a2 = dirsek bükümü (a1 + a2 = ön kol açısı).
const D2R = Math.PI / 180;
const sn = Math.sin, cs = Math.cos;
const clamp = (x, a, b) => Math.max(a, Math.min(b, x));
const mix = (a, b, k) => a + (b - a) * k;
const mixArm = (a, b, k) => [mix(a[0], b[0], k), mix(a[1], b[1], k)];
const smooth = x => { x = clamp(x, 0, 1); return x * x * (3 - 2 * x); };
const pos = x => Math.max(0, x);
export const DANCE_STYLES = 8;
const DROOP = [16, 10];

// ---------------------------------------------------------------- DANS
// t: saniye, seed: karakter numarası (hız ve faz), style: 0..7, amp: 0..1 (hareketin gücü), tired: 0..1 (yorgunluk: kollar düşer, adımlar küçülür)
export function danceMove(t, seed = 0, style = seed % DANCE_STYLES, amp = 1, tired = 0) {
  const w = 5.0 + (seed % 5) * .5, x = t * w + seed * 1.9;
  const s1 = sn(x), s2 = sn(x * 2 + 1), c1 = cs(x), sh = sn(x * .5 + seed);
  const o = { free: true, armL: DROOP, armR: DROOP, legs: { L: [0, 0], R: [0, 0] }, lean: 0, bob: 0, tilt: 0, skirt: 0, hop: 0, squash: 1, look: 0 };
  switch (style % DANCE_STYLES) {
    case 0:   // eller havada, el sallama + sıçrayan adımlar
      o.armL = [112 + 30 * s1, 42 + 28 * s2]; o.armR = [112 - 30 * s1, 42 - 28 * s2];
      o.legs = { L: [-8 * s1, 26 * pos(s1)], R: [8 * s1, 26 * pos(-s1)] };
      o.hop = .05 * Math.abs(s1); o.lean = 5 * s1; o.tilt = 8 * s2; o.skirt = s1; break;
    case 1: { // tepinme ve el çırpma
      const c = (sn(x * 2) + 1) / 2;
      o.armL = [30 - 46 * c, -20 - 58 * c]; o.armR = [30 - 46 * c, -20 - 58 * c];
      o.legs = { L: [0, 32 * Math.pow(pos(s1), 1.5)], R: [0, 32 * Math.pow(pos(-s1), 1.5)] };
      o.squash = 1 - .05 * Math.abs(c1); o.lean = 4 * s1; o.tilt = 6 * c1; break; }
    case 2:   // dönüş: bir kol yukarı bir kol aşağıda, etek savrulur
      o.armL = [150 + 15 * s1, 20 + 20 * s2]; o.armR = [62 - 22 * s1, -18 + 20 * s2];
      o.legs = { L: [18 * s1, 14 * pos(s2)], R: [-18 * s1, 14 * pos(-s2)] };
      o.lean = 11 * sh; o.tilt = 13 * s1; o.skirt = 1.4 * s1; o.hop = .04 * Math.abs(s2); break;
    case 3: { // çılgın savurma: eklemler farklı frekansta
      const f = a => sn(x * a);
      o.armL = [100 + 66 * f(1.2), 24 + 56 * sn(x * 1.9 + 2)]; o.armR = [100 + 66 * sn(x * 1.1 + 2), 24 + 56 * f(1.7)];
      o.legs = { L: [10 * f(1.5), 20 * pos(f(1.5))], R: [-10 * f(1.5), 20 * pos(-f(1.5))] };
      o.lean = 9 * f(.9); o.tilt = 15 * sn(x * 1.4); o.hop = .055 * Math.abs(f(1.2)); o.skirt = f(1.3); break; }
    case 4:   // hoplama ve yana tekme
      o.armL = [38 + 16 * s1, 10 - 30 * s2]; o.armR = [38 - 16 * s1, 10 + 30 * s2];
      o.legs = { L: [-22 * pos(s1), 30 * pos(s1)], R: [22 * pos(-s1), 30 * pos(-s1)] };
      o.bob = 8 * s2; o.lean = -4 * s1; o.hop = .035 * Math.abs(s1); o.skirt = .6 * s1; break;
    case 5:   // eller başın yanında, dizler bükülüp sallanma
      o.armL = [70 + 14 * s1, 100 + 14 * s2]; o.armR = [70 - 14 * s1, 100 - 14 * s2];
      o.legs = { L: [-10 * s1, 8 * pos(s2)], R: [10 * s1, 8 * pos(-s2)] };
      o.squash = 1 - .05 * Math.abs(s1); o.lean = 7 * s1; o.tilt = 10 * s1; o.skirt = .8 * s1; break;
    case 6:   // sersemlemiş, kolları yukarıda uyurgezer dansı
      o.armL = [168 + 8 * s1, 8 * s2]; o.armR = [168 - 8 * s1, -8 * s2];
      o.legs = { L: [10 * s1, 10 * pos(s1)], R: [-10 * s1, 10 * pos(-s1)] };
      o.lean = 3 * s1; o.tilt = 6 * sh; o.hop = .015 * Math.abs(s1); break;
    default: { // yel değirmeni: kollar tam daire çizer
      const a = x * .6 / D2R;
      o.armL = [a, 6]; o.armR = [180 - a, 6];
      o.legs = { L: [0, 16 * pos(s1)], R: [0, 16 * pos(-s1)] };
      o.bob = 6 * s2; o.hop = .035 * Math.abs(s1); o.lean = 5 * s1; o.skirt = .7 * s1; break; }
  }
  // güç ve yorgunluk
  const k = clamp(amp * (1 - .55 * tired), 0, 1);
  o.armL = mixArm(DROOP, o.armL, k); o.armR = mixArm(DROOP, o.armR, k);
  for (const s of ['L', 'R']) o.legs[s] = [o.legs[s][0] * k, o.legs[s][1] * k];
  o.hop *= k; o.lean *= k; o.tilt *= k; o.bob *= k; o.skirt *= k; o.squash = 1 - (1 - o.squash) * k;
  return o;
}

// ---------------------------------------------------------------- ANLATICI JESTİ (maskot: titremesiz pürüzsüz FK eklem animasyonu)
// Tüm pozlar anatomik olarak doğal (eldiven asla ters dönmez, tuval sınırından taşmaz).
const smoother5 = x => { x = clamp(x, 0, 1); return x * x * x * (x * (x * 6 - 15) + 10); };
const GEST = [
  { L: [-12, -96], R: [-12, -96] },   // 0: eller göğüste (referans pozu)
  { L: [20, 44],   R: [20, 44] },     // 1: iki el yana açık (açıklama)
  { L: [-12, -96], R: [24, 72] },     // 2: sağ el yana-yukarı işaret, sol göğüste
  { L: [24, 72],   R: [-12, -96] },   // 3: sol el yana-yukarı işaret, sağ göğüste
  { L: [-8, -104], R: [-8, -104] },   // 4: eller yakaya yakın
  { L: [14, -76],  R: [28, 86] },     // 5: vurgu (sağ el yukarı-yana açık)
];
// Özel duygu pozları: fısıldama (eller ağzın iki yanına kalkık) ve iç çekme (omuzlar/kollar hafif düşer)
const WHISPER_J = { L: [-22, -146], R: [-22, -146] };
const SIGH_J    = { L: [10, -48],   R: [10, -48] };

export function talkGesture(t, mouth = 0, seed = 0, order = [0, 1, 2, 4, 3, 5, 1, 0], { whisper = 0, sigh = 0 } = {}) {
  // Titremesiz pürüzsüz geçiş: mouth (dudak çırpması) ASLA kol açısına bağlanmaz!
  const PH = 2.0, k = t / PH + seed * .37, i = Math.floor(k), u = k - i;
  const cur = GEST[order[((i % order.length) + order.length) % order.length]];
  const prv = GEST[order[(((i - 1) % order.length) + order.length) % order.length]];
  const e = smoother5(u / .55);
  const drift = sn(t * 1.9 + seed) * 2.2;                             // çok yumuşak, yavaş canlılık (titreme yok!)
  const base = (side) => {
    const a = mixArm(prv[side], cur[side], e);
    return [a[0] + drift * (side === 'L' ? 0.5 : -0.5), a[1] + drift];
  };
  let jL = base('L'), jR = base('R');
  if (whisper > 0.001) {
    const wk = smoother5(whisper);
    jL = mixArm(jL, WHISPER_J.L, wk);
    jR = mixArm(jR, WHISPER_J.R, wk);
  }
  if (sigh > 0.001) {
    const sk = smoother5(sigh);
    jL = mixArm(jL, SIGH_J.L, sk);
    jR = mixArm(jR, SIGH_J.R, sk);
  }
  const w = sn(t * .75 + seed);                                       // yumuşak ağırlık aktarma
  const sighDrop = smoother5(sigh) * 10;
  return {
    joint: { L: jL, R: jR },
    legs: { L: [3.5 * w, 2.5 * pos(w)], R: [3.5 * w, 2.5 * pos(-w)] },
    lean: 1.2 * w + smoother5(whisper) * 3.5,
    tilt: smoother5(sigh) * 5.5 - smoother5(whisper) * 2.5,
    bob: 1.5 * sn(t * 1.6 + seed) + sighDrop,
  };
}

// ---------------------------------------------------------------- MÜZİSYENLER (kollar gerçekten çalar)
export function playDrum(t, seed = 0) {
  const x = t * 8.2 + seed, s = sn(x);
  return { free: true, armL: [22 + 16 * pos(s), -66 + 34 * s], armR: [22 + 16 * pos(-s), -66 - 34 * s],
    legs: { L: [0, 0], R: [0, 12 * pos(sn(x * 2))] }, tilt: 6 * sn(x * .5), lean: 3 * s, bob: 5 * Math.abs(s), squash: 1 - .02 * Math.abs(cs(x)) };
}
export function playLute(t, seed = 0) {
  const x = t * 7.4 + seed, st = sn(x * 2);
  return { free: true, armL: [-16 + 8 * sn(x * .5), -78 + 10 * sn(x * .5)], armR: [12 + 20 * st, -96 + 14 * st],
    legs: { L: [0, 8 * pos(sn(x))], R: [0, 0] }, tilt: 9 * sn(x * .5), lean: 4 * sn(x * .5), bob: 3 * Math.abs(sn(x)) };
}

// ---------------------------------------------------------------- DÜŞME / BAYILMA
// t0: düşüşün başladığı an; dir: +1 sola, -1 sağa devrilir (sahne kenarına göre seçilir); seed: süre ve biçim çeşitliliği.
// dancing: o anki dans pozu (sersemleme evresinde ondan yavaşça sönümlenir). Dönüş: null (henüz düşmedi) veya
// { roll, lift, squash, down, ...draw parametreleri }. Yere yatmış hâli: roll = 90 (derece), kollar gevşek.
export function faintAt(t, t0, dir, seed = 0, dancing = null) {
  const u = t - t0; if (u < 0) return null;
  const v = ((seed * 37) % 10) / 10, slump = seed % 3 === 0;           // slump: önce dizlerine çöker, sonra yan yatar
  const T1 = .32 + .2 * v, T2 = T1 + .2 + .16 * v, T3 = T2 + .46 + .3 * (1 - v);
  const D = dir;
  const o = { free: true, armL: DROOP, armR: DROOP, legs: { L: [0, 0], R: [0, 0] }, lean: 0, bob: 0, tilt: 0, skirt: 0,
    roll: 0, lift: 0, hop: 0, squash: 1, expr: 'worried', blink: 0, mouth: 0, sweat: .8, down: false, phase: 'dizzy' };
  const limpL = D > 0 ? [80, -8] : [-62, -22], limpR = D > 0 ? [-62, -22] : [80, -8];   // yerdeyken kollar yere (devrilme yönüne) sarkar
  if (u < T1) {                                                          // 1) sersemleme: sendeleme, baş eğilir, kollar düşer
    const s = u / T1, sw = sn(u * 11) * (2 + 5 * s);
    o.roll = D * 5 * s * s + sw * .6; o.tilt = D * 22 * s + sw; o.lean = D * 5 * s + sw * .6;
    const dz = dancing || { armL: DROOP, armR: DROOP, legs: o.legs };
    o.armL = mixArm(dz.armL, DROOP, smooth(s)); o.armR = mixArm(dz.armR, DROOP, smooth(s));
    o.legs = { L: [dz.legs.L[0] * (1 - s) + 6 * sw, dz.legs.L[1] * (1 - s)], R: [dz.legs.R[0] * (1 - s) - 6 * sw, dz.legs.R[1] * (1 - s)] };
    o.blink = s > .55 ? .5 : 0; o.squash = 1 - .02 * s; o.skirt = sw * .12;
  } else if (u < T2) {                                                   // 2) dizler boşalır
    const s = smooth((u - T1) / (T2 - T1));
    o.roll = D * (5 + (slump ? 9 : 7) * s); o.tilt = D * (22 + 12 * s); o.lean = D * (5 + 4 * s);
    o.squash = .98 - (slump ? .17 : .1) * s; o.armL = [16 + 10 * s, 10]; o.armR = [16 + 10 * s, 10];
    o.legs = { L: [-12 * s, 0], R: [12 * s, 0] }; o.blink = 1; o.mouth = .25 * s; o.phase = 'buckle';
  } else if (u < T3) {                                                   // 3) devrilme: ivmelenir, kollar savrulur
    const s = (u - T2) / (T3 - T2);
    const e = slump ? (s < .45 ? .13 * (s / .45) : .13 + .87 * Math.pow((s - .45) / .55, 2.2)) : Math.pow(s, 2.2);
    const r0 = 12 + (slump ? 9 : 7);
    o.roll = D * (r0 + (90 - r0) * e); o.tilt = D * (34 - 28 * s); o.lean = D * 9 * (1 - s);
    o.squash = (slump ? .81 : .88) + (slump ? .19 : .12) * smooth(s);
    const fl = sn(s * 9 + seed) * (1 - s * .6) * 28, k = e;
    o.armL = [mix(26, limpL[0], k) + fl, mix(10, limpL[1], k) + fl * .5]; o.armR = [mix(26, limpR[0], k) - fl, mix(10, limpR[1], k) - fl * .5];
    o.legs = { L: [-10, 12 * sn(s * 5)], R: [12, 10 * sn(s * 5 + 2)] }; o.blink = 1; o.mouth = .35 * (1 - s); o.phase = 'fall';
  } else {                                                               // 4) çarpma, sekme, gevşek yatış
    const b = u - T3, dec = Math.exp(-7 * b);
    o.roll = D * (90 - 8 * dec * Math.abs(sn(b * 16))); o.hop = .045 * dec * Math.abs(sn(b * 16));
    o.tilt = D * 6; o.squash = 1; o.armL = [limpL[0] + 9 * dec * sn(b * 20), limpL[1]]; o.armR = [limpR[0] - 9 * dec * sn(b * 20), limpR[1]];
    o.legs = { L: [-6, 0], R: [8, 10] }; o.blink = 1; o.sweat = 0; o.down = true; o.phase = 'down'; o.skirt = .1 * dec * sn(b * 16);
  }
  o.lift = .115 * Math.pow(clamp(Math.abs(o.roll) / 90, 0, 1), 2);       // yatan kart zemine gömülmesin
  o.roll = Math.round(o.roll * 100) / 100;
  return o;
}
export const faintEnd = (seed = 0) => { const v = ((seed * 37) % 10) / 10; return .32 + .2 * v + .2 + .16 * v + .46 + .3 * (1 - v) + .35; };
