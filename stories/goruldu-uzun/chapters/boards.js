// boards.js — Bölüm 2–7, cümle cümle elle yazılmış çekimler. Zamanlar mutlak saniye. İlk çekimin a'sı bölüm başlangıcıdır.
const P = (id, x, z, e = 'neutral', o = {}) => ({ id, x, z, e, ...o });
const ev = (t, who, act, o = {}) => ({ t, who, act, ...o });
const pr = (t, name, x, y, z, dur, o = {}) => ({ t, act: 'prop', name, x, y, z, dur, ...o });
const S = (a, b, loc, cams, cast, events) => ({ a, b, loc, cams, cast, events });
const ph = (m, tk = 'blue', o = {}) => ({ msg: m, ticks: tk, ...o });

export const SHOTS_CH2 = [
  S(49.69, 53.7, 'lab', ['close', 'wide'], [P('ogr1', 0.0, 1.0, 'worried', { sit: true }), P('bot1', -3.2, 0.2), P('bot2', 3.2, 0.2)], [ev(0.5, 'ogr1', 'sweat'), pr(1.0, 'qmark', 0.0, 2.1, 1.0, 1.8), ev(2.0, 'ogr1', 'head')]),
  S(53.7, 58.0, 'lecture', ['wide', 'left'], [P('williams', -2.0, 0.6, 'smile'), P('arkadas', 2.4, 0.8, 'neutral')], [ev(0.3, 'williams', 'point', { dir: 1 }), pr(0.8, 'paper', -2.0, 2.2, 0.6, 2.6), ev(1.8, 'arkadas', 'nod'), ev(3.0, 'williams', 'nod')]),
  S(58.0, 62.7, 'classroom', ['wide', 'right'], [P('ogr1', -2.4, 0.4, 'smile'), P('ogr2', 2.4, 0.4, 'smile'), P('bot1', 0.0, -0.8)], [ev(0.4, 'ogr1', 'throw', { to: 'ogr2', dur: 0.9 }), ev(1.6, 'ogr2', 'throw', { to: 'bot1', dur: 0.9 }), ev(2.8, 'bot1', 'throw', { to: 'ogr1', dur: 0.9 }), ev(3.8, 'ogr1', 'laugh')]),
  S(62.7, 66.0, 'library', ['close', 'left'], [P('ogr1', 0.0, 1.2, 'smile'), P('bot1', -2.6, 0.2), P('bot2', 2.6, 0.2)], [ev(0.4, 'ogr1', 'wave'), ev(1.4, 'ogr1', 'nod'), pr(2.0, 'qmark', 0.0, 2.2, 1.2, 1.4)]),
  S(66.0, 70.7, 'meeting', ['wide', 'low'], [P('ogr1', 0.0, 1.6, 'smile'), P('bot1', -2.4, 0.0), P('bot2', 2.4, 0.0)], [ev(0.2, 'bot1', 'throw', { to: 'bot2', dur: 0.8 }), ev(1.2, 'bot2', 'throw', { to: 'bot1', dur: 0.8 }), ev(2.2, 'bot1', 'throw', { to: 'bot2', dur: 0.8 }), ev(1.0, 'ogr1', 'expr', { e: 'worried' }), ev(2.4, 'ogr1', 'sweat'), ev(3.4, 'ogr1', 'shrug')]),
  S(70.7, 72.4, 'rooftop', ['close'], [P('mascot', 0.0, 1.0, 'surprised')], [ev(0.1, 'mascot', 'point', { dir: 1 }), pr(0.3, 'exclaim', 0.5, 2.3, 1.0, 1.2)]),
  S(72.4, 79.6, 'bedroom', ['low', 'close'], [P('ogr1', 0.0, 1.2, 'worried', { sit: true })], [pr(0.6, 'heart', -1.2, 2.0, 1.0, 1.6), pr(1.8, 'clock', -0.4, 2.2, 1.0, 1.6), pr(3.0, 'bag', 0.4, 2.0, 1.0, 1.6), pr(4.2, 'qmark', 1.2, 2.2, 1.0, 1.6), ev(1.0, 'ogr1', 'sweat'), ev(3.0, 'ogr1', 'head'), ev(5.0, 'ogr1', 'shrug')]),
  S(79.6, 83.2, 'lab', ['wide', 'right'], [P('williams', 2.4, 0.8, 'neutral'), P('ogr1', -1.2, 1.2, 'worried'), P('bot1', 0.2, -0.8)], [ev(0.3, 'williams', 'point', { dir: -1 }), ev(1.4, 'ogr1', 'nod'), ev(2.2, 'bot1', 'wave')]),
  S(83.2, 86.8, 'classroom', ['close', 'left'], [P('ogr1', 0.0, 1.2, 'surprised'), P('bot1', -2.4, 0.2), P('bot2', 2.4, 0.2)], [ev(0.2, 'ogr1', 'shrug'), ev(1.2, 'ogr1', 'laugh'), ev(2.4, 'ogr1', 'nod')]),
  S(86.8, 91.5, 'balcony', ['close', 'low'], [P('ogr1', 0.0, 1.2, 'sad', { sit: true })], [ev(0.4, 'ogr1', 'chest'), pr(0.6, 'heart', 0.0, 1.6, 1.2, 2.4), ev(2.0, 'ogr1', 'sweat'), ev(3.0, 'ogr1', 'head')]),
  S(91.5, 94.4, 'lecture', ['wide'], [P('williams', 0.0, 0.8, 'smile'), P('arkadas', 2.6, 0.8)], [ev(0.3, 'williams', 'point', { dir: 1 }), pr(0.6, 'coins', 0.0, 2.2, 0.8, 2.0), ev(1.4, 'arkadas', 'nod')]),
  S(94.4, 100.0, 'market', ['low', 'close'], [P('ogr2', 0.0, 1.2, 'sad', { sit: true })], [pr(0.2, 'coins', -0.6, 2.4, 1.2, 3.0), pr(0.8, 'coins', 0.6, 2.6, 1.2, 3.0), ev(1.0, 'ogr2', 'smile'), ev(2.6, 'ogr2', 'chest'), ev(2.6, 'ogr2', 'expr', { e: 'sad' }), ev(3.8, 'ogr2', 'sweat')]),
  S(100.0, 105.3, 'library', ['close', 'twoshot'], [P('mascot', -0.8, 1.0, 'focused'), P('ogr1', 1.6, 1.0, 'worried')], [ev(0.4, 'mascot', 'point', { dir: 1 }), pr(1.4, 'bell', 1.6, 2.3, 1.0, 2.4), ev(2.0, 'ogr1', 'shake'), ev(3.6, 'mascot', 'shrug')]),
  S(105.3, 109.12, 'meeting', ['close', 'right'], [P('mascot', 0.0, 1.0, 'smile')], [ev(0.2, 'mascot', 'point', { dir: 1 }), pr(1.0, 'brain', 0.8, 2.2, 1.0, 2.6), pr(2.4, 'qmark', -0.6, 2.3, 1.0, 1.2)]),
];

