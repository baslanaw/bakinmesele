// helpers.js — kehanet-reel özel 3B yardımcıları, dokular, kelime sabitleyici ve animasyonlu etiketler.
// Tüm metinler Türkçe, gerçek marka/logo yok, saf siyah #000 yok, sıfır coplanar yüzey.
import * as THREE from 'three';
import { mat, clamp01, lerp, smooth01 } from '/stories/kehanet-pilot/chapters/shared.js';
import { safeZone, clampBoxToSafeZone } from '/engine/src/aspect.js';

// ---------------------------------------------------------------- KELİME ZAMANI SABİTLEYİCİ
// words.json içindeki kelimeleri Türkçe küçük harf + noktalama temizleyerek bulur.
export function makeWordLookup(words = []) {
  const clean = (s) =>
    String(s || '')
      .toLocaleLowerCase('tr-TR')
      .replace(/^["'“”‘’]+|[.,:;!?"'“”‘’]+$/g, '');

  const normList = words.map((w) => ({
    raw: w.word,
    norm: clean(w.word),
    start: Number(w.start),
    end: Number(w.end),
  }));

  function find(word, occ = 0) {
    const target = clean(word);
    let hit = 0;
    for (const item of normList) {
      if (item.norm === target) {
        if (hit === occ) return item;
        hit++;
      }
    }
    throw new Error(`[kehanet-reel] Kelime bulunamadı: "${word}" (#${occ})`);
  }

  const W = (word, occ = 0) => find(word, occ).start;
  const Wend = (word, occ = 0) => find(word, occ).end;
  return { W, Wend, find };
}

export const win = (t, a, b, c, d) => {
  const up = smooth01((t - a) / Math.max(1e-4, b - a));
  const dn = 1 - smooth01((t - c) / Math.max(1e-4, d - c));
  return up * dn;
};

export const lerpArm = (a, b, k) => [lerp(a[0], b[0], k), lerp(a[1], b[1], k)];

// Kalibre edilmiş yazı yazma kol açıları: sağ eldeki kalem ucu her karede kâğıt satırlarına değer.
export function writingArms(t, speed = 1) {
  const w = t * 9 * speed;
  return {
    armL: [10, -70],
    armR: [-1.5 + 1.5 * Math.sin(w * 0.55), -80 + 2.0 * Math.sin(w)],
    propL: 'clipboard',
    propR: 'pen',
  };
}

// ---------------------------------------------------------------- CANLI DUVAR SAATİ (ch03 tarzı)
export function makeLiveClock(label) {
  const c = document.createElement('canvas');
  c.width = 512;
  c.height = 512;
  const g = c.getContext('2d');
  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.NoColorSpace;
  let drawnKey = null;

  function draw(totalMin) {
    const key = Math.round(totalMin * 12);
    if (key === drawnKey) return;
    drawnKey = key;
    const m = key / 12;

    g.clearRect(0, 0, 512, 512);
    g.fillStyle = '#2b325a';
    g.fillRect(0, 0, 512, 512);

    g.fillStyle = '#fbf6ec';
    g.beginPath();
    g.arc(256, 228, 194, 0, Math.PI * 2);
    g.fill();
    g.strokeStyle = '#ffcb66';
    g.lineWidth = 16;
    g.stroke();

    for (let i = 0; i < 12; i++) {
      const a = (i * Math.PI) / 6 - Math.PI / 2;
      const r0 = i % 3 === 0 ? 144 : 162;
      const r1 = 178;
      g.strokeStyle = '#2d3258';
      g.lineWidth = i % 3 === 0 ? 11 : 6;
      g.lineCap = 'round';
      g.beginPath();
      g.moveTo(256 + Math.cos(a) * r0, 228 + Math.sin(a) * r0);
      g.lineTo(256 + Math.cos(a) * r1, 228 + Math.sin(a) * r1);
      g.stroke();
    }

    const mm = ((m % 720) + 720) % 720;
    const hAng = (mm / 720) * Math.PI * 2 - Math.PI / 2;
    const mAng = ((mm % 60) / 60) * Math.PI * 2 - Math.PI / 2;

    g.lineCap = 'round';
    g.strokeStyle = '#2b2448';
    g.lineWidth = 17;
    g.beginPath();
    g.moveTo(256, 228);
    g.lineTo(256 + Math.cos(hAng) * 94, 228 + Math.sin(hAng) * 94);
    g.stroke();

    g.strokeStyle = '#c6464f';
    g.lineWidth = 11;
    g.beginPath();
    g.moveTo(256, 228);
    g.lineTo(256 + Math.cos(mAng) * 146, 228 + Math.sin(mAng) * 146);
    g.stroke();

    g.fillStyle = '#2b2448';
    g.beginPath();
    g.arc(256, 228, 14, 0, Math.PI * 2);
    g.fill();

    // Alt bant: Saat etiketi + dijital saat okunuşu
    const totalDayMin = ((Math.round(m) % 1440) + 1440) % 1440;
    const hh = String(Math.floor(totalDayMin / 60)).padStart(2, '0');
    const mn = String(totalDayMin % 60).padStart(2, '0');
    g.fillStyle = '#ffcb66';
    g.font = '900 46px "Segoe UI Black", sans-serif';
    g.textAlign = 'center';
    g.textBaseline = 'middle';
    g.fillText(`${label} · ${hh}:${mn}`, 256, 466, 476);

    tex.needsUpdate = true;
  }

  return { tex, draw };
}

export function makeBlankBoardTex() {
  const c = document.createElement('canvas');
  c.width = 512;
  c.height = 256;
  const g = c.getContext('2d');
  g.fillStyle = '#483d6c';
  g.fillRect(0, 0, 512, 256);
  g.strokeStyle = '#73659e';
  g.lineWidth = 8;
  g.strokeRect(12, 12, 488, 232);
  g.fillStyle = '#73659e';
  for (let i = 0; i < 3; i++) {
    g.beginPath();
    g.arc(216 + i * 40, 128, 7, 0, Math.PI * 2);
    g.fill();
  }
  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.NoColorSpace;
  return tex;
}

export function makeGlowTex(r = 255, gr = 214, b = 120) {
  const c = document.createElement('canvas');
  c.width = 128;
  c.height = 128;
  const g = c.getContext('2d');
  const rad = g.createRadialGradient(64, 64, 4, 64, 64, 64);
  rad.addColorStop(0, `rgba(${r},${gr},${b},1)`);
  rad.addColorStop(0.5, `rgba(${r},${Math.max(0, gr - 20)},${Math.max(0, b - 30)},0.45)`);
  rad.addColorStop(1, `rgba(${r},${Math.max(0, gr - 40)},${Math.max(0, b - 50)},0)`);
  g.fillStyle = rad;
  g.fillRect(0, 0, 128, 128);
  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.NoColorSpace;
  return tex;
}

// ---------------------------------------------------------------- DEKORATİF DUVAR LAMBRİ / ŞERİT (boş duvar olmasın)
export function addWallDado(g, { w = 13.5, d = 9.0, y = 1.05, col = '#5a4a7a', trimCol = '#d8b46c' } = {}) {
  const dadoMat = mat(col);
  const trimMat = mat(trimCol);
  // Arka duvar alt panel (duvardan 3 cm önde)
  const backPanel = new THREE.Mesh(new THREE.BoxGeometry(w - 0.16, y, 0.03), dadoMat);
  backPanel.position.set(0, y / 2, -d / 2 + 0.03);
  backPanel.receiveShadow = true;
  g.add(backPanel);
  const backTrim = new THREE.Mesh(new THREE.BoxGeometry(w - 0.12, 0.07, 0.055), trimMat);
  backTrim.position.set(0, y + 0.03, -d / 2 + 0.045);
  g.add(backTrim);
  // Yan duvarlar (whip pan sırasında zengin görünsün)
  for (const sx of [-1, 1]) {
    const sp = new THREE.Mesh(new THREE.BoxGeometry(0.03, y, d - 0.16), dadoMat);
    sp.position.set(sx * (w / 2 - 0.03), y / 2, 0);
    g.add(sp);
    const st = new THREE.Mesh(new THREE.BoxGeometry(0.055, 0.07, d - 0.12), trimMat);
    st.position.set(sx * (w / 2 - 0.045), y + 0.03, 0);
    g.add(st);
  }
}

// ---------------------------------------------------------------- SABAH PENCERESİ (Set 2: Ertesi Sabah)
export function makeMorningWindowTex() {
  const c = document.createElement('canvas');
  c.width = 512;
  c.height = 512;
  const g = c.getContext('2d');
  const gr = g.createLinearGradient(0, 0, 0, 512);
  gr.addColorStop(0, '#6db6e6');
  gr.addColorStop(0.55, '#a8dcf4');
  gr.addColorStop(1, '#f7e5b4');
  g.fillStyle = gr;
  g.fillRect(0, 0, 512, 512);

  // Sabah güneşi
  g.fillStyle = '#fff5cc';
  g.beginPath();
  g.arc(372, 118, 52, 0, Math.PI * 2);
  g.fill();
  g.fillStyle = 'rgba(255, 240, 175, 0.35)';
  g.beginPath();
  g.arc(372, 118, 92, 0, Math.PI * 2);
  g.fill();

  // Yumuşak bulutlar
  g.fillStyle = 'rgba(255, 255, 255, 0.82)';
  for (const [cx, cy, rx, ry] of [[126, 130, 58, 22], [164, 122, 42, 20], [278, 178, 48, 18]]) {
    g.beginPath();
    g.ellipse(cx, cy, rx, ry, 0, 0, Math.PI * 2);
    g.fill();
  }

  // 1950'ler şehir silueti (gündüz)
  g.fillStyle = '#5e7da6';
  for (const [bx, by, bw, bh] of [
    [12, 340, 96, 172],
    [116, 366, 86, 146],
    [212, 318, 108, 194],
    [332, 350, 84, 162],
    [422, 330, 82, 182],
  ]) {
    g.fillRect(bx, by, bw, bh);
  }
  g.fillStyle = '#cfe5f7';
  for (const [wx, wy] of [[36, 372], [72, 410], [146, 396], [244, 354], [280, 396], [362, 384], [452, 366]]) {
    g.fillRect(wx, wy, 14, 18);
  }

  // Pencere kayıtları
  g.strokeStyle = '#f2f5fa';
  g.lineWidth = 16;
  g.beginPath();
  g.moveTo(256, 0);
  g.lineTo(256, 512);
  g.moveTo(0, 256);
  g.lineTo(512, 256);
  g.stroke();

  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.NoColorSpace;
  return tex;
}

// ---------------------------------------------------------------- JENERİK TÜRKÇE GAZETE DOKUSU (markasız)
export function makeNewspaperTex(headline = 'DÜNYA KURTULDU!', masthead = 'SABAH BÜLTENİ') {
  const c = document.createElement('canvas');
  c.width = 512;
  c.height = 384;
  const g = c.getContext('2d');
  g.fillStyle = '#f2ead8';
  g.fillRect(0, 0, 512, 384);
  g.strokeStyle = '#38344c';
  g.lineWidth = 6;
  g.strokeRect(14, 14, 484, 356);

  // Üst şerit (jenerik gazete adı)
  g.fillStyle = '#303454';
  g.fillRect(24, 24, 464, 62);
  g.fillStyle = '#fbf6ec';
  g.font = '900 38px "Segoe UI Black", sans-serif';
  g.textAlign = 'center';
  g.textBaseline = 'middle';
  g.fillText(masthead, 256, 56, 440);

  // Büyük manşet
  g.fillStyle = '#b43a40';
  g.font = '900 48px "Segoe UI Black", sans-serif';
  g.fillText(headline, 256, 134, 452);

  // Sütun çizgileri
  g.fillStyle = '#5a5870';
  for (let row = 0; row < 5; row++) {
    g.fillRect(34, 186 + row * 32, 204, 14);
    g.fillRect(274, 186 + row * 32, 204, 14);
  }
  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.NoColorSpace;
  return tex;
}

// ---------------------------------------------------------------- 1950'LER ÇEVİRMELİ TELEFON (3B, sıfır coplanar)
export function buildRotaryPhone(g, { x = 0, y = 0.72, z = 0, rotY = 0, bodyCol = '#31395c' } = {}) {
  const grp = new THREE.Group();
  grp.position.set(x, y, z);
  grp.rotation.y = rotY;

  // Taban
  const base = new THREE.Mesh(new THREE.BoxGeometry(0.28, 0.06, 0.24), mat(bodyCol));
  base.position.set(0, 0.03, 0);
  base.castShadow = true;
  grp.add(base);

  // Eğimli gövde
  const body = new THREE.Mesh(new THREE.BoxGeometry(0.22, 0.11, 0.18), mat(bodyCol));
  body.position.set(0, 0.115, -0.01);
  body.castShadow = true;
  grp.add(body);

  // Çevirme diski (önde, gövdeden ayrık)
  const dial = new THREE.Mesh(new THREE.CylinderGeometry(0.068, 0.068, 0.02, 24), mat('#f4ebd8'));
  dial.rotation.x = Math.PI / 2 - 0.45;
  dial.position.set(0, 0.115, 0.095);
  grp.add(dial);
  const dialCenter = new THREE.Mesh(new THREE.CylinderGeometry(0.028, 0.028, 0.024, 16), mat('#ffcb66'));
  dialCenter.rotation.x = Math.PI / 2 - 0.45;
  dialCenter.position.set(0, 0.117, 0.099);
  grp.add(dialCenter);

  // Çatal direkler
  for (const sx of [-0.075, 0.075]) {
    const post = new THREE.Mesh(new THREE.CylinderGeometry(0.014, 0.016, 0.07, 10), mat('#d4b66a'));
    post.position.set(sx, 0.20, -0.02);
    grp.add(post);
  }

  // Ahize grubu (animasyonla kaldırılabilir / titreşebilir)
  const handset = new THREE.Group();
  handset.position.set(0, 0.245, -0.02);
  const bar = new THREE.Mesh(new THREE.CylinderGeometry(0.022, 0.022, 0.28, 12), mat(bodyCol));
  bar.rotation.z = Math.PI / 2;
  handset.add(bar);
  for (const sx of [-0.145, 0.145]) {
    const cup = new THREE.Mesh(new THREE.CylinderGeometry(0.044, 0.036, 0.055, 14), mat(bodyCol));
    cup.position.set(sx, -0.012, 0.015);
    cup.rotation.x = 0.25;
    handset.add(cup);
  }
  grp.add(handset);

  // Zil dalga halkaları (telefon çalarken / ararken kompakt biçimde ahize etrafında yayılır)
  const ringWaves = [];
  for (let i = 0; i < 2; i++) {
    const rm = new THREE.MeshBasicMaterial({
      color: new THREE.Color().setRGB(2.2, 1.75, 0.65),
      transparent: true,
      opacity: 0,
      depthWrite: false,
      blending: THREE.AdditiveBlending,
    });
    const rw = new THREE.Mesh(new THREE.RingGeometry(0.095, 0.12, 32), rm);
    rw.position.set(0, 0.22, 0.04);
    rw.layers.set(1);
    rw.visible = false;
    grp.add(rw);
    ringWaves.push({ mesh: rw, mat: rm });
  }

  g.add(grp);
  return { grp, handset, ringWaves };
}

// ---------------------------------------------------------------- GAZETE YIĞINI (3B, sıfır coplanar)
export function buildNewspaperStack(g, { x = 0, y = 0.72, z = 0, rotY = 0, count = 4, headline, masthead } = {}) {
  const grp = new THREE.Group();
  grp.position.set(x, y, z);
  grp.rotation.y = rotY;
  const tex = makeNewspaperTex(headline, masthead);

  for (let i = 0; i < count; i++) {
    const h = 0.024;
    const sheet = new THREE.Mesh(new THREE.BoxGeometry(0.42, h, 0.30), mat(i % 2 ? '#e9e0cc' : '#f4ecd8'));
    sheet.position.set((i % 2 ? 0.01 : -0.01), i * (h + 0.004) + h / 2, 0);
    sheet.rotation.y = (i - 1.5) * 0.06;
    sheet.castShadow = true;
    sheet.receiveShadow = true;
    grp.add(sheet);
  }
  const topY = count * 0.028 + 0.006;
  const topPrint = new THREE.Mesh(
    new THREE.PlaneGeometry(0.40, 0.28),
    new THREE.MeshBasicMaterial({ map: tex })
  );
  topPrint.rotation.x = -Math.PI / 2;
  topPrint.position.set(0.01, topY, 0);
  topPrint.rotation.z = 0.06;
  grp.add(topPrint);

  g.add(grp);
  return grp;
}

// ---------------------------------------------------------------- 3B TERAZİ: İNANÇ ≠ KANIT (Beat 8)
function makeScaleTagTex(text, bg, fg, border) {
  const c = document.createElement('canvas');
  c.width = 512;
  c.height = 192;
  const g = c.getContext('2d');
  g.fillStyle = bg;
  g.fillRect(0, 0, 512, 192);
  g.strokeStyle = border;
  g.lineWidth = 12;
  g.strokeRect(10, 10, 492, 172);
  g.fillStyle = fg;
  g.font = '900 84px "Segoe UI Black", sans-serif';
  g.textAlign = 'center';
  g.textBaseline = 'middle';
  g.fillText(text, 256, 98, 460);
  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.NoColorSpace;
  return tex;
}

export function buildBalanceScale(g, { x = 0, y = 0.72, z = 0, scale = 1.0 } = {}) {
  const root = new THREE.Group();
  root.position.set(x, y, z);
  root.scale.setScalar(scale);

  const brass = mat('#e6b655');
  const darkBrass = mat('#9e7430');

  // Kaide + direk
  const base = new THREE.Mesh(new THREE.CylinderGeometry(0.28, 0.34, 0.08, 24), darkBrass);
  base.position.y = 0.04;
  base.castShadow = true;
  root.add(base);

  const pillar = new THREE.Mesh(new THREE.CylinderGeometry(0.045, 0.06, 0.88, 16), brass);
  pillar.position.y = 0.50;
  pillar.castShadow = true;
  root.add(pillar);

  const finial = new THREE.Mesh(new THREE.SphereGeometry(0.085, 16, 12), brass);
  finial.position.y = 0.98;
  root.add(finial);

  // Dönen terazi kolu (pivot y = 0.94)
  const pivot = new THREE.Group();
  pivot.position.y = 0.94;
  root.add(pivot);

  const beam = new THREE.Mesh(new THREE.BoxGeometry(1.18, 0.062, 0.062), brass);
  beam.castShadow = true;
  pivot.add(beam);

  const buildPan = (sideX, label, blockCol, tagBg, tagFg, tagBorder, blockSize) => {
    const hanger = new THREE.Group();
    hanger.position.set(sideX, -0.02, 0);
    pivot.add(hanger);

    // Askı çubukları
    for (const sx of [-0.13, 0.13]) {
      const rod = new THREE.Mesh(new THREE.CylinderGeometry(0.011, 0.011, 0.42, 8), darkBrass);
      rod.position.set(sx * 0.65, -0.21, 0);
      rod.rotation.z = sx > 0 ? 0.24 : -0.24;
      hanger.add(rod);
    }

    // Kefe tabağı
    const plate = new THREE.Mesh(new THREE.CylinderGeometry(0.24, 0.19, 0.055, 22), brass);
    plate.position.y = -0.42;
    plate.castShadow = true;
    hanger.add(plate);

    // Kefe üstündeki ağırlık küpü
    const block = new THREE.Mesh(
      new THREE.BoxGeometry(blockSize[0], blockSize[1], blockSize[2]),
      mat(blockCol)
    );
    block.position.y = -0.39 + blockSize[1] / 2;
    block.castShadow = true;
    hanger.add(block);

    // Etiket levhası (ön yüz, kefenin önünde, net ve kadraj içinde)
    const tagTex = makeScaleTagTex(label, tagBg, tagFg, tagBorder);
    const tag = new THREE.Mesh(
      new THREE.PlaneGeometry(0.56, 0.22),
      new THREE.MeshBasicMaterial({ map: tagTex })
    );
    tag.position.set(0, -0.40 + blockSize[1] + 0.16, 0.16);
    tag.layers.set(1);
    hanger.add(tag);

    return { hanger, block, tag };
  };

  // Sol kefe: İNANÇ (büyük altın ağırlık -> ağır basar!)
  const leftPan = buildPan(-0.52, 'İNANÇ', '#f0b848', '#33244f', '#ffcb66', '#ffcb66', [0.32, 0.26, 0.24]);
  // Sağ kefe: KANIT (küçük açık mavi blok -> havaya kalkar)
  const rightPan = buildPan(0.52, 'KANIT', '#7bcce0', '#233658', '#d4f4ff', '#7bcce0', [0.22, 0.16, 0.20]);

  // İNANÇ ağırlığı parıltısı
  const glowMat = new THREE.MeshBasicMaterial({
    map: makeGlowTex(255, 210, 105),
    transparent: true,
    opacity: 0,
    depthWrite: false,
    blending: THREE.AdditiveBlending,
  });
  const beliefGlow = new THREE.Mesh(new THREE.PlaneGeometry(1.1, 1.1), glowMat);
  beliefGlow.position.set(0, -0.25, -0.05);
  beliefGlow.layers.set(1);
  leftPan.hanger.add(beliefGlow);

  g.add(root);

  // tiltRad > 0 => sol taraf (İNANÇ) aşağı iner, sağ taraf (KANIT) yukarı kalkar!
  function setTilt(tiltRad, glowStrength = 0) {
    pivot.rotation.z = tiltRad;
    leftPan.hanger.rotation.z = -tiltRad;
    rightPan.hanger.rotation.z = -tiltRad;
    glowMat.opacity = clamp01(glowStrength) * 0.65;
    beliefGlow.visible = glowStrength > 0.01;
  }

  setTilt(0, 0);
  return { root, setTilt };
}

// ---------------------------------------------------------------- ANİMASYONLU KAVRAM ETİKETİ (Beat 8)
export function drawConceptBadge(g, text, subtext, t, tStart, tEnd, ctx) {
  if (t < tStart || t > tEnd) return;
  const inU = clamp01((t - tStart) / 0.42);
  const outU = clamp01((tEnd - t) / 0.32);
  const back = 1 + 2.4 * Math.pow(inU - 1, 3) + 1.6 * Math.pow(inU - 1, 2);
  const scale = Math.max(0.01, (0.65 + 0.35 * back) * (0.85 + 0.15 * outU));
  const alpha = Math.min(1, inU * 2.2) * Math.min(1, outU * 1.8);

  const zone = safeZone(ctx, ctx.W, ctx.H);
  const bw = zone.width * 0.94;
  const bh = ctx.H * 0.095;
  const box = clampBoxToSafeZone((ctx.W - bw) / 2, ctx.H * 0.165, bw, bh, zone);
  const cx = box.x + box.w / 2;
  const cy = box.y + box.h / 2;

  g.save();
  g.globalAlpha = alpha;
  g.translate(cx, cy);
  g.scale(scale, scale);

  // Arka plan hap kutusu (koyu mürdüm-lacivert, altın çerçeve)
  g.fillStyle = 'rgba(34, 24, 58, 0.92)';
  g.strokeStyle = '#ffcb66';
  g.lineWidth = Math.max(3, ctx.W * 0.0055);
  g.beginPath();
  g.roundRect(-box.w / 2, -box.h / 2, box.w, box.h, box.h * 0.24);
  g.fill();
  g.stroke();

  // Altın üst vurgu çizgisi (soldan sağa kayarak açılır)
  const barW = (box.w - 36) * smooth01((t - tStart) / 0.55);
  g.fillStyle = '#ffcb66';
  g.beginPath();
  g.roundRect(-barW / 2, -box.h / 2 + 8, barW, Math.max(4, ctx.H * 0.004), 4);
  g.fill();

  g.textAlign = 'center';
  g.textBaseline = 'middle';
  const mainFs = Math.round(ctx.W * 0.056);
  g.font = `900 ${mainFs}px "Segoe UI Black", sans-serif`;
  g.fillStyle = '#ffcb66';
  g.fillText(text, 0, subtext ? -box.h * 0.11 : 4, box.w * 0.90);

  if (subtext) {
    const subFs = Math.round(ctx.W * 0.032);
    g.font = `800 ${subFs}px "Segoe UI Black", sans-serif`;
    g.fillStyle = '#f2f6ff';
    g.fillText(subtext, 0, box.h * 0.24, box.w * 0.88);
  }
  g.restore();
}

// ---------------------------------------------------------------- DİKEY SHORT KAMERA UYGULAYICISI
// CamPath.at() inter-set whip dönüşlerinde 48° sapar (16:9 için); 9:16 dikey kadrajda (hfov ~29°)
// bu açı gelen sahnenin köşesini boş gösterir. Bu yardımcı çıkışta max 9°, girişte max 4.5° kullanır
// ki çıkışta boş oda köşesine düşmesin, ters whip-in başlar başlamaz gelen sahnenin öznesi kadrajda kalsın.
const smoothstep = (x) => (x <= 0 ? 0 : x >= 1 ? 1 : x * x * x * (x * (x * 6 - 15) + 10));

export function applyVerticalCam(camPath, cam, t) {
  const K = camPath.k;
  let i = 0;
  while (i + 1 < K.length && K[i + 1].t <= t) i++;
  const a = K[i];
  const b = K[i + 1];
  if (b && b.move === 'whip') {
    const dur = Math.max(b.dur ?? 0.52, 0.48);
    const t0 = b.t - dur;
    const posA = camPath._drifted(a, i, t0);
    const posB = new THREE.Vector3(...b.pos);
    if (t >= t0 && posA.distanceTo(posB) > 30) {
      const lookA = new THREE.Vector3(...a.look).add(camPath._lookOff);
      const lookB = new THREE.Vector3(...b.look);
      const x = clamp01((t - t0) / dur);
      const split = 0.34;
      const first = x < split;
      let ang, rollW, fovBoost, mov;
      if (first) {
        const u = x / split;
        const k = u * u * (0.4 + 0.6 * u);
        ang = (k * 9 * Math.PI) / 180;
        rollW = k * 2.0;
        fovBoost = k * 2.5;
        mov = Math.pow(u, 0.55);
      } else {
        const u = (x - split) / (1 - split);
        const rem = 1 - smoothstep(u);
        ang = (-rem * 4.5 * Math.PI) / 180;
        rollW = -rem * 1.5;
        fovBoost = rem * 2.0;
        mov = Math.pow(rem, 0.50);
      }
      const P = first ? posA : posB;
      const Lk = first ? lookA : lookB;
      const d = Lk.clone().sub(P).applyAxisAngle(new THREE.Vector3(0, 1, 0), ang);
      const baseFov = first ? camPath._crept(a, t0) : b.fov;
      const s = camPath._fin(t, P, P.clone().add(d), baseFov + fovBoost, rollW, mov);
      cam.position.copy(s.pos);
      cam.position.x += s.shake[0];
      cam.position.y += s.shake[1];
      cam.up.set(0, 1, 0);
      cam.lookAt(s.look);
      if (s.roll) cam.rotateZ((s.roll * Math.PI) / 180);
      cam.fov = s.fov;
      cam.updateProjectionMatrix();
      return s;
    }
  }
  return camPath.apply(cam, t);
}
