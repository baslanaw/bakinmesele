import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import {
  PRODUCTION_LOG_DIR,
  TOPIC_REGISTRY_PATH,
  normalizeTr,
  loadTopicRegistry,
  saveTopicRegistry,
} from './config.mjs';

/**
 * Uzun videonun özet ve bölümlerinden konuyu yeniden araştırmadan 6-7 slaytlık carousel planı çıkarır.
 */
export function deriveCarouselFromLong({
  parentManifestPath,
  slideCount = 7,
  outDir = null,
  logDir = PRODUCTION_LOG_DIR,
  topicRegistryPath = TOPIC_REGISTRY_PATH,
} = {}) {
  const resolvedParent = path.resolve(parentManifestPath);
  if (!fs.existsSync(resolvedParent)) {
    throw new Error(`Ana uzun video manifesti bulunamadı: ${resolvedParent}`);
  }
  const parent = JSON.parse(fs.readFileSync(resolvedParent, 'utf-8'));
  const targetSlides = Math.max(6, Math.min(7, Number(slideCount) || 7));
  const chapters = Array.isArray(parent.chapters) && parent.chapters.length > 0
    ? parent.chapters
    : [{ title: parent.konu, start_sec: 0 }];
  const sourcesText = (parent.sources || [])
    .map((s) => `${s.arastirmaci || s['araştırmacı'] || ''} (${s.yil || s['yıl'] || ''})`)
    .filter(Boolean)
    .join(', ');

  const slides = [];
  slides.push({
    slide_no: 1,
    tur: 'kapak',
    baslik: parent.metadata?.title || parent.konu,
    kisa_metin: parent.hook_text || `${parent.konu} neden sandığından daha sık karşına çıkar?`,
    gorsel_notu: `Koyu gece laciverti kapak, konuya özel yumurta-kafa karakter (${parent.palette?.[0] || '#233868'}).`,
    kaynak_bolum: chapters[0]?.title || 'Giriş',
  });

  const bodySlots = targetSlides - 2;
  for (let i = 0; i < bodySlots; i++) {
    const chap = chapters[i % chapters.length];
    const isLastBody = i === bodySlots - 1;
    slides.push({
      slide_no: i + 2,
      tur: isLastBody ? 'pratik_cikarim' : 'bolum_ozeti',
      baslik: isLastBody ? 'Günlük Hayatta Ne İşine Yarar?' : chap.title,
      kisa_metin: isLastBody
        ? (parent.outro_text || 'Bu örüntüyü fark ettiğinde ilk tepkini gözlemlemek kontrolü geri verir.')
        : `${parent.konu} kapsamında "${chap.title}" adımının temel mekanizması ve somut örneği.`,
      gorsel_notu: `${parent.location?.ad || 'Sahne'} arka planında kısa diyagram / iki yumurta-kafa karakter karşılaştırması.`,
      kaynak_bolum: chap.title,
    });
  }

  slides.push({
    slide_no: targetSlides,
    tur: 'kapanis_ve_kaynak',
    baslik: 'Özet ve Kaynaklar',
    kisa_metin: `${parent.cta_text || 'Tam vaka incelemesi kanalda yayında.'}${sourcesText ? ` | Kaynak: ${sourcesText}` : ''}`,
    gorsel_notu: 'Sade kaynak kartı ve @bakinmesele alt imzası.',
    kaynak_bolum: 'Kapanış',
  });

  const plan = {
    parent_id: String(parent.id),
    konu: parent.konu,
    slide_count: slides.length,
    created_at: new Date().toISOString(),
    re_researched: false,
    slides,
  };

  const targetDir = outDir
    ? path.resolve(outDir)
    : path.join(logDir, `video_${parent.id}`);
  fs.mkdirSync(targetDir, { recursive: true });

  const jsonPath = path.join(targetDir, 'carousel_plan.json');
  fs.writeFileSync(jsonPath, JSON.stringify(plan, null, 2), 'utf-8');

  const mdLines = [
    `# Carousel Planı (${slides.length} Slayt) — ${parent.konu}`,
    '',
    `- **Kaynak Uzun Video:** video_${parent.id}`,
    '- **Ek Araştırma Yapılmadı:** Uzun video özeti ve bölümlerinden türetildi.',
    '',
    ...slides.map(
      (s) =>
        `## Slayt ${s.slide_no} (${s.tur})\n` +
        `- **Başlık:** ${s.baslik}\n` +
        `- **Kısa Metin:** ${s.kisa_metin}\n` +
        `- **Görsel Notu:** ${s.gorsel_notu}\n` +
        `- **Bölüm:** ${s.kaynak_bolum}\n`
    ),
  ];
  const mdPath = path.join(targetDir, 'carousel_plan.md');
  fs.writeFileSync(mdPath, mdLines.join('\n'), 'utf-8');

  if (topicRegistryPath && fs.existsSync(topicRegistryPath)) {
    const reg = loadTopicRegistry(topicRegistryPath);
    const entry = (reg.topics || []).find(
      (t) =>
        normalizeTr(t.konu) === normalizeTr(parent.konu) ||
        String(t.video_id || '') === String(parent.id)
    );
    if (entry) {
      entry.derived_carousel = path.relative(path.resolve(targetDir, '../..'), jsonPath);
      saveTopicRegistry(reg, topicRegistryPath);
    }
  }

  return { plan, jsonPath, mdPath };
}

function parseCliArgs(argv) {
  const opts = { positional: [] };
  for (let i = 0; i < argv.length; i++) {
    const a = argv[i];
    if (!a.startsWith('--')) { opts.positional.push(a); continue; }
    const eq = a.indexOf('=');
    if (eq !== -1) opts[a.slice(2, eq)] = a.slice(eq + 1);
    else if (argv[i + 1] && !argv[i + 1].startsWith('--')) { opts[a.slice(2)] = argv[++i]; }
    else opts[a.slice(2)] = 'true';
  }
  return opts;
}

if (process.argv[1] && fileURLToPath(import.meta.url) === path.resolve(process.argv[1])) {
  const args = parseCliArgs(process.argv.slice(2));
  const parentPath = args.parent || args.positional[0];
  if (!parentPath) {
    console.error('Kullanım: node pipeline/derive_carousel.mjs --parent <manifests/video_long.json> [--slides 6|7] [--out-dir <dir>]');
    process.exit(1);
  }
  const { jsonPath, mdPath, plan } = deriveCarouselFromLong({
    parentManifestPath: parentPath,
    slideCount: args.slides ? Number(args.slides) : 7,
    outDir: args['out-dir'] || null,
  });
  console.log(`Carousel planı oluşturuldu (${plan.slide_count} slayt):`);
  console.log(`  JSON: ${jsonPath}`);
  console.log(`  MD  : ${mdPath}`);
}