export const SHOTS_CH3 = [
  S(109.12, 113.5, 'bedroom', ['over', 'close'], [P('x2', -1.0, 0.8, 'neutral', { sit: true })], [ev(0, 'x2', 'phone', ph('Beynin yanıyor!', 'none')), ev(1.6, 'x2', 'expr', { e: 'surprised' }), pr(2.0, 'exclaim', -1.0, 2.2, 0.8, 1.6)]),
  S(113.5, 119.5, 'living_room', ['pov', 'twoshot'], [P('elif', 0.0, 1.2, 'surprised', { sit: true })], [ev(0, 'elif', 'phone', ph('Beyin fiziksel acı gibi yanar', 'none')), ev(3.0, 'elif', 'phone_off'), pr(3.2, 'fire', 0.0, 2.0, 1.2, 2.4), ev(3.4, 'elif', 'chest')]),
  S(119.5, 124.4, 'lecture', ['wide', 'left'], [P('williams', -1.8, 0.8, 'smile'), P('arkadas', 2.2, 0.8)], [ev(0.2, 'williams', 'point', { dir: 1 }), pr(0.8, 'paper', -1.8, 2.2, 0.8, 2.6), ev(2.4, 'arkadas', 'nod')]),
  S(124.4, 129.6, 'lab', ['wide', 'right'], [P('ogr1', -0.8, 1.0, 'worried', { sit: true }), P('ogr2', 2.0, 0.8, 'focused')], [ev(0.5, 'ogr2', 'point', { dir: -1 }), pr(1.0, 'paper', 2.0, 2.2, 0.8, 2.2), ev(2.4, 'ogr1', 'sweat'), ev(3.4, 'ogr2', 'nod')]),
  S(129.6, 135.4, 'hospital', ['close', 'low'], [P('ogr1', 0.0, 1.2, 'worried', { sit: true })], [pr(0.3, 'brain', 0.0, 2.2, 1.2, 4.6), pr(1.2, 'fire', 0.6, 2.0, 1.2, 3.6), ev(2.0, 'ogr1', 'head'), ev(3.4, 'ogr1', 'sweat')]),
  S(135.4, 138.9, 'rooftop', ['close'], [P('mascot', 0.0, 1.0, 'focused')], [ev(0.2, 'mascot', 'shrug'), pr(1.0, 'qmark', 0.5, 2.3, 1.0, 1.6), ev(1.8, 'mascot', 'point', { dir: 1 })]),
  S(138.9, 143.1, 'classroom', ['wide', 'left'], [P('williams', -2.0, 0.8, 'angry'), P('ogr2', 1.8, 0.8)], [ev(0.2, 'williams', 'shake'), pr(0.6, 'brain', 0.0, 2.2, 0.8, 3.0), pr(1.4, 'qmark', 0.6, 2.4, 0.8, 1.6), ev(2.0, 'ogr2', 'shrug')]),
  S(143.1, 146.2, 'office', ['wide', 'close'], [P('x3', 0.0, 1.0, 'surprised'), P('x4', -2.4, 0.4)], [pr(0.0, 'bell', 0.0, 2.6, 1.0, 2.6), pr(0.3, 'exclaim', 0.6, 2.2, 1.0, 1.4), ev(0.4, 'x3', 'jump'), ev(1.2, 'x4', 'jump')]),
  S(146.2, 150.2, 'library', ['wide', 'right'], [P('arkadas', -1.0, 0.8, 'focused'), P('williams', 2.4, 0.8)], [pr(0.3, 'paper', -2.0, 0.6, 0.8, 3.4), pr(1.0, 'paper', -1.0, 0.9, 0.8, 2.6), pr(1.6, 'paper', 0.0, 0.6, 0.8, 2.0), ev(1.0, 'arkadas', 'shake'), ev(2.4, 'williams', 'nod')]),
  S(150.2, 154.8, 'meeting', ['close', 'left'], [P('ogr2', 0.0, 1.0, 'focused')], [ev(0.3, 'ogr2', 'point', { dir: 1 }), pr(0.8, 'heart', -1.0, 2.2, 1.0, 3.0), ev(2.0, 'ogr2', 'shake'), ev(3.0, 'ogr2', 'shrug')]),
  S(154.8, 160.3, 'station', ['wide', 'twoshot'], [P('mascot', 0.0, 1.0, 'smile')], [ev(0.4, 'mascot', 'point', { dir: -1 }), pr(0.8, 'heart', -2.2, 2.0, 1.0, 4.0), ev(2.0, 'mascot', 'point', { dir: 1 }), pr(2.2, 'fire', 2.2, 2.0, 1.0, 3.0)]),
  S(160.3, 164.7, 'kitchen', ['wide', 'close'], [P('x1', 0.4, 1.0, 'surprised')], [ev(0.2, 'x1', 'jump'), pr(0.3, 'toast', 0.4, 1.6, 1.0, 3.0), pr(0.8, 'smoke', 0.6, 0.9, 1.0, 3.4), pr(1.4, 'bell', 1.4, 2.6, 1.0, 2.6), ev(2.4, 'x1', 'wave')]),
  S(164.7, 168.7, 'bakery', ['right', 'close'], [P('x1', 0.4, 1.0, 'smile')], [pr(0.0, 'toast', 0.4, 1.6, 1.0, 3.2), pr(0.2, 'smoke', 0.6, 0.9, 1.0, 3.4), ev(1.0, 'x1', 'shrug'), ev(2.4, 'x1', 'laugh')]),
  S(168.7, 172.5, 'lab', ['close', 'low'], [P('mascot', -0.6, 1.0, 'focused')], [pr(0.2, 'brain', 0.8, 2.2, 1.0, 3.0), pr(0.8, 'bell', 0.8, 2.8, 1.0, 2.4), ev(1.6, 'mascot', 'shrug')]),
  S(172.5, 177.0, 'balcony', ['pov', 'close'], [P('elif', 0.0, 1.2, 'worried', { sit: true })], [ev(0, 'elif', 'phone', ph('Görüldü', 'blue', { time: '23:47' })), ev(2.2, 'elif', 'phone_off'), pr(2.4, 'qmark', 0.0, 2.2, 1.2, 1.8), ev(2.6, 'elif', 'head')]),
];

