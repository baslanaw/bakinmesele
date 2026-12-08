import assert from 'node:assert/strict';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { execFileSync, spawnSync } from 'node:child_process';
import { ROOT_DIR, HUMAN_CHECKLIST_ITEMS, loadPools } from './config.mjs';
import { generateManifest } from './generate_manifest.mjs';
import { validateManifest } from './validate_manifest.mjs';
import { initChecklist, getChecklistStatus, verifyPublish } from './checklist.mjs';
import { deriveShortsFromLong } from './derive_shorts.mjs';
import { deriveCarouselFromLong } from './derive_carousel.mjs';
import { generateVarietyReport, formatVarietyReport } from './report_variety.mjs';
import { computeChapterHash, writeChapterHash, shouldSkipChapter } from './chapter_cache.mjs';
import { fovForSameHorizontal, fovForFormat, scaleX, charScaleForFormat, camForFormat, projectCharBounds, safeZone, clampBoxToSafeZone } from '../engine/src/aspect.js';

let passed = 0;
let failed = 0;

function test(name, fn) {
  try {
    fn();
    console.log(`  PASS  ${name}`);
    passed++;
  } catch (err) {
    console.error(`  FAIL  ${name}: ${err.message}`);
    failed++;
  }
}

console.log('=== Bakın, mesele... Varyasyon Sistemi Test Paketi ===');

// 1. Havuz Bütünlüğü Testleri
test('Havuz boyutları ve lisans alanları (Kural 3, 4, 5, 6, A, B)', () => {
  const pools = loadPools();
  assert.ok(pools.locations.length >= 25, `En az 25 mekan bekleniyordu, mevcut: ${pools.locations.length}`);
  assert.ok(pools.characters.length >= 30, `En az 30 karakter bekleniyordu, mevcut: ${pools.characters.length}`);
  assert.ok(pools.music.length >= 35, `En az 35 müzik bekleniyordu, mevcut: ${pools.music.length}`);
  assert.ok(pools.sfx.transitions.length >= 12, `En az 12 geçiş SFX bekleniyordu`);
  assert.ok(pools.sfx.accents.length >= 12, `En az 12 vurgu SFX bekleniyordu`);
  assert.ok(pools.sfx.ambiences.length >= 12, `En az 12 ortam SFX bekleniyordu`);
  assert.ok(pools.palettes.length >= 15, `En az 15 palet bekleniyordu`);
  assert.ok(pools.narrativeData.structures.length >= 12, 'En az 12 kısa anlatım yapısı olmalı');
  assert.ok(pools.narrativeData.long_structures.length >= 4, 'En az 4 uzun anlatım yapısı olmalı');
  assert.ok(pools.narrativeData.skeleton_types.length >= 4, 'En az 4 iskelet türü olmalı');
  assert.ok(pools.narrativeData.hook_types.length >= 6, 'En az 6 hook türü olmalı');
  assert.ok(pools.narrativeData.editing_rhythms.length >= 8, 'En az 8 kurgu ritmi olmalı');
  assert.ok(pools.layoutPresets.mascot_positions.length >= 5, 'En az 5 maskot konumu olmalı');
  assert.ok(pools.layoutPresets.shot_profiles.length >= 4, 'En az 4 çekim profili olmalı');
  assert.ok(pools.layoutPresets.subtitle_presets.length >= 6, 'En az 6 altyazı önayarı olmalı');
  assert.ok(pools.layoutPresets.label_presets.length >= 3, 'En az 3 etiket önayarı olmalı');
  assert.ok(pools.layoutPresets.cta_pool.length >= 13, 'En az 12 CTA + 1 çağrısız kapanış olmalı');

  for (const m of pools.music) {
    assert.equal(m.license?.commercial_use, true, `Müzik lisansı eksik: ${m.track_id}`);
  }
  for (const s of [...pools.sfx.transitions, ...pools.sfx.accents, ...pools.sfx.ambiences]) {
    assert.equal(s.license?.commercial_use, true, `SFX lisansı eksik: ${s.id}`);
  }
});

// İzole geçici klasör hazırla (repo içi manifests/ ve production_log/ kirlenmez)
const tmpRoot = fs.mkdtempSync(path.join(os.tmpdir(), 'bakinmesele-test-'));
const tmpManifests = path.join(tmpRoot, 'manifests');
const tmpLogs = path.join(tmpRoot, 'production_log');
fs.mkdirSync(tmpManifests, { recursive: true });
fs.mkdirSync(tmpLogs, { recursive: true });

