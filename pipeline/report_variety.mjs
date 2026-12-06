import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { MANIFESTS_DIR, isKnownValue, normalizeTr } from './config.mjs';
import { loadManifestHistory } from './history.mjs';

function countBy(items, getter) {
  const map = {};
  for (const item of items) {
    const val = getter(item);
    const key = isKnownValue(val) ? String(val) : 'unknown';
    map[key] = (map[key] || 0) + 1;
  }
  return map;
}

/**
 * Son N videonun çeşitlilik dağılımını ve YPP öncesi risk işaretlerini raporlar.
 * Not: Bu bir tahmin/öz-denetim aracıdır; kesin karar veya garanti vermez.
 */
export function generateVarietyReport({
  manifestsDir = MANIFESTS_DIR,
  limit = 20,
} = {}) {
  const all = loadManifestHistory({ manifestsDir });
  const recent = all.slice(-Math.max(1, Number(limit) || 20));

  const durations = recent
    .map((m) => Number(m.duration_sec))
    .filter((n) => !Number.isNaN(n) && n > 0);
  const shortCount = recent.filter((m) => (m.format || 'short') === 'short').length;
  const longCount = recent.filter((m) => m.format === 'long').length;

  const durationStats = durations.length > 0
    ? {
        count: durations.length,
        min: Math.min(...durations),
        max: Math.max(...durations),
        avg: Number((durations.reduce((a, b) => a + b, 0) / durations.length).toFixed(1)),
      }
    : { count: 0, min: null, max: null, avg: null };

  const layoutCombos = countBy(recent, (m) => {
    const mp = m.mascot_position;
    const sp = typeof m.subtitle_preset === 'object' ? m.subtitle_preset?.id : m.subtitle_preset;
    return isKnownValue(mp) && isKnownValue(sp) ? `${mp} + ${sp}` : 'unknown';
  });

  const ctas = countBy(recent, (m) => {
    if (m.cta_text === undefined || m.cta_text === null) return 'unknown';
    if (String(m.cta_text) === 'unknown') return 'unknown';
    return String(m.cta_text).trim() === '' ? 'CTA_YOK (çağrısız)' : m.cta_text;
  });

  const realPersonList = [];
  let missingRealPersonLic = 0;
  for (const m of recent) {
    for (const img of m.real_person_images || []) {
      const hasLic = isKnownValue(img?.lisans) && isKnownValue(img?.izin_durumu);
      if (!hasLic) missingRealPersonLic++;
      realPersonList.push({
        video_id: m.id,
        kisi: img?.kisi || img?.['kişi'] || '?',
        lisans: img?.lisans || 'EKSİK',
        izin_durumu: img?.izin_durumu || 'EKSİK',
      });
    }
  }

  // Tekrar eden kombinasyonlar ve risk işaretleri
  const similarityWarnings = [];
  const riskSignals = [];

  for (const [combo, cnt] of Object.entries(layoutCombos)) {
    if (combo !== 'unknown' && cnt > 1) {
      similarityWarnings.push(`"${combo}" yerleşim+altyazı kombinasyonu ${cnt} kez tekrarlandı.`);
    }
  }

  if (recent.length >= 6 && longCount === 0) {
    riskSignals.push('Son videolarda hiç uzun (4-8 dk) yatay video yok; Shorts arasına uzun video serpiştirilmesi önerilir.');
  }
  const knownCtaVideos = recent.filter((m) => m.cta_text !== undefined && String(m.cta_text) !== 'unknown');
  if (knownCtaVideos.length >= 4) {
    const noCtaCount = knownCtaVideos.filter((m) => String(m.cta_text || '').trim() === '').length;
    if (noCtaCount === 0) {
      riskSignals.push('Bilinen CTA\'lı videolarda hiç CTA\'sız kapanış yok (en az 4 videoda 1 önerilir).');
    }
  }
  if (missingRealPersonLic > 0) {
    riskSignals.push(`${missingRealPersonLic} gerçek kişi görselinde lisans/izin bilgisi eksik.`);
  }
  const strictCount = recent.filter((m) => (m.validation_mode || 'strict') === 'strict').length;
  const legacyCount = recent.filter((m) => m.validation_mode === 'legacy' || m.legacy).length;

  const knownHooks = recent.map((m) => m.hook_type).filter(isKnownValue);
  if (knownHooks.length >= 4) {
    const uniqueHooks = new Set(knownHooks).size;
    if (uniqueHooks <= 2) {
      riskSignals.push(`Hook türü çeşitliliği düşük (${uniqueHooks} farklı tür).`);
    }
  }
  const knownTerms = recent.map((m) => m.term_reveal_point).filter(isKnownValue);
  if (knownTerms.length >= 4) {
    const counts = countBy(recent, (m) => m.term_reveal_point);
    for (const [k, v] of Object.entries(counts)) {
      if (k !== 'unknown' && v / knownTerms.length > 0.65) {
        riskSignals.push(`Terim açılış noktası "${k}" yoğunluğu yüksek (%${Math.round((v / knownTerms.length) * 100)}).`);
      }
    }
  }

  return {
    total_analyzed: recent.length,
    total_in_manifests: all.length,
    modes: { strict: strictCount, legacy: legacyCount },
    formats: { short: shortCount, long: longCount },
    duration_stats: durationStats,
    distributions: {
      narrative_structure: countBy(recent, (m) => m.narrative_structure),
      skeleton_type: countBy(recent, (m) => m.skeleton_type),
      term_reveal_point: countBy(recent, (m) => m.term_reveal_point),
      hook_type: countBy(recent, (m) => m.hook_type),
      mascot_position: countBy(recent, (m) => m.mascot_position),
      shot_profile: countBy(recent, (m) => m.shot_profile),
      subtitle_preset: countBy(recent, (m) => (typeof m.subtitle_preset === 'object' ? m.subtitle_preset?.id : m.subtitle_preset)),
      layout_combo: layoutCombos,
      cta: ctas,
      voiceover_source: countBy(recent, (m) => m.voiceover_source || m.voice?.source),
    },
    real_person_images: realPersonList,
    similarity_warnings: similarityWarnings,
    risk_signals: riskSignals,
    disclaimer: 'Bu rapor istatistiksel bir tahmin ve öz-denetim aracıdır; platform kararları için kesin sonuç iddia etmez.',
  };
}

