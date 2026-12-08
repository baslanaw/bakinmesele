# Outro / End Screen Rehberi (tüm uzun videolar)

Kod: `engine/src/outro.js` (2B overlay + `outroLayout()`) · `engine/src/outro_scene.js` (maskot + sahne, chapter modülü).
Önizleme: `node engine/render.mjs outro-onizleme --stills=2.5,4,11 --format=long` → `stories/outro-onizleme/out/stills_long.jpg`

## Bir videoya ekleme
1. `story.js` loaders içine: `outro: () => import('/engine/src/outro_scene.js')`
2. `chapters.json` sonuna (içerik bölümlerinden SONRA, 15–20 sn):
```json
{ "id": "outro", "title": "Sıradaki Mesele", "start": S, "end": S_PLUS_20,
  "set_id": "<önceki bölümden farklı>", "palette_id": "<önceki bölümden farklı>",
  "reel_ready": false,
  "outro": { "question": "<videonun taraf tutturucu sabit yorum sorusu, ≤12 kelime>",
             "slotA_label": "BUNDAN DEVAM ET", "slotB_label": "BİR DE BUNA BAK",
             "subscribe_text": "Yeni meseleler için", "handle": "@bakinmesele",
             "captions": false, "show_placeholder": true } }
```
3. Manifestte `"outro_sec": 20` (bölüm toplamı = `duration_sec - outro_sec`; outro manifest `chapters` listesine yazılmaz, 6–8 bölüm sayısına ve 40–70 sn kuralına girmez).
4. Outro'nun kapanış sesi: ≤4 sn kısa maskot cümlesi (opsiyonel, ör. "Sıradaki meseleye bakalım mı?") ve müzik bölümü; ses yoksa müzik tek başına yeter.

## Her videoda DEĞİŞEN / SABİT
- Değişen: `question` (sabit yorum sorusu), slot etiketleri (isteğe bağlı), `set`/`palette`.
- Sabit: yerleşim, marka renkleri (altın `#ffcb66`, mürdüm `#2a152e`, lacivert `#182244`), maskot, animasyon akışı.

## YouTube Studio → Bitiş ekranı yerleşimi (1920×1080, sol-üst orijin)
Studio'da öğeleri bu kutuların üstüne sürükle (video bitiş zamanından 20 sn önce başlat):

| Öğe | x | y | genişlik | yükseklik | Studio'daki seçim |
|---|---|---|---|---|---|
| Slot A | 739 | 232 | 499 | 281 | Video → "Bu izleyici için en uygun" ya da seri videosu |
| Slot B | 1277 | 232 | 499 | 281 | Video → "Son yüklenen" ya da ilgili uzun video |
| Abone halkası | merkez (874, 937), yarıçap 63 | | | | Abone ol |

(Yüzdeler: Slot A x %38,5 · y %21,5 · w %26; Slot B x %66,5. Halka merkezi x %45,5 · y %86,8.)
Elemanlar tasarım çerçevelerinin tam üstüne oturmalı; sırayı Studio'da değiştirince çerçeve etiketleri ("BUNDAN DEVAM ET") ile uyumlu kalsın.

## Tasarım kararları
- Klişe "beğen/kaydet/takip et" yazısı yok; tek taraf tutturucu soru + "Yeni meseleler için" halkası.
- Her öğe animasyonla girer (pop-in yok); çerçeveler akan kesik çizgiyle "canlı" durur.
- Sahne aydınlık; sağ taraf sakin tutulur ki Studio öğeleri okunsun. Altyazı kapalı (`captions:false`) çünkü abone halkası altyazı bandına denk gelir.
- Maskot solda, slotlara doğru yönelir (kamera yönüne kol uzatma yok, §4.3).
