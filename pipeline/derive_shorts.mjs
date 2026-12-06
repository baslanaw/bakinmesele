import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import {
  MANIFESTS_DIR,
  PRODUCTION_LOG_DIR,
  TOPIC_REGISTRY_PATH,
  normalizeTr,
  loadTopicRegistry,
  saveTopicRegistry,
} from './config.mjs';
import { generateManifest } from './generate_manifest.mjs';
import { validateManifest } from './validate_manifest.mjs';

function extractSectionSummary(scriptText, sectionTitle, fallbackKonu) {
  if (!scriptText) {
    return `${fallbackKonu} içinde "${sectionTitle}" bölümünün günlük hayattaki pratik karşılığı.`;
  }
  const lines = scriptText.split('\n');
  const normTarget = normalizeTr(sectionTitle);
  const idx = lines.findIndex((l) => l.startsWith('#') && normalizeTr(l).includes(normTarget));
  if (idx === -1) {
    return `${fallbackKonu} — "${sectionTitle}" odağında bağımsız kısa inceleme.`;
  }
  const collected = [];
  for (let i = idx + 1; i < lines.length; i++) {
    if (lines[i].startsWith('#')) break;
    const t = lines[i].trim();
    if (t) collected.push(t);
    if (collected.join(' ').length > 220) break;
  }
  return collected.join(' ') || `${fallbackKonu} — "${sectionTitle}" odağında bağımsız kısa inceleme.`;
}

/**
 * Bir uzun videonun bölümlerinden (chapters) 2-3 kısa video manifesti ve taslağı türetir.
 * Aynı konu baştan araştırılmaz; hook ve kapanış mutlaka yeniden yazılır.
 */
export function deriveShortsFromLong({
  parentManifestPath,
  scriptPath = null,
  count = 3,
  manifestsDir = MANIFESTS_DIR,
  logDir = PRODUCTION_LOG_DIR,
  topicRegistryPath = manifestsDir === MANIFESTS_DIR ? TOPIC_REGISTRY_PATH : null,
} = {}) {
  const resolvedParent = path.resolve(parentManifestPath);
  if (!fs.existsSync(resolvedParent)) {
    throw new Error(`Ana uzun video manifesti bulunamadı: ${resolvedParent}`);
  }
  const parent = JSON.parse(fs.readFileSync(resolvedParent, 'utf-8'));
  if (parent.format !== 'long') {
    throw new Error(`Türetme yalnızca format="long" manifestlerden yapılır (mevcut: ${parent.format}).`);
  }
  const chapters = Array.isArray(parent.chapters) ? parent.chapters : [];
  if (chapters.length < 2) {
    throw new Error('Uzun videoda türetme için en az 2 bölüm (chapters) bulunmalıdır.');
  }

  let scriptText = '';
  const candidateScript = scriptPath
    ? path.resolve(scriptPath)
    : path.join(logDir, `video_${parent.id}`, 'script_v1.md');
  if (fs.existsSync(candidateScript)) {
    scriptText = fs.readFileSync(candidateScript, 'utf-8');
  }

  const targetCount = Math.max(2, Math.min(3, Number(count) || 3, chapters.length));
  // Giriş dışındaki bölümlere öncelik ver, yetmezse ilk bölümü de ekle
  const orderedChapters = chapters.length > targetCount
    ? chapters.slice(1, 1 + targetCount)
    : chapters.slice(0, targetCount);

  const hookAngles = [
    (sec) => `Çoğu kişi "${sec}" anında neden tam tersi tepki verir?`,
    (sec) => `"${sec}" detayını fark ettiğinde olay nasıl değişir?`,
    (sec) => `Bir dakikanı ayır: "${sec}" aslında neyi ele veriyor?`,
  ];
  const outroAngles = [
    (sec) => `Bu kısım "${sec}" penceresiydi; tam vaka analizini uzun bölümde izleyebilirsin.`,
    (sec) => `Bir dahaki sefere "${sec}" işaretini gördüğünde sadece durup gözlemle.`,
    (sec) => `Asıl kırılma tam da burada başlar; devamını uzun bölümde açtık.`,
  ];

  const derivedResults = [];
  for (let i = 0; i < orderedChapters.length; i++) {
    const chap = orderedChapters[i];
    const shortId = `${parent.id}_short_${i + 1}`;
    const summary = extractSectionSummary(scriptText, chap.title, parent.konu);
    const rewrittenHook = hookAngles[i % hookAngles.length](chap.title);
    const rewrittenOutro = outroAngles[i % outroAngles.length](chap.title);

    const { manifest, manifestPath, logPath } = generateManifest({
      id: shortId,
      konu: `${parent.konu} — ${chap.title}`,
      format: 'short',
      tarih: parent.tarih,
      storySlug: shortId,
      voiceoverSource: parent.voiceover_source || 'tts',
      humanVoiceRatio: parent.human_voice_ratio ?? 0,
      sensitive: Boolean(parent.sensitive_topic),
      hookText: rewrittenHook,
      outroText: rewrittenOutro,
      title: `${chap.title} (${parent.konu})`,
      description: `${summary}${parent.sensitive_topic ? ' Bu içerik bilgilendirme amaçlıdır, profesyonel destek yerine geçmez.' : ''}`,
      tags: [...(parent.metadata?.tags || []), chap.title].slice(0, 8),
      sources: parent.sources,
      parentId: parent.id,
      derivedFromSection: chap.title,
      manifestsDir,
      logDir,
    });

    const validation = validateManifest(manifestPath, {
      manifestsDir,
      logDir,
      mode: 'strict',
      topicRegistryPath,
    });
    if (!validation.ok) {
      throw new Error(
        `Türetilen kısa video doğrulamadan geçemedi (${shortId}): ${JSON.stringify(validation.errors)}`
      );
    }
    derivedResults.push({ manifest, manifestPath, logPath, section: chap.title });
  }

  if (topicRegistryPath && fs.existsSync(topicRegistryPath)) {
    const reg = loadTopicRegistry(topicRegistryPath);
    const entry = (reg.topics || []).find(
      (t) =>
        normalizeTr(t.konu) === normalizeTr(parent.konu) ||
        String(t.video_id || '') === String(parent.id)
    );
    if (entry) {
      const existing = new Set(entry.derived_shorts || []);
      for (const r of derivedResults) existing.add(r.manifest.id);
      entry.derived_shorts = [...existing];
      saveTopicRegistry(reg, topicRegistryPath);
    }
  }

  return derivedResults;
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
    console.error('Kullanım: node pipeline/derive_shorts.mjs --parent <manifests/video_long.json> [--script <script.md>] [--count 2|3]');
    process.exit(1);
  }
  const results = deriveShortsFromLong({
    parentManifestPath: parentPath,
    scriptPath: args.script || null,
    count: args.count ? Number(args.count) : 3,
    manifestsDir: args['manifests-dir'] ? path.resolve(args['manifests-dir']) : MANIFESTS_DIR,
    logDir: args['log-dir'] ? path.resolve(args['log-dir']) : PRODUCTION_LOG_DIR,
  });
  console.log(`Uzun videodan ${results.length} kısa video manifesti türetildi:`);
  for (const r of results) {
    console.log(`  - ${r.manifest.id} (${r.manifest.duration_sec} sn) | Bölüm: "${r.section}" -> ${r.manifestPath}`);
  }
}