try {
  // 2. 40 Videoluk Stres Testi (short + long format karışımı)
  const generated = [];
  test('40 ardışık manifest üretimi ve doğrulaması (kilitlenme olmadan)', () => {
    for (let i = 1; i <= 40; i++) {
      const id = String(i).padStart(3, '0');
      const isLong = i % 15 === 0;
      const day = String(((i - 1) % 28) + 1).padStart(2, '0');
      const month = i <= 28 ? '01' : '02';
      const { manifest, manifestPath } = generateManifest({
        id,
        konu: `Benzersiz Psikoloji Kavramı ${i}`,
        format: isLong ? 'long' : 'short',
        tarih: `2026-${month}-${day}`,
        voiceSource: i % 10 === 0 ? 'human' : 'tts',
        sensitive: i % 7 === 0,
        hookText: `Özgün açılış kancası numara ${i}?`,
        outroText: `Özgün kapanış cümlesi numara ${i}.`,
        title: `Kavram ${i} Gerçekte Nasıl Çalışır?`,
        description: `Bu videoda kavram ${i} gerçek bilimsel veriler ışığında incelenir.${i % 7 === 0 ? ' Bu içerik bilgilendirme amaçlıdır, profesyonel destek yerine geçmez.' : ''}`,
        tags: [`kavram${i}`, 'psikoloji', 'davranis'],
        usesSignaturePhrase: i % 6 === 1,
        sources: [
          {
            calisma_olay_adi: `Bilimsel Çalışma ${i}`,
            arastirmaci: `Araştırmacı ${i}`,
            yil: 2000 + (i % 24),
            dogrulama_durumu: 'dogrulandi',
          },
        ],
        manifestsDir: tmpManifests,
        logDir: tmpLogs,
      });

      const res = validateManifest(manifestPath, {
        manifestsDir: tmpManifests,
        logDir: tmpLogs,
      });
      assert.equal(res.ok, true, `video_${id} doğrulama hatası: ${JSON.stringify(res.errors)}`);
      generated.push({ manifest, manifestPath });
    }
  });

  // Yardımcı: geçerli temel bir 41. manifest oluşturup mutasyonla negatif kuralları test et
  function makeValidBase(suffix) {
    const id = `neg_${suffix}`;
    const { manifest, manifestPath } = generateManifest({
      id,
      konu: `Negatif Test Konusu ${suffix}`,
      format: 'short',
      tarih: '2026-03-10',
      hookText: `Negatif test hook ${suffix}?`,
      outroText: `Negatif test outro ${suffix}.`,
      title: `Negatif Test Başlık ${suffix}`,
      description: `Özgün test açıklaması ${suffix}.`,
      sources: [
        {
          calisma_olay_adi: `Test Çalışması ${suffix}`,
          arastirmaci: 'Dr. Test',
          yil: 2021,
          dogrulama_durumu: 'dogrulandi',
        },
      ],
      manifestsDir: tmpManifests,
      logDir: tmpLogs,
    });
    return { manifest, manifestPath };
  }

  function expectRuleFail(label, mutateFn, expectedRule) {
    test(`Negatif kapı: ${label}`, () => {
      const { manifest, manifestPath } = makeValidBase(label.replace(/[^a-z0-9]/gi, '_'));
      const clone = JSON.parse(JSON.stringify(manifest));
      mutateFn(clone);
      // Negatif senaryoyu doğrudan nesne üstünden doğrula, sonra temizle
      const res = validateManifest(clone, {
        manifestsDir: tmpManifests,
        logDir: tmpLogs,
      });
      assert.equal(res.ok, false, `${label} hata vermeliydi!`);
      if (expectedRule) {
        assert.ok(
          res.errors.some((e) => e.rule.includes(expectedRule)),
          `${label} için beklenen kural ${expectedRule}, gelen: ${JSON.stringify(res.errors)}`
        );
      }
      fs.unlinkSync(manifestPath);
      fs.rmSync(path.join(tmpLogs, `video_${manifest.id}`), { recursive: true, force: true });
    });
  }

  const lastShort = [...generated].reverse().find((g) => g.manifest.format === 'short').manifest;
  const lastVideo = generated[generated.length - 1].manifest;
  const recent5 = generated.slice(-5).map((g) => g.manifest);

  expectRuleFail('Süre alt sınır ihlali (<30 sn)', (m) => { m.duration_sec = 25; }, 'Kural 2');
  expectRuleFail('Süre üst sınır ihlali (>55 sn)', (m) => { m.duration_sec = 62; }, 'Kural 2');
  expectRuleFail('Ardışık süre <4 sn fark', (m) => { m.duration_sec = lastShort.duration_sec + 2 <= 55 ? lastShort.duration_sec + 2 : lastShort.duration_sec - 2; }, 'Kural 2');
  expectRuleFail('Son 30 videoda aynı track_id', (m) => { m.music.track_id = generated[25].manifest.music.track_id; }, 'Kural 3');
  expectRuleFail('Son 5 videoda aynı tempo_bpm', (m) => { m.music.tempo_bpm = recent5[0].music.tempo_bpm; }, 'Kural 3');
  expectRuleFail('Son 5 videoda aynı tonalite', (m) => { m.music.tonalite = recent5[1].music.tonalite; }, 'Kural 3');
  expectRuleFail('Son 5 videoda aynı enstruman_ailesi', (m) => { m.music.enstruman_ailesi = recent5[2].music.enstruman_ailesi; }, 'Kural 3');
  expectRuleFail('Lisanssız müzik', (m) => { m.music.license.commercial_use = false; }, 'Kural 3');
  expectRuleFail('Ardışık aynı geçiş SFX', (m) => { m.sfx_set[0] = lastVideo.sfx_set[0]; }, 'Kural 3');
  expectRuleFail('Son 20 videoda aynı mekan', (m) => { m.location = generated[30].manifest.location; }, 'Kural 4');
  expectRuleFail('Son 20 videoda aynı ana karakter', (m) => { m.characters[0] = generated[32].manifest.characters[0]; }, 'Kural 5');
  expectRuleFail('Karakter+mekan ikilisi (>20 video önce bile) tekrar', (m) => {
    m.location = generated[0].manifest.location;
    m.characters[0] = generated[0].manifest.characters[0];
  }, 'Kural 5');
  expectRuleFail('Ardışık aynı anlatım yapısı', (m) => { m.narrative_structure = lastVideo.narrative_structure; }, 'Kural 6');
  expectRuleFail('Ardışık aynı kurgu ritmi', (m) => { m.editing_rhythm = lastVideo.editing_rhythm; }, 'Kural 6');
  expectRuleFail('Tekrarlanan hook cümlesi', (m) => { m.hook_text = generated[5].manifest.hook_text; }, 'Kural 6');
  expectRuleFail('Tekrarlanan kapanış cümlesi', (m) => { m.outro_text = generated[5].manifest.outro_text; }, 'Kural 6');
  expectRuleFail('İmza cümlesi cooldown ihlali', (m) => { m.uses_signature_phrase = true; }, 'Kural 6');
  expectRuleFail('Tekrarlanan konu', (m) => { m.konu = generated[10].manifest.konu; }, 'Kural 7');
  expectRuleFail('Doğrulanmamış kaynak', (m) => { m.sources[0].dogrulama_durumu = 'beklemede'; }, 'Kural 7');
  expectRuleFail('Kaynak eksik', (m) => { m.sources = []; }, 'Kural 7');
  expectRuleFail('TTS prosody_markup eksik', (m) => { m.voice = { source: 'tts' }; }, 'Kural 8');
  expectRuleFail('Kopya açıklama metni', (m) => { m.metadata.description = generated[8].manifest.metadata.description; }, 'Kural 9');
  expectRuleFail('Yapay içerik bildirimi eksik', (m) => { delete m.metadata.altered_or_synthetic_content; }, 'Kural 9');
  expectRuleFail('Hassas konuda bilgilendirme notu eksik', (m) => {
    m.sensitive_topic = true;
    m.metadata.disclaimer_text = '';
    m.metadata.description = 'Gaslighting hakkında sade inceleme.';
  }, 'Kural 10');
  expectRuleFail('Hassas konuda teşhis/etiketleme ifadesi', (m) => {
    m.sensitive_topic = true;
    m.hook_text = 'Bu belirtiler varsa sen kesinlikle narsistsin!';
    m.metadata.disclaimer_text = 'Bu içerik bilgilendirme amaçlıdır, profesyonel destek yerine geçmez.';
  }, 'Kural 10');

  test('Kural 14: İnsan kontrol listesi ve ONAY kapısı', () => {
    const id = '001';
    const checklistPath = initChecklist(id, { manifestsDir: tmpManifests, logDir: tmpLogs });
    const before = verifyPublish(id, { manifestsDir: tmpManifests, logDir: tmpLogs });
    assert.equal(before.ok, false, 'ONAY olmadan yayına izin verilmemeli');

    // Tüm 5 maddeyi [x] yap ve ONAY ekle
    const approvedMd = [
      `# Kontrol Listesi — video_${id}`,
      '',
      ...HUMAN_CHECKLIST_ITEMS.map((item) => `[x] ${item}`),
      '',
      'ONAY',
      '',
    ].join('\n');
    fs.writeFileSync(checklistPath, approvedMd, 'utf-8');
    const st = getChecklistStatus(id, { logDir: tmpLogs });
    assert.equal(st.completed.length, HUMAN_CHECKLIST_ITEMS.length);
    assert.equal(st.approved, true);

    const after = verifyPublish(id, { manifestsDir: tmpManifests, logDir: tmpLogs });
    assert.equal(after.ok, true, `ONAY sonrası geçmeliydi: ${JSON.stringify(after.errors)}`);
  });

  // 2b. Varyasyon Sistemi v2 Testleri (A, B, C, D, E, F, G)
  expectRuleFail('A: Son 5 videoda aynı mascot_position+subtitle_preset', (m) => {
    m.mascot_position = recent5[0].mascot_position;
    m.subtitle_preset = recent5[0].subtitle_preset;
  }, 'Kural A');
  expectRuleFail('A: Ardışık aynı shot_profile', (m) => {
    m.shot_profile = lastVideo.shot_profile;
  }, 'Kural A');
  expectRuleFail('A: Son 8 videoda aynı CTA tekrarı', (m) => {
    const prevWithCta = [...generated].reverse().find((g) => g.manifest.cta_text);
    m.cta_text = prevWithCta.manifest.cta_text;
  }, 'Kural A');

  test('A: En az her 4 videodan biri CTA\'sız bitmeli', () => {
    // 40 videoluk stres dizisinde ardışık 4 videonun tamamı CTA'lı olmamalı
    let consecutiveCta = 0;
    for (const g of generated) {
      if (String(g.manifest.cta_text || '').trim().length > 0) consecutiveCta++;
      else consecutiveCta = 0;
      assert.ok(consecutiveCta <= 3, `Ardışık ${consecutiveCta} video CTA'lı bitti (maks 3 olmalı)`);
    }
  });

  expectRuleFail('B: Son 4 videoda aynı term_reveal_point 2\'den fazla olamaz', (m) => {
    // Ortak bir term_reveal_point ile son 3 videoyu sabitlemeden önce izole test
    const last3 = generated.slice(-3);
    const samePoint = last3[0].manifest.term_reveal_point;
    const countInLast3 = last3.filter((g) => g.manifest.term_reveal_point === samePoint).length;
    if (countInLast3 >= 2) {
      m.term_reveal_point = samePoint;
    } else {
      // Son 2'si aynı değilse testin tetiklenmesi için geçici bir değer enjekte et
      last3[1].manifest.term_reveal_point = samePoint;
      fs.writeFileSync(last3[1].manifestPath, JSON.stringify(last3[1].manifest, null, 2));
      m.term_reveal_point = samePoint;
    }
  }, 'Kural B');
  expectRuleFail('B: Ardışık aynı hook_type', (m) => {
    m.hook_type = lastVideo.hook_type;
  }, 'Kural B');
  expectRuleFail('B: Ardışık aynı skeleton_type', (m) => {
    m.skeleton_type = lastVideo.skeleton_type;
  }, 'Kural B');

  test('C: Uzun video üretimi, derive_shorts & derive_carousel (konu tekrarsız)', () => {
    const tmpReg = path.join(tmpRoot, 'topic_registry.json');
    fs.writeFileSync(tmpReg, JSON.stringify({
      version: '1.0.0',
      topics: [{ konu: 'İşlenmiş Eski Kavram', durum: 'islendi', video_id: 'old_01', story_slug: 'old-01' }],
    }), 'utf-8');

    const { manifest: longM, manifestPath: longPath } = generateManifest({
      id: 'long_v2_01',
      konu: 'Bilişsel Çelişki Vaka Analizi',
      format: 'long',
      tarih: '2026-03-15',
      voiceoverSource: 'mixed',
      humanVoiceRatio: 0.4,
      hookText: 'İnandığın şey yanlış çıkınca neden daha sert savunursun?',
      outroText: 'Kanıta rağmen fikrini değiştirebildiğin an zihinsel tuzak kırılır.',
      title: 'Bilişsel Çelişki Nasıl Çalışır?',
      description: 'Festinger deneyi ve günlük hayattaki yansımaları üzerine derinlemesine inceleme.',
      sources: [{ calisma_olay_adi: 'Cognitive Dissonance', arastirmaci: 'Leon Festinger', yil: 1957, dogrulama_durumu: 'dogrulandi' }],
      manifestsDir: tmpManifests,
      logDir: tmpLogs,
    });

    const longVal = validateManifest(longPath, { manifestsDir: tmpManifests, logDir: tmpLogs, topicRegistryPath: tmpReg });
    assert.equal(longVal.ok, true, `Uzun video geçmeliydi: ${JSON.stringify(longVal.errors)}`);
    assert.ok(longM.chapters.length >= 3, 'Uzun videoda en az 3 bölüm olmalı');
    assert.ok(longM.metadata.description.includes('00:00'), 'Açıklamada bölüm zaman damgası olmalı');

    // Aynı konuyu ikinci kez açmayı dene -> topic_registry bloklamalı
    const dupRes = validateManifest({
      ...longM,
      id: 'dup_topic_test',
      konu: 'İşlenmiş Eski Kavram',
      seed: longM.seed + 999,
      hook_text: 'Tamamen başka yeni bir hook cümlesi?',
      outro_text: 'Tamamen başka yeni bir kapanış cümlesi.',
      metadata: { ...longM.metadata, description: 'Başka açıklama 00:00 Giriş' },
    }, { manifestsDir: tmpManifests, logDir: tmpLogs, topicRegistryPath: tmpReg });
    assert.equal(dupRes.ok, false, 'topic_registry işlenmiş konuyu bloklamalı');

    // derive_shorts.mjs (chapters.json üzerinden şablonsuz türetme)
    const tmpStoryDir = path.join(tmpRoot, 'long_story_c');
    fs.mkdirSync(path.join(tmpStoryDir, 'voice'), { recursive: true });
    const tmpChaptersPath = path.join(tmpStoryDir, 'chapters.json');
    const c0 = longM.chapters[0];
    const c1 = longM.chapters[1];
    const c2 = longM.chapters[2];
    const chForDerive = [
      { ...c0, reel_ready: false, reel_hook: '', reel_outro: '' },
      {
        ...c1,
        end: c1.start + 62, // 62 sn (>55 sn -> kelime sınırında kesim önerisi testi)
        reel_ready: true,
        reel_hook: 'Haklı çıkmak için gerçeği neden eğip bükersin?',
        reel_outro: 'İlk savunma refleksini fark ettiğin an gerçek netleşir.',
        summary_line: 'Savunma refleksinin tetiklendiği kritik an.',
      },
      {
        ...c2,
        start: c1.start + 62,
        end: c1.start + 62 + 44, // 44 sn (30-55 sn içinde)
        reel_ready: true,
        reel_hook: 'Kendi kararını savunurken aslında kimi ikna ediyorsun?',
        reel_outro: 'İkinci ses her zaman dışarıdan gelmez.',
        summary_line: 'İçsel rasyonalizasyon adımı.',
      },
    ];
    fs.writeFileSync(tmpChaptersPath, JSON.stringify(chForDerive, null, 2), 'utf-8');
    // Kelime sınırı kesimi için örnek words.json
    const wordsMock = [];
    for (let s = 0; s < 65; s += 2) {
      wordsMock.push({ word: s % 10 === 8 ? `kelime${s}.` : `kelime${s}`, start: c1.start + s, end: c1.start + s + 1.6 });
    }
    fs.writeFileSync(path.join(tmpStoryDir, 'voice', 'words.json'), JSON.stringify({ words: wordsMock }), 'utf-8');

    const derived = deriveShortsFromLong({
      parentManifestPath: longPath,
      chaptersPath: tmpChaptersPath,
      storyDir: tmpStoryDir,
      manifestsDir: tmpManifests,
      logDir: tmpLogs,
      topicRegistryPath: tmpReg,
    });
    assert.equal(derived.length, 2, '2 reel_ready bölüm türetilmeli');
    for (const d of derived) {
      assert.equal(d.manifest.parent_id, 'long_v2_01');
      assert.ok(d.manifest.derived_from_section, 'derived_from_section dolu olmalı');
      assert.ok(Array.isArray(d.manifest.needs_voice) && d.manifest.needs_voice.length === 2, 'needs_voice [hook, outro] zorunlu');
      assert.notEqual(d.manifest.hook_text, longM.hook_text, 'Hook yeniden yazılmış olmalı');
    }
    assert.ok(derived[0].trimSuggestion && derived[0].manifest.duration_sec <= 55, '62 sn bölüm için 30-55 sn kesme önerisi üretilmeli');

    // derive_carousel.mjs
    const { plan, jsonPath, mdPath } = deriveCarouselFromLong({
      parentManifestPath: longPath,
      chaptersPath: tmpChaptersPath,
      slideCount: 7,
      logDir: tmpLogs,
      topicRegistryPath: tmpReg,
    });
    assert.equal(plan.slide_count, 7);
    assert.equal(plan.re_researched, false);
    assert.ok(fs.existsSync(jsonPath) && fs.existsSync(mdPath));
  });

  // 2c. Uzun Video Altyapısı + Gerçek Reels Türetme Testleri
  test('Uzun video doğrulama: bölüm sayısı, süresi, mekân/palet farkı ve desen kırıcı kuralları', () => {
    const baseLong = JSON.parse(fs.readFileSync(path.join(tmpManifests, 'video_long_v2_01.json'), 'utf-8'));

    // 1) Bölüm sayısı < 6 -> red
    const badCount = JSON.parse(JSON.stringify(baseLong));
    badCount.id = 'long_bad_cnt';
    badCount.seed += 11;
    badCount.konu = 'Farklı Uzun Konu 1';
    badCount.hook_text = 'Farklı uzun video hook 1?';
    badCount.outro_text = 'Farklı uzun video outro 1.';
    badCount.metadata.description = 'Farklı uzun açıklama 1.\n00:00 Giriş';
    badCount.chapters = badCount.chapters.slice(0, 4);
    assert.equal(validateManifest(badCount, { manifestsDir: tmpManifests, logDir: tmpLogs }).ok, false, '4 bölüm reddedilmeli');

    // 2) Ardışık bölümlerde aynı set_id -> red
    const badSet = JSON.parse(JSON.stringify(baseLong));
    badSet.id = 'long_bad_set';
    badSet.seed += 12;
    badSet.konu = 'Farklı Uzun Konu 2';
    badSet.hook_text = 'Farklı uzun video hook 2?';
    badSet.outro_text = 'Farklı uzun video outro 2.';
    badSet.metadata.description = 'Farklı uzun açıklama 2.\n00:00 Giriş';
    badSet.chapters[1].set_id = badSet.chapters[0].set_id;
    assert.equal(validateManifest(badSet, { manifestsDir: tmpManifests, logDir: tmpLogs }).ok, false, 'Ardışık aynı set_id reddedilmeli');

    // 3) Desen kırıcı aralığı > 35 sn -> red
    const badGap = JSON.parse(JSON.stringify(baseLong));
    badGap.id = 'long_bad_gap';
    badGap.seed += 13;
    badGap.konu = 'Farklı Uzun Konu 3';
    badGap.hook_text = 'Farklı uzun video hook 3?';
    badGap.outro_text = 'Farklı uzun video outro 3.';
    badGap.metadata.description = 'Farklı uzun açıklama 3.\n00:00 Giriş';
    badGap.pattern_interrupts = [
      { t: 10, type: 'infographic_card', dur: 3 },
      { t: 60, type: 'overhead_wide', dur: 3 },
      { t: 90, type: 'side_by_side_compare', dur: 3 },
      { t: 120, type: 'timeline_scale', dur: 3 },
    ];
    assert.equal(validateManifest(badGap, { manifestsDir: tmpManifests, logDir: tmpLogs }).ok, false, '>35 sn desen kırıcı boşluğu reddedilmeli');

    // 4) Ardışık aynı desen kırıcı türü -> red
    const badSamePi = JSON.parse(JSON.stringify(baseLong));
    badSamePi.id = 'long_bad_pi_same';
    badSamePi.seed += 14;
    badSamePi.konu = 'Farklı Uzun Konu 4';
    badSamePi.hook_text = 'Farklı uzun video hook 4?';
    badSamePi.outro_text = 'Farklı uzun video outro 4.';
    badSamePi.metadata.description = 'Farklı uzun açıklama 4.\n00:00 Giriş';
    badSamePi.pattern_interrupts[1].type = badSamePi.pattern_interrupts[0].type;
    assert.equal(validateManifest(badSamePi, { manifestsDir: tmpManifests, logDir: tmpLogs }).ok, false, 'Ardışık aynı desen kırıcı türü reddedilmeli');
  });

  test('Format duyarlı kadraj (engine/src/aspect.js): FOV, X ölçekleme ve güvenli alan', () => {
    const fLong = fovForFormat(44, 'long');
    const fShort = fovForFormat(44, 'short');
    assert.equal(fLong, 44);
    assert.ok(fShort > fLong && fShort <= 62, 'Dikey format FOV genişlemeli');
    assert.ok(fovForSameHorizontal(50, 16 / 9, 9 / 16) >= 24);
    assert.equal(scaleX(1.2, 'long'), 1.2);
    assert.ok(scaleX(1.2, 'short') < 0.7, 'Dikey formatta X yerleşimi daralmalı');

    const zLong = safeZone('long', 1920, 1080);
    assert.equal(zLong.left, 1920 * 0.06);
    assert.ok(zLong.captionY > 1080 * 0.75, 'Yatay altyazı alt üçte birde olmalı');
    const clamped = clampBoxToSafeZone(-50, 2000, 400, 120, zLong);
    assert.ok(clamped.x >= zLong.left && clamped.y + clamped.h <= zLong.bottom);
  });

  test('Dikey kadraj doluluğu: karakter grubu yüksekliği >= %35, genişlik >= %70, taşma yok', () => {
    const baseCam = { t: 0, pos: [0, 1.48, 5.4], look: [0, 1.15, -0.4], fov: 44, drift: 0.10 };
    const mScaleShort = charScaleForFormat(0.84, 'short');
    const sScaleShort = charScaleForFormat(0.86, 'short');
    assert.ok(mScaleShort >= 0.84 * 1.3 && mScaleShort <= 0.84 * 1.5, 'Dikey karakter ölçeği ~1.3-1.5x olmalı');

    const shortChars = [
      { x: scaleX(0.98, 'short'), y: 0, z: -0.25, halfW: 0.39 * mScaleShort, height: 1.52 * mScaleShort },
      { x: scaleX(-0.98, 'short'), y: 0, z: -0.55, halfW: 0.39 * sScaleShort, height: 1.68 * sScaleShort },
    ];
    const bShort = projectCharBounds(shortChars, baseCam, 'short');
    assert.equal(bShort.anyClipped, false, `Dikey kadrajda karakter taşmamalı: ${JSON.stringify(bShort)}`);
    assert.ok(bShort.heightFill >= 0.35, `Dikey karakter grubu yüksekliği >= %35 olmalı (mevcut: ${(bShort.heightFill * 100).toFixed(1)}%)`);
    assert.ok(bShort.widthFill >= 0.70, `Dikey karakter grubu genişliği >= %70 olmalı (mevcut: ${(bShort.widthFill * 100).toFixed(1)}%)`);
    assert.ok(bShort.minV >= 0.24 && bShort.maxV <= 0.80, `Karakter grubu ~%30-%75 bandında olmalı (${bShort.minV}..${bShort.maxV})`);

    // Yatay kadrajın bozulmadığını doğrula
    const longChars = [
      { x: scaleX(1.05, 'long'), y: 0, z: -0.25, halfW: 0.34 * 0.84, height: 1.52 * 0.84 },
      { x: scaleX(-1.05, 'long'), y: 0, z: -0.55, halfW: 0.34 * 0.86, height: 1.68 * 0.86 },
    ];
    const bLong = projectCharBounds(longChars, baseCam, 'long');
    assert.equal(bLong.anyClipped, false, 'Yatay kadrajda karakter taşmamalı');
    assert.equal(charScaleForFormat(0.84, 'long'), 0.84, 'Yatay karakter ölçeği değişmemeli');
  });

  test('derive_shorts.mjs: boş hook, >9 kelime hook ve legacy benzer hook reddi', () => {
    const longPath = path.join(tmpManifests, 'video_long_v2_01.json');
    const badDir = path.join(tmpRoot, 'derive_neg');
    fs.mkdirSync(badDir, { recursive: true });

    // 1) Boş hook -> hata ("hook elle yazılmalı")
    const emptyHookCh = path.join(badDir, 'empty.json');
    fs.writeFileSync(emptyHookCh, JSON.stringify([{ id: 'ch01', title: 'B1', start: 0, end: 45, reel_ready: true, reel_hook: '', reel_outro: 'Sonuç.' }]));
    assert.throws(() => deriveShortsFromLong({ parentManifestPath: longPath, chaptersPath: emptyHookCh, manifestsDir: tmpManifests, logDir: tmpLogs }), /elle yazılmalı/);

    // 2) >9 kelime hook -> hata
    const longHookCh = path.join(badDir, 'long_hook.json');
    fs.writeFileSync(longHookCh, JSON.stringify([{ id: 'ch01', title: 'B1', start: 0, end: 45, reel_ready: true, reel_hook: 'Bu cümle dokuz kelimeden çok daha uzun yazılmış bir deneme cümlesidir', reel_outro: 'Sonuç.' }]));
    assert.throws(() => deriveShortsFromLong({ parentManifestPath: longPath, chaptersPath: longHookCh, manifestsDir: tmpManifests, logDir: tmpLogs }), /en fazla 9 kelime/);

    // 3) Var olan bir manifest hook'una aşırı benzer hook -> hata
    const simHookCh = path.join(badDir, 'sim_hook.json');
    const existingHook = generated[0].manifest.hook_text;
    fs.writeFileSync(simHookCh, JSON.stringify([{ id: 'ch01', title: 'B1', start: 0, end: 45, reel_ready: true, reel_hook: existingHook, reel_outro: 'Özgün kapanış.' }]));
    assert.throws(() => deriveShortsFromLong({ parentManifestPath: longPath, chaptersPath: simHookCh, manifestsDir: tmpManifests, logDir: tmpLogs }), /reddedildi/);
  });

  test('pipeline/chapter_cache.mjs: bölüm hash kararlılığı ve değişim algılama', () => {
    const cacheStory = path.join(tmpRoot, 'cache_story');
    fs.mkdirSync(path.join(cacheStory, 'chapters'), { recursive: true });
    fs.mkdirSync(path.join(cacheStory, 'voice'), { recursive: true });
    fs.writeFileSync(path.join(cacheStory, 'chapters', 'ch01.js'), 'export function frame() { return 1; }');
    fs.writeFileSync(path.join(cacheStory, 'voice', 'words.json'), JSON.stringify({ words: [{ word: 'merhaba', start: 0.2, end: 0.8 }] }));
    const meta = { id: 'ch01', title: 'Bölüm 1', start: 0, end: 3 };
    const h1 = computeChapterHash({ storyDir: cacheStory, chapterMeta: meta, format: 'long', scale: 0.5 });
    const mp4 = path.join(cacheStory, 'ch01.mp4');
    const hp = path.join(cacheStory, 'ch01.hash.json');
    fs.writeFileSync(mp4, 'dummy');
    writeChapterHash(hp, { hash: h1 });
    assert.equal(shouldSkipChapter({ outMp4Path: mp4, hashPath: hp, currentHash: h1 }), true, 'Değişmeyen bölüm atlanmalı');

    fs.writeFileSync(path.join(cacheStory, 'chapters', 'ch01.js'), 'export function frame() { return 2; }');
    const h2 = computeChapterHash({ storyDir: cacheStory, chapterMeta: meta, format: 'long', scale: 0.5 });
    assert.notEqual(h1, h2);
    assert.equal(shouldSkipChapter({ outMp4Path: mp4, hashPath: hp, currentHash: h2 }), false, 'Değişen bölüm yeniden render edilmeli');
  });

  test('tools/bosluk_kes.py --long: tempo > 1.1 reddi ve duraklama koruma', () => {
    const pyBin = fs.existsSync(path.join(ROOT_DIR, '.venv/bin/python')) ? path.join(ROOT_DIR, '.venv/bin/python') : 'python3';
    const bkDir = path.join(tmpRoot, 'bosluk_long');
    fs.mkdirSync(bkDir, { recursive: true });
    const inWav = path.join(bkDir, 'in.wav');
    const outWav = path.join(bkDir, 'out.wav');
    const wJson = path.join(bkDir, 'words.json');
    // 0.8s ton + 0.65s sessizlik + 0.8s ton (toplam ~2.25s)
    execFileSync('ffmpeg', ['-y', '-v', 'error', '-f', 'lavfi', '-i', 'sine=frequency=240:duration=0.8[a];anullsrc=r=24000:cl=mono:d=0.65[s];sine=frequency=240:duration=0.8[b];[a][s][b]concat=n=3:v=0:a=1', '-ar', '24000', '-ac', '1', inWav], { cwd: ROOT_DIR });
    fs.writeFileSync(wJson, JSON.stringify({ words: [{ word: 'Bitti.', start: 0.1, end: 0.75 }, { word: 'Devam.', start: 1.48, end: 2.15 }] }));

    // tempo=1.25 -> --long modunda hata vermeli
    const badProc = spawnSync(pyBin, ['tools/bosluk_kes.py', inWav, wJson, outWav, '1.25', '--long'], { cwd: ROOT_DIR, encoding: 'utf8' });
    assert.notEqual(badProc.status, 0, 'tempo > 1.1 --long modunda reddedilmeli');

    // tempo=1.05 -> geçmeli ve 0.65s cümle sonu duraklamayı aşırı kesmemeli (>= 1.9s)
    const okProc = spawnSync(pyBin, ['tools/bosluk_kes.py', inWav, wJson, outWav, '1.05', '--long'], { cwd: ROOT_DIR, encoding: 'utf8' });
    assert.equal(okProc.status, 0, `bosluk_kes --long başarısız: ${okProc.stderr}`);
    const probe = execFileSync('ffprobe', ['-v', 'error', '-show_entries', 'format=duration', '-of', 'default=nw=1:nk=1', outWav], { encoding: 'utf8' }).trim();
    assert.ok(Number(probe) >= 1.9, `0.65s duraklama korunmalıydı, çıkan süre: ${probe}s`);
  });

  test('engine/audio/mix.py: uzun video silence_beat ducking (salt TTS uyarısız)', () => {
    const pyBin = fs.existsSync(path.join(ROOT_DIR, '.venv/bin/python')) ? path.join(ROOT_DIR, '.venv/bin/python') : 'python3';
    const longMixDir = path.join(tmpRoot, 'long_mix_story');
    fs.mkdirSync(path.join(longMixDir, 'audio'), { recursive: true });
    fs.mkdirSync(path.join(longMixDir, 'voice'), { recursive: true });
    fs.writeFileSync(path.join(longMixDir, 'audio', 'cues.json'), JSON.stringify({ DUR: 4.0, cues: [] }));
    execFileSync('ffmpeg', ['-y', '-v', 'error', '-f', 'lavfi', '-i', 'sine=frequency=220:duration=4', path.join(longMixDir, 'voice', 'voice.wav')]);
    const longDemoM = path.join(longMixDir, 'long_m.json');
    fs.writeFileSync(longDemoM, JSON.stringify({
      format: 'long',
      seed: 424242,
      voiceover_source: 'tts',
      music: { tempo_bpm: 96, enstruman_ailesi: 'piyano', synth_params: { scale_root_hz: 220, scale_type: 'minor', brightness: 0.6, percussion: 'soft' } },
      pattern_interrupts: [{ t: 1.5, type: 'silence_beat', dur: 1.2 }],
      intensity_curve: [{ t: 0, level: 0.7 }, { t: 4, level: 0.8 }],
    }));
    const proc = spawnSync(pyBin, ['engine/audio/mix.py', longMixDir, '--manifest', longDemoM], { cwd: ROOT_DIR, encoding: 'utf8' });
    assert.equal(proc.status, 0, `mix.py uzun video hatası: ${proc.stderr}`);
    assert.ok(!proc.stderr.includes('UYARI:'), `Tamamen TTS uzun video için uyarı basılmamalı, gelen: ${proc.stderr}`);
    assert.ok(fs.existsSync(path.join(longMixDir, 'audio', 'mix.wav')));
  });

  expectRuleFail('C: Yeni analiz/anlatım/sahne olmadan compilation yasağı', (m) => {
    m.is_compilation = true;
    m.konu = 'En İyi Psikoloji Derlemesi';
  }, 'Kural C');

  expectRuleFail('D: Lisanssız gerçek kişi görseli bloklanır', (m) => {
    m.real_person_images = [{ kisi: 'Prof. X', kaynak_url: 'https://example.com', lisans: '', izin_durumu: 'beklemede' }];
  }, 'Kural D');
  expectRuleFail('D: AI gerçek kişi benzerliği yasağı', (m) => {
    m.ai_likeness_of_real_person = true;
  }, 'Kural D');

  test('E: legacy modu uyarır ama bloklamaz; strict modu bloklar', () => {
    const legacyManifest = {
      id: 'legacy_test_01',
      validation_mode: 'legacy',
      legacy: true,
      konu: 'Eski Video Testi',
      tarih: '2026-01-01',
      duration_sec: 47.5,
      seed: 123456,
      music: { track_id: 'legacy_t1', tempo_bpm: 112, tonalite: 'unknown', enstruman_ailesi: 'unknown', license: { commercial_use: true } },
      sfx_set: [],
      location: { id: 'legacy_l1', tanim: 'unknown' },
      characters: [{ id: 'unknown', yas: 'unknown', kiyafet: 'unknown', sac_yuz_ozelligi: 'unknown', renk: 'unknown' }],
      palette: 'unknown',
      narrative_structure: 'unknown',
      hook_text: 'Eski hook?',
      outro_text: 'Eski outro.',
      sources: [],
    };
    const resLegacy = validateManifest(legacyManifest, { manifestsDir: tmpManifests, logDir: tmpLogs });
    assert.equal(resLegacy.ok, true, 'Legacy mod bloklamamalı');
    assert.equal(resLegacy.mode, 'legacy');
    assert.ok(resLegacy.warnings.length > 0, 'Legacy mod uyarı üretmeli');

    const resStrict = validateManifest({ ...legacyManifest, validation_mode: 'strict', legacy: false }, { manifestsDir: tmpManifests, logDir: tmpLogs, mode: 'strict' });
    assert.equal(resStrict.ok, false, 'Strict mod eksik alanları bloklamalı');
  });

  expectRuleFail('F: mixed seslendirmede geçersiz human_voice_ratio bloklanır', (m) => {
    m.voiceover_source = 'mixed';
    m.human_voice_ratio = 0;
  }, 'Kural F');

  test('G: Çeşitlilik raporu (report_variety.mjs) tüm alanları raporlar', () => {
    const rep = generateVarietyReport({ manifestsDir: tmpManifests, limit: 20 });
    assert.equal(rep.total_analyzed, 20);
    assert.ok(rep.formats.long >= 1 && rep.formats.short >= 1);
    const formatted = formatVarietyReport(rep);
    assert.ok(formatted.includes('YPP öncesi risk işaretleri'));
    assert.ok(formatted.includes('Terim Açılışı'));
  });

  // 3. Entegrasyon: render.mjs manifestsiz tam render'ı bloklamalı
  test('Entegrasyon: engine/render.mjs manifestsiz videoyu bloklar (Chrome açmaz)', () => {
    const proc = spawnSync('node', ['engine/render.mjs', 'is-odasi'], {
      cwd: ROOT_DIR,
      encoding: 'utf-8',
    });
    assert.notEqual(proc.status, 0, 'Manifestsiz render exit 0 dönmemeli');
    assert.ok(
      (proc.stderr + proc.stdout).includes('Manifest bulunamadı'),
      `Beklenen manifest hatası bulunamadı. Çıktı: ${proc.stderr}`
    );
  });

  // 4. Entegrasyon: mix.py manifest tabanlı sentez + insan sesi segmenti duman testi
  test('Entegrasyon: engine/audio/mix.py manifest ve insan sesi segmenti ile sentezler', () => {
    const pyBin = fs.existsSync(path.join(ROOT_DIR, '.venv/bin/python'))
      ? path.join(ROOT_DIR, '.venv/bin/python')
      : 'python3';
    const tmpStory = path.join(tmpRoot, 'smoke_story');
    fs.mkdirSync(path.join(tmpStory, 'audio'), { recursive: true });
    fs.mkdirSync(path.join(tmpStory, 'voice'), { recursive: true });
    fs.writeFileSync(
      path.join(tmpStory, 'audio', 'cues.json'),
      JSON.stringify({ DUR: 2.0, cues: [{ t: 0.4, type: 'whoosh', dur: 0.45 }] }),
      'utf-8'
    );
    execFileSync(
      'ffmpeg',
      ['-y', '-v', 'error', '-f', 'lavfi', '-i', 'sine=frequency=220:duration=2', path.join(tmpStory, 'voice', 'voice.wav')],
      { cwd: ROOT_DIR }
    );
    const humanWav = path.join(tmpStory, 'voice', 'human_intro.wav');
    execFileSync(
      'ffmpeg',
      ['-y', '-v', 'error', '-f', 'lavfi', '-i', 'sine=frequency=330:duration=0.6', humanWav],
      { cwd: ROOT_DIR }
    );
    const out = execFileSync(
      pyBin,
      ['engine/audio/mix.py', tmpStory, '--manifest', generated[0].manifestPath, '--human-segment', `${humanWav}:0.2:0.8`],
      { cwd: ROOT_DIR, encoding: 'utf-8' }
    );
    assert.ok(out.includes('OK mix.wav'), `mix.py çıktısı beklenenden farklı: ${out}`);
    assert.ok(fs.existsSync(path.join(tmpStory, 'audio', 'mix.wav')), 'mix.wav oluşturulmalı');
  });
} finally {
  fs.rmSync(tmpRoot, { recursive: true, force: true });
}

console.log(`\nSonuç: ${passed} geçti, ${failed} başarısız.`);
if (failed > 0) process.exit(1);
