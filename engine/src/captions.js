// captions.js — en fazla 2 kelime yan yana, platform safe zone içinde yüksek kontrastlı altyazı (MASTER-KURALLAR §7.2).
export function groupWords(words) {
  const out = [];
  for (let i = 0; i < words.length; i++) {
    const w = words[i], n = words[i + 1];
    const cleanW = w.word.replace(/^"|"$/g, ''), cleanN = n ? n.word.replace(/^"|"$/g, '') : '';
    const pair = n ? cleanW + ' ' + cleanN : '';
    const gap = n ? n.start - w.end : 9;
    // En fazla 2 kelime yan yana; cümle sonu noktalama veya uzun boşlukta böl
    if (n && gap < 0.18 && !/[.,:;!?"]$/.test(w.word) && pair.length <= 16) {
      out.push({ text: pair, start: w.start, end: n.end }); i++;
    } else {
      out.push({ text: cleanW, start: w.start, end: w.end });
    }
  }
  for (let i = 0; i < out.length; i++) out[i].until = out[i + 1] ? out[i + 1].start : out[i].end + .35;
  return out;
}

export function drawCaption(g, groups, t, W, H, { font = '"Segoe UI Black", "Arial Black", sans-serif', size = 72, y = .70 } = {}) {
  const c = groups.find(c => t >= c.start - .02 && t < c.until);
  if (!c) return;
  const text = c.text.replace(/^"|"$/g, '').replace(/"/g, '');
  const age = t - c.start, pop = age < .07 ? 1.06 - age / .07 * .06 : 1;
  let s = size * W / 1080 * pop;
  g.save();
  g.font = `900 ${s}px ${font}`;
  // Platform safe zone yatay sınırı (sağ butonlar ve sol kenar boşluğuna taşmasın)
  const maxW = W * 0.78;
  const mw = g.measureText(text).width;
  if (mw > maxW) { s *= maxW / mw; g.font = `900 ${s}px ${font}`; }
  g.textAlign = 'center'; g.textBaseline = 'middle';
  g.lineJoin = 'round'; g.miterLimit = 2;
  g.shadowColor = 'rgba(10,10,16,.55)'; g.shadowBlur = s * .18; g.shadowOffsetY = s * .06;
  g.strokeStyle = '#14141c'; g.lineWidth = s * .2; g.strokeText(text, W / 2, H * y);
  g.shadowColor = 'transparent'; g.fillStyle = '#ffffff'; g.fillText(text, W / 2, H * y);
  g.restore();
}
