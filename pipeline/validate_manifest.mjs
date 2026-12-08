import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import {
  MANIFESTS_DIR,
  PRODUCTION_LOG_DIR,
  TOPIC_REGISTRY_PATH,
  DURATION_LIMITS,
  CONSECUTIVE_DURATION_MIN_DIFF,
  DURATION_RECENT_WINDOW,
  DURATION_SIMILARITY_TOLERANCE,
  DURATION_SIMILARITY_MAX_MATCHES,
  HISTORY_COMPARE_WINDOW,
  MUSIC_TRACK_WINDOW,
  MUSIC_ATTR_WINDOW,
  LOCATION_WINDOW,
  CHARACTER_WINDOW,
  SFX_COMBO_WINDOW,
  SFX_TRANSITION_WINDOW,
  SIGNATURE_PHRASE_COOLDOWN,
  SIGNATURE_PHRASE_PATTERNS,
  LAYOUT_COMBO_WINDOW,
  CTA_REPEAT_WINDOW,
  CTA_NONE_CADENCE,
  TERM_REVEAL_WINDOW,
  TERM_REVEAL_MAX_IN_WINDOW,
  LONG_SCENE_DURATION_MIN,
  LONG_SCENE_DURATION_MAX,
  LONG_CHAPTERS_MIN,
  LONG_CHAPTERS_MAX,
  LONG_CHAPTER_DUR_MIN,
  LONG_CHAPTER_DUR_MAX,
  PATTERN_INTERRUPT_MAX_GAP_SEC,
  PATTERN_INTERRUPT_MIN_DISTINCT,
  COMPILATION_KEYWORDS,
  SENSITIVE_TOPIC_KEYWORDS,
  FORBIDDEN_DIAGNOSTIC_PATTERNS,
  DISCLAIMER_REQUIRED_PATTERNS,
  MISTRANSLATION_WARNING_PATTERNS,
  HUMAN_CHECKLIST_ITEMS,
  isKnownValue,
  normalizeTr,
  loadTopicRegistry,
  loadPools,
} from './config.mjs';
import { loadManifestHistory, loadCoveredTopicsFromMasterRules, isStrictlyAfter } from './history.mjs';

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

