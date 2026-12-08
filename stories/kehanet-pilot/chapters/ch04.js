// ch04.js — Bölüm 4: "Sabah" (sabah telefonlar + gazete yığınları -> Noel arifesi sokak ilahileri + meraklı kalabalık + polis feneri -> Dorothy'nin ayrılışı -> Kanıt Ortada + Maskot sorusu)
// Çekim listesi kelimelere bağlıdır (voice/ch04_words.json, bölüm-yerel saniye):
//  0.00  Ertesi sabah         sabah ev içi geniş-orta: telefonlar çalar, maskot soldan yürüyerek girer
//  5.40  Kehanetten önce      Dorothy ve inançlı adam çevirmeli telefon başında + gazete yığınları
// 10.98  Dünyayı kurtardık    inançlı kadın + adam gazete yığınlarının başında coşkulu
// 15.52  Noel arifesinde      Noel arifesi sokak (evin önü): grup ilahi söyler (farklı eklem hareketleri); 17.6 overhead_wide
// 21.80  Kaldırımda kalabalık 5 farklı meraklı karakter kaldırıma yürüyerek birikir
// 25.22  polis çağrıldı       polis memuru fener + 3B ışık huzmesiyle gelir
// 30.48  Dorothy Martin       Dorothy valizle kaldırımda uzaklaşır ("Chicago'dan ayrıldı" 33.70)
// 37.22  Kanıt ortadaydı      3B infografik pano ("KANIT ORTADA": Saat çaldı, Sel gelmedi, Daire inmedi) + maskot
// 42.96  Peki neden           maskot orta-yakın kameraya soru sorar
import * as THREE from 'three';
import { MASCOT_LOOK, flap, blinkAt } from '/engine/src/toon.js';
import { talkGesture } from '/engine/src/motion.js';
import { CamPath } from '/engine/src/camera.js';
import { charScaleForFormat, camForFormat } from '/engine/src/aspect.js';
import { patternCameraMod } from '/engine/src/pattern_interrupts.js';
import { beam, glow } from '/engine/src/fx.js';
import {
  LOOKS,
  mat,
  disposeToon,
  disposeGroup,
  buildClosedRoom,
  buildLowChair,
  buildTable,
  buildRug,
  addPendantLamp,
  addStreetLamp,
  buildRotaryPhone,
  makeNewspaperTex,
  buildNewspaperStack,
  makePatternTex,
  walkApproach,
  createCharacter,
  shot,
  ramp,
  lerp,
  clamp01,
  win,
  lerpArm,
} from './shared.js';

// 1950'ler sokak meraklı kalabalığı (5 farklı karakter) + polis memuru
const EXTRA_LOOKS = {
  crowdWoman1: {
    body: 'dress',
    cloth: '#c96858',
    clothDark: '#8f4438',
    bodice: '#b5594a',
    chemise: '#f5efe4',
    sleeve: '#c96858',
    hem: '#f4c86a',
    hairStyle: 'bun',
    hairColor: '#4c362c',
    hat: 'beret',
    hatColor: '#3b8a7e',
    lashes: true,
    blush: true,
    earring: '#f4d47c',
    acc: ['scarf'],
    scarf: '#f4c86a',
    shoe: '#2c2538',
    height: 1.60,
    headW: 252,
    headH: 238,
    neutralShadow: true,
  },
  crowdWoman2: {
    body: 'dress',
    cloth: '#547a9e',
    clothDark: '#36526e',
    bodice: '#486a8a',
    chemise: '#f4f0e8',
    sleeve: '#547a9e',
    hem: '#e8b86a',
    hairStyle: 'long',
    hairColor: '#7a5236',
    hat: 'kerchief',
    hatColor: '#d4735a',
    lashes: true,
    blush: true,
    acc: ['bag'],
    bagColor: '#6d4834',
    shoe: '#2a2436',
    height: 1.59,
    headW: 250,
    headH: 236,
    neutralShadow: true,
  },
  crowdMan1: {
    body: 'coat',
    cloth: '#4e6f68',
    clothDark: '#334c46',
    sleeve: '#4e6f68',
    shirt: '#f2f4f6',
    tie: '#c95c48',
    buttons: '#2d3f3a',
    hose: '#323c52',
    hairStyle: 'short',
    hairColor: '#4a382c',
    glasses: '#2c2436',
    acc: ['scarf'],
    scarf: '#d9984a',
    shoe: '#282638',
    height: 1.69,
    headW: 262,
    headH: 246,
    neutralShadow: true,
  },
  crowdMan2: {
    body: 'coat',
    cloth: '#8a6d52',
    clothDark: '#5e4936',
    sleeve: '#8a6d52',
    shirt: '#eef2f5',
    bowtie: '#3b6a7a',
    buttons: '#4a3828',
    hose: '#343e54',
    hairStyle: 'curly',
    hairColor: '#5c4636',
    mustache: '#4a382b',
    shoe: '#2a283a',
    height: 1.66,
    headW: 260,
    headH: 244,
    neutralShadow: true,
  },
  crowdMan3: {
    body: 'coat',
    cloth: '#5a5c7e',
    clothDark: '#3c3e58',
    sleeve: '#5a5c7e',
    shirt: '#f4f2ec',
    tie: '#d49a3a',
    buttons: '#2f3148',
    hose: '#2c344a',
    hairStyle: 'bald',
    hairColor: '#584e4a',
    glasses: '#2b2436',
    acc: ['pouch'],
    pouchColor: '#7a5236',
    shoe: '#282638',
    height: 1.64,
    headW: 258,
    headH: 244,
    neutralShadow: true,
  },
  policeOfficer: {
    body: 'coat',
    cloth: '#2f456e',
    clothDark: '#1f2f4e',
    sleeve: '#2f456e',
    shirt: '#eef3fa',
    tie: '#1e2c4a',
    buttons: '#f0c85a',
    badge: '#f4c85a',
    hose: '#253454',
    hairStyle: 'short',
    hairColor: '#362c28',
    mustache: '#2d2420',
    shoe: '#222638',
    height: 1.72,
    headW: 266,
    headH: 248,
    neutralShadow: true,
  },
};

export const LOOK = {
  dorothy: LOOKS.dorothy,
  believerWoman: LOOKS.believerWoman,
  believerMan: LOOKS.believerMan,
  ...EXTRA_LOOKS,
};

let inst = null;

// Kelime zamanları (voice/ch04_words.json, bölüm-yerel sn)
const W = {
  ertesi: 0.0, telefonlar: 0.74, arayan: 3.18, gruptu: 3.76,
  kehanetten: 5.4, gazeteleri: 8.78, arıyordu: 9.84,
  dunyayi: 10.98, anlatmak: 12.66,
  birkac: 14.6, noel: 15.52, evin: 16.7, ilahiler: 17.86,
  yeni: 19.46, kaldirimda: 21.8, kalabalik: 22.32,
  sonunda: 24.68, polis: 25.22, gelen: 26.94,
  kisa: 29.46, dorothy: 30.48, yasal: 31.7, chicago: 33.7, ayrildi: 34.28,
  ama: 35.0, kanit: 37.22, saat: 39.0, sel: 40.2, daire: 41.7,
  peki: 42.96, yuksek: 45.38,
};

