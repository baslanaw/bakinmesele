// illus.js — "Görüldü" videosu için anlatıyı gösteren Canvas2D illüstrasyon katmanı.
// Her bölüm, beats.js içindeki [başlangıç_sn, sahne_adı] listesine göre sahne değiştirir.
// Birim sistemi: panel yüksekliği = 100 birim, genişlik ≈ 327 birim, merkez x = W/2.
const INK = '#2a1f33', CREAM = '#fff6e4', CARD = '#ffffff';
const RED = '#e2504a', GREEN = '#35b27a', BLUE = '#2f8cf0', YEL = '#ffc84a', PUR = '#8a63d2', ORG = '#f28a3c', GREY = '#aeb4c2', TEAL = '#25b3b8';
const clamp = (x, a, b) => Math.max(a, Math.min(b, x));
const easeOut = (x) => 1 - Math.pow(1 - clamp(x, 0, 1), 3);
const back = (x) => { x = clamp(x, 0, 1); const c = 1.7; return 1 + (c + 1) * Math.pow(x - 1, 3) + c * Math.pow(x - 1, 2); };
const pop = (t, d = 0, len = 0.45) => back((t - d) / len);
const fade = (t, d = 0, len = 0.35) => clamp((t - d) / len, 0, 1);

function rr(g, x, y, w, h, r, fill, stroke, lw = 1.4) {
  g.beginPath(); g.roundRect(x, y, w, h, r);
  if (fill) { g.fillStyle = fill; g.fill(); }
  if (stroke) { g.strokeStyle = stroke; g.lineWidth = lw; g.stroke(); }
}
function circ(g, x, y, r, fill, stroke, lw = 1.4) {
  g.beginPath(); g.arc(x, y, r, 0, Math.PI * 2);
  if (fill) { g.fillStyle = fill; g.fill(); }
  if (stroke) { g.strokeStyle = stroke; g.lineWidth = lw; g.stroke(); }
}
function txt(g, s, x, y, size, col = INK, align = 'center', weight = 900) {
  g.font = `${weight} ${size}px "Segoe UI Black","Segoe UI",sans-serif`;
  g.textAlign = align; g.textBaseline = 'middle'; g.fillStyle = col; g.fillText(s, x, y);
}
function scaleAt(g, x, y, s) { g.translate(x, y); g.scale(s, s); g.translate(-x, -y); }
function line(g, x1, y1, x2, y2, col = INK, lw = 1.6) {
  g.beginPath(); g.moveTo(x1, y1); g.lineTo(x2, y2); g.strokeStyle = col; g.lineWidth = lw; g.lineCap = 'round'; g.stroke();
}

// --- karakter: basit yumurta başlı figür (fx,fy = ayak noktası) ---
function person(g, fx, fy, h, body = BLUE, o = {}) {
  const hr = h * 0.2, hy = fy - h + hr, by = fy - h * 0.62;
  g.save();
  if (o.bob) g.translate(0, Math.sin(o.bob) * h * 0.02);
  rr(g, fx - h * 0.2, by, h * 0.4, h * 0.62, h * 0.12, body, INK, 1.3);
  line(g, fx - h * 0.12, fy, fx - h * 0.12, fy + h * 0.02, INK, 1.4);
  const ay = by + h * 0.1;
  const l = o.armL ?? 0.8, r = o.armR ?? 0.8;
  line(g, fx - h * 0.2, ay, fx - h * (0.2 + 0.28 * Math.cos(l)), ay + h * 0.28 * Math.sin(l) * (o.armLdir ?? 1), INK, 1.6);
  line(g, fx + h * 0.2, ay, fx + h * (0.2 + 0.28 * Math.cos(r)), ay + h * 0.28 * Math.sin(r) * (o.armRdir ?? 1), INK, 1.6);
  circ(g, fx, hy, hr, o.skin || '#ffe9cf', INK, 1.3);
  rr(g, fx - hr * 0.95, hy - hr * 1.05, hr * 1.9, hr * 0.75, hr * 0.5, o.hair || '#3b2a24', null);
  const ex = hr * 0.38, ey = hy + hr * 0.02;
  const ex2 = o.expr || 'neutral';
  if (ex2 === 'sad') {
    circ(g, fx - ex, ey, hr * 0.1, INK); circ(g, fx + ex, ey, hr * 0.1, INK);
    g.beginPath(); g.arc(fx, hy + hr * 0.75, hr * 0.28, Math.PI * 1.15, Math.PI * 1.85); g.strokeStyle = INK; g.lineWidth = 1.3; g.stroke();
  } else if (ex2 === 'wow') {
    circ(g, fx - ex, ey, hr * 0.13, '#fff', INK, 1); circ(g, fx + ex, ey, hr * 0.13, '#fff', INK, 1);
    circ(g, fx, hy + hr * 0.55, hr * 0.14, INK);
  } else if (ex2 === 'smile') {
    circ(g, fx - ex, ey, hr * 0.1, INK); circ(g, fx + ex, ey, hr * 0.1, INK);
    g.beginPath(); g.arc(fx, hy + hr * 0.35, hr * 0.32, 0.15 * Math.PI, 0.85 * Math.PI); g.strokeStyle = INK; g.lineWidth = 1.3; g.stroke();
  } else {
    circ(g, fx - ex, ey, hr * 0.1, INK); circ(g, fx + ex, ey, hr * 0.1, INK);
    line(g, fx - hr * 0.22, hy + hr * 0.55, fx + hr * 0.22, hy + hr * 0.55, INK, 1.2);
  }
  g.restore();
}

