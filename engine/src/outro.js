// outro.js — @bakinmesele UZUN VİDEO OUTRO / END SCREEN overlay (1920x1080).
// Her uzun videonun sonuna eklenen, yeniden kullanılabilir kapanış ekranı. Tüm metinler `cfg` ile gelir.
//
// YouTube bitiş ekranı (end screen) öğeleri videonun ÜSTÜNE Studio'da yerleştirilir; bu overlay o öğelerin
// oturacağı boş çerçeveleri (slot) ve etrafındaki marka tasarımını çizer. Slot konumları `outroLayout()` ile
// tek yerden gelir (templates/outro/END_SCREEN_REHBERI.md aynı değerleri verir).
//
// Kurallar: MASTER-KURALLAR §4.6 (öğeler animasyonla girer, pop-in yok), §7.3 (filigran host'ta çizilir),
// §3/§11 (klişe "kaydet, takip et, arkadaşına gönder" yok; tek taraf tutturucu soru).
const clamp = (x, a, b) => Math.max(a, Math.min(b, x));
const easeOut = (x) => 1 - Math.pow(1 - clamp(x, 0, 1), 3);
// overshoot (back-out)
const back = (x) => { const u = clamp(x, 0, 1) - 1; return 1 + 2.2 * u * u * u + 1.4 * u * u; };
const seg = (t, t0, d) => clamp((t - t0) / d, 0, 1);

export const OUTRO_DEFAULTS = {
  title: 'SIRADAKİ MESELE',
  slotA_label: 'BUNDAN DEVAM ET',
  slotB_label: 'BİR DE BUNA BAK',
  question: 'Mesaja cevap vermemek: ceza mı, yoksa sadece meşguliyet mi?',
  subscribe_text: 'Yeni meseleler için',
  handle: '@bakinmesele',
  show_placeholder: true,   // true: slot içinde sönük oynat simgesi (Studio öğesi gelene kadar)
};

/** Slot ve kart konumları (piksel, W×H çözünürlükte). Tek doğruluk kaynağı. */
export function outroLayout(W = 1920, H = 1080) {
  const slotW = W * 0.26;
  const slotH = slotW * 9 / 16;
  const y = H * 0.215;
  const xA = W * 0.385;
  const xB = W * 0.665;
  return {
    W, H,
    title: { cx: W * 0.655, cy: H * 0.105, w: W * 0.30, h: H * 0.075 },
    slotA: { x: xA, y, w: slotW, h: slotH },
    slotB: { x: xB, y, w: slotW, h: slotH },
    question: { x: xA, y: H * 0.595, w: xB + slotW - xA, h: H * 0.165 },
    subscribe: { cx: W * 0.455, cy: H * 0.868, r: H * 0.058 },
    handle: { x: W * 0.805, cy: H * 0.868, h: H * 0.06 },
    arrows: { x: W * 0.335, y: H * 0.40, w: W * 0.04 },
  };
}

function rr(g, x, y, w, h, r) { g.beginPath(); g.roundRect(x, y, w, h, r); }

function wrap(g, text, maxW) {
  const words = String(text).split(/\s+/); const lines = []; let cur = '';
  for (const w of words) {
    const test = cur ? `${cur} ${w}` : w;
    if (cur && g.measureText(test).width > maxW) { lines.push(cur); cur = w; } else cur = test;
  }
  if (cur) lines.push(cur);
  return lines;
}

function strokedText(g, text, x, y, fs, fill, maxW) {
  g.font = `900 ${fs}px "Segoe UI Black", sans-serif`;
  g.lineJoin = 'round'; g.lineWidth = fs * 0.2; g.strokeStyle = '#2a152e';
  g.strokeText(text, x, y, maxW); g.fillStyle = fill; g.fillText(text, x, y, maxW);
}