export function formatVarietyReport(report) {
  const fmtMap = (obj) =>
    Object.entries(obj)
      .map(([k, v]) => `${k}: ${v}`)
      .join(', ') || '-';
  const lines = [
    `=== Çeşitlilik ve Öz-Denetim Raporu (Son ${report.total_analyzed} / Toplam ${report.total_in_manifests} video) ===`,
    `Modlar -> strict: ${report.modes.strict}, legacy: ${report.modes.legacy}`,
    `Format Oranı -> Shorts: ${report.formats.short}, Uzun: ${report.formats.long}`,
    `Süre Dağılımı -> min: ${report.duration_stats.min ?? '-'} sn, maks: ${report.duration_stats.max ?? '-'} sn, ort: ${report.duration_stats.avg ?? '-'} sn`,
    `Anlatım Yapısı -> ${fmtMap(report.distributions.narrative_structure)}`,
    `İskelet Türü -> ${fmtMap(report.distributions.skeleton_type)}`,
    `Terim Açılışı -> ${fmtMap(report.distributions.term_reveal_point)}`,
    `Hook Türü -> ${fmtMap(report.distributions.hook_type)}`,
    `Maskot Konumu -> ${fmtMap(report.distributions.mascot_position)}`,
    `Çekim Profili -> ${fmtMap(report.distributions.shot_profile)}`,
    `Altyazı Önayar -> ${fmtMap(report.distributions.subtitle_preset)}`,
    `CTA Dağılımı -> ${fmtMap(report.distributions.cta)}`,
    `Seslendirme Kaynağı -> ${fmtMap(report.distributions.voiceover_source)}`,
    `Gerçek Kişi Görseli Kullanımı -> ${report.real_person_images.length} adet`,
    '',
    'Benzerlik Uyarıları:',
    ...(report.similarity_warnings.length > 0 ? report.similarity_warnings.map((w) => `  - ${w}`) : ['  - Tespit edilmedi.']),
    '',
    'YPP öncesi risk işaretleri:',
    ...(report.risk_signals.length > 0 ? report.risk_signals.map((r) => `  ! ${r}`) : ['  - Belirgin şablon riski işareti görülmedi.']),
    `Not: ${report.disclaimer}`,
  ];
  return lines.join('\n');
}

function parseCliArgs(argv) {
  const opts = {};
  for (let i = 0; i < argv.length; i++) {
    const a = argv[i];
    if (!a.startsWith('--')) continue;
    const eq = a.indexOf('=');
    if (eq !== -1) opts[a.slice(2, eq)] = a.slice(eq + 1);
    else if (argv[i + 1] && !argv[i + 1].startsWith('--')) opts[a.slice(2)] = argv[++i];
    else opts[a.slice(2)] = 'true';
  }
  return opts;
}

if (process.argv[1] && fileURLToPath(import.meta.url) === path.resolve(process.argv[1])) {
  const args = parseCliArgs(process.argv.slice(2));
  const report = generateVarietyReport({
    manifestsDir: args['manifests-dir'] ? path.resolve(args['manifests-dir']) : MANIFESTS_DIR,
    limit: args.limit ? Number(args.limit) : 20,
  });
  if (args.json === 'true') {
    console.log(JSON.stringify(report, null, 2));
  } else {
    console.log(formatVarietyReport(report));
  }
}