function phone(g, x, y, w, h, screen = '#e9f4ff') {
  rr(g, x, y, w, h, 5, '#2b2d42', INK, 1.4);
  rr(g, x + 2.2, y + 5, w - 4.4, h - 9, 2.5, screen, null);
  rr(g, x + w * 0.35, y + 1.6, w * 0.3, 1.8, 1, '#505577', null);
}
function bubble(g, x, y, w, h, text, fill = '#d9fdd3', own = true, size = 6.4, col = INK) {
  rr(g, x, y, w, h, 4, fill, INK, 1);
  g.beginPath();
  if (own) { g.moveTo(x + w - 5, y + h - 1); g.lineTo(x + w + 2, y + h + 3); g.lineTo(x + w - 1, y + h - 5); }
  else { g.moveTo(x + 5, y + h - 1); g.lineTo(x - 2, y + h + 3); g.lineTo(x + 1, y + h - 5); }
  g.fillStyle = fill; g.fill();
  txt(g, text, x + w / 2, y + h / 2 - 0.3, size, col, 'center', 800);
}
function ticks(g, x, y, blue, s = 1) {
  g.save(); g.translate(x, y); g.scale(s, s);
  g.strokeStyle = blue ? BLUE : GREY; g.lineWidth = 1.5; g.lineCap = 'round'; g.lineJoin = 'round';
  for (const dx of [0, 3.3]) { g.beginPath(); g.moveTo(dx, 0); g.lineTo(dx + 1.8, 2); g.lineTo(dx + 5.6, -2.6); g.stroke(); }
  g.restore();
}
function clock(g, x, y, r, t, speed = 1) {
  circ(g, x, y, r, '#fff', INK, 1.6);
  for (let i = 0; i < 12; i++) { const a = i / 12 * Math.PI * 2; line(g, x + Math.sin(a) * r * 0.82, y - Math.cos(a) * r * 0.82, x + Math.sin(a) * r * 0.93, y - Math.cos(a) * r * 0.93, INK, 1); }
  const a = t * speed;
  line(g, x, y, x + Math.sin(a) * r * 0.75, y - Math.cos(a) * r * 0.75, RED, 1.6);
  line(g, x, y, x + Math.sin(a / 12) * r * 0.5, y - Math.cos(a / 12) * r * 0.5, INK, 2);
  circ(g, x, y, 1.3, INK);
}
function bell(g, x, y, s, t, ring = true) {
  g.save(); g.translate(x, y); g.rotate(ring ? Math.sin(t * 22) * 0.22 : 0); g.scale(s, s);
  g.beginPath(); g.moveTo(-9, 8); g.quadraticCurveTo(-9, -9, 0, -11); g.quadraticCurveTo(9, -9, 9, 8); g.closePath();
  g.fillStyle = YEL; g.fill(); g.strokeStyle = INK; g.lineWidth = 1.5; g.stroke();
  rr(g, -11, 7, 22, 3.4, 1.7, YEL, INK, 1.4); circ(g, 0, 13.5, 2.6, RED, INK, 1.2); circ(g, 0, -12.5, 1.6, INK);
  g.restore();
  if (ring) for (let i = 0; i < 3; i++) {
    const k = ((t * 1.6 + i / 3) % 1);
    g.globalAlpha = (1 - k) * 0.8; g.strokeStyle = RED; g.lineWidth = 1.6;
    g.beginPath(); g.arc(x, y, s * (14 + 22 * k), -0.9, 0.9); g.stroke();
    g.beginPath(); g.arc(x, y, s * (14 + 22 * k), Math.PI - 0.9, Math.PI + 0.9); g.stroke(); g.globalAlpha = 1;
  }
}
function brain(g, x, y, s, glow = 0, col = '#f7b6c6') {
  g.save(); g.translate(x, y); g.scale(s, s);
  g.beginPath();
  g.moveTo(-30, 4);
  g.bezierCurveTo(-36, -14, -20, -30, -4, -24);
  g.bezierCurveTo(6, -34, 28, -28, 30, -10);
  g.bezierCurveTo(40, -4, 38, 14, 26, 18);
  g.bezierCurveTo(24, 30, 6, 30, 0, 22);
  g.bezierCurveTo(-8, 30, -26, 26, -26, 14);
  g.bezierCurveTo(-34, 14, -34, 8, -30, 4);
  g.closePath(); g.fillStyle = col; g.fill(); g.strokeStyle = INK; g.lineWidth = 1.6; g.stroke();
  g.strokeStyle = 'rgba(120,40,70,0.45)'; g.lineWidth = 1.2;
  [[-18, -8, -6, -14], [4, -14, 16, -6], [-14, 6, 0, 0], [8, 8, 22, 2], [-4, -2, -2, 12]].forEach(([a, b, c, d]) => { g.beginPath(); g.moveTo(a, b); g.quadraticCurveTo((a + c) / 2, (b + d) / 2 - 5, c, d); g.stroke(); });
  if (glow > 0) {
    const r = ctxGlow(g, -8, -14, 11 + 3 * Math.sin(glow * 8), glow);
    void r;
  }
  g.restore();
}
function ctxGlow(g, x, y, r, a) {
  const gr = g.createRadialGradient(x, y, 0, x, y, r);
  gr.addColorStop(0, `rgba(255,70,50,${0.95 * a})`); gr.addColorStop(1, 'rgba(255,70,50,0)');
  g.fillStyle = gr; g.beginPath(); g.arc(x, y, r, 0, Math.PI * 2); g.fill();
}
function card(g, x, y, w, h, fill = CARD, edge = INK) { rr(g, x + 1.2, y + 1.6, w, h, 5, 'rgba(42,31,51,0.25)', null); rr(g, x, y, w, h, 5, fill, edge, 1.5); }
function stamp(g, x, y, s, text, col, rot = -0.2) {
  g.save(); g.translate(x, y); g.rotate(rot); g.scale(s, s);
  g.font = '900 14px "Segoe UI Black",sans-serif'; const w = g.measureText(text).width + 10;
  rr(g, -w / 2, -9, w, 18, 3, null, col, 2.2); txt(g, text, 0, 0.5, 14, col); g.restore();
}
function typing(g, x, y, t) {
  rr(g, x, y, 14, 7, 3.5, '#eef0f5', INK, 1);
  for (let i = 0; i < 3; i++) circ(g, x + 4 + i * 3, y + 3.5 - Math.abs(Math.sin(t * 5 + i * 0.8)) * 1.4, 0.9, GREY);
}
function thought(g, x, y, w, h, text, size = 6) {
  circ(g, x - w * 0.42, y + h + 6, 1.4, '#fff', INK, 1); circ(g, x - w * 0.34, y + h + 2.6, 2.2, '#fff', INK, 1);
  rr(g, x - w / 2, y, w, h, h / 2, '#fff', INK, 1.4);
  txt(g, text, x, y + h / 2, size, INK);
}

// --- sahneler: (g, W, t) -> çiz. t = sahne başlangıcından beri geçen sn ---
const S = {};

S.bus_phone = (g, W, t) => {
  g.save(); g.beginPath(); g.rect(0, 0, W, 100); g.clip();
  rr(g, 0, 0, W, 100, 0, '#bcd6ee', null);
  rr(g, 0, 70, W, 30, 0, '#6d7d99', null);
  // otobüs penceresi dışındaki akan şehir
  const off = (t * 40) % 70;
  for (let i = -1; i < 7; i++) { const bx = i * 70 - off; rr(g, bx + 6, 24, 38, 46, 2, i % 2 ? '#d98c6a' : '#8aa6c9', INK, 1); for (let k = 0; k < 3; k++) rr(g, bx + 12 + k * 11, 32, 6, 8, 1, '#fff4c6', null); }
  rr(g, 0, 0, W, 14, 0, '#3f4a68', null);
  rr(g, 0, 70, W, 6, 0, '#2f3852', null);
  txt(g, '📍 SABAH · BELEDİYE OTOBÜSÜ', 14, 7, 6.4, '#ffe9a8', 'left');
  for (let i = 0; i < 4; i++) { line(g, W * 0.13 + i * 8, 14, W * 0.13 + i * 8, 28, '#c2cada', 1.2); }
  person(g, W * 0.45, 98, 66, '#3f7ca6', { expr: 'neutral', bob: t * 2, armL: 1.2, armR: 1.2 });
  const px = W * 0.45 + 12, py = 58;
  const pp = pop(t, 0.3);
  g.save(); scaleAt(g, px, py + 16, pp);
  phone(g, px, py, 24, 38);
  if (t > 1.2) bubble(g, px + 4, py + 10, 16, 8, 'Toplantı?', '#d9fdd3', true, 3.2);
  if (t > 2.4) ticks(g, px + 8, py + 22, false, 0.9);
  if (t < 1.2 && t > 0.6) typing(g, px + 3, py + 10, t);
  g.restore();
  g.restore();
};