export const SHOTS_CH4 = [
  S(177.0, 180.5, 'cafe', ['wide', 'close'], [P('can', 0.0, 1.0, 'smile', { sit: true })], [ev(0, 'can', 'phone', ph('Gördün mü?', 'blue')), ev(1.2, 'can', 'expr', { e: 'smile' }), ev(1.8, 'can', 'shrug'), pr(2.0, 'qmark', 0.0, 2.1, 1.0, 1.2)]),
  S(180.5, 184.0, 'office', ['wide', 'pov'], [P('elif', -0.2, 1.2, 'focused', { sit: true }), P('x5', -3.0, 0.4)], [ev(0, 'elif', 'phone', ph('Cevap?', 'blue')), pr(0.6, 'exclaim', -0.2, 2.2, 1.2, 1.0)]),
  S(184.0, 187.3, 'office', ['wide', 'right'], [P('elif', -0.2, 1.2, 'surprised', { sit: true }), P('patron', 3.6, 0.0, 'angry')], [ev(0, 'patron', 'walk', { x: 1.0, z: 0.6, dur: 1.6 }), ev(1.2, 'elif', 'phone_off'), ev(1.6, 'elif', 'sweat'), ev(2.4, 'patron', 'point', { dir: -1 })]),
  S(187.3, 190.0, 'bedroom', ['pov'], [P('x2', 0.0, 1.2, 'worried', { sit: true })], [ev(0, 'x2', 'phone', ph('Cevap?', 'blue'))]),
  S(190.0, 196.0, 'classroom', ['wide', 'left'], [P('arkadas', -1.2, 0.8, 'focused'), P('williams', 2.4, 0.8)], [ev(0.3, 'arkadas', 'point', { dir: 1 }), pr(1.0, 'paper', -1.2, 2.2, 0.8, 3.0), ev(3.0, 'williams', 'nod'), ev(4.4, 'arkadas', 'nod')]),
  S(196.0, 199.3, 'elevator', ['wide', 'close'], [P('elif', 0.0, 1.0, 'focused', { sit: true })], [ev(0, 'elif', 'phone', ph('Cevap?', 'blue')), ev(0.8, 'elif', 'phone_off'), pr(1.0, 'clock', 0.0, 2.6, 1.0, 1.8), ev(1.6, 'elif', 'nod')]),
  S(199.3, 202.9, 'balcony', ['low', 'close'], [P('x2', 0.0, 1.2, 'sad', { sit: true })], [ev(0, 'x2', 'phone', ph('Görüldü', 'blue')), ev(1.2, 'x2', 'chest'), pr(1.4, 'heart', 0.0, 1.7, 1.2, 1.8), ev(2.4, 'x2', 'sweat')]),
  S(202.9, 207.8, 'restaurant', ['wide', 'twoshot'], [P('elif', -0.4, 1.0, 'neutral', { sit: true }), P('patron', 2.2, 0.6, 'angry'), P('x5', -3.2, 0.0)], [ev(0.4, 'patron', 'point', { dir: -1 }), ev(1.6, 'elif', 'nod'), pr(2.2, 'qmark', 3.0, 2.4, 0.6, 1.6), ev(3.0, 'x5', 'shrug')]),
  S(207.8, 210.5, 'rooftop', ['close'], [P('mascot', 0.0, 1.0, 'focused')], [pr(0.1, 'clock', 0.6, 2.3, 1.0, 2.2), pr(1.0, 'qmark', -0.6, 2.3, 1.0, 1.4), ev(1.2, 'mascot', 'shrug')]),
  S(210.5, 215.0, 'library', ['wide', 'right'], [P('arkadas', -1.0, 0.8, 'smile'), P('williams', 2.4, 0.8, 'neutral')], [ev(0.3, 'arkadas', 'point', { dir: 1 }), pr(0.8, 'paper', -1.0, 2.2, 0.8, 3.0), ev(2.4, 'williams', 'nod')]),
  S(215.0, 219.5, 'airport', ['wide', 'low'], [P('x5', -0.4, 1.0, 'surprised', { sit: true }), P('x6', 2.6, 0.4)], [ev(0, 'x5', 'phone', ph('Acil, hemen yaz!', 'blue')), pr(0.4, 'exclaim', -0.4, 2.2, 1.0, 1.4), pr(1.2, 'clock', -0.4, 2.6, 1.0, 2.0), ev(2.0, 'x6', 'shrug')]),
  S(219.5, 224.0, 'station', ['wide', 'left'], [P('x3', -1.2, 0.6, 'worried', { sit: true }), P('x7', 2.0, 0.2, 'neutral', { sit: true })], [ev(0, 'x3', 'phone', ph('Ne zaman yazar?', 'blue')), pr(0.6, 'clock', -1.2, 2.5, 0.6, 2.0), ev(1.6, 'x3', 'sweat'), ev(2.6, 'x7', 'laugh')]),
  S(224.0, 229.9, 'kitchen', ['wide', 'right'], [P('x2', -0.8, 1.2, 'smile', { sit: true }), P('mascot', 2.2, 1.0, 'smile')], [ev(0.4, 'x2', 'shrug'), pr(1.0, 'bell', -0.8, 2.3, 1.2, 1.6), ev(2.0, 'x2', 'laugh'), ev(3.0, 'mascot', 'point', { dir: -1 }), ev(4.4, 'mascot', 'nod')]),
  S(229.9, 233.6, 'living_room', ['close'], [P('mascot', 0.0, 1.0, 'focused')], [ev(0.2, 'mascot', 'point', { dir: 1 }), pr(1.0, 'qmark', 0.6, 2.3, 1.0, 1.6)]),
];

