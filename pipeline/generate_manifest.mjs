import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import {
  FIXED_BRAND,
  MANIFESTS_DIR,
  PRODUCTION_LOG_DIR,
  POOLS_DIR,
  MUSIC_TRACK_WINDOW,
  MUSIC_ATTR_WINDOW,
  LOCATION_WINDOW,
  CHARACTER_WINDOW,
  SFX_COMBO_WINDOW,
  SFX_TRANSITION_WINDOW,
  SIGNATURE_PHRASE_COOLDOWN,
  LAYOUT_COMBO_WINDOW,
  CTA_REPEAT_WINDOW,
  CTA_NONE_CADENCE,
  TERM_REVEAL_WINDOW,
  TERM_REVEAL_MAX_IN_WINDOW,
  SENSITIVE_TOPIC_KEYWORDS,
  HUMAN_CHECKLIST_ITEMS,
  isKnownValue,
  normalizeTr,
  loadPools,
} from './config.mjs';
import { loadManifestHistory } from './history.mjs';
import {
  createRng,
  generateUniqueSeed,
  pickOne,
  pickMany,
  pickWeightedDuration,
} from './prng.mjs';

const DEFAULT_PUBLISH_DAYS = [
  'Pazartesi', 'Salı', 'Çarşamba', 'Perşembe', 'Cuma', 'Cumartesi', 'Pazar',
];
const DEFAULT_PUBLISH_HOURS = [
  '12:15', '14:40', '17:20', '18:50', '19:35', '20:15', '21:10', '21:45',
];

function getField(obj, ...keys) {
  for (const k of keys) {
    if (obj && obj[k] !== undefined && obj[k] !== null) return obj[k];
  }
  return undefined;
}

function getCharacterId(ch) {
  const id = typeof ch === 'string' ? ch : ch?.id;
  return isKnownValue(id) ? id : null;
}

function getLocationId(loc) {
  const id = typeof loc === 'string' ? loc : loc?.id;
  return isKnownValue(id) ? id : null;
}

function getSfxComboKey(sfxSet) {
  if (!Array.isArray(sfxSet)) return '';
  return sfxSet
    .map((s) => (typeof s === 'string' ? s : s?.id))
    .filter(isKnownValue)
    .sort()
    .join('|');
}

function getTransitionIds(sfxSet) {
  if (!Array.isArray(sfxSet)) return [];
  return sfxSet
    .filter((s) => {
      if (typeof s === 'string') return s.startsWith('sfx_tr_');
      const t = normalizeTr(s?.tur || s?.type || '');
      return t === 'gecis' || t === 'transition' || String(s?.id || '').startsWith('sfx_tr_');
    })
    .map((s) => (typeof s === 'string' ? s : s?.id))
    .filter(isKnownValue);
}

function formatTimestamp(sec) {
  const s = Math.max(0, Math.floor(Number(sec) || 0));
  const m = String(Math.floor(s / 60)).padStart(2, '0');
  const rem = String(s % 60).padStart(2, '0');
  return `${m}:${rem}`;
}

function buildDefaultChapters(konu, durationSec, pools, rng) {
  const dur = Math.max(240, Math.round(Number(durationSec) || 300));
  const count = Math.max(6, Math.min(8, Math.round(dur / 55)));
  const titleTemplates = [
    `${konu}: Ana Soru`,
    'İlk İpucu ve Gerçek Olay',
    'Deneyin Perde Arkası',
    'Zihindeki Gizli Mekanizma',
    'Günlük Hayatta Tuzak Anları',
    'Karşılaştırma: İki Farklı Tepki',
    'Yaygın Yanılgının Çöküşü',
    'Ana Sorunun Cevabı',
  ];
  const locs = pools.locations || [];
  const pals = pools.palettes || [];
  let prevLoc = null;
  let prevPal = null;

  const chapters = [];
  let cursor = 0;
  for (let i = 0; i < count; i++) {
    const remaining = dur - cursor;
    const leftCount = count - i;
    const chDur = i === count - 1 ? remaining : Math.max(40, Math.min(70, Math.round(remaining / leftCount)));
    const locCand = locs.filter((l) => l.id !== prevLoc);
    const palCand = pals.filter((p) => p.id !== prevPal);
    const pickedLoc = locCand.length ? pickOne(rng, locCand) : { id: `set_${i}` };
    const pickedPal = palCand.length ? pickOne(rng, palCand) : { id: `pal_${i}` };
    prevLoc = pickedLoc.id;
    prevPal = pickedPal.id;
    chapters.push({
      id: `ch${String(i + 1).padStart(2, '0')}`,
      title: titleTemplates[i] || `Bölüm ${i + 1}`,
      start_sec: cursor,
      start: cursor,
      end: cursor + chDur,
      set_id: pickedLoc.id,
      palette_id: pickedPal.id,
    });
    cursor += chDur;
  }
  return chapters;
}