S.blue_ticks = (g, W, t) => {
  rr(g, 0, 0, W, 100, 0, '#f1ecdf', null);
  const cx = W * 0.3;
  g.save(); scaleAt(g, cx, 50, 1);
  phone(g, cx - 28, 6, 56, 88, '#e5efe9');
  rr(g, cx - 26, 8, 52, 9, 2, '#1f8f78', null); txt(g, 'Görüldü Bırakma', cx - 22, 12.6, 4.4, '#fff', 'left');
  bubble(g, cx - 10, 24, 34, 14, 'Önemli bir şey var, konuşalım mı?', '#d9fdd3', true, 3.6);
  ticks(g, cx + 14, 41, t > 1.1, 1.2);
  g.restore();
  if (t > 1.1) {
    const k = clamp((t - 1.1) / 0.8, 0, 1);
    for (let i = 0; i < 3; i++) { const kk = clamp(k * 1.6 - i * 0.25, 0, 1); g.globalAlpha = (1 - kk) * 0.8; circ(g, cx + 17, 40, 4 + kk * 28, null, BLUE, 1.6); }
    g.globalAlpha = 1;
  }
  txt(g, '2 DK SONRA...', W * 0.66, 26, 13, INK);
  const pp = pop(t, 1.1, 0.5);
  g.save(); scaleAt(g, W * 0.66, 56, pp);
  ticks(g, W * 0.66 - 22, 54, true, 5);
  g.restore();
  if (t > 2.2) txt(g, 'MAVİ TİK', W * 0.66, 82, 12, BLUE);
};

S.waiting = (g, W, t) => {
  rr(g, 0, 0, W, 100, 0, '#efe6d6', null);
  const cx = W * 0.27;
  phone(g, cx - 24, 8, 48, 84, '#e5efe9');
  bubble(g, cx - 18, 20, 28, 9, 'Önemli bir şey var', '#d9fdd3', true, 3.2); ticks(g, cx + 5, 31.5, true, 0.9);
  rr(g, cx - 20, 70, 40, 8, 3, '#fff', INK, 0.9); txt(g, 'cevap yazıyor...' , cx, 74.3, 3.4, GREY, 'center', 700);
  const bob = Math.abs(Math.sin(t * 3)) * 3;
  circ(g, cx + 17, 60 - bob, 3.6, '#ffe9cf', INK, 1);
  clock(g, W * 0.6, 48, 26, t * 2.4, 2.4);
  const n = Math.floor(t / 2.2) + 1;
  txt(g, '5 DK', W * 0.6, 84, 11, RED);
  for (let i = 0; i < Math.min(n, 4); i++) { const p = pop(t, i * 2.2, 0.4); g.save(); scaleAt(g, W * 0.82, 20 + i * 18, p); phone(g, W * 0.82 - 7, 12 + i * 18, 14, 14, '#e5efe9'); ticks(g, W * 0.82 - 2.5, 20.5 + i * 18, true, 0.6); g.restore(); }
  txt(g, '👀 tekrar', W * 0.82, 90, 5.4, INK);
};

S.stat90 = (g, W, t) => {
  rr(g, 0, 0, W, 100, 0, '#e9f3ef', null);
  const gx = 8;
  for (let i = 0; i < 10; i++) {
    const on = i < 9 && t > 0.3 + i * 0.16;
    const px = gx + (i % 5) * 34, py = 14 + Math.floor(i / 5) * 40;
    const p = on ? pop(t, 0.3 + i * 0.16, 0.4) : 1;
    g.save(); scaleAt(g, px + 14, py + 18, p);
    person(g, px + 14, py + 34, 34, on ? TEAL : '#d5dbe3', { expr: on ? 'smile' : 'neutral' });
    if (on) { phone(g, px + 18, py + 14, 8, 12, '#e5efe9'); }
    g.restore();
  }
  const k = clamp((t - 0.3) / 1.8, 0, 1);
  txt(g, `%${Math.round(90 * easeOut(k))}`, W - 62, 36, 36, TEAL, 'center');
  txt(g, 'internet kullananların', W - 62, 58, 6, INK);
  txt(g, 'WhatsApp oranı', W - 62, 67, 6, INK);
  txt(g, '(TÜİK, 2026)', W - 62, 77, 5.4, '#5d6475', 'center', 700);
};

S.chest = (g, W, t) => {
  rr(g, 0, 0, W, 100, 0, '#f0e0e2', null);
  const cx = W * 0.4;
  person(g, cx, 96, 84, '#5b7ea8', { expr: 'sad', bob: t * 1.6, armL: 0.95, armR: 0.95 });
  const hy = 96 - 84 * 0.62 + 18;
  for (let i = 0; i < 3; i++) { const k = (t * 1.2 + i / 3) % 1; g.globalAlpha = (1 - k); circ(g, cx, hy, 5 + k * 22, null, RED, 1.8); }
  g.globalAlpha = 1;
  const s = 1 + 0.12 * Math.sin(t * 7);
  g.save(); scaleAt(g, cx, hy, s);
  g.beginPath(); g.moveTo(cx, hy + 5); g.bezierCurveTo(cx - 12, hy - 4, cx - 5, hy - 13, cx, hy - 6); g.bezierCurveTo(cx + 5, hy - 13, cx + 12, hy - 4, cx, hy + 5);
  g.fillStyle = RED; g.fill(); g.strokeStyle = INK; g.lineWidth = 1.2; g.stroke(); g.restore();
  for (const sx of [-1, 1]) { line(g, cx + sx * 20, hy - 6, cx + sx * 11, hy - 2, INK, 1.8); line(g, cx + sx * 20, hy + 6, cx + sx * 11, hy + 2, INK, 1.8); }
  if (t > 0.6) { g.globalAlpha = fade(t, 0.6); txt(g, 'göğsüne oturan', W * 0.68, 36, 11, INK); txt(g, 'SIKIŞMA', W * 0.68, 56, 22, RED); txt(g, 'nereden geliyor?', W * 0.68, 76, 9, INK); g.globalAlpha = 1; }
};

S.teaser = (g, W, t) => {
  rr(g, 0, 0, W, 100, 0, '#ecdff0', null);
  const pts = [[W * 0.3, 62], [W * 0.5, 30], [W * 0.7, 62]];
  const cols = [BLUE, GREY, GREY];
  pts.forEach(([x, y], i) => person(g, x, y + 16, 50, i === 0 ? BLUE : '#bdb4cf', { expr: i === 0 ? 'wow' : 'neutral', bob: t * 2 + i }));
  const k = (t * 0.6) % 1;
  const a = pts[1], b = pts[2];
  circ(g, a[0] + (b[0] - a[0]) * k, a[1] - 8 - Math.sin(k * Math.PI) * 14, 3, YEL, INK, 1.2);
  txt(g, '?', W * 0.5, 14, 22, PUR);
  txt(g, 'SAHTE BİR OYUNDAN BİLE DIŞLANSAN?', W * 0.5, 94, 7, INK);
};

S.teaser2 = (g, W, t) => {
  rr(g, 0, 0, W, 100, 0, '#e8e1f4', null);
  const cx = W / 2;
  card(g, cx - 64, 14, 128, 70, '#fff');
  rr(g, cx - 60, 18, 120, 10, 2, '#3b3d6b', null);
  txt(g, 'CYBERBALL · SANAL TOP OYUNU', cx, 23.2, 5.6, '#fff');
  const pts = [[cx - 38, 68], [cx, 50], [cx + 38, 68]];
  pts.forEach(([x, y], i) => person(g, x, y + 8, 32, [PUR, GREY, GREY][i], { bob: t * 2 + i }));
  txt(g, 'Sahte bir oyun canını yakar mı?', cx, 92, 7.6, INK);
};

