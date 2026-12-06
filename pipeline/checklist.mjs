import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import {
  MANIFESTS_DIR,
  PRODUCTION_LOG_DIR,
  HUMAN_CHECKLIST_ITEMS,
} from './config.mjs';
import { validateManifest, formatValidationReport } from './validate_manifest.mjs';

function buildChecklistMarkdown(videoId, konu = '', tarih = new Date().toISOString().slice(0, 10)) {
  return [
    `# Yayın Öncesi İnsan Kontrol Listesi — video_${videoId}`,
    '',
    konu ? `Konu: **${konu}**` : null,
    `Tarih: ${tarih}`,
    '',
    ...HUMAN_CHECKLIST_ITEMS.map((item) => `[ ] ${item}`),
    '',
    'Durum: BEKLEMEDE',
    'Not: Yayın adımına geçmek için tüm kutucuklar `[x]` olarak işaretlenmeli ve alt satıra `ONAY` yazılmalıdır.',
    '',
  ]
    .filter((l) => l !== null)
    .join('\n');
}

export function initChecklist(videoId, { manifestsDir = MANIFESTS_DIR, logDir = PRODUCTION_LOG_DIR } = {}) {
  const manifestPath = path.join(manifestsDir, `video_${videoId}.json`);
  let konu = '';
  let tarih = new Date().toISOString().slice(0, 10);
  if (fs.existsSync(manifestPath)) {
    const m = JSON.parse(fs.readFileSync(manifestPath, 'utf-8'));
    konu = m.konu || '';
    tarih = m.tarih || tarih;
  }
  const videoLogDir = path.join(logDir, `video_${videoId}`);
  fs.mkdirSync(videoLogDir, { recursive: true });
  const checklistPath = path.join(videoLogDir, 'checklist.md');
  if (!fs.existsSync(checklistPath)) {
    fs.writeFileSync(checklistPath, buildChecklistMarkdown(videoId, konu, tarih), 'utf-8');
  }
  return checklistPath;
}

export function getChecklistStatus(videoId, { logDir = PRODUCTION_LOG_DIR } = {}) {
  const checklistPath = path.join(logDir, `video_${videoId}`, 'checklist.md');
  if (!fs.existsSync(checklistPath)) {
    return { exists: false, checklistPath, completed: [], missing: [...HUMAN_CHECKLIST_ITEMS], approved: false };
  }
  const content = fs.readFileSync(checklistPath, 'utf-8');
  const completed = [];
  const missing = [];
  for (const item of HUMAN_CHECKLIST_ITEMS) {
    const rx = new RegExp(`^\\s*\\[x\\]\\s+${item.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')}`, 'im');
    if (rx.test(content)) completed.push(item);
    else missing.push(item);
  }
  const approved = /^\s*ONAY\b/m.test(content);
  return { exists: true, checklistPath, completed, missing, approved };
}

export function verifyPublish(videoId, { manifestsDir = MANIFESTS_DIR, logDir = PRODUCTION_LOG_DIR } = {}) {
  const manifestPath = path.join(manifestsDir, `video_${videoId}.json`);
  return validateManifest(manifestPath, {
    manifestsDir,
    logDir,
    strictPublish: true,
  });
}

if (process.argv[1] && fileURLToPath(import.meta.url) === path.resolve(process.argv[1])) {
  const [cmd, videoId] = process.argv.slice(2);
  if (!cmd || !videoId) {
    console.error('Kullanım: node pipeline/checklist.mjs <init|status|verify-publish> <video_id>');
    process.exit(1);
  }
  if (cmd === 'init') {
    const p = initChecklist(videoId);
    console.log(`Kontrol listesi hazır: ${p}`);
  } else if (cmd === 'status') {
    const st = getChecklistStatus(videoId);
    if (!st.exists) {
      console.error(`Kontrol listesi bulunamadı: ${st.checklistPath}`);
      process.exit(1);
    }
    console.log(`video_${videoId} Kontrol Listesi (${st.completed.length}/${HUMAN_CHECKLIST_ITEMS.length} tamam, ONAY=${st.approved ? 'EVET' : 'YOK'})`);
    for (const item of HUMAN_CHECKLIST_ITEMS) {
      const mark = st.completed.includes(item) ? '[x]' : '[ ]';
      console.log(`  ${mark} ${item}`);
    }
    process.exit(st.missing.length === 0 && st.approved ? 0 : 1);
  } else if (cmd === 'verify-publish') {
    const res = verifyPublish(videoId);
    console.log(formatValidationReport(res));
    process.exit(res.ok ? 0 : 1);
  } else {
    console.error(`Bilinmeyen komut: ${cmd}`);
    process.exit(1);
  }
}