function buildDefaultPatternInterrupts(durationSec, pools, rng) {
  const dur = Math.max(240, Math.round(Number(durationSec) || 300));
  const piPool = (pools.patternInterrupts && pools.patternInterrupts.length > 0)
    ? pools.patternInterrupts
    : [
        { id: 'infographic_card', default_dur_sec: 3.5 },
        { id: 'overhead_wide', default_dur_sec: 3.2 },
        { id: 'side_by_side_compare', default_dur_sec: 3.8 },
        { id: 'mascot_direct_question', default_dur_sec: 3.2 },
        { id: 'silence_beat', default_dur_sec: 1.4 },
        { id: 'timeline_scale', default_dur_sec: 3.6 },
        { id: 'mini_diagram', default_dur_sec: 3.8 },
      ];
  const out = [];
  let t = 24;
  let prevType = null;
  // İlk 4 farklı türü garanti etmek için başlangıçta sırayı karıştır
  const shuffled = [...piPool];
  for (let i = shuffled.length - 1; i > 0; i--) {
    const j = Math.floor(rng() * (i + 1));
    [shuffled[i], shuffled[j]] = [shuffled[j], shuffled[i]];
  }
  let idx = 0;
  while (t <= dur - 18) {
    let chosen;
    if (idx < shuffled.length && shuffled[idx].id !== prevType) {
      chosen = shuffled[idx];
    } else {
      const cands = piPool.filter((p) => p.id !== prevType);
      chosen = pickOne(rng, cands);
    }
    prevType = chosen.id;
    out.push({
      t: Math.round(t),
      type: chosen.id,
      dur: chosen.default_dur_sec || 3.2,
    });
    idx++;
    t += 28 + Math.floor(rng() * 5); // 28..32 sn (<= 35 sn garanti)
  }
  if (out.length === 0 || dur - out[out.length - 1].t > 35) {
    const cands = piPool.filter((p) => p.id !== prevType);
    const chosen = pickOne(rng, cands);
    out.push({
      t: Math.max(20, dur - 22),
      type: chosen.id,
      dur: chosen.default_dur_sec || 3.2,
    });
  }
  return out;
}

function buildDefaultIntensityCurve(chapters, durationSec) {
  if (!Array.isArray(chapters) || chapters.length === 0) {
    return [
      { t: 0, level: 0.65 },
      { t: Math.round(durationSec * 0.5), level: 0.90 },
      { t: Math.round(durationSec), level: 0.72 },
    ];
  }
  return chapters.map((c, i) => ({
    t: Number(c.start_sec ?? c.start ?? 0),
    level: Number((0.62 + 0.32 * Math.sin((Math.PI * (i + 0.5)) / chapters.length)).toFixed(2)),
  }));
}