S.cyber_in = (g, W, t) => {
  rr(g, 0, 0, W, 100, 0, '#e8e1f4', null);
  const cx = W / 2;
  const P = [[cx - 70, 40, 'BOT 1', '#9aa3b8'], [cx + 70, 40, 'BOT 2', '#9aa3b8'], [cx, 82, 'SEN', BLUE]];
  P.forEach(([x, y, label, c], i) => {
    const p = pop(t, i * 0.25, 0.5);
    g.save(); scaleAt(g, x, y + 8, p); person(g, x, y + 16, 54, c, { bob: t * 2 + i, expr: i === 2 ? 'smile' : 'neutral' }); txt(g, label, x, y - 30, 7, INK); g.restore();
  });
  const bx = [P[0], P[2], P[1], P[2]];
  const seg = Math.floor(t * 1.3) % 4, k = (t * 1.3) % 1;
  const a = bx[seg], b = bx[(seg + 1) % 4];
  circ(g, a[0] + (b[0] - a[0]) * k, a[1] - 14 + (b[1] - a[1]) * k - Math.sin(k * Math.PI) * 14, 3.4, YEL, INK, 1.3);
  txt(g, '62 ÜLKE · 1.486 KATILIMCI', cx, 5, 6.4, '#4d4474');
};

S.cyber_ball = (g, W, t) => {
  rr(g, 0, 0, W, 100, 0, '#f0dede', null);
  const cx = W / 2;
  const P = [[cx - 70, 40], [cx + 70, 40], [cx, 82]];
  person(g, P[0][0], P[0][1] + 16, 54, '#9aa3b8', { bob: t * 2 });
  person(g, P[1][0], P[1][1] + 16, 54, '#9aa3b8', { bob: t * 2 + 1 });
  const excl = t > 3.5;
  person(g, P[2][0], P[2][1] + 16, 54, BLUE, { expr: excl ? 'sad' : 'smile', bob: t * 2 + 2, armL: excl ? 0.2 : 0.8, armR: excl ? 0.2 : 0.8, armLdir: excl ? -1 : 1, armRdir: excl ? -1 : 1 });
  let a, b, k;
  if (!excl) { const seg = Math.floor(t * 1.3) % 4; k = (t * 1.3) % 1; const q = [P[0], P[2], P[1], P[2]]; a = q[seg]; b = q[(seg + 1) % 4]; }
  else { k = (t * 1.6) % 1; const f = Math.floor(t * 1.6) % 2; a = f ? P[1] : P[0]; b = f ? P[0] : P[1]; }
  circ(g, a[0] + (b[0] - a[0]) * k, a[1] - 14 + (b[1] - a[1]) * k - Math.sin(k * Math.PI) * 16, 3.4, YEL, INK, 1.3);
  if (excl) { txt(g, 'top artık sana gelmiyor', cx, 7, 9, RED); const p = pop(t, 4.3, 0.4); g.save(); scaleAt(g, cx + 22, 66, p); thought(g, cx + 30, 54, 28, 10, 'Neden?', 5.4); g.restore(); }
  else txt(g, 'top sana da geliyor...', cx, 7, 8, '#4d4474');
};

S.needs = (g, W, t) => {
  rr(g, 0, 0, W, 100, 0, '#f3ecd9', null);
  const items = [['AİDİYET', RED], ['KONTROL', ORG], ['ÖZ SAYGI', PUR], ['ANLAMLI VAROLUŞ', TEAL]];
  const bw = 44, gap = 18, x0 = W / 2 - (4 * bw + 3 * gap) / 2;
  items.forEach(([lab, c], i) => {
    const x = x0 + i * (bw + gap);
    rr(g, x, 14, bw, 66, 4, '#fff', INK, 1.3);
    const d = easeOut((t - 0.6 - i * 0.3) / 1.4);
    const h = 66 * (1 - 0.65 * d);
    rr(g, x + 1.5, 14 + (66 - h) + 0, bw - 3, h - 1.5, 3, c, null);
    txt(g, lab, x + bw / 2, 88, lab.length > 8 ? 4.4 : 5.4, INK);
    if (d > 0.2) { g.globalAlpha = d; txt(g, '▼', x + bw / 2, 8, 8, RED); g.globalAlpha = 1; }
  });
  txt(g, 'top az geldikçe dört temel ihtiyaç çöküyor', W / 2, 97, 5.2, '#4d4474', 'center', 700);
};

S.bots = (g, W, t) => {
  rr(g, 0, 0, W, 100, 0, '#dfeaf2', null);
  const cx = W / 2;
  [[cx - 60, 38], [cx + 60, 38]].forEach(([x, y], i) => {
    rr(g, x - 14, y - 12, 28, 26, 5, '#9fb3c8', INK, 1.4);
    circ(g, x - 6, y - 2, 3.2, '#fff', INK, 1); circ(g, x + 6, y - 2, 3.2, '#fff', INK, 1);
    line(g, x - 5, y + 7, x + 5, y + 7, INK, 1.6); line(g, x, y - 12, x, y - 20, INK, 1.4); circ(g, x, y - 21, 2, RED, INK, 1);
    txt(g, 'BOT', x, y + 22, 7, INK);
  });
  const st = pop(t, 0.5, 0.5);
  g.save(); scaleAt(g, cx, 22, st); card(g, cx - 40, 8, 80, 22, '#fff8d8'); txt(g, '"Bunlar sadece bot"', cx, 19, 6.6, INK); g.restore();
  person(g, cx, 98, 46, BLUE, { expr: 'sad', bob: t * 2 });
  if (t > 2) { g.globalAlpha = fade(t, 2); txt(g, 'yine de DÜŞÜŞ aynı', cx + 70, 80, 8, RED, 'center'); g.globalAlpha = 1; }
};

S.coins = (g, W, t) => {
  rr(g, 0, 0, W, 100, 0, '#f6efd0', null);
  const cx = W / 2;
  for (let i = 0; i < 6; i++) { const p = pop(t, 0.2 + i * 0.25, 0.4); g.save(); scaleAt(g, cx - 60, 80 - i * 7, p); rr(g, cx - 76, 74 - i * 7, 32, 6, 3, YEL, INK, 1.2); g.restore(); }
  txt(g, 'DIŞLANAN BAŞINA PARA', cx - 60, 18, 7, INK);
  txt(g, '+₺', cx - 60, 36, 14, '#c18a00');
  person(g, cx + 50, 96, 66, BLUE, { expr: t > 1.8 ? 'sad' : 'smile', bob: t * 2 });
  if (t > 1.8) { g.globalAlpha = fade(t, 1.8); thought(g, cx + 82, 14, 52, 14, 'Cebim dolu ama sızı sürüyor', 4.6); g.globalAlpha = 1; }
};

S.alarm = (g, W, t) => {
  rr(g, 0, 0, W, 100, 0, '#f0dede', null);
  bell(g, W * 0.3, 50, 2.1, t);
  txt(g, 'OTOMATİK ALARM', W * 0.66, 30, 15, RED);
  txt(g, 'mantığın "oyun" dese bile', W * 0.66, 52, 8, INK);
  txt(g, 'aidiyet tehlikesi çalıyor', W * 0.66, 64, 8, INK);
  if (t > 3) { g.globalAlpha = fade(t, 3); txt(g, 'iz beyinde de görünüyor mu?', W * 0.66, 84, 7, PUR); g.globalAlpha = 1; }
};

S.myth = (g, W, t) => {
  rr(g, 0, 0, W, 100, 0, '#e7e2f2', null);
  const cx = W / 2;
  const p = pop(t, 0.2, 0.5);
  g.save(); scaleAt(g, cx, 48, p);
  card(g, cx - 84, 12, 168, 62, '#fffdf3');
  txt(g, '"Görüldü yiyince beynin FİZİKSEL', cx, 30, 8, INK);
  txt(g, 'ACIYLA BİREBİR AYNI bölgesi yanar"', cx, 44, 8, INK);
  txt(g, '— sosyal medya, sıkça', cx, 62, 5.6, '#6a6580', 'center', 700);
  g.restore();
  if (t > 1.4) { const k = pop(t, 1.4, 0.35); g.save(); scaleAt(g, cx + 54, 62, k); stamp(g, cx + 54, 62, 1.7, 'ABARTILI', RED, -0.28); g.restore(); }
  brain(g, cx - 108, 80, 0.45, 0);
  txt(g, '🔥', cx + 110, 78, 12);
};