// Sabah pencere dokusu (aydınlık nane-güneş gökyüzü)
function makeMorningWindowTex() {
  const c = document.createElement('canvas');
  c.width = 512; c.height = 512;
  const g = c.getContext('2d');
  const gr = g.createLinearGradient(0, 0, 0, 512);
  gr.addColorStop(0, '#9bd8e6');
  gr.addColorStop(0.55, '#d6f0ea');
  gr.addColorStop(1, '#fff0c8');
  g.fillStyle = gr; g.fillRect(0, 0, 512, 512);
  // Güneş
  g.fillStyle = '#fff5c4'; g.beginPath(); g.arc(375, 118, 52, 0, Math.PI * 2); g.fill();
  // Uzak ev çatıları
  g.fillStyle = '#7398a6';
  g.fillRect(20, 350, 120, 162);
  g.fillRect(160, 325, 140, 187);
  g.fillRect(325, 345, 165, 167);
  // Pencere kayıtları
  g.strokeStyle = '#f4f7f5'; g.lineWidth = 18;
  g.beginPath();
  g.moveTo(256, 0); g.lineTo(256, 512);
  g.moveTo(0, 256); g.lineTo(512, 256);
  g.stroke();
  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.NoColorSpace;
  return tex;
}

// Gece gökyüzü arka duvar dokusu (Noel arifesi: aydınlık okunaklı teal-lacivert, saf siyah yok)
function makeStreetSkyTex() {
  const c = document.createElement('canvas');
  c.width = 1024; c.height = 512;
  const g = c.getContext('2d');
  const gr = g.createLinearGradient(0, 0, 0, 512);
  gr.addColorStop(0, '#2c465c');
  gr.addColorStop(0.55, '#3f6278');
  gr.addColorStop(1, '#587c8c');
  g.fillStyle = gr; g.fillRect(0, 0, 1024, 512);
  // Yıldızlar
  for (let i = 0; i < 36; i++) {
    const sx = (i * 197 + 43) % 980 + 20;
    const sy = (i * 89 + 25) % 240 + 18;
    const sr = 2.5 + (i % 3) * 1.4;
    g.fillStyle = '#fff6cf';
    g.beginPath(); g.arc(sx, sy, sr, 0, Math.PI * 2); g.fill();
  }
  // Hilal ay
  g.fillStyle = '#fff3be'; g.beginPath(); g.arc(820, 105, 44, 0, Math.PI * 2); g.fill();
  g.fillStyle = '#325066'; g.beginPath(); g.arc(838, 94, 38, 0, Math.PI * 2); g.fill();
  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.NoColorSpace;
  return tex;
}

// Sıcak ışıklı ev penceresi (dış cephe)
function makeLitHouseWindowTex() {
  const c = document.createElement('canvas');
  c.width = 256; c.height = 320;
  const g = c.getContext('2d');
  const gr = g.createLinearGradient(0, 0, 0, 320);
  gr.addColorStop(0, '#ffe69e');
  gr.addColorStop(1, '#f0b65a');
  g.fillStyle = gr; g.fillRect(0, 0, 256, 320);
  // İç perde kenarı
  g.fillStyle = '#d4735a';
  g.fillRect(0, 0, 34, 320);
  g.fillRect(222, 0, 34, 320);
  // Çerçeve haçı
  g.strokeStyle = '#f4f7f5'; g.lineWidth = 14;
  g.beginPath();
  g.moveTo(128, 0); g.lineTo(128, 320);
  g.moveTo(0, 160); g.lineTo(256, 160);
  g.stroke();
  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.NoColorSpace;
  return tex;
}

// Müzik notası dokusu (ilahi söylerken yükselen notalar)
function makeNoteTex(col = '#ffe082') {
  const c = document.createElement('canvas');
  c.width = 128; c.height = 128;
  const g = c.getContext('2d');
  g.strokeStyle = '#2a1a2c'; g.fillStyle = col; g.lineWidth = 8; g.lineJoin = 'round';
  g.beginPath(); g.ellipse(42, 92, 20, 14, -0.35, 0, Math.PI * 2); g.fill(); g.stroke();
  g.beginPath(); g.moveTo(58, 86); g.lineTo(58, 26); g.lineTo(100, 18); g.lineTo(100, 74); g.stroke();
  g.beginPath(); g.ellipse(84, 80, 18, 13, -0.35, 0, Math.PI * 2); g.fill(); g.stroke();
  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.NoColorSpace;
  return tex;
}

// 3B "KANIT ORTADA" canlı infografik pano (saat / sel / daire sırayla belirir)
function createEvidenceBoard() {
  const c = document.createElement('canvas');
  c.width = 1024; c.height = 680;
  const g = c.getContext('2d');
  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.NoColorSpace;
  let lastKey = -1;

  function update(stepCount) {
    if (stepCount === lastKey) return;
    lastKey = stepCount;
    g.fillStyle = '#263a4f';
    g.fillRect(0, 0, 1024, 680);
    g.strokeStyle = '#f4c86a'; g.lineWidth = 14;
    g.strokeRect(18, 18, 988, 644);

    // Başlık bandı
    g.fillStyle = '#3b8a7e';
    g.fillRect(36, 36, 952, 112);
    g.fillStyle = '#ffffff';
    g.font = '900 66px "Segoe UI Black", sans-serif';
    g.textAlign = 'center'; g.textBaseline = 'middle';
    g.fillText('KANIT ORTADA', 512, 94);

    const rows = [
      { icon: '✓', iconCol: '#7de2b8', text: 'SAAT ÇALDI', sub: '00:00 GEÇTİ' },
      { icon: '✗', iconCol: '#f28b7d', text: 'SEL GELMEDİ', sub: 'ŞAFAK SAKİNDİ' },
      { icon: '✗', iconCol: '#f28b7d', text: 'DAİRE İNMEDİ', sub: 'ZİYARETÇİ YOKTU' },
    ];
    rows.forEach((r, idx) => {
      const y = 212 + idx * 148;
      const active = idx < stepCount;
      g.fillStyle = active ? '#355068' : '#2c4156';
      g.beginPath(); g.roundRect(56, y, 912, 118, 22); g.fill();
      g.strokeStyle = active ? r.iconCol : '#4a6b78'; g.lineWidth = 6; g.stroke();
      if (active) {
        g.fillStyle = r.iconCol;
        g.beginPath(); g.arc(124, y + 59, 38, 0, Math.PI * 2); g.fill();
        g.fillStyle = '#1f2e3f';
        g.font = '900 54px "Segoe UI Black", sans-serif';
        g.textAlign = 'center';
        g.fillText(r.icon, 124, y + 63);

        g.fillStyle = '#ffffff';
        g.font = '900 56px "Segoe UI Black", sans-serif';
        g.textAlign = 'left';
        g.fillText(r.text, 192, y + 48);
        g.fillStyle = '#f4c86a';
        g.font = '800 32px "Segoe UI Black", sans-serif';
        g.fillText(r.sub, 192, y + 92);
      } else {
        g.fillStyle = '#6c889c';
        g.font = '900 44px "Segoe UI Black", sans-serif';
        g.textAlign = 'left';
        g.fillText('•  •  •', 192, y + 62);
      }
    });
    tex.needsUpdate = true;
  }
  update(0);
  return { tex, update };
}