export const SHOTS_CH5 = [
  S(233.6, 237.6, 'living_room', ['wide', 'close'], [P('elif', 0.0, 1.2, 'worried', { sit: true }), P('anne', -2.6, 0.4)], [ev(0, 'elif', 'phone', ph('Bu hafta toplanıyor muyuz?', 'grey')), ev(1.6, 'elif', 'sweat'), pr(2.0, 'qmark', 0.0, 2.2, 1.2, 1.4)]),
  S(237.6, 240.6, 'living_room', ['pov'], [P('elif', 0.0, 1.2, 'focused', { sit: true })], [ev(0, 'elif', 'phone', { msg: 'Bu hafta toplanıyor muyuz?', typing: false, ticks: 'grey' }), ev(1.6, 'elif', 'phone', ph('Bu hafta toplanıyor muyuz?', 'blue'))]),
  S(240.6, 243.4, 'kitchen', ['wide', 'left'], [P('anne', -3.0, 0.8, 'neutral'), P('x1', -1.5, 0.4), P('x2', 0.0, 0.9), P('x3', 1.5, 0.3), P('x4', 3.0, 0.8)], [ev(0.2, 'anne', 'phone', ph('', 'blue')), ev(0.4, 'x1', 'phone', ph('', 'blue')), ev(0.6, 'x2', 'phone', ph('', 'blue')), ev(0.8, 'x3', 'phone', ph('', 'blue')), ev(1.0, 'x4', 'phone', ph('', 'blue')), pr(1.6, 'qmark', 0.0, 2.3, 0.9, 1.2)]),
  S(243.4, 248.1, 'bedroom', ['pov', 'close'], [P('elif', 0.0, 1.2, 'sad', { sit: true })], [ev(0, 'elif', 'phone', ph('tamam', 'blue')), ev(3.0, 'elif', 'phone_off'), ev(3.2, 'elif', 'chest'), pr(3.4, 'heart', 0.0, 1.7, 1.2, 1.2)]),
  S(248.1, 252.8, 'cafe', ['wide', 'twoshot'], [P('elif', -1.4, 0.8, 'smile', { sit: true }), P('anne', 1.4, 0.8, 'smile', { sit: true })], [ev(0.4, 'anne', 'nod'), ev(1.2, 'elif', 'laugh'), ev(2.4, 'anne', 'laugh'), ev(3.2, 'elif', 'nod'), pr(1.6, 'heart', 0.0, 2.2, 0.8, 1.8)]),
  S(253.2, 259.5, 'station', ['pov', 'close'], [P('elif', 0.0, 1.2, 'neutral', { sit: true })], [ev(0, 'elif', 'phone', ph('', 'blue', { time: '21:14' })), ev(3.4, 'elif', 'phone_off'), ev(3.6, 'elif', 'expr', { e: 'sad' }), ev(4.4, 'elif', 'sweat')]),
  S(259.5, 266.5, 'lecture', ['wide', 'left'], [P('arkadas', -1.4, 0.8, 'focused'), P('williams', 2.4, 0.8)], [ev(0.3, 'arkadas', 'point', { dir: 1 }), pr(1.0, 'paper', -1.4, 2.2, 0.8, 4.0), pr(2.4, 'clock', 0.4, 2.6, 0.8, 3.0), ev(4.6, 'williams', 'nod')]),
  S(266.5, 273.2, 'hospital', ['over', 'pov'], [P('x5', -1.0, 0.8, 'worried', { sit: true })], [ev(0, 'x5', 'phone', ph('Gördün mü?', 'none')), ev(2.4, 'x5', 'phone_off'), ev(2.8, 'x5', 'sweat'), ev(3.8, 'x5', 'head')]),
  S(273.2, 277.5, 'lab', ['wide', 'right'], [P('ogr1', -1.2, 1.0, 'smile'), P('bot1', 0.4, -0.8), P('bot2', 3.0, 0.2)], [ev(0.2, 'ogr1', 'wave'), ev(1.0, 'ogr1', 'clap'), ev(2.0, 'ogr1', 'jump'), ev(3.0, 'bot1', 'throw', { to: 'bot2', dur: 0.8 })]),
  S(277.5, 281.9, 'classroom', ['close', 'low'], [P('ogr1', 0.0, 1.2, 'smile')], [ev(0.4, 'ogr1', 'nod'), ev(1.0, 'ogr1', 'clap'), pr(1.4, 'coins', 0.8, 2.2, 1.2, 2.0), ev(2.6, 'ogr1', 'expr', { e: 'worried' }), ev(3.4, 'ogr1', 'sweat')]),
  S(281.9, 286.2, 'balcony', ['close', 'low'], [P('elif', 0.0, 1.2, 'worried', { sit: true })], [pr(0.2, 'qmark', -0.8, 2.2, 1.2, 1.6), pr(1.0, 'exclaim', 0.0, 2.4, 1.2, 1.6), pr(1.8, 'fire', 0.8, 2.2, 1.2, 1.8), ev(1.4, 'elif', 'sweat'), ev(2.8, 'elif', 'head')]),
  S(286.2, 289.67, 'rooftop', ['close'], [P('mascot', 0.0, 1.0, 'focused')], [ev(0.2, 'mascot', 'shrug'), pr(1.0, 'qmark', 0.6, 2.3, 1.0, 1.6), ev(2.0, 'mascot', 'point', { dir: 1 })]),
];