S.source = (g, W, t) => {
  rr(g, 0, 0, W, 100, 0, '#e7e2f2', null);
  const cx = W / 2;
  card(g, cx - 82, 10, 164, 78, '#fff');
  txt(g, '2003 · EISENBERGER, LIEBERMAN, WILLIAMS', cx, 20, 6.4, INK);
  line(g, cx - 74, 26, cx + 74, 26, '#c9c3da', 1);
  for (let i = 0; i < 13; i++) { const ix = cx - 72 + (i % 7) * 20, iy = 40 + Math.floor(i / 7) * 22; const p = pop(t, 0.3 + i * 0.1, 0.35); g.save(); scaleAt(g, ix, iy, p); circ(g, ix, iy - 3, 4, '#ffe9cf', INK, 1); rr(g, ix - 5, iy + 1, 10, 9, 3, BLUE, INK, 1); g.restore(); }
  txt(g, '13 öğrenci · beyin tarayıcısı', cx + 36, 80, 6.4, '#4d4474');
};

S.scan = (g, W, t) => {
  rr(g, 0, 0, W, 100, 0, '#dce5f0', null);
  const cx = W / 2;
  circ(g, cx - 40, 52, 44, '#102034', INK, 1.6);
  brain(g, cx - 40, 56, 1.15, clamp((t - 0.6) / 1.2, 0, 1));
  const g2 = clamp((t - 0.6) / 1.2, 0, 1);
  if (g2 > 0.5) { g.globalAlpha = g2; txt(g, 'dACC', cx - 40 - 9 * 1.15, 56 - 14 * 1.15 - 16, 6, '#ffd0c8'); g.globalAlpha = 1; }
  txt(g, 'dorsal anterior singulat korteks', cx + 66, 30, 6.4, INK);
  txt(g, 'hareketlendi', cx + 66, 44, 11, RED);
  txt(g, 'hissedilen sıkıntıyla örtüştü', cx + 66, 62, 6.4, INK);
};

S.studies = (g, W, t) => {
  rr(g, 0, 0, W, 100, 0, '#e7e2f2', null);
  const cx = W / 2;
  txt(g, 'AMA HİKÂYENİN DEVAMI ANLATILMAZ', cx, 8, 7.4, PUR);
  const rows = [['2013', 'Iannetti ve ekibi', 'bölge ACIYA ÖZEL DEĞİL', RED], ['2013', 'Cacioppo ve ekibi', 'fiziksel ağrı ağını tutarlı yakmıyor', ORG], ['2014', 'Woo ve ekibi', 'iki acının beyin örüntüsü AYRI', TEAL]];
  rows.forEach(([y, a, b, c], i) => {
    const p = pop(t, 0.6 + i * 1.6, 0.5);
    g.save(); scaleAt(g, cx, 28 + i * 22, p);
    card(g, cx - 96, 17 + i * 24, 192, 20, '#fff');
    rr(g, cx - 96, 17 + i * 24, 30, 20, 5, c, INK, 1.5); txt(g, y, cx - 81, 27 + i * 24, 8, '#fff');
    txt(g, a, cx - 62, 23 + i * 24, 5.6, '#4d4474', 'left', 800);
    txt(g, b, cx - 62, 31.5 + i * 24, 6.2, INK, 'left');
    g.restore();
  });
};

S.smoke = (g, W, t) => {
  rr(g, 0, 0, W, 100, 0, '#efe3d4', null);
  const cx = W / 2;
  rr(g, cx - 120, 0, 240, 6, 0, '#cfc3b3', null);
  circ(g, cx - 40, 14, 9, '#fff', INK, 1.5); circ(g, cx - 40, 14, 3, RED, INK, 1);
  for (let i = 0; i < 3; i++) { const k = (t * 1.4 + i / 3) % 1; g.globalAlpha = 1 - k; g.strokeStyle = RED; g.lineWidth = 1.6; g.beginPath(); g.arc(cx - 40, 14, 12 + 18 * k, 0.4, Math.PI - 0.4); g.stroke(); }
  g.globalAlpha = 1;
  txt(g, 'ÇALIYOR!', cx - 40, 40, 8, RED);
  rr(g, cx + 6, 70, 74, 6, 3, '#fff', INK, 1.3);
  rr(g, cx + 20, 56, 46, 14, 3, '#3a2c27', INK, 1.4); txt(g, 'TOST', cx + 43, 63.4, 6.4, '#ffb36b');
  for (let i = 0; i < 4; i++) { const k = (t * 0.8 + i / 4) % 1; g.globalAlpha = 0.6 * (1 - k); circ(g, cx + 36 + Math.sin(k * 6 + i) * 6 + i * 3, 52 - k * 34, 5 + k * 7, '#8a8a95'); }
  g.globalAlpha = 1;
  txt(g, 'yangın alarmı tost yanınca da öter', cx + 38, 88, 6.6, INK);
};

S.brain_alarm = (g, W, t) => {
  rr(g, 0, 0, W, 100, 0, '#e7e2f2', null);
  const cx = W / 2;
  brain(g, cx - 50, 50, 1.2, 1);
  bell(g, cx - 50 - 8 * 1.2, 50 - 18 * 1.2 - 12, 0.75, t);
  txt(g, 'ALARM AĞI', cx + 56, 28, 12, RED);
  rr(g, cx + 14, 44, 84, 28, 5, '#fff', INK, 1.4);
  txt(g, '🦴', cx + 34, 58, 14);
  line(g, cx + 22, 66, cx + 46, 50, RED, 2.6); line(g, cx + 22, 50, cx + 46, 66, RED, 2.6);
  txt(g, 'kırık kemik', cx + 74, 79, 5.2, INK); txt(g, 'devresi değil', cx + 74, 86, 5.2, INK);
};

S.office = (g, W, t) => {
  rr(g, 0, 0, W, 100, 0, '#e6edf2', null);
  rr(g, 0, 78, W, 22, 0, '#b9a58a', null);
  rr(g, 12, 18, 40, 60, 2, '#c5b9a8', INK, 1.3);
  const open = clamp((t - 1.2) / 0.5, 0, 1);
  rr(g, 14, 20, 36, 56, 1, '#8d775f', null);
  if (open > 0) { rr(g, 14, 20, 36 * (1 - open * 0.7), 56, 1, '#6a5742', null); }
  if (t > 1.6) person(g, 36, 76, 52, '#3b3d6b', { expr: 'neutral', hair: '#2a2a35' });
  if (t > 1.6) txt(g, 'MÜDÜR', 36, 14, 6, '#3b3d6b');
  rr(g, W * 0.5 - 40, 62, 90, 6, 2, '#b88a5a', INK, 1.3);
  rr(g, W * 0.5 - 36, 68, 4, 14, 0, '#6f5236', null); rr(g, W * 0.5 + 40, 68, 4, 14, 0, '#6f5236', null);
  person(g, W * 0.5 + 4, 78, 56, '#35b27a', { expr: t > 1.6 ? 'wow' : 'neutral' });
  phone(g, W * 0.5 + 14, 54, 12, 18, t > 2.2 ? '#222' : '#e5efe9');
  if (t < 1.6) txt(g, '📳', W * 0.5 + 34, 48, 9);
  if (t > 2.2) txt(g, 'telefonu kilitledin', W * 0.5 + 70, 40, 6.4, INK);
  card(g, W * 0.78, 20, 66, 44, '#fff');
  txt(g, 'KARŞI TARAF', W * 0.78 + 33, 27, 5.2, '#4d4474');
  if (t > 3) { phone(g, W * 0.78 + 22, 30, 22, 30); ticks(g, W * 0.78 + 28, 44, true, 0.9); }
};