function buildProductionLog({ manifest, logDir, sourcesFileNote = '' }) {
  const folderName = `video_${manifest.id}`;
  const videoLogDir = path.join(logDir, folderName);
  fs.mkdirSync(videoLogDir, { recursive: true });

  fs.writeFileSync(
    path.join(videoLogDir, 'manifest.json'),
    JSON.stringify(manifest, null, 2),
    'utf-8'
  );

  const scriptPath = path.join(videoLogDir, 'script_v1.md');
  if (!fs.existsSync(scriptPath)) {
    const voiceHint = manifest.voiceover_source === 'human'
      ? 'İnsan sesi (kanal sahibi kaydı)'
      : manifest.voiceover_source === 'mixed'
        ? `Karma seslendirme (İnsan oranı: %${Math.round((manifest.human_voice_ratio || 0) * 100)} + TTS)`
        : 'ElevenLabs TTS (SSML / vokal etiketli)';
    const chapterLines = Array.isArray(manifest.chapters) && manifest.chapters.length > 0
      ? ['', '## Bölümler (Chapters)', ...manifest.chapters.map((c) => `- \`${formatTimestamp(c.start_sec)}\` ${c.title}`)]
      : [];
    const scriptContent = [
      `# Senaryo Taslağı v1 — ${manifest.konu} (video_${manifest.id})`,
      '',
      `- **Format:** ${manifest.format} (${manifest.duration_sec} sn)`,
      `- **Anlatım Yapısı:** ${manifest.narrative_structure_label || manifest.narrative_structure}`,
      `- **İskelet / Terim Açılışı:** ${manifest.skeleton_type} / ${manifest.term_reveal_point}`,
      `- **Hook Türü:** ${manifest.hook_type}`,
      `- **Anlatı Türü:** ${manifest.narrative_type}`,
      `- **Yerleşim:** ${manifest.layout_preset_id} (${manifest.mascot_position}, ${manifest.shot_profile})`,
      `- **Kurgu Ritmi:** ${manifest.editing_rhythm?.ad || manifest.editing_rhythm?.id || ''}`,
      `- **Seslendirme:** ${voiceHint}`,
      `- **Ana Mekan:** ${manifest.location?.ad || manifest.location?.id}`,
      `- **Ana Karakter:** ${manifest.characters?.[0]?.ad || manifest.characters?.[0]?.id}`,
      manifest.parent_id ? `- **Türetildiği Uzun Video:** video_${manifest.parent_id} (${manifest.derived_from_section})` : null,
      ...chapterLines,
      '',
      '## Hook',
      manifest.hook_text || '(Hook cümlesi buraya yazılacak)',
      '',
      '## Gelişme ve Kanala Özgü Yorum ("Ne işime yarar?")',
      '(Gerçek çalışma/olay özeti ve izleyiciye pratik çıkarım buraya yazılacak.)',
      '',
      '## Kapanış & CTA',
      manifest.outro_text || '(Kapanış cümlesi buraya yazılacak)',
      manifest.cta_text ? `CTA: ${manifest.cta_text}` : 'CTA: (Çağrısız kapanış)',
      '',
      '## Revizyon Geçmişi',
      `- ${manifest.tarih}: İlk taslak manifest ile oluşturuldu.`,
      '',
    ]
      .filter((l) => l !== null)
      .join('\n');
    fs.writeFileSync(scriptPath, scriptContent, 'utf-8');
  }

  const researchPath = path.join(videoLogDir, 'research_notes.md');
  if (!fs.existsSync(researchPath)) {
    const sourceLines = (manifest.sources || []).map((s, idx) => {
      const name = getField(s, 'calisma_olay_adi', 'çalışma/olay adı', 'ad') || 'Belirtilmedi';
      const researcher = getField(s, 'arastirmaci', 'araştırmacı') || 'Belirtilmedi';
      const year = getField(s, 'yil', 'yıl') || 'Belirtilmedi';
      const status = getField(s, 'dogrulama_durumu', 'doğrulama_durumu') || 'beklemede';
      const url = s.url || s.kaynak_link || '-';
      return `${idx + 1}. **${name}** — ${researcher} (${year}) | Durum: \`${status}\` | Bağlantı: ${url}`;
    });
    const researchContent = [
      `# Araştırma Notları — ${manifest.konu} (video_${manifest.id})`,
      '',
      `- **Tarih:** ${manifest.tarih}`,
      sourcesFileNote ? `- **Kaynak Dosyası:** ${sourcesFileNote}` : null,
      '',
      '## Kaynaklar',
      ...(sourceLines.length > 0 ? sourceLines : ['- Henüz doğrulanmış kaynak eklenmedi.']),
      '',
      '## Doğrulama Notları',
      '- Rakamlar ve tarihler birden fazla güvenilir kaynaktan teyit edilmelidir.',
      '- Emin olunmayan bilgi senaryoya alınmaz.',
      '- Gerçek kişi fotoğrafı yerine varsayılan olarak kaynak kartı/çizim kullanılır.',
      '',
    ]
      .filter((l) => l !== null)
      .join('\n');
    fs.writeFileSync(researchPath, researchContent, 'utf-8');
  }

  const checklistPath = path.join(videoLogDir, 'checklist.md');
  if (!fs.existsSync(checklistPath)) {
    const checklistContent = [
      `# Yayın Öncesi İnsan Kontrol Listesi — video_${manifest.id}`,
      '',
      `Konu: **${manifest.konu}**`,
      `Tarih: ${manifest.tarih}`,
      '',
      ...HUMAN_CHECKLIST_ITEMS.map((item) => `[ ] ${item}`),
      '',
      'Durum: BEKLEMEDE',
      'Not: Yayın adımına geçmek için tüm kutucuklar `[x]` olarak işaretlenmeli ve alt satıra `ONAY` yazılmalıdır.',
      '',
    ].join('\n');
    fs.writeFileSync(checklistPath, checklistContent, 'utf-8');
  }

  const refsPath = path.join(videoLogDir, 'project_refs.json');
  if (!fs.existsSync(refsPath)) {
    const refs = {
      video_id: String(manifest.id),
      story_slug: manifest.story_slug || null,
      manifest_path: `manifests/video_${manifest.id}.json`,
      story_file: manifest.story_slug ? `stories/${manifest.story_slug}/story.js` : null,
      voice_file: manifest.story_slug ? `stories/${manifest.story_slug}/voice/voice.wav` : null,
      audio_mix: manifest.story_slug ? `stories/${manifest.story_slug}/audio/mix.wav` : null,
      final_video: null,
      srt_file: null,
      updated_at: new Date().toISOString(),
    };
    fs.writeFileSync(refsPath, JSON.stringify(refs, null, 2), 'utf-8');
  }

  return videoLogDir;
}

/**
 * Kurallara uygun yeni bir video manifesti üretir ve diske yazar.
 */
