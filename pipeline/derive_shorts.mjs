import fs from 'node:fs';
import path from 'node:path';
import { execFileSync } from 'node:child_process';
import { fileURLToPath } from 'node:url';
import {
  ROOT_DIR,
  MANIFESTS_DIR,
  PRODUCTION_LOG_DIR,
  TOPIC_REGISTRY_PATH,
  REEL_HOOK_MAX_WORDS,
  normalizeTr,
  loadTopicRegistry,
  saveTopicRegistry,
} from './config.mjs';
import { loadManifestHistory } from './history.mjs';
import { generateManifest } from './generate_manifest.mjs';
import { validateManifest } from './validate_manifest.mjs';

function tokenizeTr(str) {
  return normalizeTr(str).split(' ').filter(Boolean);
}

function jaccardSimilarity(aTokens, bTokens) {
  if (aTokens.length === 0 || bTokens.length === 0) return 0;
  const setA = new Set(aTokens);
  const setB = new Set(bTokens);
  let inter = 0;
  for (const t of setA) if (setB.has(t)) inter++;
  const union = setA.size + setB.size - inter;
  return union === 0 ? 0 : inter / union;
}

function checkHookUniqueness(hookText, allManifests) {
  const normHook = normalizeTr(hookText);
  const tokens = tokenizeTr(hookText);
  for (const m of allManifests) {
    const prevHook = m?.hook_text;
    if (!prevHook || String(prevHook).toLocaleLowerCase('tr-TR') === 'unknown') continue;
    const prevNorm = normalizeTr(prevHook);
    if (normHook === prevNorm) {
      return `Hook cümlesi video_${m.id} ile birebir aynı.`;
    }
    const prevTokens = tokenizeTr(prevHook);
    const interCount = tokens.filter((t) => new Set(prevTokens).has(t)).length;
    const sim = jaccardSimilarity(tokens, prevTokens);
    if (interCount >= 3 && sim >= 0.65) {
      return `Hook cümlesi video_${m.id} hook'una aşırı benziyor (${Math.round(sim * 100)}% benzerlik: "${prevHook}").`;
    }
  }
  return null;
}

function fitsShortDurationRule(candDur, recentShortDurations = []) {
  if (candDur < 30 || candDur > 55) return false;
  const last = recentShortDurations.length > 0 ? recentShortDurations[recentShortDurations.length - 1] : null;
  if (last !== null && Math.abs(candDur - last) < 4) return false;
  const last10 = recentShortDurations.slice(-10);
  const close = last10.filter((d) => Math.abs(candDur - d) <= 2).length;
  return close <= 1;
}