S.sender = (g, W, t) => {
  rr(g, 0, 0, W, 100, 0, '#f0dede', null);
  const cx = W / 2;
  person(g, cx - 50, 96, 76, PUR, { expr: 'sad', bob: t * 1.8 });
  phone(g, cx - 28, 56, 14, 22, '#e5efe9'); ticks(g, cx - 25, 70, true, 0.8);
  const p = pop(t, 0.4, 0.5);
  g.save(); scaleAt(g, cx + 50, 28, p); thought(g, cx + 52, 12, 100, 24, 'Beni mi görmezden geliyor?', 6.6); g.restore();
  if (t > 1.6) { const p2 = pop(t, 1.6, 0.5); g.save(); scaleAt(g, cx + 56, 72, p2); thought(g, cx + 60, 60, 100, 18, 'Kızdırdım mı acaba?', 6); g.restore(); }
};

S.twosided = (g, W, t) => {
  rr(g, 0, 0, W, 100, 0, '#e7e2f2', null);
  const cx = W / 2;
  person(g, cx - 90, 94, 60, GREEN, { expr: 'neutral' });
  person(g, cx + 90, 94, 60, PUR, { expr: 'sad' });
  const k = pop(t, 0.3, 0.5);
  g.save(); scaleAt(g, cx - 90, 24, k); card(g, cx - 130, 12, 80, 22, '#fff'); txt(g, 'ALICI: uygun anı', cx - 90, 20, 5.6, INK); txt(g, 'bekliyor, erteliyor', cx - 90, 28, 5.6, INK); g.restore();
  const k2 = pop(t, 1.4, 0.5);
  g.save(); scaleAt(g, cx + 90, 24, k2); card(g, cx + 50, 12, 80, 22, '#fff'); txt(g, 'GÖNDEREN: gecikmeyi', cx + 90, 20, 5.6, INK); txt(g, 'reddedilme okuyor', cx + 90, 28, 5.6, RED); g.restore();
  const ar = clamp((t - 0.8) / 1, 0, 1);
  line(g, cx - 40, 56, cx - 40 + 80 * ar, 56, ORG, 2.4);
  line(g, cx + 40, 66, cx + 40 - 80 * ar, 66, ORG, 2.4);
  txt(g, 'okundu bilgisi = iki taraflı baskı', cx, 90, 7, INK);
};

S.speed = (g, W, t) => {
  rr(g, 0, 0, W, 100, 0, '#e4ecf0', null);
  const x0 = 34, x1 = W - 20, yb = 80, yt = 18;
  line(g, x0, yb, x1, yb, INK, 1.6); line(g, x0, yb, x0, yt, INK, 1.6);
  txt(g, 'yanıt hızı', x0 + 4, 10, 5.2, '#4d4474', 'left');
  rr(g, x0 + 2, 48, x1 - x0 - 4, 14, 2, 'rgba(53,178,122,0.28)', null);
  txt(g, 'alışılmış hız', x1 - 28, 55, 5, GREEN);
  const pts = [[0.05, 55], [0.18, 52], [0.3, 57], [0.42, 50], [0.55, 54], [0.68, 30], [0.82, 28], [0.95, 26]];
  const ln = Math.floor(clamp((t - 0.3) / 3, 0, 1) * (pts.length - 1));
  g.beginPath(); pts.slice(0, ln + 1).forEach(([f, y], i) => { const x = x0 + (x1 - x0) * f; i ? g.lineTo(x, y) : g.moveTo(x, y); });
  g.strokeStyle = BLUE; g.lineWidth = 2; g.stroke();
  if (ln >= 5) { const x = x0 + (x1 - x0) * 0.68; circ(g, x, 30, 3.4, RED, INK, 1); txt(g, 'sapma → dışlanma hissi', x + 8, 20, 6.2, RED, 'left'); }
  txt(g, '339 kişi · 2025', W - 38, 92, 6, INK);
};

S.misread = (g, W, t) => {
  rr(g, 0, 0, W, 100, 0, '#f3ecd9', null);
  const cx = W / 2;
  const p = pop(t, 0.2, 0.5);
  g.save(); scaleAt(g, cx - 54, 48, p);
  card(g, cx - 108, 22, 100, 50, '#fff'); txt(g, 'KASITLI CEZA', cx - 58, 40, 10, INK); g.restore();
  if (t > 1) { const k = pop(t, 1, 0.35); g.save(); scaleAt(g, cx - 58, 46, k); line(g, cx - 100, 28, cx - 16, 66, RED, 3.4); line(g, cx - 100, 66, cx - 16, 28, RED, 3.4); g.restore(); }
  if (t > 1.8) { const k = pop(t, 1.8, 0.45); g.save(); scaleAt(g, cx + 58, 48, k); card(g, cx + 8, 22, 100, 50, '#fffbe0'); txt(g, 'YORUM HATASI', cx + 58, 38, 9, GREEN); txt(g, 'bozulan hız beklentisi', cx + 58, 54, 6, INK); g.restore(); }
};

S.family = (g, W, t) => {
  rr(g, 0, 0, W, 100, 0, '#e6efe4', null);
  const cx = W / 2;
  phone(g, cx - 28, 4, 56, 92, '#e9e1cf');
  rr(g, cx - 26, 6, 52, 9, 2, '#1f8f78', null); txt(g, '👨‍👩‍👧 AİLE GRUBU', cx - 22, 10.8, 4.4, '#fff', 'left');
  const p = pop(t, 0.3, 0.4);
  g.save(); scaleAt(g, cx, 28, p); bubble(g, cx - 14, 20, 36, 10, 'Bu hafta toplanıyor muyuz?', '#d9fdd3', true, 3.2); g.restore();
  if (t > 1.5) ticks(g, cx + 18, 33, true, 0.9);
  [0, 1, 2, 3, 4].forEach((i) => { const pp = pop(t, 1.5 + i * 0.35, 0.4); g.save(); scaleAt(g, cx - 140 + i * 0 , 50, 1); g.restore(); const ax = W * 0.15 + i * 22, ay = 40 + (i % 2) * 20; g.save(); scaleAt(g, ax, ay, pp); circ(g, ax, ay, 8, ['#e0a8a0', '#a8c4e0', '#c4e0a8', '#e0cfa8', '#c9a8e0'][i], INK, 1.2); txt(g, '👁', ax, ay + 0.5, 7); g.restore(); });
  if (t > 3) { g.globalAlpha = fade(t, 3); txt(g, '5 kişi gördü', W * 0.2, 14, 8, INK); txt(g, 'tek satır yok', W * 0.82, 52, 12, RED); g.globalAlpha = 1; }
};

S.tamam = (g, W, t) => {
  rr(g, 0, 0, W, 100, 0, '#e6efe4', null);
  const cx = W / 2;
  const p = pop(t, 0.1, 0.5);
  g.save(); scaleAt(g, cx - 40, 34, p); bubble(g, cx - 112, 12, 144, 30, 'Pazar toplanalım, herkes müsait mi? Saat kaçta uygun yazın.', '#d9fdd3', true, 5.2); g.restore();
  if (t > 1.5) { const k = pop(t, 1.5, 0.35); g.save(); scaleAt(g, cx + 90, 66, k); bubble(g, cx + 54, 56, 44, 14, 'tamam', '#fff', false, 7.5); g.restore(); }
  if (t > 2.4) { g.globalAlpha = fade(t, 2.4); txt(g, 'noktasız, kuru', cx + 76, 86, 8, RED); g.globalAlpha = 1; }
};

