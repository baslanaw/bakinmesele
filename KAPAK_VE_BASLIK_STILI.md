# Kanal Stili: Kapak, Başlık, Açıklama ("Bakın, mesele...")

## Kapak (her video, istisnasız)
- Üretim: Gemini (ElevenLabs bağlayıcısı, `gemini-3.1-flash-image`, 16:9, ~406 kredi/görsel). Görselde YAZI olmaz; yazıyı `tools/kapak_yaz.py` bindirir (Arial Black, kalın koyu kontur).
- Sabit karakter tarifi (her prompta aynen): "egg-shaped white head on a small body, heavy half-lidded eyebrows, tiny black moustache, navy blue suit and red tie".
- Sabit stil tarifi: "Flat 2D cartoon with thick dark plum outlines and saturated colors, hand-drawn animation look." Sonuna: "Keep the left-bottom area darker and empty. No text, no letters, no numbers, no logos, no watermark."
- Kompozisyon: maskot sağda büyük, yüzünde net bir duygu (şok / şüphe / "şşş"); sol tarafta hikâyenin tek güçlü nesnesi/sahnesi; sol-alt boş (yazı alanı).
- Yazı: EN FAZLA 2 satır, toplam 3 kelime civarı, başlığı TEKRARLAMAZ, merak açar. Renk: sarı / beyaz / kırmızı-mercan (koyu zeminde).
- Her videoda 3 kapak A/B testi: aynı maskot, 3 farklı duygu + 3 farklı sahne + 3 farklı yazı. Küçük boyutta (320 px) okunmayan kapak elenir.

## Başlık formülü
1. Somut çapa (yıl, saat, rakam, gerçek isim) + çelişki/merak kancası.
2. "X Nedir?" yok; davranışı sor: "Neden ... ?" / "Nasıl ... ?".
3. ≤60 karakter; vaadi videoda net cevapla kapat; clickbait ve büyük harf yağmuru yok; "kült" gibi kanıtsız etiket yok.
Üç tetikleyici (test için): Çelişki · Gizli/İçeriden · "Sen de yapıyorsun".

## Açıklama şablonu
1. İlk 2 satır (arama sonucunda görünen): kanca + ana anahtar kelime.
2. Kısa özet (3-4 cümle, doğrulanmış gerçekler).
3. Bölüm zaman damgaları (chapters_youtube.txt).
4. Kaynaklar (research_notes.md'den).
5. Sabit yorum sorusu + abone çağrısı; hashtag en fazla 3.
