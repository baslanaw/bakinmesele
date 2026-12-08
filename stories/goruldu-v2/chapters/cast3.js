// cast3.js — Görüldü v3 oyuncu kadrosu. Cinsiyet senaryodan gelir ve SABİTTİR (rastgele seçilmez):
// kadın rolleri 'dress' gövde + kirpik, bıyık/sakal alanı hiç yazılmaz; erkek rolleri ceket gövde.
// Her rol yalnız kendi sahnesinde görünür; aynı yüz iki farklı kişiyi oynamaz (sen/Zeynep gibi geri dönenler hariç).
const F = (o) => ({ body: 'dress', lashes: true, blush: true, shoe: '#2c2228', hem: '#f6d884', chemise: '#fff8f0', height: 1.6, ...o });
const M = (o) => ({ height: 1.74, ...o });

export const LOOKS = {
  // --- ana karakter (otobüs, yatak odası, durak) ---
  sen: F({ cloth: '#3c7a4e', hairStyle: 'braid', hairColor: '#6b3a1e', earring: '#f4ce66', scarf: '#f2c14a', height: 1.62 }),
  // --- otobüs ---
  ogr: F({ cloth: '#b8467a', hairStyle: 'pigtails', hairColor: '#2a2018', headband: '#ffcb66', height: 1.56 }),
  memur: M({ cloth: '#3d5f9e', hairStyle: 'short', hairColor: '#2a2018', hair: '#2a2018', mustache: '#2a1c18', tie: '#a0483a', glasses: '#2a222c', height: 1.78 }),
  yolcu: M({ cloth: '#7a8c2a', hairStyle: 'curly', hairColor: '#1b1b24', hair: '#1b1b24', headphones: '#343c4e', height: 1.7 }),
  teyze: F({ cloth: '#a0483a', hairStyle: 'bun', hairColor: '#b8b8c0', hat: 'kerchief', hatColor: '#6a4fa0', glasses: '#5a3a3a', height: 1.54 }),
  // --- 2000 Cyberball laboratuvarı ---
  vil: M({ cloth: '#2c6e6a', hairStyle: 'curly', hairColor: '#8a8a92', hair: '#8a8a92', beard: '#6a6a72', beardLen: 0.45, glasses: '#2a222c', overJacket: { col: '#8c5e38', dark: '#5a3a20', lapel: '#a8764a' }, height: 1.76 }),
  cheung: M({ cloth: '#e07a2e', hairStyle: 'short', hairColor: '#1b1b24', hair: '#1b1b24', glasses: '#2a222c', height: 1.7 }),
  choi: F({ cloth: '#6a4fa0', hairStyle: 'long', hairColor: '#1b1b24', glasses: '#2a222c', height: 1.6 }),
  mert: M({ cloth: '#d0a32c', hairStyle: 'short', hairColor: '#6b3a1e', hair: '#6b3a1e', height: 1.72 }),
  // --- 2004 Zadro ---
  zadro: F({ cloth: '#2f7f8c', hairStyle: 'bun', hairColor: '#d9a441', glasses: '#2a222c', height: 1.64 }),
  selin: F({ cloth: '#c4503c', hairStyle: 'long', hairColor: '#a33a2a', earring: '#f4ce66', height: 1.6 }),
  // --- 2006 van Beest ---
  beest: M({ cloth: '#3d5f9e', hairStyle: 'bald', hairColor: '#c97a3c', hair: '#c97a3c', beard: '#c97a3c', beardLen: 0.3, glasses: '#3a2a22', height: 1.84 }),
  kerem: M({ cloth: '#2f7f8c', hairStyle: 'curly', hairColor: '#2a2018', hair: '#2a2018', height: 1.74 }),
  // --- 2003 fMRI ---
  eisen: F({ cloth: '#f4f4f0', hairStyle: 'long', hairColor: '#6b3a1e', glasses: '#2a222c', height: 1.62 }),
  lieber: M({ cloth: '#f4f4f0', hairStyle: 'short', hairColor: '#4a2a3a', hair: '#4a2a3a', beard: '#4a2a3a', beardLen: 0.25, height: 1.78 }),
  efe: M({ cloth: '#8fb8d8', hairStyle: 'short', hairColor: '#1b1b24', hair: '#1b1b24', height: 1.73 }),
  // --- mutfak ---
  adam: M({ cloth: '#b0563a', hairStyle: 'short', hairColor: '#4a2a3a', hair: '#4a2a3a', mustache: '#3a2420', height: 1.76 }),
  // --- açık ofis (KADIN çalışan, ERKEK müdür) ---
  zeynep: F({ cloth: '#6a4fa0', hairStyle: 'bun', hairColor: '#2a2018', earring: '#f4ce66', height: 1.62 }),
  mudur: M({ cloth: '#2b2f45', hairStyle: 'bald', hairColor: '#5a4a3a', hair: '#5a4a3a', mustache: '#2a1c18', tie: '#c4503c', glasses: '#222', height: 1.82, bodyW: 200 }),
  // --- evdeki arkadaş (erkek) ---
  ozan: M({ cloth: '#c4503c', hairStyle: 'curly', hairColor: '#6b3a1e', hair: '#6b3a1e', glasses: '#2a222c', height: 1.72 }),
  // --- saat köşesi / balkon (kadın) ---
  ece: F({ cloth: '#e07a2e', hairStyle: 'pigtails', hairColor: '#2a2018', height: 1.6 }),
  // --- pazar akşamı + kafe (Buse ve ailesi) ---
  buse: F({ cloth: '#2f7f8c', hairStyle: 'long', hairColor: '#d9a441', headband: '#d85a5a', height: 1.6 }),
  abla: F({ cloth: '#b8467a', hairStyle: 'bun', hairColor: '#6b3a1e', earring: '#f4ce66', height: 1.64 }),
  baba: M({ cloth: '#7a5a3a', hairStyle: 'bald', hairColor: '#8a8a92', hair: '#8a8a92', mustache: '#8a8a92', glasses: '#3a2a22', height: 1.75 }),
  // --- kalabalık grup masası ---
  tolga: M({ cloth: '#8a5a9a', hairStyle: 'short', hairColor: '#2a2018', hair: '#2a2018', height: 1.74 }),
  gul: F({ cloth: '#3c7a4e', hairStyle: 'long', hairColor: '#1b1b24', height: 1.58 }),
  arda: M({ cloth: '#e07a2e', hairStyle: 'curly', hairColor: '#a33a2a', hair: '#a33a2a', beard: '#a33a2a', beardLen: 0.3, height: 1.8 }),
  // --- saat köşesi: rahat arkadaş (erkek) ---
  cem: M({ cloth: '#7a8c2a', hairStyle: 'short', hairColor: '#c97a3c', hair: '#c97a3c', beard: '#c97a3c', beardLen: 0.25, height: 1.77 }),
  // --- alışkanlıklar ---
  deniz: M({ cloth: '#3d5f9e', hairStyle: 'curly', hairColor: '#1b1b24', hair: '#1b1b24', headphones: '#343c4e', height: 1.72 }),
};
// cinsiyet tablosu (doğrulama için; kadın rolde bıyık/sakal varsa yükleme anında hata verir)
export const GENDER = { sen: 'f', ogr: 'f', memur: 'm', yolcu: 'm', teyze: 'f', vil: 'm', cheung: 'm', choi: 'f', mert: 'm', zadro: 'f', selin: 'f', beest: 'm', kerem: 'm', eisen: 'f', lieber: 'm', efe: 'm', adam: 'm', zeynep: 'f', mudur: 'm', ozan: 'm', ece: 'f', buse: 'f', abla: 'f', baba: 'm', tolga: 'm', gul: 'f', arda: 'm', deniz: 'm', cem: 'm' };
for (const [k, g] of Object.entries(GENDER)) {
  const L = LOOKS[k]; if (!L) throw new Error('rol yok: ' + k);
  if (g === 'f' && (L.mustache || L.beard || L.body !== 'dress')) throw new Error('kadın rolde erkek görünümü: ' + k);
  if (g === 'm' && L.body === 'dress') throw new Error('erkek rolde elbise: ' + k);
}
