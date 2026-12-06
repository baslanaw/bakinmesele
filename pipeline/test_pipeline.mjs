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

    // derive_shorts.mjs
    const derived = deriveShortsFromLong({
      parentManifestPath: longPath,
      count: 2,
      manifestsDir: tmpManifests,
      logDir: tmpLogs,
      topicRegistryPath: tmpReg,
    });
    assert.equal(derived.length, 2, '2 kısa video türetilmeli');
    for (const d of derived) {
      assert.equal(d.manifest.parent_id, 'long_v2_01');
      assert.ok(d.manifest.derived_from_section, 'derived_from_section dolu olmalı');
      assert.notEqual(d.manifest.hook_text, longM.hook_text, 'Hook yeniden yazılmış olmalı');
    }

    // derive_carousel.mjs
    const { plan, jsonPath, mdPath } = deriveCarouselFromLong({
      parentManifestPath: longPath,
      slideCount: 7,
      logDir: tmpLogs,
      topicRegistryPath: tmpReg,
    });
    assert.equal(plan.slide_count, 7);
    assert.equal(plan.re_researched, false);
    assert.ok(fs.existsSync(jsonPath) && fs.existsSync(mdPath));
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