export const SHOTS_CH6 = [
  S(289.67, 293.3, 'park', ['wide', 'close'], [P('elif', 0.0, 1.0, 'worried')], [ev(0, 'elif', 'phone', ph('Cevap yok', 'blue')), ev(1.6, 'elif', 'phone_off'), ev(2.0, 'elif', 'expr', { e: 'smile' }), ev(2.4, 'elif', 'nod')]),
  S(293.3, 296.8, 'lab', ['close', 'twoshot'], [P('mascot', 0.0, 1.0, 'smile')], [ev(0.3, 'mascot', 'clap'), ev(1.6, 'mascot', 'nod'), pr(1.4, 'heart', 0.8, 2.3, 1.0, 1.6)]),
  S(296.8, 298.6, 'library', ['close'], [P('mascot', 0.0, 1.0, 'angry')], [ev(0.1, 'mascot', 'shake'), pr(0.3, 'exclaim', 0.6, 2.3, 1.0, 1.2)]),
  S(298.6, 303.0, 'bedroom', ['pov', 'over'], [P('elif', -1.0, 0.8, 'worried', { sit: true })], [ev(0, 'elif', 'phone', ph('son görülme 02:10', 'blue')), ev(1.6, 'elif', 'phone_off'), ev(2.4, 'elif', 'phone', ph('son görülme 02:10', 'blue')), pr(0.6, 'clock', -1.0, 2.7, 0.8, 3.4)]),
  S(303.0, 307.4, 'living_room', ['close', 'right'], [P('elif', 0.0, 1.2, 'angry', { sit: true })], [ev(0.3, 'elif', 'shake'), pr(0.6, 'exclaim', 0.0, 2.3, 1.2, 1.6), ev(2.0, 'elif', 'expr', { e: 'sad' }), ev(3.0, 'elif', 'head')]),
  S(307.4, 313.7, 'office', ['wide', 'left'], [P('can', -0.4, 1.0, 'worried', { sit: true }), P('patron', 3.0, 0.4, 'angry')], [ev(0, 'can', 'phone', ph('Cevap?', 'blue')), ev(1.0, 'can', 'phone_off'), pr(1.2, 'paper', -2.0, 2.0, 0.4, 4.4), pr(2.0, 'paper', 1.4, 2.2, 0.4, 3.6), ev(2.4, 'patron', 'point', { dir: -1 }), pr(3.4, 'clock', 0.0, 2.7, 0.4, 2.4), ev(4.0, 'can', 'sweat')]),
  S(313.7, 315.3, 'rooftop', ['close'], [P('mascot', 0.0, 1.0, 'smile')], [ev(0.2, 'mascot', 'nod'), pr(0.5, 'qmark', 0.6, 2.3, 1.0, 1.0)]),
  S(315.3, 319.8, 'balcony', ['close', 'low'], [P('elif', 0.0, 1.2, 'worried', { sit: true })], [ev(0.2, 'elif', 'chest'), pr(0.4, 'heart', 0.0, 1.7, 1.2, 2.0), ev(2.0, 'elif', 'head'), ev(3.0, 'elif', 'expr', { e: 'focused' })]),
  S(319.8, 324.5, 'gym', ['twoshot', 'close'], [P('elif', 0.0, 1.2, 'focused', { sit: true })], [pr(0.4, 'qmark', -0.8, 2.2, 1.2, 1.8), pr(1.6, 'bell', 0.8, 2.3, 1.2, 2.0), ev(1.4, 'elif', 'head'), ev(3.0, 'elif', 'shrug'), ev(4.0, 'elif', 'nod')]),
  S(324.5, 327.5, 'cafe', ['pov', 'wide'], [P('x2', -0.4, 0.8, 'smile', { sit: true })], [ev(0, 'x2', 'phone', { msg: 'Gördüm, akşam yazacağım', typing: false, ticks: 'none' }), ev(2.0, 'x2', 'phone', ph('Gördüm, akşam yazacağım', 'blue'))]),
  S(327.5, 331.4, 'bakery', ['close', 'wide'], [P('elif', 0.0, 1.2, 'smile', { sit: true })], [ev(0, 'elif', 'phone', ph('Gördüm, akşam yazacağım', 'blue')), ev(1.4, 'elif', 'expr', { e: 'smile' }), ev(2.0, 'elif', 'nod'), pr(1.8, 'heart', 0.0, 1.9, 1.2, 1.6)]),
  S(331.4, 337.1, 'ferry', ['wide', 'left'], [P('elif', 1.6, 0.6, 'smile', { sit: true })], [ev(0.6, 'elif', 'laugh'), pr(1.0, 'heart', 1.6, 2.1, 0.6, 2.6), ev(3.4, 'elif', 'nod'), ev(4.4, 'elif', 'wave')]),
  S(337.1, 341.4, 'classroom', ['close', 'right'], [P('mascot', 0.0, 1.0, 'smile')], [ev(0.4, 'mascot', 'point', { dir: 1 }), pr(1.4, 'qmark', 0.7, 2.3, 1.0, 1.4), ev(2.4, 'mascot', 'nod')]),
];

