// Kehanet — dikey tanıtım story'si (14.2 sn). Ekran yazısı story.js overlay'inde.
const P = (id, x, z, e = 'neutral', o = {}) => ({ id, x, z, e, ...o });
const ev = (t, who, act, o = {}) => ({ t, who, act, ...o });
const pr = (t, name, x, y, z, dur, o = {}) => ({ t, act: 'prop', name, x, y, z, dur, ...o });

export const SHOTS_STORY = [
  // 1) Dünya 21 Aralık 1954'te bitecekti — Dorothy ve grup, duvarda saat
  { a: 0, b: 2.8, loc: 'living_room', cams: ['wide', 'close'],
    cast: [P('anne', 0.0, 1.0, 'focused'), P('x1', -1.2, 0.6, 'worried'), P('x2', 1.2, 0.6, 'worried')],
    events: [ev(0.3, 'anne', 'point', { dir: 1 }), pr(0.4, 'clock', 0.0, 2.5, 0.4, 2.2), ev(1.2, 'x1', 'sweat'), ev(1.5, 'x2', 'head')] },
  // 2) Gece yarısı geldi, daire gelmedi
  { a: 2.8, b: 5.6, loc: 'rooftop', cams: ['wide', 'low'],
    cast: [P('anne', -0.8, 1.0, 'surprised'), P('x1', 1.2, 0.8, 'worried')],
    events: [pr(0.2, 'clock', 0.0, 2.6, 0.2, 1.4), ev(1.0, 'anne', 'shrug'), pr(1.2, 'qmark', -0.8, 2.3, 1.0, 1.4), ev(1.6, 'x1', 'sweat'), ev(2.0, 'anne', 'sweat')] },
  // 3) Vazgeçmediler — telefonlar çalıyor, haberi yayıyorlar
  { a: 5.6, b: 8.8, loc: 'office', cams: ['close', 'twoshot'],
    cast: [P('anne', -0.9, 1.0, 'smile'), P('x1', 1.2, 1.0, 'smile')],
    events: [ev(0, 'anne', 'phone', { msg: 'Dünyayı biz kurtardık!', ticks: 'blue' }), ev(0.6, 'x1', 'phone', { msg: 'Gazeteleri arayın!', ticks: 'blue' }), ev(1.8, 'anne', 'clap'), ev(2.2, 'x1', 'jump'), pr(1.4, 'exclaim', -0.9, 2.2, 1.0, 1.2)] },
  // 4) Bilişsel uyumsuzluk
  { a: 8.8, b: 11.6, loc: 'lab', cams: ['close', 'right'],
    cast: [P('mascot', 0.0, 1.0, 'focused')],
    events: [pr(0.2, 'brain', 1.05, 1.9, 1.0, 2.4), ev(0.8, 'mascot', 'head'), ev(1.8, 'mascot', 'shrug')] },
  // 5) Maskot: sen de yapıyor musun? — aşağıyı gösterir
  { a: 11.6, b: 14.2, loc: 'balcony', cams: ['close'],
    cast: [P('mascot', 0.0, 1.0, 'smile')],
    events: [ev(0.3, 'mascot', 'point', { dir: 1 }), pr(0.8, 'qmark', 0.7, 2.3, 1.0, 1.8)] },
];
