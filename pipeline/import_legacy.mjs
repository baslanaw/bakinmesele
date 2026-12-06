import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import {
  STORIES_DIR,
  MANIFESTS_DIR,
  TOPIC_REGISTRY_PATH,
  FIXED_BRAND,
  SENSITIVE_TOPIC_KEYWORDS,
  normalizeTr,
  saveTopicRegistry,
} from './config.mjs';
import { loadCoveredTopicsFromMasterRules } from './history.mjs';

const SKIP_STORIES = new Set(['is-odasi', 'maskot-test']);

function stableSeedFromSlug(slug) {
  let h = 2166136261;
  for (let i = 0; i < slug.length; i++) {
    h ^= slug.charCodeAt(i);
    h = Math.imul(h, 16777619);
  }
  return (h >>> 0) % 900000000 + 100000;
}

function readOptional(filePath) {
  return fs.existsSync(filePath) ? fs.readFileSync(filePath, 'utf-8') : null;
}

function extractDuration(storyDir) {
  const cuesRaw = readOptional(path.join(storyDir, 'audio', 'cues.json'));
  if (cuesRaw) {
    try {
      const parsed = JSON.parse(cuesRaw);
      if (parsed.DUR) return Number(Number(parsed.DUR).toFixed(2));
    } catch {}
  }
  const storyJs = readOptional(path.join(storyDir, 'story.js'));
  if (storyJs) {
    const m = storyJs.match(/export\s+(?:let|const)\s+DUR\s*=\s*([\d.]+)/);
    if (m) return Number(Number(m[1]).toFixed(2));
  }
  return 'unknown';
}

