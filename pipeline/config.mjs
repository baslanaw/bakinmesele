import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

export const ROOT_DIR = path.resolve(__dirname, '..');
export const POOLS_DIR = path.join(ROOT_DIR, 'pools');
export const MANIFESTS_DIR = path.join(ROOT_DIR, 'manifests');
export const PRODUCTION_LOG_DIR = path.join(ROOT_DIR, 'production_log');
export const STORIES_DIR = path.join(ROOT_DIR, 'stories');
export const MASTER_RULES_PATH = path.join(ROOT_DIR, 'MASTER-KURALLAR.md');
export const TOPIC_REGISTRY_PATH = path.join(ROOT_DIR, 'topic_registry.json');

// Kural 0: SABİT ve DEĞİŞKEN ayrımı
export const FIXED_BRAND = {
  channel_name: 'Bakın, mesele...',
  handle: '@bakinmesele',
  font_family: 'Segoe UI Black',
  animation_style: 'yumurta-kafa 2D karakter kartı + 3D dünya',
  cover_style: 'sabit @bakinmesele kapak mantığı',
  tone: 'sade Türkçe',
};

export const VARIABLE_DIMENSIONS = [
  'duration_sec',
  'music',
  'sfx_set',
  'location',
  'characters',
  'palette',
  'editing_rhythm',
  'narrative_structure',
  'hook_text',
  'outro_text',
  'layout_preset_id',
  'mascot_position',
  'shot_profile',
  'subtitle_preset',
  'label_preset',
  'cta_text',
  'term_reveal_point',
  'skeleton_type',
  'hook_type',
];

// Kural 2 & Kural 13: Süre sınırları
export const DURATION_LIMITS = {
  short: { min: 30, max: 55 },
  long: { min: 240, max: 480 },
};

export const CONSECUTIVE_DURATION_MIN_DIFF = 4;
export const DURATION_RECENT_WINDOW = 10;
export const DURATION_SIMILARITY_TOLERANCE = 2;
export const DURATION_SIMILARITY_MAX_MATCHES = 1;

// Kural 3, 4, 5, 6, 11: Tekrar pencereleri
export const HISTORY_COMPARE_WINDOW = 30;
export const MUSIC_TRACK_WINDOW = 30;
export const MUSIC_ATTR_WINDOW = 5;
export const LOCATION_WINDOW = 20;
export const CHARACTER_WINDOW = 20;
export const SFX_COMBO_WINDOW = 10;
export const SFX_TRANSITION_WINDOW = 1;
export const SIGNATURE_PHRASE_COOLDOWN = 5;

// v2: Görsel yerleşim, iskelet, uzun video ve derleme kuralları
export const LAYOUT_COMBO_WINDOW = 5;
export const CTA_REPEAT_WINDOW = 8;
export const CTA_NONE_CADENCE = 4;
export const TERM_REVEAL_WINDOW = 4;
export const TERM_REVEAL_MAX_IN_WINDOW = 2;
export const LONG_SCENE_DURATION_MIN = 8;
export const LONG_SCENE_DURATION_MAX = 20;
export const LONG_CHAPTERS_MIN = 6;
export const LONG_CHAPTERS_MAX = 8;
export const LONG_CHAPTER_DUR_MIN = 40;
export const LONG_CHAPTER_DUR_MAX = 70;
export const PATTERN_INTERRUPT_MAX_GAP_SEC = 35;
export const PATTERN_INTERRUPT_MIN_DISTINCT = 4;
export const REEL_HOOK_MAX_WORDS = 9;
export const COMPILATION_KEYWORDS = [
  'derleme',
  'compilation',
  'toplu özet',
  'eski videolar',
  'en iyi klipler',
];

export const SIGNATURE_PHRASE_PATTERNS = [
  /bakın\s*,?\s*mesele/i,
  /bakin\s*,?\s*mesele/i,
];

// Kural 10: Hassas konu güvenliği
export const SENSITIVE_TOPIC_KEYWORDS = [
  'manipülasyon', 'manipulasyon', 'gaslighting', 'narsist', 'narsisizm',
  'travma', 'depresyon', 'anksiyete', 'istismar', 'hoovering', 'darvo',
  'panik atak', 'toksik ilişki', 'toksik iliski', 'duygusal şiddet',
  'duygusal siddet', 'şiddet', 'intihar', 'kendine zarar', 'bozukluk',
  'psikoz', 'bipolar', 'şizofreni', 'borderline', 'obsesyon',
];