function drawSlot(g, rect, label, tIn, t, cfg, phase) {
  const p = back(tIn);
  if (tIn <= 0) return;
  const cx = rect.x + rect.w / 2, cy = rect.y + rect.h / 2;
  g.save();
  g.globalAlpha = clamp(tIn * 2.2, 0, 1);
  g.translate(cx + (1 - easeOut(tIn)) * rect.w * 0.35, cy);
  g.scale(0.55 + 0.45 * p, 0.55 + 0.45 * p);
  g.translate(-cx, -cy);
  const glow = 0.5 + 0.5 * Math.sin(t * 2.0 + phase);
  // yumuşak dış parıltı
  g.shadowColor = `rgba(255, 203, 102, ${0.30 + 0.25 * glow})`;
  g.shadowBlur = rect.h * 0.12;
  g.fillStyle = 'rgba(30, 40, 84, 0.62)';
  rr(g, rect.x, rect.y, rect.w, rect.h, rect.h * 0.07); g.fill();
  g.shadowBlur = 0;
  // akan kesik çerçeve
  g.setLineDash([rect.h * 0.07, rect.h * 0.05]);
  g.lineDashOffset = -t * rect.h * 0.18;
  g.lineWidth = Math.max(4, rect.h * 0.016);
  g.strokeStyle = '#ffcb66';
  rr(g, rect.x, rect.y, rect.w, rect.h, rect.h * 0.07); g.stroke();
  g.setLineDash([]);
  if (cfg.show_placeholder) {
    const s = rect.h * 0.16;
    g.globalAlpha *= 0.30 + 0.10 * glow;
    g.fillStyle = '#ffffff';
    g.beginPath();
    g.moveTo(cx - s * 0.45, cy - s * 0.62); g.lineTo(cx + s * 0.75, cy); g.lineTo(cx - s * 0.45, cy + s * 0.62);
    g.closePath(); g.fill();
    g.globalAlpha = clamp(tIn * 2.2, 0, 1);
  }
  // etiket (çerçevenin altında, altın hap)
  const fs = Math.round(rect.h * 0.112);
  g.font = `900 ${fs}px "Segoe UI Black", sans-serif`;
  const tw = Math.min(rect.w, g.measureText(label).width + fs * 1.4);
  const lx = rect.x + (rect.w - tw) / 2, ly = rect.y + rect.h + rect.h * 0.065;
  g.fillStyle = 'rgba(42, 21, 46, 0.92)';
  rr(g, lx, ly, tw, fs * 1.55, fs * 0.78); g.fill();
  g.lineWidth = 3; g.strokeStyle = '#ffcb66'; g.stroke();
  g.fillStyle = '#ffcb66'; g.textAlign = 'center'; g.textBaseline = 'middle';
  g.fillText(label, lx + tw / 2, ly + fs * 0.8, tw - fs * 0.6);
  g.restore();
}

/**
 * @param g   2B tuval bağlamı (W×H)
 * @param t   outro yerel zamanı (sn)
 * @param ctx { W, H, format }
 * @param cfg outro ayarları (OUTRO_DEFAULTS ile birleştirilir)
 */