function extractTopicAndSources(slug, storyDir) {
  const scriptMd = readOptional(path.join(storyDir, 'SCRIPT.md'));
  const storyJs = readOptional(path.join(storyDir, 'story.js'));

  let konu = null;
  if (scriptMd) {
    const h1 = scriptMd.split('\n').find((l) => /^#\s+/.test(l));
    if (h1) konu = h1.replace(/^#+\s*/, '').trim();
  }
  if (!konu && storyJs) {
    const firstComment = storyJs.split('\n').find((l) => /^\/\/\s+/.test(l));
    if (firstComment) {
      konu = firstComment.replace(/^\/\/\s*/, '').split('—')[1]?.trim() || firstComment.replace(/^\/\/\s*/, '').trim();
    }
  }
  if (!konu) konu = slug.replace(/-/g, ' ');

  const sources = [];
  if (scriptMd) {
    const secIdx = scriptMd.indexOf('### Kaynaklar');
    if (secIdx !== -1) {
      const rest = scriptMd.slice(secIdx);
      const nextSep = rest.indexOf('\n---');
      const block = nextSep === -1 ? rest : rest.slice(0, nextSep);
      for (const line of block.split('\n')) {
        const m = line.match(/^\s*\d+\.\s+(.+)$/);
        if (m) {
          const raw = m[1].replace(/\*/g, '').trim();
          const yearMatch = raw.match(/\b(1[5-9]\d{2}|20[0-2]\d)\b/);
          sources.push({
            calisma_olay_adi: raw,
            arastirmaci: 'unknown',
            yil: yearMatch ? Number(yearMatch[1]) : 'unknown',
            dogrulama_durumu: 'dogrulandi',
          });
        }
      }
    }
  }
  return { konu, sources };
}

function extractHookAndOutro(storyDir) {
  const wordsRaw = readOptional(path.join(storyDir, 'voice', 'words.json'));
  if (!wordsRaw) return { hook_text: 'unknown', outro_text: 'unknown' };
  try {
    const words = JSON.parse(wordsRaw).words || [];
    if (words.length === 0) return { hook_text: 'unknown', outro_text: 'unknown' };
    const tokens = words.map((w) => String(w.word || '').trim()).filter(Boolean);
    const firstEnd = tokens.findIndex((t, i) => i >= 2 && /[.?!]$/.test(t));
    const hookTokens = firstEnd !== -1 ? tokens.slice(0, Math.min(firstEnd + 1, 14)) : tokens.slice(0, 10);
    const hook_text = hookTokens.join(' ');
    const outro_text = tokens.slice(Math.max(0, tokens.length - 10)).join(' ');
    return { hook_text: hook_text || 'unknown', outro_text: outro_text || 'unknown' };
  } catch {
    return { hook_text: 'unknown', outro_text: 'unknown' };
  }
}

function extractBpm(storyDir) {
  const mixPy = readOptional(path.join(storyDir, 'audio', 'mix.py'));
  if (!mixPy) return 'unknown';
  const m = mixPy.match(/(?:BPM|bpm)\s*=\s*(\d+)|60(?:\.0)?\s*\/\s*(\d+)/);
  return m ? Number(m[1] || m[2]) : 'unknown';
}

function extractCharacters(storyDir) {
  const storyJs = readOptional(path.join(storyDir, 'story.js'));
  if (!storyJs) return [];
  const blockMatch = storyJs.match(/export\s+const\s+LOOK\s*=\s*\{([\s\S]*?)\n\};/);
  if (!blockMatch) return [];
  const keys = [...blockMatch[1].matchAll(/^\s{2}(\w+)\s*:/gm)]
    .map((m) => m[1])
    .filter((k) => k !== 'mascot');
  return keys.map((k) => ({
    id: `legacy_char_${k}`,
    ad: k,
    yas: 'unknown',
    kiyafet: 'unknown',
    sac_yuz_ozelligi: 'unknown',
    renk: 'unknown',
  }));
}

/**
 * Mevcut stories/ klasörünü salt-okunur okuyarak legacy manifest kayıtları ve topic_registry.json üretir.
 * stories/ klasörüne hiçbir şey yazmaz veya değiştirmez.
 */
export function importLegacyStories({
  storiesDir = STORIES_DIR,
  manifestsDir = MANIFESTS_DIR,
  topicRegistryPath = TOPIC_REGISTRY_PATH,
} = {}) {
  if (!fs.existsSync(storiesDir)) return { imported: [], unknownReport: [] };
  fs.mkdirSync(manifestsDir, { recursive: true });

  const dirs = fs.readdirSync(storiesDir).sort().filter((d) => {
    if (SKIP_STORIES.has(d)) return false;
    const p = path.join(storiesDir, d);
    return fs.statSync(p).isDirectory() && fs.existsSync(path.join(p, 'story.js'));
  });

  const imported = [];
  const unknownReport = [];

  for (let i = 0; i < dirs.length; i++) {
    const slug = dirs[i];
    const storyDir = path.join(storiesDir, slug);
    const storyStat = fs.statSync(path.join(storyDir, 'story.js'));
    const tarih = storyStat.mtime.toISOString().slice(0, 10);
    const duration_sec = extractDuration(storyDir);
    const { konu, sources } = extractTopicAndSources(slug, storyDir);
    const { hook_text, outro_text } = extractHookAndOutro(storyDir);
    const bpm = extractBpm(storyDir);
    const characters = extractCharacters(storyDir);
    const isSensitive = SENSITIVE_TOPIC_KEYWORDS.some((kw) => normalizeTr(konu).includes(normalizeTr(kw)));

    const manifest = {
      schema_version: '2.0.0',
      validation_mode: 'legacy',
      legacy: true,
      id: `legacy_${slug}`,
      story_slug: slug,
      konu,
      tarih,
      created_at: storyStat.mtime.toISOString(),
      sequence_index: i + 1,
      format: 'short',
      duration_sec,
      seed: stableSeedFromSlug(slug),
      brand_fixed: FIXED_BRAND,
      music: {
        track_id: `legacy_track_${slug}`,
        tempo_bpm: bpm,
        tonalite: 'unknown',
        enstruman_ailesi: 'unknown',
        license: {
          status: 'original_procedural',
          commercial_use: true,
          attribution_required: false,
        },
      },
      sfx_set: [],
      location: {
        id: `legacy_loc_${slug}`,
        tanim: 'unknown',
      },
      characters: characters.length > 0 ? characters : [{ id: 'unknown', yas: 'unknown', kiyafet: 'unknown', sac_yuz_ozelligi: 'unknown', renk: 'unknown' }],
      palette: 'unknown',
      layout_preset_id: 'unknown',
      mascot_position: 'unknown',
      shot_profile: 'unknown',
      subtitle_preset: 'unknown',
      label_preset: 'unknown',
      cta_text: 'unknown',
      narrative_structure: 'unknown',
      editing_rhythm: 'unknown',
      skeleton_type: 'unknown',
      term_reveal_point: 'unknown',
      hook_type: 'unknown',
      hook_text,
      outro_text,
      sources,
      voiceover_source: 'tts',
      human_voice_ratio: 0,
      voice: {
        source: 'tts',
        prosody_markup: 'unknown',
      },
      real_person_images: [],
      ai_likeness_of_real_person: false,
      sensitive_topic: isSensitive,
      metadata: {
        title: konu,
        description: 'unknown',
        tags: [slug],
        altered_or_synthetic_content: true,
      },
    };

    const outPath = path.join(manifestsDir, `video_legacy_${slug}.json`);
    fs.writeFileSync(outPath, JSON.stringify(manifest, null, 2), 'utf-8');

    const unknownFields = [];
    if (manifest.duration_sec === 'unknown') unknownFields.push('duration_sec');
    if (manifest.music.tempo_bpm === 'unknown') unknownFields.push('music.tempo_bpm');
    unknownFields.push('music.tonalite', 'music.enstruman_ailesi', 'location.tanim', 'palette', 'layout_preset_id', 'mascot_position', 'shot_profile', 'subtitle_preset', 'label_preset', 'cta_text', 'narrative_structure', 'skeleton_type', 'term_reveal_point', 'hook_type', 'metadata.description');
    if (manifest.hook_text === 'unknown') unknownFields.push('hook_text');
    if (manifest.outro_text === 'unknown') unknownFields.push('outro_text');
    if (sources.length === 0) unknownFields.push('sources');

    imported.push({ slug, outPath, manifest });
    unknownReport.push({ id: manifest.id, slug, unknownFields });
  }

  // topic_registry.json oluştur/güncelle
  const masterTopics = loadCoveredTopicsFromMasterRules();
  const registryEntries = [];
  const seen = new Set();

  for (const imp of imported) {
    const k = normalizeTr(imp.manifest.konu);
    seen.add(k);
    registryEntries.push({
      konu: imp.manifest.konu,
      durum: 'islendi',
      video_id: imp.manifest.id,
      story_slug: imp.slug,
      format: 'short',
      legacy: true,
      derived_shorts: [],
    });
  }
  for (const mt of masterTopics) {
    const nm = normalizeTr(mt);
    const already = registryEntries.some(
      (e) => normalizeTr(e.konu) === nm || (e.story_slug && nm.includes(normalizeTr(e.story_slug.replace(/-/g, ' '))))
    );
    if (!already && !seen.has(nm)) {
      seen.add(nm);
      registryEntries.push({
        konu: mt,
        durum: 'islendi',
        video_id: null,
        story_slug: null,
        format: 'short',
        legacy: true,
        derived_shorts: [],
      });
    }
  }

  saveTopicRegistry(
    {
      version: '1.0.0',
      updated_at: new Date().toISOString(),
      topics: registryEntries,
    },
    topicRegistryPath
  );

  return { imported, unknownReport, topicRegistryPath };
}

if (process.argv[1] && fileURLToPath(import.meta.url) === path.resolve(process.argv[1])) {
  const { imported, unknownReport, topicRegistryPath } = importLegacyStories();
  console.log(`Legacy içe aktarma tamamlandı: ${imported.length} video işlendi (stories/ değiştirilmedi).`);
  console.log(`Konu kaydı güncellendi: ${topicRegistryPath}`);
  for (const item of unknownReport) {
    console.log(`  - ${item.id}: unknown alan sayısı = ${item.unknownFields.length} (${item.unknownFields.slice(0, 6).join(', ')}...)`);
  }
}