export const FORBIDDEN_DIAGNOSTIC_PATTERNS = [
  /sen\s+(?:kesinlikle\s+)?narsist(?:sin|siniz)/i,
  /karşındaki\s+(?:kişi\s+)?(?:kesinlikle\s+)?(?:bir\s+)?(?:narsist|manipülatör|sosyopat|psikopat)/i,
  /(?:o|bu)\s+kişiyi\s+(?:narsist|manipülatör)\s+diye\s+(?:etiketle|işaretle)/i,
  /(?:bu|şu)\s+belirtiler\s+varsa\s+(?:sen|o)\s+(?:narsist|depresif|hastalık|hasta)/i,
  /kesin\s+(?:teşhis|tanı)\s+(?:koy|konur|budur)/i,
  /terapi(?:ye|st)?\s+(?:gerek\s+yok|yerine\s+geçer)/i,
  /ilaç(?:ı|ları|larını)?\s+(?:bırak|kullanma|almalısın|öneririm)/i,
];

export const DISCLAIMER_REQUIRED_PATTERNS = [
  /bilgilendirme\s+amaçlı/i,
  /profesyonel\s+destek\s+yerine\s+geçmez/i,
  /tıbbi\s+(?:tavsiye|teşhis)\s+(?:değildir|niteliği\s+taşımaz)/i,
];

// Kural 9: Hatalı çeviri / anlamsız ifade uyarı kalıpları
export const MISTRANSLATION_WARNING_PATTERNS = [
  /istenmeyen\s+etkisi/i,
  /geri\s+tepen\s+etki\s+etkisi/i,
  /kendini\s+gerçekleştiren\s+kehanet\s+etkisi/i,
  /beyin\s+yıkama\s+etkisi/i,
];

// Kural 14: Yayın öncesi insan kontrol listesi maddeleri
export const HUMAN_CHECKLIST_ITEMS = [
  'Senaryo ve bilgiler gözden geçirildi',
  'Başlık ve açıklama imla/anlam kontrolünden geçti',
  'Manifest kuralları geçti (bölüm 11)',
  'Kaynaklar doğrulandı',
  'Yapay içerik işaretlemesi yapıldı',
  'Gerçek kişi görseli yok ya da lisanslı',
];

/**
 * Değerin boş veya "unknown" olup olmadığını kontrol eder.
 */
export function isKnownValue(value) {
  if (value === undefined || value === null) return false;
  if (typeof value === 'string') {
    const trimmed = value.trim();
    if (!trimmed) return false;
    return trimmed.toLocaleLowerCase('tr-TR') !== 'unknown';
  }
  return true;
}

/**
 * Türkçe duyarlı normalize edilmiş metin döndürür.
 */
export function normalizeTr(value) {
  if (value === null || value === undefined) return '';
  return String(value)
    .toLocaleLowerCase('tr-TR')
    .replace(/['"`’‘“”.,!?;:()\[\]{}\-_/\\]+/g, ' ')
    .replace(/\s+/g, ' ')
    .trim();
}

/**
 * Havuz JSON dosyalarını yükler.
 */
export function loadPools(poolsDir = POOLS_DIR) {
  const readJson = (fileName) => {
    const filePath = path.join(poolsDir, fileName);
    return JSON.parse(fs.readFileSync(filePath, 'utf-8'));
  };
  const layoutPath = path.join(poolsDir, 'layout_presets.json');
  const piPath = path.join(poolsDir, 'pattern_interrupts.json');
  return {
    locations: readJson('locations.json').items || [],
    characters: readJson('characters.json').items || [],
    music: readJson('music.json').items || [],
    sfx: readJson('sfx.json'),
    palettes: readJson('palettes.json').items || [],
    narrativeData: readJson('narrative_structures.json'),
    layoutPresets: fs.existsSync(layoutPath) ? JSON.parse(fs.readFileSync(layoutPath, 'utf-8')) : null,
    patternInterrupts: fs.existsSync(piPath) ? (JSON.parse(fs.readFileSync(piPath, 'utf-8')).items || []) : [],
  };
}

/**
 * topic_registry.json dosyasını okur.
 */
export function loadTopicRegistry(registryPath = TOPIC_REGISTRY_PATH) {
  if (!registryPath || !fs.existsSync(registryPath)) {
    return { version: '1.0.0', topics: [] };
  }
  return JSON.parse(fs.readFileSync(registryPath, 'utf-8'));
}

/**
 * topic_registry.json dosyasını yazar.
 */
export function saveTopicRegistry(data, registryPath = TOPIC_REGISTRY_PATH) {
  fs.writeFileSync(registryPath, JSON.stringify(data, null, 2), 'utf-8');
}