export function generateManifest(options = {}) {
  const {
    id,
    konu,
    format = 'short',
    duration = null,
    seed: explicitSeed = null,
    tarih = new Date().toISOString().slice(0, 10),
    storySlug = null,
    voiceSource = 'tts',
    voiceoverSource = null,
    humanVoiceRatio = null,
    humanSegments = [],
    sensitive = null,
    hookText = null,
    outroText = null,
    title = null,
    description = null,
    tags = null,
    sources = null,
    usesSignaturePhrase = false,
    parentId = null,
    derivedFromSection = null,
    chapters = null,
    patternInterrupts = null,
    intensityCurve = null,
    needsVoice = null,
    sourceChapterId = null,
    sourceChapterIndex = null,
    trimSuggestion = null,
    realPersonImages = [],
    aiLikenessOfRealPerson = false,
    isCompilation = false,
    compilationNewAnalysis = null,
    validationMode = 'strict',
    manifestsDir = MANIFESTS_DIR,
    logDir = PRODUCTION_LOG_DIR,
    poolsDir = POOLS_DIR,
    createLog = true,
  } = options;

  if (!id || !String(id).trim()) {
    throw new Error('video id zorunludur (--id).');
  }
  if (!konu || !String(konu).trim()) {
    throw new Error('konu zorunludur (--konu).');
  }
  if (format !== 'short' && format !== 'long') {
    throw new Error(`Geçersiz format: ${format}. "short" veya "long" olmalı.`);
  }

  const effectiveVoiceoverSource = voiceoverSource || voiceSource || 'tts';
  if (!['tts', 'human', 'mixed'].includes(effectiveVoiceoverSource)) {
    throw new Error(`Geçersiz voiceover_source: ${effectiveVoiceoverSource}`);
  }
  const effectiveHumanRatio = humanVoiceRatio !== null && humanVoiceRatio !== undefined
    ? Number(humanVoiceRatio)
    : effectiveVoiceoverSource === 'human'
      ? 1.0
      : effectiveVoiceoverSource === 'mixed'
        ? 0.35
        : 0.0;

  const pools = loadPools(poolsDir);
  const history = loadManifestHistory({ manifestsDir, excludeId: id });
  const usedSeeds = new Set(
    history.map((m) => Number(m.seed)).filter((n) => !Number.isNaN(n) && n > 0)
  );

  const seed = explicitSeed !== null && explicitSeed !== undefined
    ? Number(explicitSeed)
    : generateUniqueSeed(usedSeeds);
  if (!Number.isInteger(seed) || seed <= 0) {
    throw new Error(`Geçersiz seed: ${seed}`);
  }
  if (usedSeeds.has(seed)) {
    throw new Error(`Seed çakışması: ${seed} geçmişte zaten kullanılmış.`);
  }

  const rng = createRng(seed);

  // 1. Süre (Kural 2 & 13)
  const sameFormatDurations = history
    .filter((m) => (m.format || 'short') === format && isKnownValue(m.duration_sec))
    .map((m) => Number(m.duration_sec))
    .filter((n) => !Number.isNaN(n));
  const duration_sec = duration !== null && duration !== undefined
    ? Number(duration)
    : pickWeightedDuration(rng, format, sameFormatDurations);

  // 2. Müzik (Kural 3)
  const recentMusicTracks = new Set(
    history.slice(-MUSIC_TRACK_WINDOW).map((m) => m.music?.track_id).filter(isKnownValue)
  );
  const recentMusic5 = history.slice(-MUSIC_ATTR_WINDOW);
  const recentTempos = new Set(
    recentMusic5.map((m) => m.music?.tempo_bpm).filter((v) => isKnownValue(v) && !Number.isNaN(Number(v))).map(Number)
  );
  const recentTonalities = new Set(
    recentMusic5.map((m) => m.music?.tonalite).filter(isKnownValue).map(normalizeTr)
  );
  const recentFamilies = new Set(
    recentMusic5
      .map((m) => getField(m.music, 'enstruman_ailesi', 'enstrüman_ailesi'))
      .filter(isKnownValue)
      .map(normalizeTr)
  );

  let musicCandidates = pools.music.filter(
    (t) =>
      !recentMusicTracks.has(t.track_id) &&
      !recentTempos.has(Number(t.tempo_bpm)) &&
      !recentTonalities.has(normalizeTr(t.tonalite)) &&
      !recentFamilies.has(normalizeTr(t.enstruman_ailesi))
  );
  if (musicCandidates.length === 0) {
    musicCandidates = pools.music.filter(
      (t) =>
        !recentMusicTracks.has(t.track_id) &&
        !recentFamilies.has(normalizeTr(t.enstruman_ailesi))
    );
  }
  const pickedTrack = pickOne(rng, musicCandidates);

  // 3. SFX Seti (Kural 3)
  const lastVideo = history.length > 0 ? history[history.length - 1] : null;
  const lastTransitionIds = new Set(
    history.slice(-SFX_TRANSITION_WINDOW).flatMap((m) => getTransitionIds(m.sfx_set))
  );
  const recentCombos = new Set(
    history.slice(-SFX_COMBO_WINDOW).map((m) => getSfxComboKey(m.sfx_set)).filter(Boolean)
  );

  const transitionCandidates = (pools.sfx.transitions || []).filter(
    (s) => !lastTransitionIds.has(s.id)
  );
  let pickedSfxSet = null;
  for (let attempt = 0; attempt < 40; attempt++) {
    const tr = pickOne(rng, transitionCandidates);
    const ac = pickMany(rng, pools.sfx.accents || [], 2);
    const am = pickOne(rng, pools.sfx.ambiences || []);
    const candidateSet = [tr, ...ac, am].map((s) => ({
      id: s.id,
      tur: s.tur,
      ad: s.ad,
      synth_type: s.synth_type,
      license: s.license || pools.sfx.license_default,
    }));
    if (!recentCombos.has(getSfxComboKey(candidateSet))) {
      pickedSfxSet = candidateSet;
      break;
    }
  }
  if (!pickedSfxSet) {
    const tr = pickOne(rng, transitionCandidates);
    const ac = pickMany(rng, pools.sfx.accents || [], 2);
    const am = pickOne(rng, pools.sfx.ambiences || []);
    pickedSfxSet = [tr, ...ac, am].map((s) => ({
      id: s.id,
      tur: s.tur,
      ad: s.ad,
      synth_type: s.synth_type,
      license: s.license || pools.sfx.license_default,
    }));
  }

  // 4. Mekan (Kural 4)
  const recentLocIds = new Set(
    history.slice(-LOCATION_WINDOW).map((m) => getLocationId(m.location)).filter(Boolean)
  );
  const usedPairs = new Set();
  for (const m of history) {
    const lid = getLocationId(m.location);
    if (!lid) continue;
    for (const c of m.characters || []) {
      const cid = getCharacterId(c);
      if (cid) usedPairs.add(`${cid}::${lid}`);
    }
  }

  const recentMainCharIds = new Set(
    history
      .slice(-CHARACTER_WINDOW)
      .map((m) => getCharacterId((m.characters || [])[0]))
      .filter(Boolean)
  );

  const locCandidates = pools.locations.filter((loc) => {
    if (recentLocIds.has(loc.id)) return false;
    return pools.characters.some(
      (ch) => !recentMainCharIds.has(ch.id) && !usedPairs.has(`${ch.id}::${loc.id}`)
    );
  });
  const pickedLocation = pickOne(
    rng,
    locCandidates.length > 0
      ? locCandidates
      : pools.locations.filter((loc) => !recentLocIds.has(loc.id))
  );

  // 5. Karakterler (Kural 5)
  const mainCharCandidates = pools.characters.filter(
    (ch) => !recentMainCharIds.has(ch.id) && !usedPairs.has(`${ch.id}::${pickedLocation.id}`)
  );
  const pickedMainChar = pickOne(rng, mainCharCandidates);

  const secCharCandidates = pools.characters.filter(
    (ch) =>
      ch.id !== pickedMainChar.id &&
      !recentMainCharIds.has(ch.id) &&
      !usedPairs.has(`${ch.id}::${pickedLocation.id}`)
  );
  const fallbackSecCandidates = pools.characters.filter(
    (ch) => ch.id !== pickedMainChar.id && !usedPairs.has(`${ch.id}::${pickedLocation.id}`)
  );
  const pickedSecChar = pickOne(
    rng,
    secCharCandidates.length > 0 ? secCharCandidates : fallbackSecCandidates
  );

  const mapChar = (ch, role) => ({
    id: ch.id,
    ad: ch.ad,
    rol: role,
    yas: ch.yas,
    cinsiyet: ch.cinsiyet,
    kiyafet: ch.kiyafet,
    sac_yuz_ozelligi: ch.sac_yuz_ozelligi,
    aksesuar: ch.aksesuar,
    ten_tonu: ch.ten_tonu,
    renk: ch.renk,
    toon_hint: ch.toon_hint,
  });

  // 6. Renk Paleti (Kural 0)
  const recentPaletteIds = new Set(
    history.slice(-5).map((m) => m.palette_id).filter(isKnownValue)
  );
  const paletteCandidates = pools.palettes.filter((p) => !recentPaletteIds.has(p.id));
  const pickedPalette = pickOne(
    rng,
    paletteCandidates.length > 0 ? paletteCandidates : pools.palettes
  );

  // 7. Anlatım Yapısı, Kurgu Ritmi & İskelet (Kural 6 & B & C)
  const nd = pools.narrativeData;
  const isLong = format === 'long';
  const structures = isLong ? (nd.long_structures || nd.structures) : (nd.structures || []);
  const rhythms = isLong ? (nd.long_editing_rhythms || nd.editing_rhythms) : (nd.editing_rhythms || []);

  const prevSameFormatForStruct = isLong
    ? [...history].reverse().find((m) => (m.format || 'short') === 'long' && isKnownValue(m.narrative_structure))
    : (lastVideo && isKnownValue(lastVideo.narrative_structure) ? lastVideo : null);
  const lastStructure = prevSameFormatForStruct?.narrative_structure;
  const lastRhythmId = isKnownValue(lastVideo?.editing_rhythm?.id) ? lastVideo.editing_rhythm.id : null;

  const structPool = structures.filter((s) => s.id !== lastStructure);
  const pickedStructure = pickOne(rng, structPool.length > 0 ? structPool : structures);
  const rhythmPool = rhythms.filter((r) => r.id !== lastRhythmId);
  const pickedRhythm = pickOne(rng, rhythmPool.length > 0 ? rhythmPool : rhythms);

  const skeletonPool = (nd.skeleton_types || []).filter(
    (sk) => !isKnownValue(lastVideo?.skeleton_type) || sk.id !== lastVideo.skeleton_type
  );
  const pickedSkeleton = pickOne(rng, skeletonPool.length > 0 ? skeletonPool : (nd.skeleton_types || []));

  const hookTypePool = (nd.hook_types || []).filter(
    (ht) => !isKnownValue(lastVideo?.hook_type) || ht.id !== lastVideo.hook_type
  );
  const pickedHookType = pickOne(rng, hookTypePool.length > 0 ? hookTypePool : (nd.hook_types || []));

  // Bölüm 14.1: anlatı türü rotasyonu (ardışık aynı yok, son 6'da en az 3 farklı tür)
  const NT_WINDOW = 6;
  const ntAll = nd.narrative_types || [];
  const ntRecent = history.slice(-(NT_WINDOW - 1)).map((m) => m.narrative_type).filter(isKnownValue);
  const ntLast = ntRecent.length > 0 ? ntRecent[ntRecent.length - 1] : null;
  let ntPool = ntAll.filter((t) => t.id !== ntLast);
  // Son 5'te yalnızca 2 tür varsa, yeni (kullanılmamış) türü zorla
  if (new Set(ntRecent).size < 2 && ntRecent.length >= NT_WINDOW - 1) {
    const fresh = ntPool.filter((t) => !ntRecent.includes(t.id));
    if (fresh.length > 0) ntPool = fresh;
  }
  const pickedNarrativeType = pickOne(rng, ntPool.length > 0 ? ntPool : ntAll);

  const recentTerms = history
    .slice(-(TERM_REVEAL_WINDOW - 1))
    .map((m) => m.term_reveal_point)
    .filter(isKnownValue);
  const termCandidates = (nd.term_reveal_points || ['acilis', 'ortada', 'sonda']).filter(
    (tp) => recentTerms.filter((r) => r === tp).length < TERM_REVEAL_MAX_IN_WINDOW
  );
  const pickedTermReveal = pickOne(rng, termCandidates.length > 0 ? termCandidates : ['ortada']);

  // 8. Görsel Yerleşim, Çekim Profili, Altyazı, Etiket ve CTA (Kural A)
  const lp = pools.layoutPresets;
  const mascotPositions = lp?.mascot_positions || [];
  const subtitlePresets = lp?.subtitle_presets || [];
  const shotProfiles = lp?.shot_profiles || [];
  const labelPresets = lp?.label_presets || [];
  const ctaPool = lp?.cta_pool || [];

  const recentLayoutCombos = new Set(
    history
      .slice(-LAYOUT_COMBO_WINDOW)
      .map((m) => {
        const mp = m.mascot_position;
        const sp = typeof m.subtitle_preset === 'object' ? m.subtitle_preset?.id : m.subtitle_preset;
        return isKnownValue(mp) && isKnownValue(sp) ? `${mp}::${sp}` : null;
      })
      .filter(Boolean)
  );
  const allLayoutCombos = [];
  for (const mp of mascotPositions) {
    for (const sp of subtitlePresets) {
      if (!recentLayoutCombos.has(`${mp.id}::${sp.id}`)) {
        allLayoutCombos.push({ mp, sp });
      }
    }
  }
  const pickedLayoutCombo = pickOne(
    rng,
    allLayoutCombos.length > 0
      ? allLayoutCombos
      : [{ mp: mascotPositions[0], sp: subtitlePresets[0] }]
  );

  const prevShotId = isKnownValue(lastVideo?.shot_profile) ? lastVideo.shot_profile : null;
  const shotCandidates = shotProfiles.filter((s) => s.id !== prevShotId);
  const pickedShot = pickOne(rng, shotCandidates.length > 0 ? shotCandidates : shotProfiles);
  const pickedLabel = pickOne(rng, labelPresets);

  // CTA seçimi: son 8 videoda aynı CTA yok; en az her 4 videodan biri CTA'sız
  const recentKnownCtas = history
    .filter((m) => m.cta_text !== undefined && String(m.cta_text) !== 'unknown')
    .slice(-(CTA_NONE_CADENCE - 1));
  const mustBeNoCta =
    recentKnownCtas.length === CTA_NONE_CADENCE - 1 &&
    recentKnownCtas.every((m) => String(m.cta_text || '').trim().length > 0);

  const recentCtaTexts = new Set(
    history
      .slice(-CTA_REPEAT_WINDOW)
      .map((m) => normalizeTr(m.cta_text))
      .filter(Boolean)
  );
  const noneCtaEntry = ctaPool.find((c) => c.is_none) || { id: 'cta_yok', is_none: true, text: '' };
  let pickedCta;
  if (mustBeNoCta) {
    pickedCta = noneCtaEntry;
  } else {
    const ctaCandidates = ctaPool.filter(
      (c) => c.is_none || !recentCtaTexts.has(normalizeTr(c.text))
    );
    pickedCta = pickOne(rng, ctaCandidates.length > 0 ? ctaCandidates : [noneCtaEntry]);
  }

  // 9. İmza cümlesi cooldown kontrolü (Kural 6)
  const recentSignatureUsed = history
    .slice(-SIGNATURE_PHRASE_COOLDOWN)
    .some((m) => Boolean(m.uses_signature_phrase));

  // 10. Hassas konu tespiti (Kural 10)
  const normTopic = normalizeTr(`${konu} ${title || ''} ${description || ''}`);
  const autoSensitive = SENSITIVE_TOPIC_KEYWORDS.some((kw) =>
    normTopic.includes(normalizeTr(kw))
  );
  const isSensitive = sensitive !== null ? Boolean(sensitive) : autoSensitive;

  // 11. Yayın kadansı çeşitliliği (Kural 13)
  const lastPubDay = lastVideo?.publishing?.suggested_day;
  const lastPubHour = lastVideo?.publishing?.suggested_hour;
  const pubDay = pickOne(rng, DEFAULT_PUBLISH_DAYS.filter((d) => d !== lastPubDay));
  const pubHour = pickOne(rng, DEFAULT_PUBLISH_HOURS.filter((h) => h !== lastPubHour));

  const normalizedTags = Array.isArray(tags)
    ? tags
    : typeof tags === 'string' && tags.trim()
      ? tags.split(',').map((t) => t.trim()).filter(Boolean)
      : [konu, 'psikoloji', 'insan davranışı'];

  const defaultDisclaimer = isSensitive
    ? 'Bu içerik bilgilendirme amaçlıdır, profesyonel destek yerine geçmez.'
    : null;

  const finalChapters = isLong
    ? (Array.isArray(chapters) && chapters.length > 0 ? chapters : buildDefaultChapters(konu, duration_sec, pools, rng))
    : undefined;
  const finalPatternInterrupts = isLong
    ? (Array.isArray(patternInterrupts) && patternInterrupts.length > 0
        ? patternInterrupts
        : buildDefaultPatternInterrupts(duration_sec, pools, rng))
    : undefined;
  const finalIntensityCurve = isLong
    ? (Array.isArray(intensityCurve) && intensityCurve.length > 0
        ? intensityCurve
        : buildDefaultIntensityCurve(finalChapters, duration_sec))
    : undefined;

  let finalDescription = description
    ? description
    : `${konu} üzerine doğrulanmış gözlemler ve günlük hayattan örnekler.${defaultDisclaimer ? ' ' + defaultDisclaimer : ''}`;

  if (isLong && finalChapters && !/\b00:00\b/.test(finalDescription)) {
    const chapterBlock = finalChapters.map((c) => `${formatTimestamp(c.start_sec)} ${c.title}`).join('\n');
    finalDescription = `${finalDescription}\n\nBölümler:\n${chapterBlock}`;
  }

  const manifest = {
    schema_version: '2.0.0',
    validation_mode: validationMode,
    id: String(id),
    story_slug: storySlug || String(id),
    konu,
    tarih,
    created_at: new Date().toISOString(),
    sequence_index: history.length + 1,
    format,
    duration_sec,
    seed,
    brand_fixed: FIXED_BRAND,
    music: {
      track_id: pickedTrack.track_id,
      ad: pickedTrack.ad,
      tempo_bpm: pickedTrack.tempo_bpm,
      tonalite: pickedTrack.tonalite,
      enstruman_ailesi: pickedTrack.enstruman_ailesi,
      mood: pickedTrack.mood,
      source_type: pickedTrack.source_type,
      license: pickedTrack.license,
      synth_params: pickedTrack.synth_params,
    },
    sfx_set: pickedSfxSet,
    location: {
      id: pickedLocation.id,
      ad: pickedLocation.ad,
      kategori: pickedLocation.kategori,
      tanim: pickedLocation.tanim,
      ic_mekan: pickedLocation.ic_mekan,
      isik_tipi: pickedLocation.isik_tipi,
    },
    characters: [
      mapChar(pickedMainChar, 'ana_karakter'),
      mapChar(pickedSecChar, 'yan_karakter'),
    ],
    palette_id: pickedPalette.id,
    palette: pickedPalette.colors,
    layout_preset_id: `lay_${pickedLayoutCombo.mp.id}_${pickedLayoutCombo.sp.id}`,
    mascot_position: pickedLayoutCombo.mp.id,
    shot_profile: pickedShot.id,
    subtitle_preset: pickedLayoutCombo.sp,
    label_preset: pickedLabel,
    cta_id: pickedCta.id,
    cta_text: pickedCta.text,
    editing_rhythm: pickedRhythm,
    narrative_structure: pickedStructure.id,
    narrative_structure_label: pickedStructure.ad,
    skeleton_type: pickedSkeleton.id,
    term_reveal_point: pickedTermReveal,
    hook_type: pickedHookType.id,
    narrative_type: pickedNarrativeType ? pickedNarrativeType.id : undefined,
    uses_signature_phrase: Boolean(usesSignaturePhrase),
    signature_phrase_allowed: !recentSignatureUsed,
    hook_text: hookText || `${konu}: İlk anda fark edilmeyen detay ne?`,
    outro_text: outroText || 'Bir dahaki sefere aynı durumda kalırsan ilk tepkini gözlemle.',
    sources: Array.isArray(sources) ? sources : [],
    voiceover_source: effectiveVoiceoverSource,
    human_voice_ratio: effectiveHumanRatio,
    voice: {
      source: effectiveVoiceoverSource,
      prosody_markup: effectiveVoiceoverSource === 'human' ? 'human_natural' : 'elevenlabs_tags',
      human_segments: Array.isArray(humanSegments) ? humanSegments : [],
      notes: effectiveVoiceoverSource === 'human'
        ? 'Kanal sahibinin doğal ses kaydı.'
        : effectiveVoiceoverSource === 'mixed'
          ? 'Karma akış: TTS bölümlerinde etiketli prosodi, seçili bölümlerde insan sesi.'
          : 'Duraklama, vurgu ve tempo değişimleri için etiket kullanılmalı.',
    },
    real_person_images: Array.isArray(realPersonImages) ? realPersonImages : [],
    ai_likeness_of_real_person: Boolean(aiLikenessOfRealPerson),
    metadata: {
      title: title || `${konu} Nedir?`,
      description: finalDescription,
      tags: normalizedTags,
      altered_or_synthetic_content: true,
      disclaimer_text: defaultDisclaimer,
    },
    sensitive_topic: isSensitive,
    publishing: {
      suggested_day: pubDay,
      suggested_hour: pubHour,
      long_form_monthly_target: '1-2',
    },
  };

  if (parentId) manifest.parent_id = String(parentId);
  if (derivedFromSection) manifest.derived_from_section = String(derivedFromSection);
  if (sourceChapterId) manifest.source_chapter_id = String(sourceChapterId);
  if (sourceChapterIndex !== null && sourceChapterIndex !== undefined) {
    manifest.source_chapter_index = Number(sourceChapterIndex);
  }
  if (Array.isArray(needsVoice) && needsVoice.length > 0) manifest.needs_voice = needsVoice;
  if (trimSuggestion) manifest.trim_suggestion = trimSuggestion;
  if (isLong) {
    manifest.chapters = finalChapters;
    manifest.pattern_interrupts = finalPatternInterrupts;
    manifest.intensity_curve = finalIntensityCurve;
    manifest.scene_duration_target_sec = pickedRhythm.scene_duration_target_sec || { min: 8, max: 18 };
  }
  if (isCompilation) manifest.is_compilation = true;
  if (compilationNewAnalysis) manifest.compilation_new_analysis = compilationNewAnalysis;

  fs.mkdirSync(manifestsDir, { recursive: true });
  const manifestPath = path.join(manifestsDir, `video_${manifest.id}.json`);
  fs.writeFileSync(manifestPath, JSON.stringify(manifest, null, 2), 'utf-8');

  let logPath = null;
  if (createLog) {
    logPath = buildProductionLog({ manifest, logDir });
  }

  return { manifest, manifestPath, logPath };
}