export function renderOutro(g, t, ctx, cfg = {}) {
  const c = { ...OUTRO_DEFAULTS, ...cfg };
  const L = outroLayout(ctx.W, ctx.H);
  g.save();
  g.textAlign = 'center'; g.textBaseline = 'middle';

  // Başlık hapı
  const tTitle = seg(t, 0.35, 0.55);
  if (tTitle > 0) {
    const fs = Math.round(L.title.h * 0.52);
    g.save();
    g.globalAlpha = clamp(tTitle * 2, 0, 1);
    g.translate(L.title.cx, L.title.cy + (1 - easeOut(tTitle)) * -L.title.h * 1.2);
    const s = 0.7 + 0.3 * back(tTitle); g.scale(s, s);
    g.font = `900 ${fs}px "Segoe UI Black", sans-serif`;
    const w = Math.max(L.title.w, g.measureText(c.title).width + fs * 1.6);
    g.fillStyle = 'rgba(42, 21, 46, 0.94)';
    rr(g, -w / 2, -L.title.h / 2, w, L.title.h, L.title.h / 2); g.fill();
    g.lineWidth = 4; g.strokeStyle = '#ffcb66'; g.stroke();
    g.fillStyle = '#ffcb66'; g.fillText(c.title, 0, 2, w - fs);
    g.restore();
  }

  // Slotlar
  drawSlot(g, L.slotA, c.slotA_label, seg(t, 0.8, 0.65), t, c, 0);
  drawSlot(g, L.slotB, c.slotB_label, seg(t, 1.05, 0.65), t, c, 1.7);

  // Maskottan slotlara akan oklar
  const tAr = seg(t, 1.5, 0.5);
  if (tAr > 0) {
    g.save(); g.globalAlpha = tAr;
    for (let i = 0; i < 3; i++) {
      const ph = (t * 1.6 + i * 0.22) % 1.0;
      const a = Math.sin(Math.PI * ph);
      g.globalAlpha = tAr * a;
      const x = L.arrows.x + ph * L.arrows.w * 2 + i * L.arrows.w * 0.55;
      const s = L.arrows.w * 0.42;
      g.lineWidth = s * 0.34; g.lineCap = 'round'; g.lineJoin = 'round';
      g.strokeStyle = '#ffcb66';
      g.beginPath(); g.moveTo(x, L.arrows.y - s); g.lineTo(x + s, L.arrows.y); g.lineTo(x, L.arrows.y + s); g.stroke();
    }
    g.restore();
  }

  // Tartışma sorusu kartı (taraf tutturucu tek satır; sabit yorumla aynı)
  const tQ = seg(t, 1.7, 0.7);
  if (tQ > 0) {
    const q = L.question;
    g.save();
    g.globalAlpha = clamp(tQ * 2, 0, 1);
    g.translate(0, (1 - back(tQ)) * q.h * 0.9);
    g.fillStyle = 'rgba(24, 34, 68, 0.92)';
    g.shadowColor = 'rgba(20, 8, 26, 0.5)'; g.shadowBlur = q.h * 0.15; g.shadowOffsetY = q.h * 0.05;
    rr(g, q.x, q.y, q.w, q.h, q.h * 0.18); g.fill();
    g.shadowBlur = 0; g.shadowOffsetY = 0;
    g.lineWidth = 4; g.strokeStyle = '#ffcb66'; g.stroke();
    const fs = Math.round(q.h * 0.27);
    g.font = `900 ${fs}px "Segoe UI Black", sans-serif`;
    const lines = wrap(g, c.question, q.w * 0.90).slice(0, 3);
    const lh = fs * 1.14;
    lines.forEach((ln, i) => {
      const y = q.y + q.h / 2 + (i - (lines.length - 1) / 2) * lh;
      g.fillStyle = i === 0 ? '#ffcb66' : '#ffffff';
      g.fillText(ln, q.x + q.w / 2, y, q.w * 0.92);
    });
    g.restore();
  }

  // Abone halkası + el
  const tS = seg(t, 2.5, 0.6);
  if (tS > 0) {
    const s = L.subscribe;
    const pulse = 1 + 0.06 * Math.max(0, Math.sin((t - 3.1) * 2.4)) * Math.max(0, Math.sin((t - 3.1) * 2.4));
    g.save();
    g.globalAlpha = clamp(tS * 2, 0, 1);
    g.translate(s.cx, s.cy);
    const sc = (0.4 + 0.6 * back(tS)) * pulse; g.scale(sc, sc);
    g.fillStyle = 'rgba(30, 40, 84, 0.62)';
    g.beginPath(); g.arc(0, 0, s.r, 0, Math.PI * 2); g.fill();
    g.setLineDash([s.r * 0.30, s.r * 0.20]); g.lineDashOffset = -t * s.r * 0.35;
    g.lineWidth = Math.max(4, s.r * 0.07); g.strokeStyle = '#ffcb66';
    g.beginPath(); g.arc(0, 0, s.r, 0, Math.PI * 2); g.stroke(); g.setLineDash([]);
    g.restore();

    // yazı: halkanın sağında
    g.save();
    g.globalAlpha = clamp((tS - 0.3) * 2, 0, 1);
    g.textAlign = 'left';
    const fs = Math.round(s.r * 0.50);
    strokedText(g, c.subscribe_text, s.cx + s.r * 1.35 + (1 - easeOut(tS)) * 40, s.cy, fs, '#ffffff', ctx.W * 0.30);
    g.restore();
  }

  // Kanal adı çipi
  const tH = seg(t, 2.9, 0.5);
  if (tH > 0 && c.handle) {
    const h = L.handle.h;
    g.save();
    g.globalAlpha = clamp(tH * 2, 0, 1);
    g.font = `900 ${Math.round(h * 0.52)}px "Segoe UI Black", sans-serif`;
    const w = g.measureText(c.handle).width + h * 1.1;
    const x = ctx.W * 0.94 - w + (1 - easeOut(tH)) * 60;
    g.fillStyle = 'rgba(42, 21, 46, 0.94)';
    rr(g, x, L.handle.cy - h / 2, w, h, h / 2); g.fill();
    g.lineWidth = 3; g.strokeStyle = '#ffcb66'; g.stroke();
    g.fillStyle = '#ffcb66'; g.textAlign = 'center';
    g.fillText(c.handle, x + w / 2, L.handle.cy + 1);
    g.restore();
  }
  g.restore();
}
