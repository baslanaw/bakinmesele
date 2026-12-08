// board_ch1.js — Bölüm 1, elle yazılmış ayrıntılı çekim listesi (v2). Zamanlar saniye (mutlak).
const P = (id, x, z, e = 'neutral', o = {}) => ({ id, x, z, e, ...o });
const ev = (t, who, act, o = {}) => ({ t, who, act, ...o });
const pr = (t, name, x, y, z, dur, o = {}) => ({ t, act: 'prop', name, x, y, z, dur, ...o });

export const SHOTS_CH1 = [
  // "Görüldü yemek neden bu kadar acıtır?" — durakta tek başına Elif, göğsünü tutuyor
  { a: 0, b: 2.7, loc: 'street', cams: ['wide', 'close'],
    cast: [P('elif', -3.6, 1.0, 'worried'), P('x1', 4.2, 0.2, 'neutral')],
    events: [ev(0, 'elif', 'walk', { x: -0.2, z: 1.0, dur: 1.8 }), ev(0.2, 'x1', 'walk', { x: 1.4, z: 0.1, dur: 2.5 }), ev(1.7, 'elif', 'chest'), pr(1.8, 'heart', -0.2, 1.7, 1.0, 1.0)] },
  // "Sabah otobüste önemli bir mesaj attın."
  { a: 2.7, b: 4.2, loc: 'bus_inside', cams: ['left'],
    cast: [P('elif', 0.2, 1.0, 'focused'), P('x1', -3.4, -0.5, 'neutral', { sit: true })],
    events: [ev(0, 'elif', 'phone', { msg: '', typing: true, ticks: 'none' })] },
  { a: 4.2, b: 5.2, loc: 'bus_inside', cams: ['pov'],
    cast: [P('elif', 0.2, 1.0, 'focused')],
    events: [ev(0, 'elif', 'phone', { msg: 'Toplantıyı erteleyelim mi?', typing: false, ticks: 'grey' })] },
  // "İki dakika sonra ekranda iki mavi tik belirdi."
  { a: 5.2, b: 7.6, loc: 'bus_inside', cams: ['pov', 'close'],
    cast: [P('elif', 0.2, 1.0, 'smile')],
    events: [ev(0, 'elif', 'phone', { msg: 'Toplantıyı erteleyelim mi?', ticks: 'grey' }), ev(1.0, 'elif', 'phone', { ticks: 'blue' }), ev(1.5, 'elif', 'expr', { e: 'surprised' }), pr(1.6, 'exclaim', 0.45, 2.15, 1.0, 1.0)] },
  // "Ama cevap yok;"
  { a: 7.6, b: 9.4, loc: 'office', cams: ['low'],
    cast: [P('elif', 0.2, 1.0, 'worried')],
    events: [ev(0, 'elif', 'phone_off'), ev(0.2, 'elif', 'sweat'), pr(0.3, 'clock', 0.2, 2.7, 0.4, 1.6)] },
  // "beş dakikada bir ekranı açıp duruyorsun."
  { a: 9.4, b: 11.6, loc: 'elevator', cams: ['pov', 'right'],
    cast: [P('elif', 0.2, 1.0, 'worried')],
    events: [ev(0, 'elif', 'phone', { msg: 'Toplantıyı erteleyelim mi?', ticks: 'blue' }), ev(0.9, 'elif', 'phone_off'), ev(1.2, 'elif', 'phone', { msg: 'Toplantıyı erteleyelim mi?', ticks: 'blue' }), ev(1.9, 'elif', 'head')] },
  // "Üstelik bunu yaşayan tek kişi sen değilsin." — kafede iki yabancı da aynı şeyi yapıyor
  { a: 11.6, b: 14.0, loc: 'cafe', cams: ['left', 'right'],
    cast: [P('x1', -1.6, 0.5, 'worried', { sit: true }), P('x2', 1.8, 0.3, 'worried', { sit: true })],
    events: [ev(0, 'x1', 'phone', { msg: 'Gördün mü?', ticks: 'blue' }), ev(0.5, 'x2', 'phone', { msg: 'Cevap?', ticks: 'blue' }), ev(1.0, 'x1', 'sweat'), ev(1.4, 'x2', 'head'), pr(1.0, 'qmark', -1.6, 2.1, 0.5, 1.2), pr(1.6, 'qmark', 1.8, 2.1, 0.3, 1.0)] },
  // "TÜİK ... yüzde doksanı WhatsApp kullanıyor" — kalabalık sokak, herkes telefonda
  { a: 14.0, b: 18.0, loc: 'airport', cams: ['wide', 'low'],
    cast: [P('x1', -4.2, 0.8, 'neutral'), P('x2', -2.4, 0.3, 'neutral'), P('x3', -0.6, 1.0, 'neutral'), P('x4', 1.4, 0.2, 'neutral'), P('x5', 3.2, 0.9, 'neutral')],
    events: [ev(0.3, 'x1', 'phone', { ticks: 'blue' }), ev(0.5, 'x2', 'phone', { ticks: 'blue' }), ev(0.7, 'x3', 'phone', { ticks: 'blue' }), ev(0.9, 'x4', 'phone', { ticks: 'blue' }), ev(1.1, 'x5', 'phone', { ticks: 'blue' }), ev(0.3, 'x1', 'walk', { x: -1.6, z: 0.8, dur: 3.5 }), ev(0.3, 'x5', 'walk', { x: 1.4, z: 0.9, dur: 3.5 })] },
  // "yani milyonlarca insan her gün aynı küçük mavi işarete bakıp bekliyor" — bir yabancının gözünden
  { a: 18.0, b: 20.8, loc: 'park', cams: ['pov'],
    cast: [P('x4', 0.2, 1.0, 'worried')],
    events: [ev(0, 'x4', 'phone', { msg: 'Müsait misin?', ticks: 'grey' }), ev(1.4, 'x4', 'phone', { ticks: 'blue' })] },
  { a: 20.8, b: 24.0, loc: 'bedroom', cams: ['over', 'close'],
    cast: [P('x6', -1.0, 0.8, 'worried', { sit: true })],
    events: [ev(0, 'x6', 'phone', { msg: 'Uyudun mu?', ticks: 'blue', time: '02:10' }), ev(1.5, 'x6', 'sweat'), pr(1.0, 'clock', -1.0, 2.7, 0.8, 2.5)] },
  // "O küçücük simge belirdiğinde ..."
  { a: 24.0, b: 27.6, loc: 'living_room', cams: ['pov', 'twoshot'],
    cast: [P('elif', 0.0, 1.2, 'worried', { sit: true })],
    events: [ev(0, 'elif', 'phone', { msg: 'Görüldü', ticks: 'blue', time: '23:47' }), ev(2.0, 'elif', 'phone_off')] },
  // "...göğsünün ortasına oturan sıkışma hissi nereden geliyor?"
  { a: 27.6, b: 30.6, loc: 'balcony', cams: ['close'],
    cast: [P('elif', 0.0, 1.2, 'worried', { sit: true })],
    events: [ev(0, 'elif', 'chest'), pr(0.1, 'heart', 0.0, 1.6, 1.4, 2.6), ev(1.6, 'elif', 'sweat')] },
  // "Tek bir sorunun peşine düşüyoruz:" — maskot anlatıyor
  { a: 30.6, b: 34.0, loc: 'rooftop', cams: ['close', 'left'],
    cast: [P('mascot', 0.0, 1.0, 'smile')],
    events: [ev(0.3, 'mascot', 'point', { dir: 1 }), pr(1.2, 'qmark', 0.6, 2.3, 1.0, 1.6)] },
  // "...acı gerçek mi, yoksa beynin yanlış alarmı mı?"
  { a: 34.0, b: 38.2, loc: 'library', cams: ['twoshot', 'close'],
    cast: [P('mascot', -1.0, 1.0, 'focused'), P('elif', 1.6, 1.0, 'worried')],
    events: [ev(0.2, 'mascot', 'shrug'), pr(0.8, 'heart', 1.6, 2.2, 1.0, 1.6), pr(2.4, 'bell', 1.6, 2.2, 1.0, 1.6), ev(2.6, 'elif', 'shake')] },
  // "Rakamlar ... içimizde kopan fırtına hiç sıradan değil."
  { a: 38.2, b: 43.8, loc: 'hospital', cams: ['wide', 'close'],
    cast: [P('elif', 0.0, 1.0, 'worried')],
    events: [ev(0, 'elif', 'phone', { msg: 'Cevap yok', ticks: 'blue' }), ev(1.2, 'elif', 'phone_off'), ev(1.4, 'elif', 'head'), pr(1.6, 'smoke', 0.4, 0.4, 1.0, 3.0), pr(2.4, 'exclaim', 0.0, 2.2, 1.0, 1.4), ev(3.4, 'elif', 'sweat')] },
  // "...sahte bir oyundan bile dışlansan aynı sızıyı hisseder misin?" — Cyberball
  { a: 43.8, b: 49.7, loc: 'lab', cams: ['wide', 'right'],
    cast: [P('ogr1', -2.2, 0.4, 'smile'), P('ogr2', 2.2, 0.4, 'smile'), P('bot1', 0.0, -0.8, 'neutral'), P('elif', 0.4, 1.9, 'worried')],
    events: [ev(0.4, 'ogr1', 'throw', { to: 'ogr2', dur: 0.9 }), ev(1.6, 'ogr2', 'throw', { to: 'bot1', dur: 0.9 }), ev(2.8, 'bot1', 'throw', { to: 'ogr1', dur: 0.9 }), ev(4.0, 'ogr1', 'throw', { to: 'ogr2', dur: 0.9 }), ev(2.4, 'elif', 'expr', { e: 'sad' }), ev(3.2, 'elif', 'head'), pr(4.6, 'qmark', 0.4, 2.2, 1.9, 1.4)] },
];