export const SHOTS_CH7 = [
  S(341.4, 346.4, 'rooftop', ['close', 'twoshot'], [P('mascot', 0.0, 1.0, 'smile')], [pr(0.4, 'heart', -1.2, 2.2, 1.0, 3.6), pr(1.4, 'bell', 1.2, 2.3, 1.0, 3.4), ev(1.0, 'mascot', 'point', { dir: -1 }), ev(3.0, 'mascot', 'point', { dir: 1 })]),
  S(346.4, 353.3, 'bus_inside', ['wide', 'pov'], [P('elif', 0.2, 1.0, 'worried')], [ev(0, 'elif', 'phone', ph('Toplantıyı erteleyelim mi?', 'blue')), ev(2.4, 'elif', 'phone_off'), pr(2.6, 'qmark', 0.2, 2.3, 1.0, 1.6), ev(3.0, 'elif', 'sweat'), ev(4.4, 'elif', 'head')]),
  S(353.3, 357.5, 'library', ['wide', 'close'], [P('mascot', 0.0, 1.0, 'focused')], [pr(0.2, 'heart', -2.4, 2.0, 1.0, 3.8), pr(0.2, 'bell', 2.4, 2.0, 1.0, 3.8), ev(1.0, 'mascot', 'point', { dir: -1 }), ev(2.4, 'mascot', 'point', { dir: 1 })]),
  S(357.5, 361.5, 'living_room', ['close', 'low'], [P('elif', 0.0, 1.2, 'sad', { sit: true })], [ev(0.2, 'elif', 'chest'), pr(0.4, 'heart', 0.0, 1.7, 1.2, 3.4), ev(2.0, 'elif', 'head')]),
  S(361.5, 365.9, 'hospital', ['wide', 'right'], [P('elif', 0.0, 1.2, 'worried', { sit: true })], [pr(0.2, 'brain', 0.0, 2.3, 1.2, 3.8), pr(1.0, 'bell', 0.8, 2.6, 1.2, 3.0), ev(1.6, 'elif', 'sweat'), ev(3.0, 'elif', 'shake')]),
  S(365.9, 370.2, 'bedroom', ['over', 'close'], [P('elif', -1.0, 0.8, 'worried', { sit: true })], [ev(0, 'elif', 'phone', ph('Dışlandım!', 'blue')), pr(0.6, 'exclaim', -1.0, 2.2, 0.8, 1.4), pr(1.4, 'fire', -0.2, 2.1, 0.8, 2.4), ev(2.0, 'elif', 'sweat'), ev(3.0, 'elif', 'head')]),
  S(370.2, 375.3, 'classroom', ['close', 'twoshot'], [P('mascot', -0.6, 1.0, 'focused'), P('elif', 1.8, 1.0, 'worried')], [pr(0.4, 'bell', 1.8, 2.4, 1.0, 3.2), ev(0.8, 'mascot', 'point', { dir: 1 }), ev(2.2, 'elif', 'shrug'), ev(3.4, 'elif', 'nod')]),
  S(375.3, 380.9, 'meeting', ['close', 'low'], [P('mascot', 0.0, 1.0, 'smile')], [pr(0.4, 'heart', -1.0, 2.2, 1.0, 2.6), pr(2.0, 'paper', 1.0, 2.2, 1.0, 3.2), ev(1.2, 'mascot', 'nod'), ev(3.0, 'mascot', 'shrug')]),
  S(380.9, 387.5, 'cafe', ['wide', 'close'], [P('elif', 0.0, 1.0, 'worried', { sit: true })], [ev(0, 'elif', 'phone', ph('Cevap yok', 'blue')), ev(2.2, 'elif', 'phone_off'), ev(2.6, 'elif', 'chest'), ev(3.4, 'elif', 'expr', { e: 'smile' }), ev(4.4, 'elif', 'nod')]),
  S(387.5, 391.7, 'kitchen', ['wide', 'close'], [P('elif', 0.4, 1.0, 'smile')], [pr(0.0, 'toast', 0.4, 1.6, 1.0, 3.6), pr(0.2, 'smoke', 0.6, 0.9, 1.0, 3.6), pr(0.6, 'bell', 1.4, 2.6, 1.0, 3.0), ev(1.0, 'elif', 'shrug'), ev(2.2, 'elif', 'laugh')]),
  S(391.7, 398.66, 'ferry', ['close', 'wide'], [P('mascot', 0.0, 1.0, 'smile')], [pr(0.4, 'heart', -1.2, 2.2, 1.0, 3.6), pr(1.2, 'bell', 1.2, 2.3, 1.0, 3.6), ev(2.0, 'mascot', 'nod'), ev(4.6, 'mascot', 'wave')]),
];