function parseCliArgs(argv) {
  const opts = {};
  for (let i = 0; i < argv.length; i++) {
    const arg = argv[i];
    if (!arg.startsWith('--')) continue;
    const eqIdx = arg.indexOf('=');
    let key;
    let val;
    if (eqIdx !== -1) {
      key = arg.slice(2, eqIdx);
      val = arg.slice(eqIdx + 1);
    } else {
      key = arg.slice(2);
      const next = argv[i + 1];
      if (next !== undefined && !next.startsWith('--')) {
        val = next;
        i++;
      } else {
        val = 'true';
      }
    }
    opts[key] = val;
  }
  return opts;
}

if (process.argv[1] && fileURLToPath(import.meta.url) === path.resolve(process.argv[1])) {
  const args = parseCliArgs(process.argv.slice(2));
  let loadedSources = [];
  if (args['sources-file']) {
    loadedSources = JSON.parse(fs.readFileSync(path.resolve(args['sources-file']), 'utf-8'));
  }
  const { manifest, manifestPath, logPath } = generateManifest({
    id: args.id,
    konu: args.konu,
    format: args.format || 'short',
    duration: args.duration !== undefined ? Number(args.duration) : null,
    seed: args.seed !== undefined ? Number(args.seed) : null,
    tarih: args.tarih || new Date().toISOString().slice(0, 10),
    storySlug: args.story || args.id,
    voiceSource: args['voice-source'] || 'tts',
    voiceoverSource: args['voiceover-source'] || null,
    humanVoiceRatio: args['human-voice-ratio'] !== undefined ? Number(args['human-voice-ratio']) : null,
    sensitive: args.sensitive !== undefined ? args.sensitive === 'true' : null,
    hookText: args.hook || null,
    outroText: args.outro || null,
    title: args.title || null,
    description: args.description || null,
    tags: args.tags || null,
    sources: loadedSources,
    usesSignaturePhrase: args['signature-phrase'] === 'true',
    parentId: args['parent-id'] || null,
    derivedFromSection: args['derived-from-section'] || null,
    manifestsDir: args['manifests-dir'] ? path.resolve(args['manifests-dir']) : MANIFESTS_DIR,
    logDir: args['log-dir'] ? path.resolve(args['log-dir']) : PRODUCTION_LOG_DIR,
    createLog: args['no-log'] !== 'true',
  });

  console.log(`Manifest oluşturuldu: ${manifestPath}`);
  if (logPath) console.log(`Üretim kaydı hazır: ${logPath}`);
  console.log(
    `Özet -> id=${manifest.id}, format=${manifest.format}, sure=${manifest.duration_sec}sn, ` +
    `seed=${manifest.seed}, yerlesim=${manifest.layout_preset_id} (${manifest.shot_profile}), ` +
    `iskelet=${manifest.skeleton_type}, terim=${manifest.term_reveal_point}, hook=${manifest.hook_type}, ` +
    `muzik=${manifest.music.track_id}, mekan=${manifest.location.id}, ana_karakter=${manifest.characters[0].id}`
  );
}