function getSfxIdsSorted(sfxSet) {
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

function isCommercialSafeLicense(lic) {
  if (!lic || typeof lic !== 'object') return false;
  if (lic.commercial_use === true) return true;
  const st = normalizeTr(lic.status || '');
  return ['original_procedural', 'cc0', 'royalty_free', 'public_domain'].includes(st);
}

function getSubtitlePresetId(sub) {
  const val = typeof sub === 'object' ? sub?.id : sub;
  return isKnownValue(val) ? val : null;
}

function getLayoutComboKey(m) {
  const mp = isKnownValue(m?.mascot_position) ? m.mascot_position : null;
  const sp = getSubtitlePresetId(m?.subtitle_preset);
  return mp && sp ? `${mp}::${sp}` : null;
}

/**
 * Tek bir manifesti kurallar (Bölüm 1–14 + Varyasyon Sistemi v2 A–F) açısından doğrular.
 */
export function validateManifest(manifestInput, options = {}) {
  const {
    manifestsDir = MANIFESTS_DIR,
    logDir = PRODUCTION_LOG_DIR,
    strictPublish = false,
    mode: explicitMode = null,
    masterRulesPath,
    topicRegistryPath = manifestsDir === MANIFESTS_DIR ? TOPIC_REGISTRY_PATH : null,
  } = options;

  const errors = [];
  const warnings = [];
  const addError = (rule, field, message, action) => {
    errors.push({ rule, field, message, action });
  };
  const addWarning = (rule, field, message) => {
    warnings.push({ rule, field, message });
  };

  let manifest = manifestInput;
  if (typeof manifestInput === 'string') {
    const resolved = path.resolve(manifestInput);
    if (!fs.existsSync(resolved)) {
      addError('Kural 1', 'manifest', `Manifest dosyası bulunamadı: ${resolved}`, 'Önce generate_manifest.mjs ile manifest oluşturun.');
      return { ok: false, mode: explicitMode || 'strict', errors, warnings, manifest: null };
    }
    try {
      manifest = JSON.parse(fs.readFileSync(resolved, 'utf-8'));
    } catch (err) {
      addError('Kural 1', 'manifest', `Manifest JSON okunamadı: ${err.message}`, 'Manifest JSON sözdizimini düzeltin.');
      return { ok: false, mode: explicitMode || 'strict', errors, warnings, manifest: null };
    }
  }

  if (!manifest || typeof manifest !== 'object') {
    addError('Kural 1', 'manifest', 'Geçersiz manifest nesnesi.', 'Geçerli bir manifest JSON sağlayın.');
    return { ok: false, mode: explicitMode || 'strict', errors, warnings, manifest: null };
  }

  const effectiveMode = explicitMode || (
    manifest.validation_mode === 'legacy' || manifest.legacy
      ? 'legacy'
      : (manifest.validation_mode === 'pilot' || manifest.pilot ? 'pilot' : 'strict')
  );

  // Kural 1: Zorunlu temel alanlar
  const requiredTop = ['id', 'konu', 'tarih', 'duration_sec', 'seed', 'music', 'sfx_set', 'location', 'characters', 'palette', 'narrative_structure', 'hook_text', 'outro_text', 'sources'];
  for (const field of requiredTop) {
    if (manifest[field] === undefined || manifest[field] === null || manifest[field] === '') {
      addError('Kural 1', field, `Zorunlu manifest alanı eksik: ${field}`, `${field} alanını manifeste ekleyin.`);
    }
  }

  if (!Number.isInteger(Number(manifest.seed)) || Number(manifest.seed) <= 0) {
    addError('Kural 1', 'seed', 'seed pozitif bir tam sayı olmalıdır.', 'Geçerli bir benzersiz sayısal seed atayın.');
  }

  if (!Array.isArray(manifest.palette) || manifest.palette.length < 3 || manifest.palette.some((c) => !/^#[0-9a-f]{6}$/i.test(String(c)))) {
    addError('Kural 1', 'palette', 'palette en az 3 geçerli #RRGGBB hex rengi içermelidir.', 'Geçerli hex renk dizisi seçin.');
  }

  // Geçmişi yükle (pencere kuralları kronolojik olarak önceki videolarla kıyaslanır)
  const allHistory = loadManifestHistory({ manifestsDir, excludeId: manifest.id });
  const priorHistory = allHistory.filter((m) => !isStrictlyAfter(m, manifest));
  const recent30 = priorHistory.slice(-HISTORY_COMPARE_WINDOW);

  // Seed benzersizliği
  const usedSeeds = new Set(
    allHistory.map((m) => Number(m.seed)).filter((n) => !Number.isNaN(n) && n > 0)
  );
  if (manifest.seed && isKnownValue(manifest.seed) && usedSeeds.has(Number(manifest.seed))) {
    addError('Kural 1', 'seed', `Seed (${manifest.seed}) geçmiş videolardan biriyle çakışıyor.`, 'Yeni benzersiz bir seed üretin.');
  }

  // Kural 2 & 13: Süre kontrolü
  const format = manifest.format || 'short';
  const limits = DURATION_LIMITS[format];
  const dur = Number(manifest.duration_sec);
  if (!limits) {
    addError('Kural 13', 'format', `Geçersiz format: ${format}`, 'format değerini "short" veya "long" yapın.');
  } else if (effectiveMode === 'pilot' && format === 'long' && !Number.isNaN(dur) && dur >= 90 && dur < limits.min) {
    addWarning('Kural 13', 'duration_sec', `[PILOT] 3 bölümlük pilot süresi (${dur} sn) ${limits.min} sn alt sınırından kısadır; tam videoda 240–480 sn zorunludur.`);
  } else if (Number.isNaN(dur) || dur < limits.min || dur > limits.max) {
    addError(
      'Kural 2',
      'duration_sec',
      `${format} video süresi ${limits.min}–${limits.max} sn aralığında olmalı (mevcut: ${manifest.duration_sec} sn).`,
      `Süreyi ${limits.min}–${limits.max} sn aralığına getirin.`
    );
  } else {
    const sameFormatHistory = recent30
      .filter((m) => (m.format || 'short') === format && isKnownValue(m.duration_sec))
      .map((m) => Number(m.duration_sec))
      .filter((n) => !Number.isNaN(n));
    const prevDur = sameFormatHistory.length > 0 ? sameFormatHistory[sameFormatHistory.length - 1] : null;
    if (prevDur !== null && Math.abs(dur - prevDur) < CONSECUTIVE_DURATION_MIN_DIFF) {
      const consecMsg = `Ardışık iki videonun süresi arasında en az ${CONSECUTIVE_DURATION_MIN_DIFF} sn fark olmalı (önceki: ${prevDur} sn, yeni: ${dur} sn).`;
      if (effectiveMode === 'pilot') {
        addWarning('Kural 2', 'duration_sec', `[PILOT] ${consecMsg} Ses kaydı sabit olduğu için pilot modda kabul edildi.`);
      } else {
        addError(
          'Kural 2',
          'duration_sec',
          consecMsg,
          `Süreyi ${prevDur} sn değerinden en az ${CONSECUTIVE_DURATION_MIN_DIFF} sn farklı olacak şekilde değiştirin.`
        );
      }
    }
    const last10Durs = sameFormatHistory.slice(-DURATION_RECENT_WINDOW);
    const similarMatches = last10Durs.filter(
      (d) => Math.abs(dur - d) <= DURATION_SIMILARITY_TOLERANCE
    );
    if (similarMatches.length > DURATION_SIMILARITY_MAX_MATCHES) {
      addError(
        'Kural 2',
        'duration_sec',
        `Son ${DURATION_RECENT_WINDOW} videoda ${dur}±${DURATION_SIMILARITY_TOLERANCE} sn aralığı ${similarMatches.length} kez kullanılmış (en fazla ${DURATION_SIMILARITY_MAX_MATCHES} izin verilir).`,
        'Son 10 videoda yoğun olmayan farklı bir süre bandı seçin.'
      );
    }
  }

  // Kural 3: Müzik ve SFX kontrolü
  const music = manifest.music || {};
  const instrFamily = getField(music, 'enstruman_ailesi', 'enstrüman_ailesi');
  if (!isKnownValue(music.track_id) || !isKnownValue(music.tempo_bpm) || !isKnownValue(music.tonalite) || !isKnownValue(instrFamily)) {
    addError('Kural 3', 'music', 'music alanında track_id, tempo_bpm, tonalite ve enstruman_ailesi eksiksiz olmalıdır.', 'Müzik havuzundan tam alanlı bir parça seçin.');
  } else {
    if (!isCommercialSafeLicense(music.license)) {
      addError('Kural 3', 'music.license', 'Müzik parçasının ticari kullanım için güvenli lisans kaydı eksik veya geçersiz.', 'commercial_use: true içeren ticari-güvenli lisans ekleyin.');
    }
    const last30Tracks = new Set(recent30.map((m) => m.music?.track_id).filter(isKnownValue));
    if (last30Tracks.has(music.track_id)) {
      addError('Kural 3', 'music.track_id', `Aynı müzik parçası (${music.track_id}) son ${MUSIC_TRACK_WINDOW} videoda kullanılmış.`, 'Son 30 videoda kullanılmamış başka bir parça seçin.');
    }
    const last5Music = recent30.slice(-MUSIC_ATTR_WINDOW);
    if (last5Music.some((m) => isKnownValue(m.music?.tempo_bpm) && Number(m.music.tempo_bpm) === Number(music.tempo_bpm))) {
      addError('Kural 3', 'music.tempo_bpm', `Tempo (${music.tempo_bpm} BPM) son ${MUSIC_ATTR_WINDOW} videodakilerden biriyle aynı.`, 'Farklı BPM değerine sahip bir müzik seçin.');
    }
    if (last5Music.some((m) => isKnownValue(m.music?.tonalite) && normalizeTr(m.music.tonalite) === normalizeTr(music.tonalite))) {
      addError('Kural 3', 'music.tonalite', `Tonalite (${music.tonalite}) son ${MUSIC_ATTR_WINDOW} videodakilerden biriyle aynı.`, 'Farklı tonalitede bir müzik seçin.');
    }
    if (last5Music.some((m) => {
      const f = getField(m.music, 'enstruman_ailesi', 'enstrüman_ailesi');
      return isKnownValue(f) && normalizeTr(f) === normalizeTr(instrFamily);
    })) {
      addError('Kural 3', 'music.enstruman_ailesi', `Enstrüman ailesi (${instrFamily}) son ${MUSIC_ATTR_WINDOW} videodakilerden biriyle aynı.`, 'Son 5 videoda kullanılmayan farklı bir enstrüman ailesi seçin.');
    }
  }

  // SFX kontrolü
  const sfxSet = manifest.sfx_set;
  if (!Array.isArray(sfxSet) || sfxSet.length === 0) {
    addError('Kural 3', 'sfx_set', 'sfx_set boş olamaz.', 'En az geçiş, vurgu ve ortam ses efekti içeren bir SFX kombinasyonu seçin.');
  } else {
    const missingLic = sfxSet.filter((s) => typeof s !== 'object' || !isCommercialSafeLicense(s.license));
    if (missingLic.length > 0) {
      addError('Kural 3', 'sfx_set', 'SFX setindeki bazı öğelerin ticari kullanım lisans bilgisi eksik.', 'Tüm SFX öğelerine geçerli license alanı ekleyin.');
    }
    const currTransitions = getTransitionIds(sfxSet);
    const prevVideo = recent30.length > 0 ? recent30[recent30.length - 1] : null;
    const prevTransitions = new Set(prevVideo ? getTransitionIds(prevVideo.sfx_set) : []);
    const repeatedTr = currTransitions.find((id) => prevTransitions.has(id));
    if (repeatedTr) {
      addError('Kural 3', 'sfx_set', `Aynı geçiş sesi (${repeatedTr}) ardışık iki videoda kullanılamaz.`, 'Önceki videodan farklı bir geçiş sesi seçin.');
    }
    const currCombo = getSfxIdsSorted(sfxSet);
    const recentCombos = recent30.slice(-SFX_COMBO_WINDOW).map((m) => getSfxIdsSorted(m.sfx_set)).filter(Boolean);
    if (currCombo && recentCombos.includes(currCombo)) {
      addError('Kural 3', 'sfx_set', 'Bu SFX kombinasyonu son 10 videoda aynen kullanılmış.', 'Farklı vurgu veya ortam SFX kombinasyonu seçin.');
    }
  }

  // Kural 4: Mekan kontrolü
  const locId = getLocationId(manifest.location);
  const locDesc = typeof manifest.location === 'object' ? getField(manifest.location, 'tanim', 'tanım') : null;
  if (!locId || !isKnownValue(locDesc)) {
    addError('Kural 4', 'location', 'location alanında id ve tanim/tanım zorunludur.', 'Mekan havuzundan geçerli bir mekan seçin.');
  } else {
    const last20Locs = new Set(recent30.slice(-LOCATION_WINDOW).map((m) => getLocationId(m.location)).filter(Boolean));
    if (last20Locs.has(locId)) {
      addError('Kural 4', 'location.id', `Aynı mekan (${locId}) son ${LOCATION_WINDOW} videoda kullanılmış.`, 'Son 20 videoda yer almayan farklı bir mekan seçin.');
    }
  }

  // Kural 5: Karakter & Karakter+Mekan ikilisi kontrolü
  const chars = manifest.characters;
  if (!Array.isArray(chars) || chars.length === 0) {
    addError('Kural 5', 'characters', 'characters dizisi en az 1 ana karakter içermelidir.', 'Karakter havuzundan en az 1 karakter ekleyin.');
  } else {
    const mainChar = chars[0];
    const mainCharId = getCharacterId(mainChar);
    const hasFields =
      mainChar &&
      typeof mainChar === 'object' &&
      mainCharId &&
      isKnownValue(getField(mainChar, 'yas', 'yaş')) &&
      isKnownValue(getField(mainChar, 'kiyafet', 'kıyafet')) &&
      isKnownValue(getField(mainChar, 'sac_yuz_ozelligi', 'saç/yüz özelliği')) &&
      isKnownValue(mainChar.renk);
    if (!hasFields) {
      addError('Kural 5', 'characters[0]', 'Ana karakterde id, yaş, kıyafet, saç/yüz özelliği ve renk zorunludur.', 'Karakter nesnesini tam şemayla doldurun.');
    }
    const last20MainChars = new Set(
      recent30.slice(-CHARACTER_WINDOW).map((m) => getCharacterId((m.characters || [])[0])).filter(Boolean)
    );
    if (mainCharId && last20MainChars.has(mainCharId)) {
      addError('Kural 5', 'characters[0].id', `Aynı ana karakter (${mainCharId}) son ${CHARACTER_WINDOW} videoda kullanılmış.`, 'Son 20 videoda ana karakter olmayan bir karakter seçin.');
    }
    if (locId) {
      for (const ch of chars) {
        const cid = getCharacterId(ch);
        if (!cid) continue;
        const pairMatch = allHistory.find(
          (m) =>
            getLocationId(m.location) === locId &&
            (m.characters || []).some((prevC) => getCharacterId(prevC) === cid)
        );
        if (pairMatch) {
          addError(
            'Kural 5',
            'characters+location',
            `Karakter + mekan ikilisi (${cid} + ${locId}) daha önce video_${pairMatch.id} içinde kullanılmış.`,
            'Farklı bir karakter veya mekan seçerek ikiliyi benzersiz hale getirin.'
          );
        }
      }
    }
  }

  // Kural A (v2): Görsel yerleşim, çekim profili, altyazı, etiket ve CTA
  const layoutMissing = [];
  if (!isKnownValue(manifest.layout_preset_id)) layoutMissing.push('layout_preset_id');
  if (!isKnownValue(manifest.mascot_position)) layoutMissing.push('mascot_position');
  if (!isKnownValue(manifest.shot_profile)) layoutMissing.push('shot_profile');
  if (!getSubtitlePresetId(manifest.subtitle_preset)) layoutMissing.push('subtitle_preset');
  if (!manifest.label_preset || (typeof manifest.label_preset === 'object' ? !isKnownValue(manifest.label_preset.id) : !isKnownValue(manifest.label_preset))) {
    layoutMissing.push('label_preset');
  }
  if (manifest.cta_text === undefined || manifest.cta_text === null || String(manifest.cta_text).toLocaleLowerCase('tr-TR') === 'unknown') {
    layoutMissing.push('cta_text');
  }
  if (layoutMissing.length > 0) {
    addError('Kural A', layoutMissing.join(','), `Görsel yerleşim alanları eksik: ${layoutMissing.join(', ')}`, 'pools/layout_presets.json üzerinden tüm yerleşim ve CTA alanlarını ekleyin.');
  } else {
    const currCombo = getLayoutComboKey(manifest);
    const recentCombos = recent30.slice(-LAYOUT_COMBO_WINDOW).map(getLayoutComboKey).filter(Boolean);
    if (currCombo && recentCombos.includes(currCombo)) {
      addError(
        'Kural A',
        'mascot_position+subtitle_preset',
        `Aynı maskot konumu + altyazı stili kombinasyonu (${currCombo}) son ${LAYOUT_COMBO_WINDOW} videoda kullanılmış.`,
        'Son 5 videoda kullanılmayan farklı bir maskot konumu veya altyazı önayarı seçin.'
      );
    }

    const prevVideo = recent30.length > 0 ? recent30[recent30.length - 1] : null;
    if (prevVideo && isKnownValue(prevVideo.shot_profile) && prevVideo.shot_profile === manifest.shot_profile) {
      addError(
        'Kural A',
        'shot_profile',
        `Ardışık iki videoda aynı çekim profili (${manifest.shot_profile}) kullanılamaz.`,
        'Önceki videodan farklı bir shot_profile seçin.'
      );
    }

    const currCtaNorm = normalizeTr(manifest.cta_text);
    if (currCtaNorm) {
      const recentCtas = recent30
        .slice(-CTA_REPEAT_WINDOW)
        .map((m) => normalizeTr(m.cta_text))
        .filter((c) => c && c !== 'unknown');
      if (recentCtas.includes(currCtaNorm)) {
        addError(
          'Kural A',
          'cta_text',
          `Aynı CTA ("${manifest.cta_text}") son ${CTA_REPEAT_WINDOW} videoda kullanılmış.`,
          'Farklı bir kapanış çağrısı seçin veya CTA\'sız bitirin.'
        );
      }
      const prevKnownCtas = priorHistory
        .filter((m) => m.cta_text !== undefined && String(m.cta_text).toLocaleLowerCase('tr-TR') !== 'unknown')
        .slice(-(CTA_NONE_CADENCE - 1));
      if (
        prevKnownCtas.length === CTA_NONE_CADENCE - 1 &&
        prevKnownCtas.every((m) => String(m.cta_text || '').trim().length > 0)
      ) {
        addError(
          'Kural A',
          'cta_text',
          `Son ${CTA_NONE_CADENCE - 1} videonun tamamı CTA ile bitmiş; en az her ${CTA_NONE_CADENCE} videodan biri CTA'sız bitmeli.`,
          'cta_text alanını "" (çağrısız kapanış) yapın.'
        );
      }
    }
  }

  // Kural 6 & B (v2): Anlatım yapısı, kurgu ritmi, iskelet, terim açılışı, hook türü, hook/outro, imza cümlesi
  const prevVideo = recent30.length > 0 ? recent30[recent30.length - 1] : null;
  if (format === 'long') {
    const prevLong = [...priorHistory].reverse().find((m) => (m.format || 'short') === 'long' && isKnownValue(m.narrative_structure));
    if (prevLong && prevLong.narrative_structure === manifest.narrative_structure) {
      addError('Kural C', 'narrative_structure', `Ardışık iki uzun videoda aynı anlatım yapısı (${manifest.narrative_structure}) kullanılamaz.`, 'Uzun video havuzundan farklı bir anlatım yapısı seçin.');
    }
  } else if (prevVideo && isKnownValue(prevVideo.narrative_structure) && prevVideo.narrative_structure === manifest.narrative_structure) {
    addError('Kural 6', 'narrative_structure', `Aynı anlatım yapısı (${manifest.narrative_structure}) arka arkaya iki videoda kullanılamaz.`, 'Önceki videodan farklı bir anlatım yapısı seçin.');
  }

  const rhythmId = typeof manifest.editing_rhythm === 'object' ? manifest.editing_rhythm?.id : manifest.editing_rhythm;
  const prevRhythmId = typeof prevVideo?.editing_rhythm === 'object' ? prevVideo?.editing_rhythm?.id : prevVideo?.editing_rhythm;
  if (isKnownValue(rhythmId) && isKnownValue(prevRhythmId) && rhythmId === prevRhythmId) {
    addError('Kural 6', 'editing_rhythm', `Kurgu ritmi (${rhythmId}) önceki video ile aynı olamaz.`, 'Farklı kesme sıklığı/kamera ritmi profili seçin.');
  }

  if (!isKnownValue(manifest.term_reveal_point) || !['acilis', 'ortada', 'sonda'].includes(manifest.term_reveal_point)) {
    addError('Kural B', 'term_reveal_point', 'term_reveal_point "acilis", "ortada" veya "sonda" olmalıdır.', 'Terimin videoda nerede açıklandığını belirtin.');
  } else {
    const prevTerms = priorHistory
      .slice(-(TERM_REVEAL_WINDOW - 1))
      .map((m) => m.term_reveal_point)
      .filter(isKnownValue);
    const sameCount = prevTerms.filter((t) => t === manifest.term_reveal_point).length;
    if (sameCount >= TERM_REVEAL_MAX_IN_WINDOW) {
      addError(
        'Kural B',
        'term_reveal_point',
        `Son ${TERM_REVEAL_WINDOW} videoda aynı term_reveal_point ("${manifest.term_reveal_point}") en fazla ${TERM_REVEAL_MAX_IN_WINDOW} kez kullanılabilir.`,
        'Farklı bir terim açılış noktası seçin.'
      );
    }
  }

  if (!isKnownValue(manifest.skeleton_type)) {
    addError('Kural B', 'skeleton_type', 'skeleton_type alanı zorunludur.', 'pools/narrative_structures.json içinden bir iskelet türü seçin.');
  } else if (prevVideo && isKnownValue(prevVideo.skeleton_type) && prevVideo.skeleton_type === manifest.skeleton_type) {
    addError('Kural B', 'skeleton_type', `Ardışık iki videoda aynı iskelet (${manifest.skeleton_type}) kullanılamaz.`, 'Önceki videodan farklı bir skeleton_type seçin.');
  }

  if (!isKnownValue(manifest.hook_type)) {
    addError('Kural B', 'hook_type', 'hook_type alanı zorunludur.', 'Hook türlerinden (soru, sok_bilgi, mini_sahne, yanlis_inanis, sayi_zaman_vurgusu, tarihi_an) birini seçin.');
  } else if (prevVideo && isKnownValue(prevVideo.hook_type) && prevVideo.hook_type === manifest.hook_type) {
    addError('Kural B', 'hook_type', `Ardışık iki videoda aynı hook türü (${manifest.hook_type}) kullanılamaz.`, 'Önceki videodan farklı bir hook_type seçin.');
  }

  // Bölüm 14.1: anlatı türü rotasyonu
  const validNarrativeTypes = (loadPools().narrativeData.narrative_types || []).map((t) => t.id);
  if (!isKnownValue(manifest.narrative_type)) {
    if (effectiveMode === 'strict') addError('Kural 14', 'narrative_type', 'narrative_type alanı zorunludur.', `pools/narrative_structures.json içinden bir anlatı türü seçin (${validNarrativeTypes.join(', ')}).`);
  } else if (validNarrativeTypes.length > 0 && !validNarrativeTypes.includes(manifest.narrative_type)) {
    addError('Kural 14', 'narrative_type', `Bilinmeyen narrative_type (${manifest.narrative_type}).`, `Geçerli türler: ${validNarrativeTypes.join(', ')}.`);
  } else {
    if (prevVideo && isKnownValue(prevVideo.narrative_type) && prevVideo.narrative_type === manifest.narrative_type) {
      addError('Kural 14', 'narrative_type', `Ardışık iki videoda aynı anlatı türü (${manifest.narrative_type}) kullanılamaz.`, 'Önceki videodan farklı bir narrative_type seçin.');
    }
    const lastTypes = priorHistory.slice(-5).map((m) => m.narrative_type).filter(isKnownValue);
    if (lastTypes.length >= 5 && new Set([...lastTypes, manifest.narrative_type]).size < 3) {
      addError('Kural 14', 'narrative_type', 'Son 6 videoda en az 3 farklı anlatı türü bulunmalıdır.', 'Son videolarda kullanılmamış bir narrative_type seçin.');
    }
  }

  const normHook = normalizeTr(manifest.hook_text);
  const normOutro = normalizeTr(manifest.outro_text);
  if (normHook && normHook !== 'unknown' && allHistory.some((m) => normalizeTr(m.hook_text) === normHook)) {
    addError('Kural 6', 'hook_text', 'Açılış (hook) cümlesi daha önceki bir videoyla birebir aynı.', 'Özgün yeni bir hook cümlesi yazın.');
  }
  if (normOutro && normOutro !== 'unknown' && allHistory.some((m) => normalizeTr(m.outro_text) === normOutro)) {
    addError('Kural 6', 'outro_text', 'Kapanış cümlesi daha önceki bir videoyla birebir aynı.', 'Özgün yeni bir kapanış cümlesi yazın.');
  }

  const textHasSignature = SIGNATURE_PHRASE_PATTERNS.some(
    (rx) => rx.test(String(manifest.hook_text || '')) || rx.test(String(manifest.outro_text || ''))
  );
  const usesSig = Boolean(manifest.uses_signature_phrase) || textHasSignature;
  if (usesSig) {
    const recentSig = recent30.slice(-SIGNATURE_PHRASE_COOLDOWN).find((m) => Boolean(m.uses_signature_phrase));
    if (recentSig) {
      addError(
        'Kural 6',
        'uses_signature_phrase',
        `Sabit imza cümlesi ("Bakın, mesele...") son ${SIGNATURE_PHRASE_COOLDOWN} video içinde (video_${recentSig.id}) zaten kullanılmış.`,
        'İmza cümlesini en fazla 5-6 videoda bir kullanın; bu videoda kaldırın.'
      );
    }
  }

  // Kural C & Bölüm 13 (v2): Uzun video kuralları, desen kırıcılar, türetilmiş kısa videolar, compilation yasağı, topic_registry
  if (format === 'long') {
    const chaps = manifest.chapters;
    const minChaps = effectiveMode === 'pilot' ? 3 : LONG_CHAPTERS_MIN;
    if (!Array.isArray(chaps) || chaps.length < minChaps || chaps.length > LONG_CHAPTERS_MAX) {
      addError('Kural C', 'chapters', `Uzun videoda bölüm sayısı ${minChaps}–${LONG_CHAPTERS_MAX} aralığında olmalıdır (mevcut: ${Array.isArray(chaps) ? chaps.length : 0}).`, '6-8 arası bölüm tanımlayın.');
    } else {
      if (effectiveMode === 'pilot' && chaps.length < LONG_CHAPTERS_MIN) {
        addWarning('Kural C', 'chapters', `[PILOT] Bölüm sayısı (${chaps.length}) pilot modda kabul edildi; tam videoda ${LONG_CHAPTERS_MIN}–${LONG_CHAPTERS_MAX} bölüm zorunludur.`);
      }
      let prevStart = -1;
      let prevSet = null;
      let prevPal = null;
      for (let i = 0; i < chaps.length; i++) {
        const c = chaps[i];
        const st = Number(c?.start_sec ?? c?.start);
        const nextSt = i + 1 < chaps.length ? Number(chaps[i + 1]?.start_sec ?? chaps[i + 1]?.start) : dur;
        const end = c?.end !== undefined ? Number(c.end) : nextSt;
        const chDur = end - st;
        if (!c?.title || Number.isNaN(st) || (i === 0 && st !== 0) || st <= prevStart || (!Number.isNaN(dur) && st >= dur)) {
          addError('Kural C', `chapters[${i}]`, 'Bölüm zaman damgaları 0\'dan başlamalı, artan sırada ve video süresinden küçük olmalıdır.', 'chapters zamanlarını düzeltin.');
          break;
        }
        if (Number.isNaN(chDur) || chDur < LONG_CHAPTER_DUR_MIN || chDur > LONG_CHAPTER_DUR_MAX) {
          addError('Kural C', `chapters[${i}]`, `Her bölüm süresi ${LONG_CHAPTER_DUR_MIN}–${LONG_CHAPTER_DUR_MAX} sn aralığında olmalı (mevcut: ${chDur} sn).`, 'Bölüm süresini 40–70 sn aralığına ayarlayın.');
        }
        if (isKnownValue(c.set_id) && prevSet && c.set_id === prevSet) {
          addError('Kural C', `chapters[${i}].set_id`, `Ardışık bölümlerde aynı mekân (${c.set_id}) kullanılamaz.`, 'Ardışık bölümlere farklı set_id atayın.');
        }
        if (isKnownValue(c.palette_id) && prevPal && c.palette_id === prevPal) {
          addError('Kural C', `chapters[${i}].palette_id`, `Ardışık bölümlerde aynı palet (${c.palette_id}) kullanılamaz.`, 'Ardışık bölümlere farklı palette_id atayın.');
        }
        prevStart = st;
        prevSet = isKnownValue(c.set_id) ? c.set_id : null;
        prevPal = isKnownValue(c.palette_id) ? c.palette_id : null;
      }
      const lastEnd = Number(chaps[chaps.length - 1]?.end ?? dur);
      // Outro (engine/src/outro_scene.js) bölüm sayılmaz: manifest.outro_sec kadar süre toplam süreden düşülür.
      const outroSec = Number(manifest.outro_sec) > 0 ? Number(manifest.outro_sec) : 0;
      if (!Number.isNaN(dur) && Math.abs(lastEnd - (dur - outroSec)) > 2) {
        addError('Kural C', 'chapters', `Bölümlerin toplam bitişi (${lastEnd} sn) video süresiyle (${dur} sn${outroSec ? ` - outro ${outroSec} sn` : ''}) uyuşmuyor.`, 'Son bölüm bitişini duration_sec (varsa outro_sec düşülmüş) ile hizalayın.');
      }
    }
    if (!/\b00:00\b/.test(String(manifest.metadata?.description || ''))) {
      addError('Kural C', 'metadata.description', 'Uzun video açıklamasında YouTube bölüm zaman damgaları (00:00 ...) bulunmalıdır.', 'Açıklamaya 00:00 ile başlayan bölüm zaman damgalarını ekleyin.');
    }
    const sdt = manifest.scene_duration_target_sec;
    if (!sdt || Number(sdt.min) < LONG_SCENE_DURATION_MIN || Number(sdt.max) > LONG_SCENE_DURATION_MAX) {
      addError('Kural C', 'scene_duration_target_sec', `Uzun videoda sahne süre hedefi ${LONG_SCENE_DURATION_MIN}–${LONG_SCENE_DURATION_MAX} sn aralığında olmalıdır.`, 'scene_duration_target_sec değerini 8–20 sn aralığına ayarlayın.');
    }

    // Desen kırıcı doğrulaması (Bölüm 13 / Madde 4)
    const pis = manifest.pattern_interrupts;
    if (!Array.isArray(pis) || pis.length === 0) {
      addError('Kural C', 'pattern_interrupts', 'Uzun videoda pattern_interrupts zorunludur.', 'En az 4 farklı tür ve <=35 sn aralıkla desen kırıcılar ekleyin.');
    } else {
      const sortedPi = [...pis].sort((a, b) => Number(a.t) - Number(b.t));
      const distinctTypes = new Set(sortedPi.map((p) => p.type).filter(Boolean));
      if (distinctTypes.size < PATTERN_INTERRUPT_MIN_DISTINCT) {
        addError('Kural C', 'pattern_interrupts', `En az ${PATTERN_INTERRUPT_MIN_DISTINCT} farklı desen kırıcı türü kullanılmalı (mevcut: ${distinctTypes.size}).`, 'pools/pattern_interrupts.json içinden farklı türler ekleyin.');
      }
      if (Number(sortedPi[0].t) > PATTERN_INTERRUPT_MAX_GAP_SEC) {
        addError('Kural C', 'pattern_interrupts', `İlk desen kırıcı en geç ${PATTERN_INTERRUPT_MAX_GAP_SEC} sn içinde gelmelidir (mevcut: ${sortedPi[0].t} sn).`, 'İlk desen kırıcıyı <=35 sn içine alın.');
      }
      for (let i = 1; i < sortedPi.length; i++) {
        const gap = Number(sortedPi[i].t) - Number(sortedPi[i - 1].t);
        if (gap > PATTERN_INTERRUPT_MAX_GAP_SEC) {
          addError('Kural C', 'pattern_interrupts', `İki desen kırıcı arası ${PATTERN_INTERRUPT_MAX_GAP_SEC} sn\'yi aşamaz (${sortedPi[i - 1].t}s -> ${sortedPi[i].t}s = ${gap}s).`, 'Araya yeni desen kırıcı ekleyin.');
          break;
        }
        if (sortedPi[i].type === sortedPi[i - 1].type) {
          addError('Kural C', 'pattern_interrupts', `Aynı desen kırıcı türü (${sortedPi[i].type}) arka arkaya gelemez.`, 'Ardışık desen kırıcı türlerini değiştirin.');
          break;
        }
      }
      const tailGap = !Number.isNaN(dur) ? dur - (Number(manifest.outro_sec) > 0 ? Number(manifest.outro_sec) : 0) - Number(sortedPi[sortedPi.length - 1].t) : 0; // outro kendi animasyonuyla ritmi taşır
      if (tailGap > PATTERN_INTERRUPT_MAX_GAP_SEC) {
        addError('Kural C', 'pattern_interrupts', `Son desen kırıcı ile bitiş arasında ${tailGap} sn boşluk var (<= ${PATTERN_INTERRUPT_MAX_GAP_SEC} sn olmalı).`, 'Video sonuna yakın bir desen kırıcı daha ekleyin.');
      }
    }
    if (!Array.isArray(manifest.intensity_curve) || manifest.intensity_curve.length === 0) {
      addError('Kural C', 'intensity_curve', 'Uzun videoda intensity_curve alanı zorunludur.', 'Bölümlere göre yoğunluk eğrisi ekleyin.');
    }
  }

  if (manifest.parent_id) {
    if (!isKnownValue(manifest.derived_from_section)) {
      addError('Kural C', 'derived_from_section', 'Türetilmiş kısa videoda derived_from_section alanı zorunludur.', 'Hangi uzun video bölümünden türediğini yazın.');
    }
    const parent = allHistory.find((m) => String(m.id) === String(manifest.parent_id));
    if (parent) {
      if (normHook && normalizeTr(parent.hook_text) === normHook) {
        addError('Kural C', 'hook_text', 'Türetilmiş kısa video ana uzun videonun hook cümlesini birebir kopyalayamaz.', 'Kısa video için yeni bir hook cümlesi yazın.');
      }
      if (normOutro && normalizeTr(parent.outro_text) === normOutro) {
        addError('Kural C', 'outro_text', 'Türetilmiş kısa video ana uzun videonun kapanışını birebir kopyalayamaz.', 'Kısa video için yeni bir kapanış yazın.');
      }
      const dupDerived = allHistory.find(
        (m) =>
          String(m.parent_id) === String(manifest.parent_id) &&
          normalizeTr(m.derived_from_section) === normalizeTr(manifest.derived_from_section)
      );
      if (dupDerived) {
        addError('Kural C', 'derived_from_section', `Aynı bölümden (${manifest.derived_from_section}) zaten video_${dupDerived.id} türetilmiş.`, 'Uzun videodan farklı bir bölüm seçin.');
      }
    }
  }

  // Compilation / derleme yasağı
  const metaTitle = manifest.metadata?.title || '';
  const looksLikeCompilation =
    Boolean(manifest.is_compilation) ||
    COMPILATION_KEYWORDS.some((kw) => normalizeTr(`${manifest.konu} ${metaTitle}`).includes(normalizeTr(kw)));
  if (looksLikeCompilation) {
    const cna = manifest.compilation_new_analysis;
    if (!cna || cna.new_narration !== true || cna.new_scenes !== true || cna.new_analysis !== true) {
      addError(
        'Kural C',
        'is_compilation',
        'Yeni anlatım, yeni sahneler ve yeni analiz olmadan eski kısa videoların derlemesi (compilation) yasaktır.',
        'Derleme yerine yeni analiz/anlatım/sahne ekleyin ve compilation_new_analysis ile belgeleyin.'
      );
    }
  }

  // Kural 7 & C.6: Konu benzersizliği, topic_registry ve kaynak doğrulaması
  const normKonu = normalizeTr(manifest.konu);
  if (normKonu && normKonu !== 'unknown') {
    const dupTopic = allHistory.find((m) => normalizeTr(m.konu) === normKonu);
    if (dupTopic) {
      addError('Kural 7', 'konu', `Konu ("${manifest.konu}") daha önce video_${dupTopic.id} içinde işlenmiş.`, 'Yeni, daha önce işlenmemiş bir kavram/olay seçin.');
    }
    if (topicRegistryPath && fs.existsSync(topicRegistryPath) && !manifest.parent_id) {
      const reg = loadTopicRegistry(topicRegistryPath);
      const regHit = (reg.topics || []).find(
        (t) =>
          normalizeTr(t.konu) === normKonu &&
          t.durum === 'islendi' &&
          String(t.video_id || '') !== String(manifest.id) &&
          String(t.story_slug || '') !== String(manifest.story_slug || '')
      );
      if (regHit) {
        addError('Kural C', 'topic_registry', `Konu ("${manifest.konu}") topic_registry.json içinde zaten "islendi" olarak kayıtlı (${regHit.video_id || regHit.story_slug}).`, 'Konuyu tekrar işlemeyin; uzun videodan türetecekseniz parent_id ile türetin.');
      }
    }
    const masterCovered = loadCoveredTopicsFromMasterRules(masterRulesPath);
    const coveredMatch = masterCovered.find((t) => {
      const nt = normalizeTr(t);
      return nt === normKonu || (normKonu.length >= 6 && nt.includes(normKonu));
    });
    if (coveredMatch) {
      addWarning('Kural 7', 'konu', `Konu MASTER-KURALLAR.md içindeki işlenmiş konular listesiyle örtüşüyor olabilir: "${coveredMatch}".`);
    }
  }

  const sources = manifest.sources;
  if (!Array.isArray(sources) || sources.length === 0) {
    addError('Kural 7', 'sources', 'En az 1 doğrulanmış kaynak girilmeden video üretilemez.', 'Araştırmacı, çalışma/olay adı, yıl ve dogrulama_durumu="dogrulandi" içeren kaynak ekleyin.');
  } else {
    const verifiedCount = sources.filter((src) => ['dogrulandi', 'doğrulandı', 'verified'].includes(normalizeTr(getField(src, 'dogrulama_durumu', 'doğrulama_durumu')))).length;
    sources.forEach((src, idx) => {
      const titleField = getField(src, 'calisma_olay_adi', 'çalışma/olay adı', 'ad');
      const researcher = getField(src, 'arastirmaci', 'araştırmacı');
      const year = getField(src, 'yil', 'yıl');
      const status = normalizeTr(getField(src, 'dogrulama_durumu', 'doğrulama_durumu'));
      if (!isKnownValue(titleField) || !isKnownValue(researcher) || !isKnownValue(year)) {
        addError('Kural 7', `sources[${idx}]`, `Kaynak #${idx + 1} eksik bilgi içeriyor (çalışma/olay adı, araştırmacı, yıl zorunlu).`, 'Eksik kaynak bilgilerini tamamlayın.');
      }
      if (!['dogrulandi', 'doğrulandı', 'verified'].includes(status)) {
        if (effectiveMode === 'pilot' && verifiedCount >= 1 && ['kismi', 'kısmi'].includes(status)) {
          addWarning('Kural 7', `sources[${idx}].dogrulama_durumu`, `[PILOT] Kaynak #${idx + 1} durumu "${getField(src, 'dogrulama_durumu', 'doğrulama_durumu')}"; tam yayın öncesi doğrulanmalıdır.`);
        } else {
          addError('Kural 7', `sources[${idx}].dogrulama_durumu`, `Kaynak #${idx + 1} doğrulanmamış (durum: "${getField(src, 'dogrulama_durumu', 'doğrulama_durumu') || 'yok'}").`, 'Kaynağı doğrulayıp dogrulama_durumu alanını "dogrulandi" yapın veya videodan çıkarın.');
        }
      }
    });
  }

  // Kural D (v2): Gerçek kişi görseli ve AI benzerliği yasağı
  if (manifest.ai_likeness_of_real_person === true) {
    addError('Kural D', 'ai_likeness_of_real_person', 'Yapay zekâyla gerçek bir kişiye benzetilmiş görsel üretimi yasaktır.', 'Kaynak kartı veya özgün yumurta-kafa çizimi kullanın.');
  }
  if (Array.isArray(manifest.real_person_images) && manifest.real_person_images.length > 0) {
    manifest.real_person_images.forEach((img, idx) => {
      const person = getField(img, 'kisi', 'kişi');
      const url = img?.kaynak_url;
      const lic = img?.lisans;
      const perm = normalizeTr(img?.izin_durumu);
      if (
        !isKnownValue(person) ||
        !isKnownValue(url) ||
        !isKnownValue(lic) ||
        !isKnownValue(perm) ||
        ['yok', 'izinsiz', 'beklemede', 'hayir'].includes(perm)
      ) {
        addError(
          'Kural D',
          `real_person_images[${idx}]`,
          `Gerçek kişi görseli #${idx + 1} için kaynak_url, lisans veya izin_durumu eksik/geçersiz.`,
          'Gerçek kişi fotoğrafını kaldırıp kaynak kartı/çizim kullanın veya geçerli lisans ve izin ekleyin.'
        );
      }
    });
  }

  // Kural 8 & F (v2): Seslendirme kaynağı, human_voice_ratio ve prosodi
  const voice = manifest.voice || {};
  const voiceSource = manifest.voiceover_source || voice.source;
  if (!['tts', 'human', 'mixed'].includes(voiceSource)) {
    addError('Kural F', 'voiceover_source', 'voiceover_source "tts", "human" veya "mixed" olmalıdır.', 'Seslendirme kaynağını belirtin.');
  } else {
    if ((voiceSource === 'tts' || voiceSource === 'mixed') && !isKnownValue(voice.prosody_markup)) {
      addError('Kural 8', 'voice.prosody_markup', 'TTS içeren seslendirmede duraklama/vurgu/tempo için prosody_markup zorunludur.', 'voice.prosody_markup alanını (ör. "elevenlabs_tags" veya "ssml") tanımlayın.');
    }
    if (manifest.human_voice_ratio !== undefined && isKnownValue(manifest.human_voice_ratio)) {
      const ratio = Number(manifest.human_voice_ratio);
      if (Number.isNaN(ratio) || ratio < 0 || ratio > 1) {
        addError('Kural F', 'human_voice_ratio', 'human_voice_ratio 0 ile 1 arasında olmalıdır.', 'Geçerli bir oran (0..1) girin.');
      } else if (voiceSource === 'mixed' && (ratio <= 0 || ratio >= 1)) {
        addError('Kural F', 'human_voice_ratio', 'mixed seslendirmede human_voice_ratio 0 ile 1 arasında (hariç) olmalıdır.', 'Karma ses oranını 0.1–0.9 arasında ayarlayın.');
      }
    } else if (effectiveMode === 'strict' || effectiveMode === 'pilot') {
      addError('Kural F', 'human_voice_ratio', 'human_voice_ratio alanı zorunludur.', 'TTS için 0, human için 1, mixed için 0..1 arası değer girin.');
    }
  }

  // Kural 9: Başlık, açıklama ve metadata
  const meta = manifest.metadata || {};
  if (!isKnownValue(meta.title)) {
    addError('Kural 9', 'metadata.title', 'Video başlığı (metadata.title) zorunludur.', 'Türkçe imlaya uygun özgün bir başlık girin.');
  }
  if (!isKnownValue(meta.description)) {
    addError('Kural 9', 'metadata.description', 'Video açıklaması (metadata.description) zorunludur.', 'Videoyu gerçekten anlatan ve kaynakları içeren özgün bir açıklama yazın.');
  } else {
    const normDesc = normalizeTr(meta.description);
    const dupDesc = allHistory.find((m) => normalizeTr(m.metadata?.description) === normDesc);
    if (dupDesc) {
      addError('Kural 9', 'metadata.description', `Açıklama metni video_${dupDesc.id} ile birebir aynı (şablon kopya açıklama yasak).`, 'Bu video için özgün bir açıklama yazın.');
    }
  }
  if (!Array.isArray(meta.tags) || meta.tags.length === 0) {
    addError('Kural 9', 'metadata.tags', 'Konuya özgü etiketler (metadata.tags) eksik.', 'En az 1 konuya özgü etiket ekleyin.');
  }
  if (typeof meta.altered_or_synthetic_content !== 'boolean') {
    addError('Kural 9', 'metadata.altered_or_synthetic_content', 'YouTube "değiştirilmiş/yapay içerik" bildirim alanı (boolean) zorunludur.', 'metadata.altered_or_synthetic_content alanını true veya false olarak işaretleyin.');
  }

  const allText = `${meta.title || ''} ${meta.description || ''} ${manifest.hook_text || ''} ${manifest.outro_text || ''}`;
  for (const rx of MISTRANSLATION_WARNING_PATTERNS) {
    if (rx.test(allText)) {
      addWarning('Kural 9', 'metadata', `Olası hatalı/yapay çeviri kalıbı tespit edildi (${rx.source}); Türkçe anlamını gözden geçirin.`);
    }
  }

  // Kural 10: Hassas konu güvenliği
  const normAllText = normalizeTr(`${manifest.konu || ''} ${allText}`);
  const isSensitive = Boolean(manifest.sensitive_topic) || SENSITIVE_TOPIC_KEYWORDS.some((kw) => normAllText.includes(normalizeTr(kw)));
  if (isSensitive) {
    for (const rx of FORBIDDEN_DIAGNOSTIC_PATTERNS) {
      if (rx.test(allText)) {
        addError('Kural 10', 'text', `Hassas konuda teşhis koyan veya etiketleyici ifade tespit edildi (${rx.source}).`, 'Teşhis/etiketleme yerine bilgilendirici ve koruyucu dil kullanın.');
      }
    }
    const disclaimerCheckText = `${meta.disclaimer_text || ''} ${meta.description || ''}`;
    const hasDisclaimer = DISCLAIMER_REQUIRED_PATTERNS.some((rx) => rx.test(disclaimerCheckText));
    if (!hasDisclaimer) {
      addError('Kural 10', 'metadata.disclaimer_text', 'Hassas psikoloji/manipülasyon konusunda bilgilendirme notu ("profesyonel destek yerine geçmez") eksik.', 'Açıklamaya veya disclaimer_text alanına bilgilendirme notu ekleyin.');
    }
  }

  // Kural 12 & 14: Üretim kaydı ve insan kontrol listesi
  const videoLogDir = path.join(logDir, `video_${manifest.id}`);
  if (!fs.existsSync(videoLogDir)) {
    addError('Kural 12', 'production_log', `Üretim kaydı klasörü eksik: ${videoLogDir}`, 'pipeline/generate_manifest.mjs veya pipeline/checklist.mjs init çalıştırın.');
  } else if (strictPublish) {
    const checklistPath = path.join(videoLogDir, 'checklist.md');
    if (!fs.existsSync(checklistPath)) {
      addError('Kural 14', 'checklist.md', 'Yayın öncesi insan kontrol listesi (checklist.md) bulunamadı.', 'pipeline/checklist.mjs init ile oluşturun.');
    } else {
      const content = fs.readFileSync(checklistPath, 'utf-8');
      for (const item of HUMAN_CHECKLIST_ITEMS) {
        const checkedLine = new RegExp(`^\\s*\\[x\\]\\s+${item.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')}`, 'im');
        if (!checkedLine.test(content)) {
          addError('Kural 14', 'checklist.md', `Kontrol listesi maddesi işaretlenmemiş: "${item}"`, 'İnsan incelemesinden sonra maddeyi [x] olarak işaretleyin.');
        }
      }
      if (!/^\s*ONAY\b/m.test(content)) {
        addError('Kural 14', 'checklist.md', 'İnsan kontrol listesinde "ONAY" satırı bulunamadı.', 'Yayın öncesi checklist.md içine "ONAY" yazın.');
      }
    }
  }

  // Kural E: legacy modda hatalar uyarıya çevrilir, eski videolar bloklanmaz
  if (effectiveMode === 'legacy') {
    for (const e of errors) {
      addWarning(e.rule, e.field, `[LEGACY] ${e.message}`);
    }
    return {
      ok: true,
      mode: 'legacy',
      errors: [],
      warnings,
      manifest,
      historyCount: recent30.length,
    };
  }

  return {
    ok: errors.length === 0,
    mode: effectiveMode,
    errors,
    warnings,
    manifest,
    historyCount: recent30.length,
  };
}

/**
 * Doğrulama sonucunu okunaklı Türkçe rapor olarak biçimlendirir.
 */
export function formatValidationReport(result) {
  const id = result.manifest?.id || '?';
  const lines = [];
  if (result.ok) {
    const modeTag = result.mode === 'legacy'
      ? ' [LEGACY MOD - UYARI VERİR, BLOKLAMAZ]'
      : result.mode === 'pilot'
        ? ' [PILOT MOD]'
        : '';
    lines.push(`[GEÇTİ${modeTag}] video_${id} — Doğrulama tamamlandı (karşılaştırılan geçmiş: ${result.historyCount} video).`);
  } else {
    lines.push(`[DURDURULDU] video_${id} — ${result.errors.length} kural ihlali nedeniyle render/yayın engellendi:`);
    result.errors.forEach((e, idx) => {
      lines.push(`  ${idx + 1}. [${e.rule} | ${e.field}] ${e.message}`);
      lines.push(`     -> Ne değişmeli: ${e.action}`);
    });
  }
  if (result.warnings.length > 0) {
    lines.push(`Uyarılar (${result.warnings.length}):`);
    result.warnings.forEach((w, idx) => {
      lines.push(`  ! ${idx + 1}. [${w.rule} | ${w.field}] ${w.message}`);
    });
  }
  return lines.join('\n');
}

function parseCliArgs(argv) {
  const opts = { positional: [] };
  for (let i = 0; i < argv.length; i++) {
    const arg = argv[i];
    if (!arg.startsWith('--')) {
      opts.positional.push(arg);
      continue;
    }
    const eqIdx = arg.indexOf('=');
    if (eqIdx !== -1) {
      opts[arg.slice(2, eqIdx)] = arg.slice(eqIdx + 1);
    } else {
      const key = arg.slice(2);
      const next = argv[i + 1];
      if (next !== undefined && !next.startsWith('--') && !next.endsWith('.json')) {
        opts[key] = next;
        i++;
      } else {
        opts[key] = 'true';
      }
    }
  }
  return opts;
}

if (process.argv[1] && fileURLToPath(import.meta.url) === path.resolve(process.argv[1])) {
  const args = parseCliArgs(process.argv.slice(2));
  const target = args.positional[0];
  if (!target) {
    console.error('Kullanım: node pipeline/validate_manifest.mjs <manifests/video_<id>.json> [--mode strict|legacy] [--strict-publish] [--json]');
    process.exit(1);
  }
  const result = validateManifest(target, {
    manifestsDir: args['manifests-dir'] ? path.resolve(args['manifests-dir']) : MANIFESTS_DIR,
    logDir: args['log-dir'] ? path.resolve(args['log-dir']) : PRODUCTION_LOG_DIR,
    strictPublish: args['strict-publish'] === 'true',
    mode: args.mode || null,
  });
  if (args.json === 'true') {
    console.log(JSON.stringify(result, null, 2));
  } else {
    console.log(formatValidationReport(result));
  }
  process.exit(result.ok ? 0 : 1);
}
