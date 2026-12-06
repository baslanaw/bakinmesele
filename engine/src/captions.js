// captions.js — format-aware captions:
// - format='short': max 2 words side-by-side in vertical safe zone (MASTER-KURALLAR §7.2)
// - format='long' : 3-6 word short sentence blocks in horizontal lower-third safe zone, 6% side margins (MASTER-KURALLAR §13)
import { safeZone } from './aspect.js';

export function groupWords(words, { format = 'short' } = {}) {
  const out = [];
  if (format === 'long') {
    let buf = [];
    for (let i = 0; i < words.length; i++) {
      const w = words[i];
      const clean = String(w.word || '').replace(/^"|"$/g, '');
      if (!clean) continue;
      buf.push({ raw: String(w.word || ''), clean, start: w.start, end: w.end });
      const next = words[i + 1];
      const gap = next ? next.start - w.end : 9;
      const endsSentence = /[.?!"]$/.test(w.word);
      const endsClause = /[,;:]$/.test(w.word) && buf.length >= 3;
      const text = buf.map((x) => x.clean).join(' ');
      if (buf.length >= 6 || endsSentence || endsClause || gap >= 0.35 || text.length >= 44 || !next) {
        out.push({ text, start: buf[0].start, end: buf[buf.length - 1].end });
        buf = [];
      }
    }
  } else {
    for (let i = 0; i < words.length; i++) {
      const w = words[i], n = words[i + 1];
      const cleanW = w.word.replace(/^"|"$/g, ''), cleanN = n ? n.word.replace(/^"|"$/g, '') : '';
      const pair = n ? cleanW + ' ' + cleanN : '';
      const gap = n ? n.start - w.end : 9;
      if (n && gap < 0.18 && !/[.,:;!?"]$/.test(w.word) && pair.length <= 16) {
        out.push({ text: pair, start: w.start, end: n.end }); i++;
      } else {
        out.push({ text: cleanW, start: w.start, end: w.end });
      }
    }
  }
  for (let i = 0; i < out.length; i++) out[i].until = out[i + 1] ? out[i + 1].start : out[i].end + .35;
  return out;
}

export function drawCaption(g, groups, t, W, H, { font = '"Segoe UI Black", "Arial Black", sans-serif', size, y, format = 'short' } = {}) {
  const c = groups.find(c => t >= c.start - .02 && t < c.until);
  if (!c) return;
  const text = c.text.replace(/^"|"$/g, '').replace(/"/g, '');
  const zone = safeZone(format, W, H);
  const isLong = zone.format === 'long';
  const anchorY = y !== undefined ? H * y : zone.captionY;
  const maxW = zone.captionMaxW;

  const age = t - c.start, pop = !isLong && age < .07 ? 1.06 - age / .07 * .06 : 1;
  let s = isLong ? (size || 52) * H / 1080 : (size || 72) * W / 1080 * pop;

  g.save();
  g.font = `900 ${s}px ${font}`;
  const mw = g.measureText(text).width;
  if (mw > maxW) { s *= maxW / mw; g.font = `900 ${s}px ${font}`; }
  const finalW = g.measureText(text).width;

  if (isLong) {
    const padX = s * 0.45, padY = s * 0.24;
    const bw = Math.min(maxW + padX, finalW + padX * 2);
    const bh = s * 1.45 + padY;
    g.fillStyle = 'rgba(18, 22, 42, 0.72)';
    g.beginPath();
    g.roundRect(W / 2 - bw / 2, anchorY - bh / 2, bw, bh, 12);
    g.fill();
  }

  g.textAlign = 'center'; g.textBaseline = 'middle';
  g.lineJoin = 'round'; g.miterLimit = 2;
  g.shadowColor = 'rgba(10,10,16,.55)'; g.shadowBlur = s * .18; g.shadowOffsetY = s * .06;
  g.strokeStyle = '#14141c'; g.lineWidth = s * (isLong ? .16 : .2); g.strokeText(text, W / 2, anchorY);
  g.shadowColor = 'transparent'; g.fillStyle = '#ffffff'; g.fillText(text, W / 2, anchorY);
  g.restore();
}
