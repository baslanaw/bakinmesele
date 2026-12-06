# Video Manifestleri (`manifests/`) ve Geçiş Planı

Her video üretilmeden önce burada `video_<id>.json` dosyası oluşturulur.

## Geçiş Planı (15 Ocak Stok Dönemi → Yeni Sistem)

1. **Hazır stok (15 Ocak'a kadar planlı videolar):** `stories/` altındaki mevcut tamamlanmış videolara dokunulmaz, yeniden render edilmez ve bloklanmaz. Bunlar için `node pipeline/import_legacy.mjs` ile salt-okunur `video_legacy_<slug>.json` kayıtları (`validation_mode: "legacy"`) oluşturulmuştur. `legacy` mod hataları uyarıya çevirir, bloklamaz.
2. **Yeni üretimler (ilk günden `strict` mod):** Bugünden itibaren üretilen her yeni video otomatik `validation_mode: "strict"` ile doğrulamadan geçer; kural ihlali varsa tam render başlatılmaz.
3. **İlk yeni videolarda uzun video serpiştirme önerisi:** Hazır stok yayınlanırken yeni üretilen ilk videoların arasına (ör. her 3–4 yeni Shorts arasına) **1 adet 4–8 dakikalık yatay uzun video** (`--format long`) yerleştirin ve uzun videodan `derive_shorts.mjs` (2–3 kısa video) + `derive_carousel.mjs` (6–7 slayt carousel) türetin. Böylece aynı konu yeniden araştırılmadan format çeşitliliği sağlanır.

## Komutlar

```bash
# 1. Yeni kısa veya uzun video manifesti üret
node pipeline/generate_manifest.mjs --id <video_id> --konu "<konu>" --format short|long --story <story_slug>

# 2. Uzun videodan 2-3 kısa video ve 6-7 slayt carousel türet
node pipeline/derive_shorts.mjs --parent manifests/video_<long_id>.json --count 3
node pipeline/derive_carousel.mjs --parent manifests/video_<long_id>.json --slides 7

# 3. Render öncesi tekrar ve özgünlük kontrolü
node pipeline/validate_manifest.mjs manifests/video_<video_id>.json

# 4. YPP öncesi çeşitlilik ve öz-denetim raporu
node pipeline/report_variety.mjs --limit 20

# 5. Yayın öncesi insan kontrol listesi + tam doğrulama kapısı
node pipeline/checklist.mjs verify-publish <video_id>
```