export function setup(ctx, chMeta) {
  const { scene } = ctx;
  const g = new THREE.Group();
  scene.add(g);

  // Palet: pal_sabah_nane (#3b8a7e, #d4735a, #f4c86a, #f4f7f5, #4a6b78) — saf siyah yok
  // Geniş 360° kapalı çevre (x: -16 .. +16, yüksek tavan h=8.6 böylece overhead_wide asla tavan kesmez)
  buildClosedRoom(g, {
    w: 32, h: 8.6, d: 12.0,
    wall: '#4a6b78', sideWall: '#3e5e6c', floor: '#7c8b96', ceil: '#507282',
  });

  // ------------------------------------------------ BÖLGE A: SABAH EV İÇİ (x: -11.5 .. -1.8)
  // Aydınlık nane arka duvar paneli (duvardan 8 cm önde, coplanar yok)
  const mornWall = new THREE.Mesh(new THREE.BoxGeometry(10.6, 6.2, 0.12), mat('#d9ede8'));
  mornWall.position.set(-6.6, 3.1, -5.82); mornWall.receiveShadow = true; g.add(mornWall);
  // Nane duvar şeridi
  const mornDado = new THREE.Mesh(new THREE.BoxGeometry(10.4, 1.15, 0.06), mat('#3b8a7e'));
  mornDado.position.set(-6.6, 0.62, -5.72); g.add(mornDado);
  const mornTrim = new THREE.Mesh(new THREE.BoxGeometry(10.4, 0.10, 0.07), mat('#f4c86a'));
  mornTrim.position.set(-6.6, 1.24, -5.71); g.add(mornTrim);
  // Ahşap salon zemini (zemin 0.015 m üstünde)
  const mornFloor = new THREE.Mesh(new THREE.PlaneGeometry(10.6, 11.4), mat('#cfa882'));
  mornFloor.rotation.x = -Math.PI / 2; mornFloor.position.set(-6.6, 0.015, 0); mornFloor.receiveShadow = true; g.add(mornFloor);
  buildRug(g, { x: -5.8, z: -1.6, w: 6.4, d: 3.2, col: '#d4735a', edge: '#f4c86a' });

  // Sabah güneş penceresi
  const winF = new THREE.Mesh(new THREE.BoxGeometry(2.6, 2.0, 0.08), mat('#f4f7f5'));
  winF.position.set(-6.0, 2.95, -5.66); g.add(winF);
  const winP = new THREE.Mesh(new THREE.PlaneGeometry(2.35, 1.75), new THREE.MeshBasicMaterial({ map: makeMorningWindowTex() }));
  winP.position.set(-6.0, 2.95, -5.60); g.add(winP);
  addPendantLamp(g, -6.0, 4.35, -1.6, { shadeCol: '#f4c86a', cordLen: 4.2, col: '#ffe8b8', intensity: 5.5 });

  // İki telefon masası + alçak koltuklar (oturan karakterler koltuktan 6 cm önde!)
  const CHAIR_Z = -2.35;
  const SEAT_Z = CHAIR_Z + 0.33 + 0.06; // -1.96
  buildLowChair(g, { x: -7.05, z: CHAIR_Z, seatTop: 0.36, seatCol: '#3b8a7e', frameCol: '#4a6b78' });
  buildLowChair(g, { x: -4.95, z: CHAIR_Z, seatTop: 0.36, seatCol: '#d4735a', frameCol: '#4a6b78' });
  // Masalar karakterlerin yan tarafında (karakterle kesişmez, telefon masada durur!)
  buildTable(g, { x: -7.95, z: -1.65, w: 0.92, h: 0.72, d: 0.62, topCol: '#a8744c', legCol: '#3d5260' });
  buildTable(g, { x: -4.05, z: -1.65, w: 0.92, h: 0.72, d: 0.62, topCol: '#a8744c', legCol: '#3d5260' });
  // Ortada gazete sehpası
  buildTable(g, { x: -6.00, z: -1.25, w: 1.15, h: 0.56, d: 0.68, topCol: '#9a6a46', legCol: '#3d5260' });

  const phoneL = buildRotaryPhone(g, { x: -7.85, y: 0.72, z: -1.62, bodyCol: '#344058', side: 1 });
  const phoneR = buildRotaryPhone(g, { x: -4.15, y: 0.72, z: -1.62, bodyCol: '#344058', side: -1 });

  // Markasız jenerik gazete yığınları
  const newsTex1 = makeNewspaperTex('GAZETE', 'GÜNLÜK BÜLTEN');
  const newsTex2 = makeNewspaperTex('HABERLER', 'ŞEHİR BASINI');
  const stackCenter = buildNewspaperStack(g, { x: -6.25, y: 0.56, z: -1.25, count: 6, tex: newsTex1 });
  const stackCenter2 = buildNewspaperStack(g, { x: -5.72, y: 0.56, z: -1.28, count: 4, tex: newsTex2 });
  const stackFloor = buildNewspaperStack(g, { x: -3.25, y: 0.02, z: -1.55, count: 7, tex: newsTex1 });
  // Telefon çalma dalgaları (0.74 - 3.5 sn arası)
  const ringArcs = [];
  for (const [rx, rz] of [[-7.85, -1.62], [-4.15, -1.62]]) {
    const rm = new THREE.MeshBasicMaterial({ color: '#f4c86a', transparent: true, opacity: 0, depthWrite: false });
    const ring = new THREE.Mesh(new THREE.RingGeometry(0.18, 0.22, 24), rm);
    ring.position.set(rx, 1.04, rz + 0.05);
    ring.layers.set(1);
    ring.visible = false;
    g.add(ring);
    ringArcs.push({ ring, rm, baseX: rx });
  }

  // ------------------------------------------------ BÖLGE B: NOEL ARİFESİ SOKAK & EVİN ÖNÜ (x: -1.2 .. +13)
  // Gökyüzü arka duvarı (oda sınırları içinde)
  const skyPanel = new THREE.Mesh(new THREE.PlaneGeometry(17.5, 8.2), new THREE.MeshBasicMaterial({ map: makeStreetSkyTex() }));
  skyPanel.position.set(6.8, 4.1, -5.85); g.add(skyPanel);

  // Kaldırım + bordür + cadde (zeminin üstünde, coplanar yok)
  const sidewalk = new THREE.Mesh(new THREE.BoxGeometry(17.5, 0.08, 4.6), mat('#adb8c0'));
  sidewalk.position.set(6.8, -0.02, -2.5); sidewalk.receiveShadow = true; g.add(sidewalk);
  const curb = new THREE.Mesh(new THREE.BoxGeometry(17.5, 0.12, 0.18), mat('#92a0aa'));
  curb.position.set(6.8, -0.01, -0.15); g.add(curb);
  const road = new THREE.Mesh(new THREE.PlaneGeometry(17.5, 5.8), mat('#55687a'));
  road.rotation.x = -Math.PI / 2; road.position.set(6.8, 0.005, 2.8); road.receiveShadow = true; g.add(road);

  // 1950'ler Ev Cephesi (terrakotta tuğla + krem çerçeve + nane panjurlar + sıcak ışıklı pencereler)
  const houseX = 4.2;
  const houseBody = new THREE.Mesh(new THREE.BoxGeometry(6.8, 4.6, 1.2), mat('#c97059'));
  houseBody.position.set(houseX, 2.3, -4.9); houseBody.castShadow = true; houseBody.receiveShadow = true; g.add(houseBody);
  // Çatı (üçgen prizma gibi eğimli kalkan)
  const roof = new THREE.Mesh(new THREE.ConeGeometry(4.95, 1.85, 4), mat('#465a6e'));
  roof.rotation.y = Math.PI / 4; roof.position.set(houseX, 5.45, -4.9); g.add(roof);
  // Çatı kar şeridi
  const snowEave = new THREE.Mesh(new THREE.BoxGeometry(7.05, 0.16, 1.38), mat('#eef4f6'));
  snowEave.position.set(houseX, 4.62, -4.88); g.add(snowEave);
  // Veranda basamakları ve kapı
  const door = new THREE.Mesh(new THREE.BoxGeometry(1.05, 2.15, 0.10), mat('#3b8a7e'));
  door.position.set(houseX, 1.22, -4.26); g.add(door);
  const doorFrame = new THREE.Mesh(new THREE.BoxGeometry(1.24, 2.30, 0.06), mat('#f4f7f5'));
  doorFrame.position.set(houseX, 1.24, -4.29); g.add(doorFrame);
  const porch = new THREE.Mesh(new THREE.BoxGeometry(2.8, 0.24, 0.95), mat('#d8dfe4'));
  porch.position.set(houseX, 0.12, -3.88); porch.receiveShadow = true; g.add(porch);
  // İki sıcak ışıklı ev penceresi + nane panjurlar
  const litWinTex = makeLitHouseWindowTex();
  for (const wx of [houseX - 2.05, houseX + 2.05]) {
    const wf = new THREE.Mesh(new THREE.BoxGeometry(1.26, 1.48, 0.08), mat('#f4f7f5'));
    wf.position.set(wx, 2.35, -4.26); g.add(wf);
    const wp = new THREE.Mesh(new THREE.PlaneGeometry(1.08, 1.30), new THREE.MeshBasicMaterial({ map: litWinTex }));
    wp.position.set(wx, 2.35, -4.20); g.add(wp);
    for (const sx of [-0.78, 0.78]) {
      const sh = new THREE.Mesh(new THREE.BoxGeometry(0.28, 1.46, 0.06), mat('#3b8a7e'));
      sh.position.set(wx + sx, 2.35, -4.25); g.add(sh);
    }
  }
  // Komşu kış çalıları / çit
  const fence = new THREE.Mesh(new THREE.BoxGeometry(3.2, 0.95, 0.10), mat('#dce4e8'));
  fence.position.set(-0.6, 0.48, -4.35); g.add(fence);
  for (const bx of [0.4, 8.2, 9.8]) {
    const bush = new THREE.Mesh(new THREE.SphereGeometry(0.46, 12, 10), mat('#3b8a7e'));
    bush.position.set(bx, 0.40, -3.75); bush.scale.set(1.2, 0.85, 0.9); g.add(bush);
    const snowCap = new THREE.Mesh(new THREE.SphereGeometry(0.36, 10, 8), mat('#eef5f7'));
    snowCap.position.set(bx, 0.62, -3.72); snowCap.scale.set(1.1, 0.42, 0.85); g.add(snowCap);
  }

  // Sokak lambaları (görünür ışık kaynağı + sıcak havuzlar)
  addStreetLamp(g, 0.8, -2.9, { h: 3.6, col: '#ffd98e', intensity: 6.4 });
  addStreetLamp(g, 9.2, -2.9, { h: 3.6, col: '#ffd98e', intensity: 6.2 });
  addStreetLamp(g, -2.2, -3.7, { h: 3.5, col: '#ffe09e', intensity: 5.5 });

  // İlahi müzik notaları (3B yüzen kartlar, katman 1)
  const noteTex = makeNoteTex('#ffe484');
  const notes = [];
  for (let i = 0; i < 6; i++) {
    const nm = new THREE.MeshBasicMaterial({ map: noteTex, transparent: true, opacity: 0, depthWrite: false });
    const mesh = new THREE.Mesh(new THREE.PlaneGeometry(0.32, 0.32), nm);
    mesh.layers.set(1);
    mesh.visible = false;
    g.add(mesh);
    notes.push({ mesh, nm, baseX: 2.9 + (i % 3) * 1.25, phase: i * 0.55 });
  }

  // Polis feneri 3B ışık huzmesi (beam + glow)
  const flashBeam = beam(g, [6.6, 1.0, -1.2], [3.6, 0.9, -2.2], { r0: 0.08, r1: 1.05, color: '#fff3c4', strength: 0.42 });
  flashBeam.visible = false;
  const flashGlow = glow(g, [6.6, 1.0, -1.2], '#fff5c8', 0.65, 0.85);
  flashGlow.visible = false;
  const flashLight = new THREE.PointLight('#fff0bc', 0, 12, 1);
  flashLight.position.set(5.2, 1.3, -1.6);
  g.add(flashLight);

  // Dorothy'nin 1950'ler deri valizi (yürürken yanında taşınır)
  const suitcase = new THREE.Group();
  const sBody = new THREE.Mesh(new THREE.BoxGeometry(0.56, 0.40, 0.22), mat('#8a5436'));
  sBody.position.y = 0.22; sBody.castShadow = true; suitcase.add(sBody);
  const sHandle = new THREE.Mesh(new THREE.BoxGeometry(0.18, 0.07, 0.05), mat('#4c2d1e'));
  sHandle.position.set(0, 0.45, 0); suitcase.add(sHandle);
  for (const sx of [-0.18, 0.18]) {
    const clasp = new THREE.Mesh(new THREE.BoxGeometry(0.05, 0.06, 0.24), mat('#f4c86a'));
    clasp.position.set(sx, 0.36, 0); suitcase.add(clasp);
  }
  suitcase.visible = false;
  g.add(suitcase);

  // ------------------------------------------------ BÖLGE C: KANIT ORTADA 3B PANO (x: -0.45, z: -2.2, yerde şövale)
  const evBoard = createEvidenceBoard();
  const evGrp = new THREE.Group();
  evGrp.position.set(-0.45, 1.24, -2.2);
  const evFrame = new THREE.Mesh(new THREE.BoxGeometry(2.42, 1.66, 0.09), mat('#3a5266'));
  evFrame.position.z = -0.05; evGrp.add(evFrame);
  const evFace = new THREE.Mesh(new THREE.PlaneGeometry(2.28, 1.52), new THREE.MeshBasicMaterial({ map: evBoard.tex }));
  evFace.position.z = 0.01; evGrp.add(evFace);
  for (const lx of [-0.72, 0.72]) {
    const leg = new THREE.Mesh(new THREE.BoxGeometry(0.08, 1.24, 0.08), mat('#3a5266'));
    leg.position.set(lx, -0.62, -0.06); evGrp.add(leg);
  }
  evGrp.visible = false;
  g.add(evGrp);

  // ------------------------------------------------ AYDINLATMA (sabah -> gece yumuşak geçiş)
  const hemi = new THREE.HemisphereLight('#d6eef8', '#8aa0a8', 1.8);
  g.add(hemi);
  const key = new THREE.SpotLight('#fff0c8', 6.8, 34, Math.PI / 2.4, 0.45, 1);
  key.position.set(-5.0, 5.2, 3.2);
  key.castShadow = true;
  key.shadow.mapSize.set(1024, 1024);
  g.add(key);
  g.add(key.target);

  // ------------------------------------------------ KARAKTERLER
  const mascot = createCharacter(MASCOT_LOOK, scene);
  const dorothy = createCharacter(LOOKS.dorothy, scene);
  const bW = createCharacter(LOOKS.believerWoman, scene);
  const bM = createCharacter(LOOKS.believerMan, scene);
  const crowd = [
    { t: createCharacter(EXTRA_LOOKS.crowdWoman1, scene), fromX: 10.8, toX: 6.05, z: -2.25, enter: 20.8, seed: 411, expr: 'surprised' },
    { t: createCharacter(EXTRA_LOOKS.crowdMan1, scene),   fromX: 11.2, toX: 6.55, z: -1.45, enter: 21.1, seed: 419, expr: 'smug' },
    { t: createCharacter(EXTRA_LOOKS.crowdWoman2, scene), fromX: 11.6, toX: 7.00, z: -2.30, enter: 21.4, seed: 427, expr: 'surprised' },
    { t: createCharacter(EXTRA_LOOKS.crowdMan2, scene),   fromX: 12.0, toX: 7.45, z: -1.40, enter: 21.7, seed: 433, expr: 'neutral' },
    { t: createCharacter(EXTRA_LOOKS.crowdMan3, scene),   fromX: 12.4, toX: 7.85, z: -2.15, enter: 22.0, seed: 441, expr: 'worried' },
  ];
  const police = createCharacter(EXTRA_LOOKS.policeOfficer, scene);

  const mScale = charScaleForFormat(0.86, ctx);
  const pScale = charScaleForFormat(0.88, ctx);

  // ------------------------------------------------ KAMERA PLANLARI (yalnızca glide + creep, 8-20 sn sahneler)
  const shots = [
    // Sahne 1 (0.0 - 15.5 sn, 3 açı): Sabah telefon başında grup + gazete yığınları
    shot(0.0,   [-6.65, 0.90, -1.65], { d: 4.15, az: 2, y: 1.32, fov: 38, dur: 0.1, creep: 0.06, drift: 0.02 }),
    shot(5.40,  [-5.95, 0.92, -1.60], { d: 4.15, az: -6, y: 1.34, fov: 37, dur: 1.3, creep: 0.06, drift: 0.02 }),
    shot(10.98, [-4.35, 0.92, -1.60], { d: 3.65, az: -8, y: 1.32, fov: 36, dur: 1.2, creep: 0.06, drift: 0.02 }),
    // Sahne 2 (15.5 - 37.0 sn, 5 açı): Noel arifesi sokak (ilahi + kalabalık + polis feneri + Dorothy valizle ayrılış)
    shot(15.52, [4.15, 0.98, -2.15],  { d: 4.05, az: 4, y: 1.38, fov: 38, dur: 1.1, creep: 0.06, drift: 0.03 }),
    shot(21.80, [5.50, 0.96, -1.95],  { d: 4.75, az: -4, y: 1.38, fov: 38, dur: 1.3, creep: 0.06, drift: 0.02 }),
    shot(25.22, [5.40, 0.98, -1.75],  { d: 4.75, az: 6, y: 1.36, fov: 39, dur: 1.3, creep: 0.06, drift: 0.02 }),
    shot(30.48, [2.45, 0.92, -2.00],  { d: 3.55, az: 10, y: 1.26, fov: 36, dur: 0.9, creep: 0.06, drift: -0.04 }),
    shot(33.70, [0.25, 0.92, -1.95],  { d: 3.70, az: 6, y: 1.28, fov: 36, dur: 1.2, creep: 0.06, drift: -0.03 }),
    // Sahne 3 (37.0 - 48.61 sn, 2 açı): 3B Kanıt Ortada infografik + Maskot kameraya soru
    shot(37.22, [0.55, 1.10, -1.95],  { d: 4.75, az: 2, y: 1.38, fov: 40, dur: 1.4, creep: 0.05, drift: 0.02 }),
    shot(42.96, [1.65, 0.88, -1.65],  { d: 3.35, az: -8, y: 1.14, fov: 35, dur: 1.3, creep: 0.05, drift: 0.02 }),
  ];
  const camPath = new CamPath(
    shots.map((k) => camForFormat(k, ctx, { chestY: 1.05 })),
    { fps: ctx.fps || 30 }
  );
  const pis = chMeta?.pattern_interrupts || chMeta?.pattern_interrupt || [];

  const mornSkyCol = new THREE.Color('#d6eef8');
  const nightSkyCol = new THREE.Color('#7ca2c2');
  const mornGroundCol = new THREE.Color('#9ab0b4');
  const nightGroundCol = new THREE.Color('#5c7288');

  inst = {
    group: g,
    frame(tLocal) {
      const st = camPath.at(tLocal);
      camPath.apply(ctx.cam, tLocal);
      const pMod = patternCameraMod(pis, tLocal);
      if (pMod.fovDelta) {
        ctx.cam.position.x += pMod.posOffset[0];
        ctx.cam.position.y += pMod.posOffset[1];
        ctx.cam.position.z += pMod.posOffset[2];
        ctx.cam.fov += pMod.fovDelta;
        ctx.cam.updateProjectionMatrix();
      }

      // Aydınlatma sabah -> akşam/gece yumuşak geçişi
      const nightK = ramp(tLocal, 14.4, 15.8);
      hemi.color.copy(mornSkyCol).lerp(nightSkyCol, nightK);
      hemi.groundColor.copy(mornGroundCol).lerp(nightGroundCol, nightK);
      hemi.intensity = lerp(1.85, 1.45, nightK);
      key.position.set(st.look.x + 1.0, 5.2, 3.0);
      key.target.position.set(st.look.x, 0, -1.8);
      key.target.updateMatrixWorld();

      const mouth = flap(ctx.env, tLocal);
      const inMorning = tLocal < 14.55;

      // ---------------- TELEFONLAR & GAZETE YIĞINLARI (sabah sahnesi)
      const ringK = win(tLocal, W.telefonlar - 0.1, W.telefonlar + 0.2, 3.1, 3.5);
      ringArcs.forEach((ra, idx) => {
        ra.ring.visible = ringK > 0.02;
        if (ra.ring.visible) {
          const ph = ((tLocal * 2.2 + idx * 0.4) % 1);
          ra.ring.scale.setScalar(0.8 + ph * 1.4);
          ra.rm.opacity = ringK * (1 - ph) * 0.85;
        }
      });
      const liftK = ramp(tLocal, 2.4, 3.3);
      phoneL.setLifted(inMorning ? liftK : 0, tLocal);
      phoneR.setLifted(inMorning ? ramp(tLocal, 2.8, 3.8) : 0, tLocal + 0.5);
      // Gazete yığınları "gazeteleri" anında hafif büyüyerek belirginleşir
      const nPop = 0.85 + 0.15 * ramp(tLocal, W.gazeteleri - 0.3, W.gazeteleri + 0.5);
      stackCenter.scale.setScalar(nPop);
      stackCenter2.scale.setScalar(0.82 + 0.18 * ramp(tLocal, W.gazeteleri, W.gazeteleri + 0.7));
      stackFloor.scale.setScalar(0.85 + 0.15 * ramp(tLocal, W.dunyayi - 0.4, W.dunyayi + 0.4));

      // ---------------- DOROTHY
      if (inMorning) {
        // Sabah: koltukta oturuyor (seated:true, koltuktan 6 cm önde), sol el ahize tarafında yanda
        const onPhone = ramp(tLocal, 2.4, 3.2);
        const dArmL = lerpArm([-12, -52], [32, -108 + Math.sin(tLocal * 5) * 4], onPhone);
        const dArmR = lerpArm([12, -46], [24, -70 + Math.cos(tLocal * 3.5) * 8], onPhone);
        dorothy.show();
        dorothy.place(-7.05, 0.07, SEAT_Z, ctx.cam, [1, 1, 1], pScale, 0);
        dorothy.castFrom(key.position);
        dorothy.draw({
          seated: true,
          armL: dArmL,
          armR: dArmR,
          mouth: onPhone > 0.5 ? 0.25 + 0.45 * Math.abs(Math.sin(tLocal * 7.5)) : 0,
          blink: blinkAt(tLocal, 401, [2.2, 7.5, 12.1]),
          expr: onPhone > 0.4 ? 'smile' : 'focused',
          look: -0.35,
          tilt: onPhone * -4,
          lit: 1,
          shade: '#d4cde0',
        });
        suitcase.visible = false;
      } else {
        // Noel arifesi sokak: evin önünden yürüyerek çıkar (14.55 - 15.6) -> ilahi (16.2 - 27.2) -> valizle ayrılış (30.2 - 35.8)
        const enterD = walkApproach(tLocal, 14.55, 1.0, 4.2, 3.0, -3.7, -2.15);
        const departU = clamp01((tLocal - 30.2) / 5.5);
        const departing = tLocal >= 30.2;
        const singK = win(tLocal, 16.2, 17.0, 26.2, 27.2);
        const dx = departing ? lerp(3.0, -2.8, departU * departU * (3 - 2 * departU)) : enterD.x;
        const dz = departing ? -2.05 : enterD.z;
        const walkOn = (departing && departU > 0.02 && departU < 0.99) || enterD.walking;
        const stepPh = tLocal * 7.4;
        const yHop = walkOn ? Math.abs(Math.sin(stepPh)) * 0.035 : Math.abs(Math.sin(tLocal * 4.2)) * 0.02 * singK;
        // Dorothy farklı ilahi hareketi: koro şefi gibi iki kol yumuşak yukarı-yana salınım
        const singArmL = [36 + Math.sin(tLocal * 3.8) * 18, -96 + Math.cos(tLocal * 3.8) * 16];
        const singArmR = [36 - Math.sin(tLocal * 3.8) * 18, -96 - Math.cos(tLocal * 3.8) * 16];
        const armL = departing ? [12, 10] : enterD.walking ? [10, 8] : lerpArm([14, -72], singArmL, singK);
        const armR = departing ? [18, 12] : enterD.walking ? [10, 8] : lerpArm([14, -72], singArmR, singK);

        if (tLocal < 35.8) {
          dorothy.show();
          dorothy.place(dx, yHop, dz, ctx.cam, [1, 1, 1], pScale, 0);
          dorothy.castFrom(key.position);
          dorothy.draw({
            free: !departing && singK > 0.1,
            legL: walkOn ? Math.sin(stepPh) * 24 : 0,
            legR: walkOn ? -Math.sin(stepPh) * 24 : 0,
            armL,
            armR,
            mouth: singK > 0.2 ? 0.35 + 0.55 * Math.abs(Math.sin(tLocal * 5.2)) : 0,
            blink: blinkAt(tLocal, 405, [17.5, 24.0, 31.2]),
            expr: departing ? 'worried' : singK > 0.2 ? 'smile' : 'surprised',
            look: departing ? -0.65 : 0.15,
            tilt: singK > 0.2 ? Math.sin(tLocal * 2.6) * 5 : (departing ? -4 : 0),
            bob: singK > 0.2 ? Math.sin(tLocal * 5.2) * 8 : 0,
            lit: 1,
            shade: '#c8d0e4',
          });
          // Valiz Dorothy'nin yanında (sağ el tarafında zeminden hafif yukarıda sallanır)
          suitcase.visible = departing;
          if (departing) {
            suitcase.position.set(dx + 0.30, 0.08 + yHop, dz + 0.04);
            suitcase.rotation.z = Math.sin(stepPh) * 0.06;
          }
        } else {
          dorothy.hide();
          suitcase.visible = false;
        }
      }

      // ---------------- BELIEVER MAN
      if (inMorning) {
        const onPhone = ramp(tLocal, 2.8, 3.7);
        const mArmR = lerpArm([-12, -52], [32, -108 + Math.cos(tLocal * 5.3) * 4], onPhone);
        const mArmL = lerpArm([14, -50], [28, -76 + Math.sin(tLocal * 4.2) * 10], onPhone);
        bM.show();
        bM.place(-4.95, 0.07, SEAT_Z, ctx.cam, [1, 1, 1], pScale, 0);
        bM.castFrom(key.position);
        bM.draw({
          seated: true,
          armL: mArmL,
          armR: mArmR,
          mouth: onPhone > 0.5 ? 0.22 + 0.48 * Math.abs(Math.sin(tLocal * 8.1 + 1.1)) : 0,
          blink: blinkAt(tLocal, 407, [3.0, 9.2, 13.4]),
          expr: tLocal > 10.5 ? 'grin' : 'smile',
          look: 0.35,
          lit: 1,
          shade: '#cdd4ec',
        });
      } else if (tLocal < 30.8) {
        // İlahi: geniş neşeli kol salınımı + ritmik adım (Dorothy'den TAMAMEN farklı hareket!)
        const enterM = walkApproach(tLocal, 14.55, 1.0, 4.4, 5.15, -3.7, -2.10);
        const singK = win(tLocal, 16.4, 17.2, 26.5, 27.5);
        const sw = Math.sin(tLocal * 5.8);
        const stepTap = enterM.walking ? enterM.stepL : (singK > 0.2 ? Math.sin(tLocal * 5.8) * 16 : 0);
        bM.show();
        bM.place(enterM.x, enterM.walking ? enterM.y : Math.abs(sw) * 0.035 * singK, enterM.z, ctx.cam, [1, 1, 1], pScale, 0);
        bM.castFrom(key.position);
        bM.draw({
          free: !enterM.walking && singK > 0.1,
          legL: stepTap,
          legR: enterM.walking ? enterM.stepR : -stepTap,
          armL: enterM.walking ? [10, 8] : lerpArm([14, -52], [58 + sw * 22, -62 + sw * 24], singK),
          armR: enterM.walking ? [10, 8] : lerpArm([14, -52], [58 - sw * 22, -62 - sw * 24], singK),
          mouth: singK > 0.2 ? 0.30 + 0.60 * Math.abs(Math.sin(tLocal * 4.6 + 0.9)) : 0,
          blink: blinkAt(tLocal, 409, [18.2, 25.4]),
          expr: tLocal > 25.4 ? 'surprised' : singK > 0.2 ? 'grin' : 'neutral',
          look: tLocal > 25.0 ? 0.55 : -0.15,
          tilt: singK > 0.2 ? -sw * 6 : 0,
          lit: 1,
          shade: '#c6cfe4',
        });
      } else {
        bM.hide();
      }

      // ---------------- BELIEVER WOMAN
      if (inMorning) {
        if (tLocal >= 8.2) {
          const bwWalk = walkApproach(tLocal, 8.2, 1.8, -0.4, -3.65, -1.85, -1.85);
          const ex = ramp(tLocal, 9.8, 10.9);
          bW.show();
          bW.place(bwWalk.x, bwWalk.y, bwWalk.z, ctx.cam, [1, 1, 1], pScale * 0.98, 0);
          bW.castFrom(key.position);
          bW.draw({
            legL: bwWalk.walking ? bwWalk.stepL : 0,
            legR: bwWalk.walking ? bwWalk.stepR : 0,
            armL: bwWalk.walking ? [10, 8] : lerpArm([14, -64], [28, -86 + Math.sin(tLocal * 6) * 8], ex),
            armR: bwWalk.walking ? [10, 8] : lerpArm([14, -64], [32, -82 - Math.sin(tLocal * 6) * 8], ex),
            propL: bwWalk.walking ? undefined : 'clipboard',
            mouth: tLocal > 11.0 ? 0.2 + 0.4 * Math.abs(Math.sin(tLocal * 7)) : 0,
            blink: blinkAt(tLocal, 413, [10.8]),
            expr: tLocal > 10.8 ? 'smile' : 'focused',
            look: -0.45,
            lit: 1,
            shade: '#d4cde0',
          });
        } else {
          bW.hide();
        }
      } else if (tLocal < 30.8) {
        // İlahi: göğüs-omuz hizasında ritmik el çırpma + ayak/gövde yaylanması (3. benzersiz hareket!)
        const enterW = walkApproach(tLocal, 14.55, 1.0, 4.3, 4.10, -3.7, -2.35);
        const singK = win(tLocal, 16.3, 17.1, 26.3, 27.3);
        const clap = Math.abs(Math.sin(tLocal * 6.8));
        bW.show();
        bW.place(enterW.x, enterW.walking ? enterW.y : clap * 0.022 * singK, enterW.z, ctx.cam, [1, 1, 1], pScale * 0.98, 0);
        bW.castFrom(key.position);
        bW.draw({
          free: !enterW.walking && singK > 0.1,
          legL: enterW.walking ? enterW.stepL : (singK > 0.2 ? clap * 10 : 0),
          legR: enterW.walking ? enterW.stepR : (singK > 0.2 ? (1 - clap) * 8 : 0),
          armL: enterW.walking ? [10, 8] : lerpArm([14, -70], [-6 + clap * 26, -104 + clap * 22], singK),
          armR: enterW.walking ? [10, 8] : lerpArm([14, -70], [-6 + clap * 26, -104 + clap * 22], singK),
          mouth: singK > 0.2 ? 0.40 + 0.50 * Math.abs(Math.sin(tLocal * 5.9 + 1.8)) : 0,
          blink: blinkAt(tLocal, 415, [19.0, 25.8]),
          expr: tLocal > 25.3 ? 'worried' : singK > 0.2 ? 'smile' : 'focused',
          look: tLocal > 25.0 ? 0.45 : 0.1,
          bob: singK > 0.2 ? clap * 12 : 0,
          lit: 1,
          shade: '#ced4e6',
        });
      } else {
        bW.hide();
      }

      // ---------------- İLAHİ NOTALARI
      const notesK = win(tLocal, 16.8, 17.6, 25.2, 26.2);
      notes.forEach((n) => {
        n.mesh.visible = notesK > 0.02;
        if (!n.mesh.visible) return;
        const u = ((tLocal * 0.45 + n.phase) % 1);
        n.mesh.position.set(n.baseX + Math.sin(u * 6.28 + n.phase) * 0.28, 1.85 + u * 1.45, -1.9);
        n.mesh.quaternion.copy(ctx.cam.quaternion);
        n.nm.opacity = notesK * Math.sin(Math.PI * u) * 0.92;
      });

      // ---------------- MERAKLI KALABALIK (5 farklı karakter yürüyerek birikir)
      crowd.forEach((c, idx) => {
        if (tLocal >= c.enter - 0.1 && tLocal < 30.8) {
          const w = walkApproach(tLocal, c.enter, 1.8, c.fromX, c.toX, c.z, c.z);
          c.t.show();
          c.t.place(w.x, w.y, w.z, ctx.cam, [1, 1, 1], pScale * (0.95 + (idx % 2) * 0.04), 0);
          c.t.castFrom(key.position);
          const idleArm = idx % 3 === 0 ? [18, -86] : idx % 3 === 1 ? [24, -48] : [-14, -76];
          const armR = idx % 2 === 0 ? [28, -94 + Math.sin(tLocal * 2.5 + idx) * 6] : idleArm;
          c.t.draw({
            legL: w.walking ? w.stepL : 0,
            legR: w.walking ? w.stepR : 0,
            armL: w.walking ? [10, 8] : idleArm,
            armR: w.walking ? [10, 8] : armR,
            mouth: 0,
            blink: blinkAt(tLocal, c.seed, [22.8 + idx * 0.4, 27.5 + idx * 0.3]),
            expr: tLocal > 25.5 && idx === 0 ? 'surprised' : c.expr,
            look: -0.55,
            lit: 1,
            shade: '#c6d0e4',
          });
        } else {
          c.t.hide();
        }
      });

      // ---------------- POLİS MEMURU & FENER IŞIK HUZMESİ
      if (tLocal >= 24.2 && tLocal < 30.8) {
        const pw = walkApproach(tLocal, 24.4, 1.5, 10.6, 6.85, -1.10, -1.10);
        police.show();
        police.place(pw.x, pw.y, pw.z, ctx.cam, [1, 1, 1], pScale * 1.02, 0);
        police.castFrom(key.position);
        const aimK = ramp(tLocal, 25.2, 26.2);
        const sweep = Math.sin((tLocal - 25.6) * 1.7) * 0.55;
        police.draw({
          legL: pw.walking ? pw.stepL : 0,
          legR: pw.walking ? pw.stepR : 0,
          armL: lerpArm([12, -32], [36, -68 + sweep * 14], aimK),
          armR: [18, -56],
          propL: 'lantern',
          mouth: 0,
          blink: blinkAt(tLocal, 461, [26.0, 29.8]),
          expr: 'focused',
          look: -0.65,
          lit: 1,
          shade: '#c4cee4',
        });
        // 3B Fener huzmesi polisin elinden gruba/sokağa süpürür
        const beamOn = ramp(tLocal, 25.1, 25.7) * (1 - ramp(tLocal, 29.8, 30.6));
        flashBeam.visible = beamOn > 0.02;
        flashGlow.visible = beamOn > 0.02;
        flashLight.intensity = 4.6 * beamOn;
        if (beamOn > 0.02) {
          const sx = pw.x - 0.34, sy = 0.92, sz = pw.z + 0.08;
          const tx = 3.8 + sweep * 1.4, ty = 0.85 + Math.max(0, sweep) * 0.8, tz = -2.2;
          flashBeam.position.set((sx + tx) / 2, (sy + ty) / 2, (sz + tz) / 2);
          flashBeam.lookAt(tx, ty, tz);
          flashBeam.rotateX(Math.PI / 2);
          flashBeam.material.uniforms.uStrength.value = 0.44 * beamOn;
          flashBeam.material.uniforms.uT.value = tLocal;
          flashGlow.position.set(sx, sy, sz);
          flashLight.position.set(tx, ty + 0.4, tz + 0.4);
        }
      } else {
        police.hide();
        flashBeam.visible = false;
        flashGlow.visible = false;
        flashLight.intensity = 0;
      }

      // ---------------- 3B KANIT ORTADA PANO (36.0 sn'den itibaren)
      const evShow = ramp(tLocal, 36.0, 37.0);
      evGrp.visible = evShow > 0.01;
      if (evGrp.visible) {
        const sc = 0.72 + 0.28 * (1 - Math.pow(1 - evShow, 3));
        evGrp.scale.setScalar(sc);
        const steps = tLocal >= W.daire - 0.1 ? 3 : tLocal >= W.sel - 0.1 ? 2 : tLocal >= W.saat - 0.1 ? 1 : 0;
        evBoard.update(steps);
      }

      // ---------------- MASKOT (anlatıcı: sabah sol kenarda -> finalde sağda kameraya soru sorar)
      const mg = talkGesture(tLocal, mouth, 404, [0, 2, 4, 1, 5]);
      if (tLocal < 5.4) {
        const mwIn = walkApproach(tLocal, 0.0, 1.5, -10.2, -8.35, -1.35, -1.35);
        const exitU = clamp01((tLocal - 4.1) / 1.1);
        const mx = tLocal >= 4.1 ? lerp(-8.35, -10.6, exitU * exitU * (3 - 2 * exitU)) : mwIn.x;
        const walking = mwIn.walking || (tLocal >= 4.1 && exitU > 0.02 && exitU < 0.98);
        const stPh = tLocal * 8.5;
        mascot.show();
        mascot.place(mx, walking ? Math.abs(Math.sin(stPh)) * 0.035 : 0, -1.35, ctx.cam, [1, 1, 1], mScale, 0);
        mascot.castFrom(key.position);
        mascot.draw({
          ...mg,
          legL: walking ? Math.sin(stPh) * 26 : 0,
          legR: walking ? -Math.sin(stPh) * 26 : 0,
          mouth,
          blink: blinkAt(tLocal, 404, [1.8, 4.6]),
          expr: tLocal > 3.2 ? 'surprised' : 'smug',
          look: tLocal >= 4.1 ? -0.5 : 0.4,
          lit: 1,
          shade: '#cdd4ec',
        });
      } else if (tLocal >= 33.4) {
        const mw = walkApproach(tLocal, 33.4, 2.4, 2.7, 1.65, -1.65, -1.65);
        const askQ = tLocal >= W.peki - 0.2;
        mascot.show();
        mascot.place(mw.x, mw.y, mw.z, ctx.cam, [1, 1, 1], mScale, 0);
        mascot.castFrom(key.position);
        mascot.draw({
          ...mg,
          legL: mw.walking ? mw.stepL : 0,
          legR: mw.walking ? mw.stepR : 0,
          mouth,
          blink: blinkAt(tLocal, 404, [37.5, 42.8, 46.2]),
          expr: askQ ? 'focused' : 'neutral',
          brow: askQ ? 0.45 : 0,
          look: askQ ? 0.0 : -0.25,
          tilt: askQ ? 4 : 0,
          lit: 1,
          shade: '#cdd4ec',
        });
      } else {
        mascot.hide();
      }

      return {
        focus: 5.5,
        coc: 0,
        sat: 1.06,
        lift: [0.055, 0.055, 0.085],
        tint: [1, 1, 1],
        bloom: 0.24,
        vignette: 0.16,
      };
    },
    dispose() {
      disposeToon(mascot, scene);
      disposeToon(dorothy, scene);
      disposeToon(bW, scene);
      disposeToon(bM, scene);
      disposeToon(police, scene);
      crowd.forEach((c) => disposeToon(c.t, scene));
      disposeGroup(g, scene);
    },
  };
}

export function frame(tLocal, ctx) { return inst.frame(tLocal, ctx); }
export function dispose(ctx) { if (inst) { inst.dispose(ctx); inst = null; } }
