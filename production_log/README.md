# Üretim Kayıtları (`production_log/`)

Her video için `production_log/video_<id>/` klasörü altında aşağıdaki ispat ve arşiv dosyaları saklanır:

- `manifest.json` — Videonun kilitli varyasyon manifesti
- `script_v1.md` — Senaryo taslakları ve revizyon geçmişi
- `research_notes.md` — Araştırma notları ve doğrulanmış kaynak bağlantıları
- `checklist.md` — Yayın öncesi insan kontrol listesi (`[x]` ve `ONAY` olmadan yayınlanmaz)
- `project_refs.json` — Story, ses miks, altyazı ve final video dosya referansları

## Komutlar

```bash
node pipeline/checklist.mjs init <video_id>
node pipeline/checklist.mjs status <video_id>
node pipeline/checklist.mjs verify-publish <video_id>
```