function suggestWordBoundaryTrim(chapter, wordsFilePath, recentShortDurations = []) {
  const start = Number(chapter.start ?? chapter.start_sec ?? 0);
  const end = Number(chapter.end ?? start);
  const dur = Number((end - start).toFixed(2));
  const rawValid = dur >= 30 && dur <= 55 && fitsShortDurationRule(dur, recentShortDurations);
  if (rawValid) return null;

  if (wordsFilePath && fs.existsSync(wordsFilePath)) {
    try {
      const allW = JSON.parse(fs.readFileSync(wordsFilePath, 'utf-8')).words || [];
      const slice = allW.filter((w) => w.end > start && w.start < end);
      if (slice.length > 0) {
        const sentenceCandidates = slice
          .filter((w) => /[.?!"]$/.test(String(w.word || '')))
          .map((w) => ({ w, d: Number((w.end - start).toFixed(2)) }))
          .filter((x) => fitsShortDurationRule(x.d, recentShortDurations));
        const wordCandidates = slice
          .map((w) => ({ w, d: Number((w.end - start).toFixed(2)) }))
          .filter((x) => fitsShortDurationRule(x.d, recentShortDurations));
        const pick = (sentenceCandidates.length > 0 ? sentenceCandidates : wordCandidates)
          .sort((a, b) => Math.abs(a.d - 44) - Math.abs(b.d - 44))[0];
        if (pick) {
          return {
            original_dur_sec: dur,
            start_sec: start,
            end_sec: Number(pick.w.end.toFixed(2)),
            target_dur_sec: pick.d,
            cut_after_word: pick.w.word,
            reason: `Bölüm süresi (${dur} sn) Reels/süre kuralına uyması için kelime sınırında (${pick.d} sn) kesim önerildi.`,
          };
        }
      }
    } catch {}
  }

  let fallbackDur = dur > 55 ? 45 : (dur < 30 ? 35 : Math.round(dur));
  for (let d = 30; d <= 55; d++) {
    if (fitsShortDurationRule(d, recentShortDurations)) {
      fallbackDur = d;
      break;
    }
  }
  return {
    original_dur_sec: dur,
    start_sec: start,
    end_sec: Number(Math.min(end, start + fallbackDur).toFixed(2)),
    target_dur_sec: fallbackDur,
    cut_after_word: null,
    reason: `Bölüm süresi (${dur} sn) 30–55 sn ve ardışık süre farkı kuralı için ${fallbackDur} sn hedeflenmelidir.`,
  };
}

/**
 * Uzun videonun chapters.json dosyasından yalnızca reel_ready=true ve elle yazılmış
 * reel_hook + reel_outro içeren bölümleri dikey Reels olarak türetir.
 * Şablon hook/kapanış ASLA üretmez; eksikse veya benzerse hata verir.
 */
export function deriveShortsFromLong({
  parentManifestPath,
  chaptersPath = null,
  storyDir = null,
  manifestsDir = MANIFESTS_DIR,
  logDir = PRODUCTION_LOG_DIR,
  topicRegistryPath = manifestsDir === MANIFESTS_DIR ? TOPIC_REGISTRY_PATH : null,
  render = false,
  scale = 1,
} = {}) {
  const resolvedParent = path.resolve(parentManifestPath);
  if (!fs.existsSync(resolvedParent)) {
    throw new Error(`Ana uzun video manifesti bulunamadı: ${resolvedParent}`);
  }
  const parent = JSON.parse(fs.readFileSync(resolvedParent, 'utf-8'));
  if (parent.format !== 'long') {
    throw new Error(`Türetme yalnızca format="long" manifestlerden yapılır (mevcut: ${parent.format}).`);
  }

  const resolvedStoryDir = storyDir
    ? path.resolve(storyDir)
    : parent.story_slug
      ? path.join(ROOT_DIR, 'stories', parent.story_slug)
      : null;

  const resolvedChaptersPath = chaptersPath
    ? path.resolve(chaptersPath)
    : resolvedStoryDir && fs.existsSync(path.join(resolvedStoryDir, 'chapters.json'))
      ? path.join(resolvedStoryDir, 'chapters.json')
      : null;

  if (!resolvedChaptersPath || !fs.existsSync(resolvedChaptersPath)) {
    throw new Error(`chapters.json bulunamadı (${resolvedChaptersPath || 'belirtilmedi'}). Bölüm bazlı Reels türetmek için chapters.json zorunludur.`);
  }

  const rawCh = JSON.parse(fs.readFileSync(resolvedChaptersPath, 'utf-8'));
  const allChapters = Array.isArray(rawCh) ? rawCh : (rawCh.chapters || []);
  const reelChapters = allChapters
    .map((ch, idx) => ({ ch, idx: idx + 1 }))
    .filter(({ ch }) => ch && ch.reel_ready === true);

  if (reelChapters.length === 0) {
    throw new Error('chapters.json içinde reel_ready=true işaretli hiçbir bölüm bulunamadı.');
  }

  const wordsFilePath = resolvedStoryDir ? path.join(resolvedStoryDir, 'voice', 'words.json') : null;
  const allExistingManifests = loadManifestHistory({ manifestsDir });
  const derivedResults = [];

  for (const { ch, idx } of reelChapters) {
    const hook = String(ch.reel_hook || '').trim();
    const outro = String(ch.reel_outro || '').trim();
    if (!hook || !outro) {
      throw new Error(`Bölüm ${ch.id || idx} için reel_hook ve reel_outro elle yazılmalı; boş bırakılamaz ve şablon üretilmez.`);
    }
    const hookWords = hook.split(/\s+/).filter(Boolean);
    if (hookWords.length > REEL_HOOK_MAX_WORDS) {
      throw new Error(`Bölüm ${ch.id || idx} reel_hook en fazla ${REEL_HOOK_MAX_WORDS} kelime olmalı (mevcut: ${hookWords.length} kelime -> "${hook}").`);
    }

    const simErr = checkHookUniqueness(hook, [...allExistingManifests, ...derivedResults.map((r) => r.manifest)]);
    if (simErr) {
      throw new Error(`Bölüm ${ch.id || idx} reel_hook reddedildi: ${simErr}`);
    }

    const start = Number(ch.start ?? ch.start_sec ?? 0);
    const end = Number(ch.end ?? start);
    const rawDur = Number((end - start).toFixed(2));
    const recentShortDurations = [...allExistingManifests, ...derivedResults.map((r) => r.manifest)]
      .filter((m) => (m.format || 'short') === 'short')
      .map((m) => Number(m.duration_sec))
      .filter((n) => !Number.isNaN(n));
    const trimSuggestion = suggestWordBoundaryTrim(ch, wordsFilePath, recentShortDurations);
    const targetDur = trimSuggestion ? trimSuggestion.target_dur_sec : Math.round(rawDur);

    const shortId = `${parent.id}_reel_${ch.id || `ch${String(idx).padStart(2, '0')}`}`;
    const isPilotParent = parent.validation_mode === 'pilot' || parent.pilot === true;
    const { manifest, manifestPath, logPath } = generateManifest({
      id: shortId,
      konu: `${parent.konu} — ${ch.title}`,
      format: 'short',
      duration: targetDur,
      tarih: parent.tarih,
      storySlug: parent.story_slug || shortId,
      voiceoverSource: parent.voiceover_source || 'tts',
      humanVoiceRatio: parent.human_voice_ratio ?? 0,
      sensitive: Boolean(parent.sensitive_topic),
      hookText: hook,
      outroText: outro,
      title: `${ch.title} (${parent.konu})`,
      description: `${ch.summary_line || ch.title} — ${parent.konu} bölüm özeti.${parent.sensitive_topic ? ' Bu içerik bilgilendirme amaçlıdır, profesyonel destek yerine geçmez.' : ''}`,
      tags: [...(parent.metadata?.tags || []), ch.title].slice(0, 8),
      sources: parent.sources,
      parentId: parent.id,
      derivedFromSection: ch.title,
      sourceChapterId: ch.id || `ch${String(idx).padStart(2, '0')}`,
      sourceChapterIndex: idx,
      needsVoice: [hook, outro],
      trimSuggestion,
      manifestsDir,
      logDir,
    });

    if (isPilotParent) {
      manifest.pilot = true;
      manifest.validation_mode = 'pilot';
      fs.writeFileSync(manifestPath, JSON.stringify(manifest, null, 2), 'utf-8');
    }

    const validation = validateManifest(manifestPath, {
      manifestsDir,
      logDir,
      mode: isPilotParent ? 'pilot' : 'strict',
      topicRegistryPath,
    });
    if (!validation.ok) {
      throw new Error(`Türetilen Reel doğrulamadan geçemedi (${shortId}): ${JSON.stringify(validation.errors)}`);
    }

    let renderedPath = null;
    if (render && parent.story_slug) {
      execFileSync(
        'node',
        [
          'engine/render.mjs',
          parent.story_slug,
          `--chapter=${idx}`,
          '--format=short',
          '--reel',
          `--manifest=${manifestPath}`,
          `--scale=${scale}`,
        ],
        { cwd: ROOT_DIR, stdio: 'inherit' }
      );
      renderedPath = path.join(ROOT_DIR, 'stories', parent.story_slug, 'out', 'reels', `${ch.id || `ch${String(idx).padStart(2, '0')}`}_reel.mp4`);
    }

    derivedResults.push({
      manifest,
      manifestPath,
      logPath,
      chapterIndex: idx,
      chapterId: ch.id,
      section: ch.title,
      trimSuggestion,
      renderedPath,
    });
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
    console.error('Kullanım: node pipeline/derive_shorts.mjs --parent <manifests/video_long.json> [--chapters <chapters.json>] [--story <slug>] [--render] [--scale=0.5]');
    process.exit(1);
  }
  const results = deriveShortsFromLong({
    parentManifestPath: parentPath,
    chaptersPath: args.chapters || null,
    storyDir: args.story ? path.join(ROOT_DIR, 'stories', args.story) : null,
    manifestsDir: args['manifests-dir'] ? path.resolve(args['manifests-dir']) : MANIFESTS_DIR,
    logDir: args['log-dir'] ? path.resolve(args['log-dir']) : PRODUCTION_LOG_DIR,
    render: args.render === 'true',
    scale: args.scale ? Number(args.scale) : 1,
  });
  console.log(`Uzun videodan ${results.length} dikey Reels türetildi:`);
  for (const r of results) {
    console.log(`  - ${r.manifest.id} (${r.manifest.duration_sec} sn) | Bölüm: "${r.section}" -> ${r.manifestPath}`);
    console.log(`    needs_voice: ${JSON.stringify(r.manifest.needs_voice)}`);
    if (r.trimSuggestion) console.log(`    kesme önerisi: ${r.trimSuggestion.reason} (hedef=${r.trimSuggestion.target_dur_sec} sn, kelime=${r.trimSuggestion.cut_after_word || '-'})`);
    if (r.renderedPath) console.log(`    render: ${r.renderedPath}`);
  }
}