S.face = (g, W, t) => {
  rr(g, 0, 0, W, 100, 0, '#f0e6d6', null);
  const cx = W / 2;
  card(g, cx - 100, 10, 90, 76, '#fff');
  txt(g, 'YÜZ YÜZE', cx - 55, 18, 7, GREEN);
  circ(g, cx - 55, 52, 22, '#ffe9cf', INK, 1.5);
  circ(g, cx - 63, 46, 2.2, INK); circ(g, cx - 47, 46, 2.2, INK);
  const br = Math.sin(t * 3) * 1.2;
  line(g, cx - 68, 38 + br, cx - 59, 40, INK, 1.5); line(g, cx - 51, 40, cx - 42, 38 - br, INK, 1.5);
  g.beginPath(); g.arc(cx - 55, 54, 9, 0.15 * Math.PI, 0.85 * Math.PI); g.strokeStyle = INK; g.lineWidth = 1.6; g.stroke();
  txt(g, 'ton · kaş · gülümseme', cx - 55, 80, 5.2, INK, 'center', 700);
  const p = pop(t, 1, 0.5);
  g.save(); scaleAt(g, cx + 55, 48, p);
  card(g, cx + 10, 10, 90, 76, '#fff'); txt(g, 'EKRAN', cx + 55, 18, 7, RED);
  rr(g, cx + 22, 28, 66, 40, 4, '#e9eef5', INK, 1.3); txt(g, '21:47', cx + 55, 42, 12, INK); ticks(g, cx + 50, 56, true, 1.1);
  txt(g, 'saat damgası + mavi çizgi', cx + 55, 80, 5.2, INK, 'center', 700);
  g.restore();
};

S.receipts = (g, W, t) => {
  rr(g, 0, 0, W, 100, 0, '#dfe7f3', null);
  const cx = W / 2;
  txt(g, '5 YILLIK ÇALIŞMA · 2026', cx, 8, 7, '#4d4474');
  card(g, cx - 108, 18, 100, 60, '#fff');
  txt(g, 'Zaman damgalı', cx - 58, 30, 7, INK); txt(g, 'GÖRÜLDÜ', cx - 58, 44, 11, BLUE);
  const s = 1 + 0.08 * Math.sin(t * 5);
  g.save(); scaleAt(g, cx - 58, 62, s); txt(g, '〰 duygusal dalgalanma', cx - 58, 62, 5.6, RED); g.restore();
  const p = pop(t, 1.2, 0.5);
  g.save(); scaleAt(g, cx + 58, 48, p); card(g, cx + 8, 18, 100, 60, '#fff'); txt(g, 'KAÇINMA YOLLARI', cx + 58, 28, 6.4, GREEN);
  rr(g, cx + 20, 38, 30, 12, 6, '#c9ced9', INK, 1.2); circ(g, cx + 26, 44, 4.4, '#fff', INK, 1); txt(g, 'okundu bilgisi KAPALI', cx + 78, 44, 4.2, INK, 'left', 800);
  txt(g, '👁‍🗨 önizlemeden oku', cx + 58, 64, 6, INK);
  g.restore();
};

S.fill = (g, W, t) => {
  rr(g, 0, 0, W, 100, 0, '#ecdff0', null);
  const cx = W / 2;
  rr(g, cx - 70, 22, 140, 52, 8, '#fff', INK, 1.5);
  txt(g, 'DİJİTAL SESSİZLİK', cx, 14, 8, PUR);
  const seed = [0.2, 0.7, 0.4, 0.9, 0.1, 0.6, 0.3, 0.8, 0.5];
  for (let i = 0; i < 9; i++) {
    const p = pop(t, 0.5 + i * 0.28, 0.5);
    const x = cx - 56 + (i % 5) * 28 + seed[i] * 8, y = 36 + Math.floor(i / 5) * 24;
    g.save(); scaleAt(g, x, y, p); g.rotate(0); txt(g, ['?', '!', '...', '😰', '??', '💭', '!!', '?', '…'][i], x, y, 12, [RED, ORG, PUR, INK, RED, BLUE, ORG, PUR, RED][i]); g.restore();
  }
  txt(g, 'boşluğu senin kaygı senaryon doldurur', cx, 88, 7, INK);
};

S.split = (g, W, t) => {
  rr(g, 0, 0, W, 100, 0, '#e4efe4', null);
  const cx = W / 2;
  const a = pop(t, 0.2, 0.5), b = pop(t, 1, 0.5);
  g.save(); scaleAt(g, cx - 70, 40, a); card(g, cx - 134, 12, 128, 66, '#fff1ee'); rr(g, cx - 134, 12, 128, 16, 5, RED, INK, 1.5); txt(g, 'NE YAPMAMALI', cx - 70, 20.5, 8.4, '#fff'); txt(g, '✖', cx - 70, 54, 22, RED); g.restore();
  g.save(); scaleAt(g, cx + 70, 40, b); card(g, cx + 6, 12, 128, 66, '#eefaf1'); rr(g, cx + 6, 12, 128, 16, 5, GREEN, INK, 1.5); txt(g, 'NE YAPMALI', cx + 70, 20.5, 8.4, '#fff'); txt(g, '✔', cx + 70, 54, 22, GREEN); g.restore();
  txt(g, 'kimseyi suçlamadan, teşhis koymadan', cx, 92, 6.6, INK);
};

S.dont = (g, W, t) => {
  rr(g, 0, 0, W, 100, 0, '#f3e1de', null);
  const cx = W / 2;
  txt(g, 'NE YAPMAMALI', cx, 8, 10, RED);
  const items = ['Mesaj sonrası "son görülme"yi izleme', 'Her gecikmeyi kasıtlı değersizleştirme sayma', 'Cevaplayamadığın mesajı saatlerce havada bırakma'];
  items.forEach((s, i) => {
    const p = pop(t, 0.4 + i * 4.2, 0.45);
    g.save(); scaleAt(g, cx, 28 + i * 24, p); card(g, cx - 120, 17 + i * 24, 240, 19, '#fff');
    circ(g, cx - 108, 26.5 + i * 24, 6, RED, INK, 1.3); txt(g, '✖', cx - 108, 27 + i * 24, 7, '#fff');
    txt(g, s, cx - 96, 26.5 + i * 24, 6.4, INK, 'left'); g.restore();
  });
};

S.selfq = (g, W, t) => {
  rr(g, 0, 0, W, 100, 0, '#e4efe4', null);
  const cx = W / 2;
  txt(g, 'NE YAPMALI · GÖNDEREN', cx, 8, 9, GREEN);
  const p = pop(t, 0.3, 0.5);
  g.save(); scaleAt(g, cx, 40, p); card(g, cx - 120, 18, 240, 40, '#fff');
  person(g, cx - 96, 66, 36, PUR, { expr: 'neutral' });
  txt(g, 'Bu aciliyet gerçekten ortada mı,', cx + 14, 33, 7.6, INK); txt(g, 'yoksa alışkanlığım mı bozuldu?', cx + 14, 46, 7.6, INK);
  g.restore();
  txt(g, 'ilk sıkışma anında kendine sor', cx, 76, 7, '#2e6f55');
};

S.note = (g, W, t) => {
  rr(g, 0, 0, W, 100, 0, '#e4efe4', null);
  const cx = W / 2;
  txt(g, 'NE YAPMALI · ALICI', cx, 8, 9, GREEN);
  phone(g, cx - 26, 14, 52, 80, '#e5efe9');
  const p = pop(t, 0.4, 0.5);
  g.save(); scaleAt(g, cx, 50, p); bubble(g, cx - 22, 36, 44, 16, 'Gördüm, akşam yazacağım', '#d9fdd3', true, 3.8); g.restore();
  if (t > 1.6) { g.globalAlpha = fade(t, 1.6); txt(g, '1 satır =', cx + 84, 40, 8, GREEN); txt(g, 'tüm senaryo kapanır', cx + 84, 52, 6.4, GREEN); g.globalAlpha = 1; }
};

S.recall = (g, W, t) => {
  rr(g, 0, 0, W, 100, 0, '#e7e2f2', null);
  const cx = W / 2;
  const p = pop(t, 0.2, 0.5);
  g.save(); scaleAt(g, cx, 40, p);
  card(g, cx - 110, 18, 220, 46, '#fff');
  txt(g, 'Görüldü kalınca yaşanan acı', cx, 32, 9, INK);
  txt(g, 'GERÇEK Mİ?   YANLIŞ ALARM MI?', cx, 50, 10, PUR);
  g.restore();
  bell(g, cx - 122, 40, 0.9, t, false); txt(g, '?', cx + 124, 40, 26, PUR);
};

S.balance = (g, W, t) => {
  rr(g, 0, 0, W, 100, 0, '#f3ecd9', null);
  const cx = W / 2;
  const tilt = Math.sin(t * 1.6) * 0.06 * (1 - clamp(t / 4, 0, 1)) + 0.0;
  g.save(); g.translate(cx, 34); g.rotate(tilt);
  line(g, -90, 0, 90, 0, INK, 2.4);
  [[-90, '#ffd0c8', 'GERÇEK', 'hissedilen sızı'], [90, '#d6e8ff', 'FELAKET', 'yorumladığın hikâye']].forEach(([x, c, a, b]) => {
    line(g, x, 0, x - 18, 28, INK, 1.1); line(g, x, 0, x + 18, 28, INK, 1.1);
    rr(g, x - 28, 28, 56, 16, 5, c, INK, 1.5);
    g.save(); g.rotate(-tilt); txt(g, a, x, 33.5, 6.2, INK); txt(g, b, x, 39.6, 3.8, '#4d4474', 'center', 700); g.restore();
  });
  g.restore();
  rr(g, cx - 3, 34, 6, 50, 2, '#6f5236', INK, 1.2); rr(g, cx - 20, 84, 40, 6, 3, '#6f5236', INK, 1.2);
  txt(g, 'iki ucun kesişiminde duruyor', cx, 96, 6.4, INK);
};

S.heart = (g, W, t) => {
  rr(g, 0, 0, W, 100, 0, '#f0dede', null);
  const cx = W / 2;
  const s = 1 + 0.1 * Math.sin(t * 6);
  g.save(); scaleAt(g, cx - 70, 50, s * 2.4);
  g.beginPath(); g.moveTo(cx - 70, 58); g.bezierCurveTo(cx - 90, 40, cx - 76, 26, cx - 70, 38); g.bezierCurveTo(cx - 64, 26, cx - 50, 40, cx - 70, 58);
  g.fillStyle = RED; g.fill(); g.strokeStyle = INK; g.lineWidth = 0.9; g.stroke(); g.restore();
  txt(g, 'HİSSETTİĞİN SIZI', cx + 50, 26, 10, INK);
  txt(g, 'SON DERECE GERÇEK', cx + 50, 46, 14, RED);
  txt(g, 'beyin aidiyet ve kontrol tehlikesinde', cx + 50, 66, 6.2, INK); txt(g, 'eski alarm ağını ateşliyor', cx + 50, 76, 6.2, INK);
};

S.falsetale = (g, W, t) => {
  rr(g, 0, 0, W, 100, 0, '#e7e2f2', null);
  const cx = W / 2;
  rr(g, cx - 130, 18, 78, 50, 6, '#fff', INK, 1.4); phone(g, cx - 106, 24, 30, 42, '#e5efe9'); ticks(g, cx - 96, 52, true, 1);
  const p = pop(t, 0.6, 0.6);
  g.save(); scaleAt(g, cx + 20, 40, p);
  for (const [x, y, r] of [[cx - 10, 34, 18], [cx + 20, 26, 22], [cx + 52, 36, 18], [cx + 30, 46, 20]]) circ(g, x, y, r, '#f6f1ff', INK, 1.3);
  txt(g, '"Dışlandım!"', cx + 20, 28, 9, RED); txt(g, '"Fiziksel darbe!"', cx + 24, 42, 7.2, RED);
  g.restore();
  line(g, cx - 54, 42, cx - 32, 42, INK, 1.8);
  if (t > 2) { g.globalAlpha = fade(t, 2); stamp(g, cx + 20, 78, 1.8, 'ÇOĞU ZAMAN KURGU', ORG, -0.06); g.globalAlpha = 1; }
};

S.noFire = (g, W, t) => {
  rr(g, 0, 0, W, 100, 0, '#e6edf2', null);
  const cx = W / 2;
  bell(g, cx - 70, 46, 2, t);
  txt(g, 'İÇERİDE ALARM ÇALIYOR', cx + 56, 24, 9, RED);
  g.save(); g.translate(cx + 56, 56);
  g.beginPath(); g.moveTo(0, -22); g.quadraticCurveTo(18, -4, 10, 14); g.quadraticCurveTo(0, 24, -10, 14); g.quadraticCurveTo(-18, -4, 0, -22);
  g.fillStyle = 'rgba(242,138,60,0.18)'; g.fill(); g.setLineDash([3, 3]); g.strokeStyle = ORG; g.lineWidth = 1.6; g.stroke(); g.setLineDash([]); g.restore();
  line(g, cx + 38, 38, cx + 74, 74, RED, 3); line(g, cx + 38, 74, cx + 74, 38, RED, 3);
  txt(g, 'ama ortada yangın olmak zorunda değil', cx + 56, 92, 6.2, INK);
};

// ---- dışa açılan çizici ----
export function drawBeats(g, ctx, tLocal, beats, dur) {
  if (!beats || !beats.length) return;
  let idx = 0;
  for (let i = 0; i < beats.length; i++) if (tLocal >= beats[i][0]) idx = i;
  const [t0, name] = beats[idx];
  const fn = S[name]; if (!fn) return;
  const t = tLocal - t0;
  const W = ctx.W, H = ctx.H;
  const R = { x: W * 0.235, y: H * 0.215, w: W * 0.745, h: H * 0.485 };
  const s = R.h / 100, wu = R.w / s;
  const inA = clamp(t / 0.3, 0, 1);
  const outA = dur ? clamp((dur - tLocal) / 0.3, 0, 1) : 1;
  g.save();
  g.globalAlpha = Math.min(inA, outA);
  g.translate(R.x, R.y + (1 - easeOut(inA)) * 14); g.scale(s, s);
  g.save();
  g.beginPath(); g.roundRect(0, 0, wu, 100, 8); g.clip();
  g.fillStyle = CREAM; g.fillRect(0, 0, wu, 100);
  fn(g, wu, t);
  g.restore();
  g.lineWidth = 2; g.strokeStyle = INK; g.beginPath(); g.roundRect(0, 0, wu, 100, 8); g.stroke();
  g.restore();
}

export { S };
