# MASTER KURALLAR: @bakinmesele Video Üretimi

## 0. ÖNCELİK KURALI
Bu dosya `kodlaciz/yumurta-stili` reposundaki kuralların ÜZERİNDEDİR.
- Bu dosya ile repo kuralları çelişirse **bu dosya geçerlidir**.
- Çelişen bir repo kuralı bulursan sessizce atlama; her üretimin başında "Çelişki Notu" başlığı altında kısaca bildir (hangi kural, neden atlandı).
- Çelişmeyen repo kuralları aynen geçerlidir. Bu dosya onları tamamlar.
- Videolar şimdilik **sadece Türkçe**dir (anlatım, altyazı, ekran yazıları).

### 0.1 REFERANS STİL — EN ÖNCELİKLİ KURAL (Aralık 2026, kullanıcı onayı)
> **Kapsam (08.12.2026 güncellemesi):** Bu bölüm **Tür 2 (uzun video), Tür 3 (promo story) ve Tür 4 (özet reel)** için geçerlidir. **Tür 1 (bağımsız reel)** goruldu-v2 stilini KULLANMAZ; referansı `stories/batik-maliyet/`'tir. Hangi türün yapıldığını önce §0.2'den belirle.
- **Uzun video referansı: `stories/goruldu-v2/` ("Görüldü Bırakmak Neden Bu Kadar Acıtır?", final: `stories/goruldu-v2/out/goruldu-v2_final.mp4`).** Uzun videolar ve uzun videodan türeyen içerikler (story, özet reel) bu videonun stiliyle ve formatıyla kurulur.
- Değişen: konu, sahneler, mekânlar, karakterler (her videoda yeni). Değişmeyen: stil ve format — elle kurulmuş detaylı 3B oda zonları + toon billboard karakterler, yakın ve hareketli kamera, anlatılan her şeyin oynanması (§15), maskot sunucu + lip-sync, kelimeye kilitli pill rozet/liste/insert grafikleri, dinamik balonlar, telefon POV + gerçek uygulama kalitesinde ekranlar, prosedürel konuya özel müzik (`audio/score.py`), §17.9 outro.
- **Uzun videodan türeyen reel'ler (Tür 4):** aynı stil ve dünya; tek fark ekranda daha fazla yazı (anahtar kelime/vurgu yazıları) olmasıdır. Dikey kadraja uyarla, stilden sapma.
- Yeni video başlarken kod iskeleti olarak `stories/goruldu-v2/chapters/` (stage3.js, props3.js, gfx3.js, lib.js) ve `story.js` kopyalanıp uyarlanır; jenerik `stage.js` şablonları kullanılmaz.
- Bu kural §13–17 dahil tüm bölümlerin üstündedir; çelişkide bu geçerlidir.

### 0.2 DÖRT İÇERİK TÜRÜ — KARIŞTIRMA YASAK (08.12.2026, kullanıcı kararı; §0.1 ile birlikte en öncelikli kural)
Kanalda birbirinden tamamen ayrı **4 üretim türü** var. Her işe başlamadan önce **hangi tür olduğunu belirle ve cevabın ilk satırında yaz** ("Tür 1 — Bağımsız reel" gibi). Bir türün stili, süresi, sesi, kapanışı veya metin kuralı başka türe taşınmaz. Görsel referans kolajları: `referans/turler/` (README orada).

**Türü tanıma:**
| Kullanıcı ne diyor | Tür |
|---|---|
| Yeni bir konu verip "reel / short / video yap", "her platform için reel", "bağımsız reel"; ortada bu konunun uzun videosu yok | **Tür 1 — Bağımsız reel** |
| "uzun video", "YouTube videosu", 4–8+ dk yatay | **Tür 2 — Uzun video** |
| "story", "15 sn", "bağlantılı story", "uzun videoyu tanıtan story", "promo" | **Tür 3 — Promo story** |
| "uzun videonun reel'i", "özet reel", "YouTube'a yönlendiren reel", "bu videodan reel çıkar" (bitmiş/üretilen bir uzun video var) | **Tür 4 — Özet reel** |
- Sadece "reel" denip konu, mevcut bir uzun videonun konusuysa → Tür 4; yeni konuysa → Tür 1. Hâlâ belirsizse tek soru sor ("Bağımsız reel mi, uzun videonun özet reel'i mi?").

#### Tür 1 — Bağımsız reel (her platform için, kendi içinde bütün)
- **Referans:** `stories/batik-maliyet/` (final: `stories/batik-maliyet/out/batik-maliyet.mp4`, 47,5 sn; kopyası `Contents/Short + Post/Continues/27 Batık Maliyet Etkisi/`). Kolaj: `referans/turler/1-bagimsiz-reel_batik-maliyet.jpg`, kapak: `1-bagimsiz-reel_kapak.jpg`.
- **Stil:** dikey 1080×1920; aydınlık, 360° kapalı, görünür ışık kaynaklı 3B odalar (sarkıt lambalar, pencere); **takım elbiseli sabit maskot sunucu ön planda (alt-sağ), lip-sync + vokal efekt haritasına göre mimik/jest**; arkada konuya özel yan karakterler olayı oynar; konu kartları/fiyat etiketleri/damgalar sahnede 3B veya overlay kart olarak çıkar.
- **Ekran yazısı:** üstte (~%8–9) her vuruşta değişen **renk aksanlı hap etiket** (konu, yıl/isim, kilit rakam, soru); ortada **kelime kelime yanan kalın beyaz altyazı** (yakılmış). Bu türde yakılmış altyazı ve bilgi kartı SERBESTTİR (§15'in "TV/pano yazısı yok" ve §16'nın "yakılmış altyazı yok" maddeleri Tür 1'e uygulanmaz).
- **Geçiş:** zonlar arası **whip pan** (siyah boşluk yok, odalar 360° kapalı).
- **Kurgu:** §1–§3 aynen: araştırma → 3 hook → ElevenLabs etiketli metin → sahne tablosu → onay; 30–55 sn (§2 süre çeşitliliği + manifest doğrulaması), hook 6–9 kelime, **loop kapanışı** (son kare = ilk kare, son cümle hook'a bağlanır), "Bakın, mesele..." cooldown (§3.6).
- **Ses:** ElevenLabs etiketli metin (§5, 4–6 etiket); kullanıcı okutup gönderir veya ben üretirim (hafızadaki ElevenLabs tercihi).
- **Motor:** batik-maliyet'teki klasik motor (`/engine/src/toon.js`, `camera.js` CamPath, `fx.js`, zon başına elle kurulmuş oda) — goruldu-v2 `stage3` iskeleti kullanılmaz.
- **Ek çıktılar:** dikey kapak (§10), 5 platform metni (§11), TR .srt.

#### Tür 2 — Uzun video (YouTube, yatay)
- **Referans:** `stories/goruldu-v2/` (final: `out/goruldu-v2_final.mp4`, 8:09). Kolaj: `referans/turler/2-uzun-video_goruldu-v2.jpg`, kapak: `2-uzun-video_kapak.jpg`.
- **Kurallar:** §0.1 + §13 + §15–§17 aynen (stage3 iskeleti, oynanan anlatım, pill rozet, POV telefon, anatomik beyin, kod müziği, kanal logolu outro + 2 boş 16:9 slot, yakılmış altyazı yok).
- **Ses:** Google Chirp 3 HD (etiketsiz, fonetik isimler) — kullanıcı aksi demedikçe.
- **Ek çıktılar:** YouTube SEO paketi (3 başlık TR/EN, uzun açıklama + bölümler, ≤500 karakter etiket, Studio önerileri — örnek `stories/goruldu-v2/out/youtube_seo.md`), 16:9 AI kapaklar (video karesi YOK; AI görsel + `tools/thumb_text.mjs`, örnek `stories/goruldu-v2/out/kapaklar/`), TR .srt, istenirse İngilizce dublaj (`voice/en_dub.json` → kullanıcı okutur → `tools/dub_align.py` → MP3 + EN .srt).

#### Tür 3 — Promo story (uzun videoyu tanıtan 15 sn bağlantılı story)
- **Referans:** `stories/goruldu-story/` (final: `out/goruldu-story.mp4`; önceki deneme `stories/kehanet-story/` referans DEĞİL). Kolaj: `referans/turler/3-promo-story_goruldu-story.jpg`.
- **Format:** 1080×1920, **15 sn = 5 vuruş × 3 sn**; her vuruş uzun videonun bir anının **aynı dünyada dikey kamerayla yeniden çekimi** (stage3 + uzun videonun SCENES'i, zaman haritası; video karesi kırpılmaz). POV vuruşlarında telefon ortalanır.
- **Ekran:** üstte iki satırlık pop yazı (1. satır beyaz, 2. satır altın; son vuruş "ASIL SEBEP NE? / CEVABI VİDEODA" gibi merak kapanışı); altta "TAM VİDEOYU İZLE" hap + zıplayan ok + **kesikli bağlantı çıkartması alanı (~%69–81)** + alt bilgi ("8 dk • Deneyler ve çözüm"). Üst 250 px ve alt 1700+ px story arayüzü için boş.
- **Ses:** anlatım yok; uzun videonun kendi müziği (`audio/music.wav`'dan güçlü bir bölüm) + geçiş whoosh'ları.
- **Ek çıktı yok** (kapak/platform metni gerekmez).

#### Tür 4 — Özet reel (uzun videonun özeti + YouTube yönlendirmesi)
- **Referans:** `stories/goruldu-reel/` (final: `out/goruldu-reel.mp4`, 54,8 sn; önceki `stories/kehanet-reel/` referans DEĞİL). Kolaj: `referans/turler/4-ozet-reel_goruldu-reel.jpg`, kapak: `4-ozet-reel_kapak.jpg`.
- **Format:** 30–55 sn dikey; uzun videonun akışını özetler ama **sahneler dikeye özel yeniden kurulur** (aynı odalar/karakterler, yeni dikey kamera ve yeni kompozisyon — uzun videodan birebir plan kopyalanmaz). goruldu-v2 stili + daha fazla ekran yazısı (üst pop yazılar, pill'ler, balonlar, insert, alıntı kartı).
- **Kapanış (son ~5 sn):** loop YOK; YouTube yönlendirmesi — "TAM VİDEO YOUTUBE'DA", uzun videonun kapağıyla kart, jenerik kırmızı oynat ikonu (gerçek logo yok, §4.5), süre, kanal avatarı ve adı, arama kutusuna **"Bakın, mesele..."** yazılması. "Link/bio" kelimesi YOK (Shorts'ta da mantıklı olsun).
- **Ses:** kullanıcının okuttuğu TTS (ben metni yazarım: etiketli + etiketsiz + fonetik). Tempo sıkışırsa story.js'deki STRETCH/PAUSE zaman haritası ile yavaşlat.
- **Ek çıktılar:** dikey kapak (§10, `tools/kapak_yazi_fix.mjs` ile Türkçe başlık düzeltmesi), 5 platform metni (§11; yönlendirme satırı "Tam video YouTube'da: Bakın, mesele..."), gerçek yazımlı TR .srt.

---

## 1. ÇALIŞMA AKIŞI (her yeni konuda sırayla)
Kullanıcı bir konu verdiğinde:

1. **Araştırma:** Güvenilir kaynaklardan araştır (resmi kurumlar, bilimsel yayınlar, köklü haber ajansları, ilgili alanın uzman kaynakları). Birden fazla kaynakla doğrula. Doğrulanamayan iddia videoya girmez.
2. **Çıktı 1 - Araştırma özeti + kaynak listesi:** Videoda gösterilmez, sadece kullanıcının kontrolü içindir.
3. **Viral analiz:** Konuyla ilgili viral akımları ve viral video örneklerini incele (hook tipi, tempo, yapı, geçişler). Taklit etme, mekanizmayı anla.
4. **Çıktı 2 - Senaryo:** 3 hook alternatifi sun, birini öner. Senaryo 5 platformun tamamına hitap etmeli: Facebook/Instagram Reels, YouTube Shorts, X, TikTok. Platforma özgü jargon, trend ses veya platform adı geçen ifade kullanma.
5. **Çıktı 3 - Seslendirme metni (ElevenLabs etiketli):** Bkz. Bölüm 5.
6. **Çıktı 4 - Sahne tablosu:** Saniye / ekran / ses / efekt / altyazı / kamera sütunlarıyla.
7. **Kullanıcı onayı bekle.** Onaydan sonra video üretimine geç.
8. Kullanıcı seslendirmeyi ElevenLabs'te kendisi yapıp sana gönderecek. Ses dosyası gelince **önce sesin tamamını dinle/analiz et ve ses içindeki tüm vokal efektlerini/tonlamaları (gülme, kıkırdama, iç çekme, fısıldama, şaşırma, alaycı vurgu, duraklama) saniye saniye haritala.** Ardından kamera, altyazı, maskot mimik/jestleri ve ses efektlerini **gerçek ses süresine ve bu vokal efekt haritasına göre** senkronla.

---

## 2. SÜRE VE TEMPO
- **Shorts süresi 30–55 saniye** aralığında, tek bir süreye yığılmayacak şekilde ağırlıklı dağılımla seçilir; içerik doğal süresine göre belirlenir (sırf süreyi tutturmak için uzatma/kesme yapılmaz).
- **Ardışık iki video arasında en az 4 saniye fark** olmalıdır ve **son 10 videoda aynı süre (±2 sn) en fazla 1 kez** geçebilir (`pipeline/validate_manifest.mjs` ile doğrulanır).
- Shorts'a ek olarak **ayda en az 1–2 kez 4–8 dakikalık (240–480 sn) yatay uzun video** (`format: "long"`) üretilir ve aynı manifest sistemiyle doğrulanır.
- Hook ilk **1–2 saniye** içinde tek nefeste atılır (**en fazla 6–9 kelime**). Giriş cümlesinde bağlam kurma ("Bir psikolog...", "1985'te...") yapılmaz; ilk saniyede doğrudan gerilim, çelişki veya soru vurulur ve görsel olarak ilk saniyede belirgin hareket başlar. Sessiz veya yavaş açılış yok.
- Her **3–4 saniyede** bir görsel değişim olur (kamera hareketi, sahne, vurgu, animasyon).
- Doldurma cümle yok. Her cümle ya bilgi ya duygu ya merak taşır.

---

## 3. SENARYO YAPISI: HOOK → YÜKSELEN OLAY → LOOP
1. **Hook (0–2 sn — Sert ve Doğrudan Kuralı):** En fazla **6–9 kelime**, tek nefeste söylenen, bağlam kurmadan doğrudan gerilim/merak boşluğu/soru vuran tek kısa cümle ve ilk saniyede hareket eden görsel açılış. Açıklama veya detay hook'a doldurulmaz; detay hemen sonraki cümlede açılır.
2. **Gelişme:** Bilgi katman katman açılır, merak artar. Orta bölüm sıkı ve tempolu tutulur (30–35 sn hedefini bozacak uzatma yok).
3. **Yükselen olay / doruk (videonun ortasına doğru):** Olay büyür, en çarpıcı bilgi veya sahne burada gelir.
4. **Loop kapanışı:** Son cümle **yarım biter ve hook'un başına bağlanır** (bitiş cümlesi + açılış cümlesi birlikte doğal bir cümle oluşturmalı). **Video kapanışındaki görsel durum (mekan, kamera konumu/açısı, sahne nesneleri ve maskot pozu) video başlangıcındaki (`0,0 sn`) görsel durumla BİREBİR aynı olmalıdır; sonda başlangıçta bulunmayan ekstra etiket, halka veya görsel öğe bırakılmaz ki video kusursuz şekilde başa dönsün.**
5. **Etkileşim teşviki:** Anlatıcı izleyiciyi bunaltmadan **en fazla 1 kez**, doğal bir yerde etkileşime davet eder. "Siz ne düşünüyorsunuz?" gibi genel veya "Arkadaşına gönder" gibi klişe çağrılar yerine **taraf tutturucu / tartışma açan** tek bir soru yaklaşımı kullanılır (bkz. Bölüm 11 Sabit Yorum kuralı).
6. **"Bakın, mesele..." imza geçişi (Cooldown Kuralı):** Kanalın adına atıfla kullanılan **"Bakın, mesele..."** ifadesi her videoda tekrar eden sabit bir kalıp olarak **kullanılmaz** — **en fazla her 5–6 videoda bir kez** ve yalnızca akışa organik oturduğunda yer alır (`pipeline/validate_manifest.mjs` son 5 videoda tekrarını engeller).

### Kapanış / CTA ve loop dengesi
- Sesli anlatım loop cümlesiyle biter.
- Kapanışta klişe `"Kaydet, takip et, arkadaşına gönder"` çağrısı zorunlu değildir; ekranda yazı gösterilecekse loop'u bozmayacak şekilde kısa, tartışma/yorum tetikleyici tek satır veya sade bir kapanış etiketi kullanılır. Asıl tartışma tetikleyicisi **sabit yorum** olarak verilir (bkz. Bölüm 11).

---

## 4. GÖRSEL KURALLAR

### 4.1 Yeni konu = yeni dünya
- Her yeni konuda **yeni mekanlar, yepyeni yan karakterler**, anlaşılır ve güzel animasyonlar.
- Önceki videolardaki mekan ve yan karakterleri tekrar kullanma. (Maskot hariç, bkz. 4.2.)
- **Kamera hiç durmaz:** sürekli akan hareket (yaklaşma, kayma, dönme, geçiş). Statik kare yok.
- Animasyonlar konuyu açıklamalı: ekranda ne anlatılıyorsa görsel olarak da gösterilir.
- **Mekan değişimi hızlı hissedilmeli:** Yeni mekan veya belirgin yeni kamera açısı/plan her **3-4 saniyede** bir gelir. Aynı mekanda uzun süre kalınmaz; geri dönüş gerekiyorsa farklı açı, farklı yön ve farklı kadrajla dönülür. Mekan geçişleri hızlı (whip pan / hızlı itme) ve sese bağlı olur. **Whip pan geçişlerinde kamera ilk sahneden hızlanarak dönerek çıkar, yeni sahneye de mutlaka ters dönüş (reverse whip-in) ile yavaşlayarak merkeze oturur; ikinci sahneye "pat" diye ani giriş yapılmaz.** Aynı mekanı arka arkaya tekrar etmekten kaçın.
- **Dönen geçişlerde siyah boşluk yasağı (tam kapalı oda/çevre):** Whip pan ve reverse whip-in dönüşlerinde ekranda asla siyah boşluk veya kesik duvar ucu görünmez. Bunun için her 3B mekanın yalnızca arka duvarı değil; **sol duvarı, sağ duvarı, ön/arka çevresi ve tavanı** (dış mekanlarda 360° gökyüzü/çevre) o mekanın ön yüzüyle birebir aynı düz renk değil, **mekanın baskın renk paletine uyumlu tonlarda** eksiksiz modellenir.

### 4.2 MASKOT (her videoda sabit anlatıcı)
- Kanalın maskotu: **takım elbiseli yumurta karakter** (referans: `maskot-on-seffaf.png`). Beyaz yumurta kafa, ince bıyık, yarım gülümseme, şüpheci/kendinden emin kaşlar, lacivert takım elbise, beyaz eldiven, siyah ayakkabı.
- Maskotu reponun **karakter şemasına** entegre et (aynı şema, aynı alanlar). Referans görsele sadık kal.
- Bir sahnede bir şey **anlatılıyorsa anlatıcı HER ZAMAN maskottur**, her videoda.
- Maskotun görünümü (renk, kıyafet, oran, yüz) **hiçbir videoda değişmez**. Sadece poz, mimik ve hareket değişir.
- Maskot anlatıcı olmadığı sahnelerde de köşede veya arka planda kısa tepkiler verebilir.

### 4.3 EL / KOL KİLİDİ (tüm karakterler için zorunlu)
Bilinen kalite sorunlarını önlemek için:
- Eller **basit** ve **dışarıdan görülen** biçimde olsun. Detaylı parmak animasyonu yok.
- Kollar **kısa ve orantılı** olsun. Uzun, esneyen veya kıvrılan kol yok.
- Eller **kameraya doğru uzatılmaz**. Bir şey tutan karakter, nesneyi kameraya doğru uzatmaz; nesne yandan veya karakterin önünde görünür.
- Tercih edilen pozlar: eller göğüste, vücut yanında, cepte, basit işaret. Karmaşık el-nesne etkileşimi yerine nesneyi sahneye yerleştir.
- Telefon, kitap gibi nesneleri tutan elleri yakın plana alma. Gerekirse nesne havada veya zeminde dursun.
- **Dans/hareket istisnası (§4.6):** Kol uzunluğu kilidi (kısa, orantılı, esnemeyen kol) ve "kameraya uzatma yasağı" her zaman geçerlidir. Ancak dans, kutlama, panik gibi sahnelerde omuz açısı sınırı kalkar; eller yana, yukarı ve aşağı serbestçe sallanabilir (kamera yönüne değil, yan düzlemde).

### 4.4 Tutarlılık, aydınlık ortam, kadraj ve titreme önleme
- **Aydınlık ve canlı ortam zorunluluğu:** Video ortamı genel olarak **karanlık, boğuk veya kasvetli** olmaz. Gece veya iç mekân sahnelerinde bile ortam net, okunaklı, canlı ve iyi aydınlatılmış olur; karakterler, nesneler ve arka plan detayları karanlığa gömülmez.
- **Kadraj ve yüzey oturtma kilidi:** Ekranda işaretlenen veya vurgulanan her nesne, halka, ok veya olay (ör. vurulan bölge, hedef kilidi, düşen obje) **aktif kamera kadrajının içinde, tam ve neyi gösterdiği tartışmasız biçimde anlaşılır** olur; kadraj dışına taşan vurgu kabul edilmez. Nesnelerin üzerindeki delik, iz, etiket gibi öğeler yüzeye tam oturur; havada asılı kalmaz.
- Karakterin altında **mor parıltı, glow veya titreyen gölge yok**. Zemin gölgesi sabit, yumuşak ve nötr olsun.
- Işık yönü ve şiddeti sahne içinde sabit kalır. Flicker (titreşim) yapan öğe, kenar parlaması veya kare kare değişen doku kabul edilmez.
- **Mobilya ve mimari parçalarda coplanar (aynı düzlem) yüzey yasağı (sıfır çizim titremesi):** Koltuk/kanepe kolçağı, oturma minderi, sırtlık, masa, dolap kapağı, pencere kasası ve duvar panosu gibi bitişik 3B kutuların hiçbir yüzeyi aynı düzlemde çakıştırılmaz; komşu parçalar X, Y ve Z eksenlerinde en az **2–5 cm** ayrık modellenir (ör. kolçaklar oturma minderinin dışında ve farklı derinlikte, sırtlık minderden geride). Üretim sonrası kontrol sırasında hareketli kare şeridinde (ardışık 10 kare) mobilya/çerçeve titremesi olup olmadığı mutlaka doğrulanır.
- Üretim sonrası kontrol: eller, kollar, gölge, aydınlık seviyesi, kadraj taşması, mobilya titremesi, eşya içi kesişme ve parıltı sorunlarını kontrol et; varsa o sahneyi yeniden üret.

### 4.5 Telif ve marka güvenliği
- Videoda **gerçek marka, logo, ürün tasarımı, tanınmış kişi, tanınmış çizgi film/film/oyun karakteri benzerliği olmaz.**
- Mekan, karakter ve nesneler özgün tasarlanır. Gerçek markalar gerekiyorsa jenerik (markasız) karşılık kullanılır.
- Siyaset, sağlık, finans gibi hassas konularda yalnızca doğrulanmış, nötr bilgi kullanılır; kesin hüküm, tıbbi veya finansal tavsiye verilmez.

### 4.6 EKLEM ANİMASYONU ZORUNLULUĞU (tüm karakterler, maskot dahil)
- Karakterlerin **kolları, elleri, bacakları, ayakları, gövdesi ve başı** eklem eklem animasyonla hareket eder. Sadece sağa-sola kayma, kaydırma veya sallama (sway) **hareket sayılmaz**.
- "Dans eden" bir karakter gerçekten dans eder: **her karakter farklı bir dans stiliyle** (kol sallama, tepinme, dönüş, zıplama, el çırpma, dizlerini kırma, kollarını başının üstüne kaldırma vb.) kollarını, bacaklarını ve gövdesini bağımsız hareket ettirir. Aynı karede iki karakter aynı hareketi yapmaz.
- Anlatıcı (maskot) konuşurken kolları ve elleri anlatımın vurgusuna göre eklem eklem jest yapar; sabit poza yapışıp kalmaz. Ağız, göz kırpma, kafa eğimi ve gövde ağırlığı birlikte çalışır. Kol/el geçişleri tamamen pürüzsüz olur; eldiven/bilek titremesi veya elin anatomik olarak ters dönmesi kabul edilmez.
- **Ses–Mimik–Jest ve Mikro Kamera Senkronu:** Seslendirmedeki her duygu ve ses etiketi (gülme, iç çekme, fısıldama, şaşırma, alaycı vurgu, meraklı soru) maskotun yüzünde ve ellerinde **aynı anda** karşılık bulur (ör. fısıldarken ellerini ağzın yanından sarma, iç çekerken gözleri hafif kısıp omuzları bırakma, gülerken gülme ifadesi). Bu özel duygu anlarında kamera kesme/atlama/zıplama yapmadan maskota **çok ufak ve yumuşak** yaklaşır, an bitince aynı yumuşaklıkla geri açılır.
- Çalışan, çalan, yürüyen, vuran, tutan her karakterin eylemi ilgili uzuvlarla **gerçekten** yapılır (davula vuran müzisyenin kolu vurur, yürüyenin bacakları yürür).
- **Karakter giriş-çıkış animasyonu zorunluluğu:** Hiçbir karakter bir karede aniden ışınlanarak (pop-in) sahneye girmez veya kaybolmaz. Sahneye sonradan giren veya çıkan her karakter **yürüyerek, kayarak veya ölçek/hareket animasyonuyla** pürüzsüz biçimde girer ve çıkar.
- **Görsel etki ve geçişler animasyonla yapılır:** Belirme, kaybolma, vurgu, sayı/etiket çıkışı, halka/dalga, kırmızı çarpı, düşme, fırlama, sarsılma gibi tüm görsel olaylar hareketli animasyonla (ölçek, hız, eğri, sönümlenme) üretilir; öğe bir anda ortaya çıkmaz veya düz fade ile yetinilmez.

### 4.7 KARAKTER ÇEŞİTLİLİĞİ VE DÖNEM KIYAFETİ
- Arka plandaki ve yan karakterler de **bakınca ayırt edilebilen birer karakter** olmalıdır; hepsi aynı kalıptan çıkmış gibi görünmez.
- **Kadın ve erkek karakterler görsel olarak ayrışır:**
  - Kadınlar: farklı saç stilleri (uzun, örgü, topuz, çift kuyruk, kıvırcık, başörtüsü/başlık altından görünen saç), kirpikli göz, hafif allık, hikâye dönemine uygun **kadın kıyafeti** (elbise/etek, korse/yelek, önlük, şal vb.).
  - Erkekler: farklı saç/sakal/bıyık stilleri (kısa, kıvırcık, kel, dolgun sakal, ince bıyık), hikâye dönemine uygun **erkek kıyafeti** (tunik, ceket, kemer, çorap-pantolon, ayakkabı vb.).
  - **Sakal anatomisi kilidi:** Sakallı karakterlerde sakal çenenin alt kenarını (`0.50h`) tamamen sarıp örter (kısa sakal dahil en az `0.56h`); **çenenin altında beyaz boşluk kalması veya sakal üst kenarının ağzı kapatması/kesmesi kesinlikle yasaktır.** Her yeni karakter üretildikten sonra `faces.mjs` tablosunda tüm ifadelerde (nötr, şaşkın, kahkaha) sakal–ağız açıklığı gözle doğrulanır.
- Her karakterin kendine ait renk paleti, saç ve başlık stili ve en az bir aksesuarı olur (kolye, küpe, kemer, kese, şal, çanta, zincir, şapka, başlık vb.).
- Kıyafetler **hikâyenin geçtiği dönem, bölge ve toplumsal sınıfa göre** seçilir (köylü, yönetici, müzisyen vb. farklı giyinir). Yanlış dönem öğesi (modern kıyafet, aksesuar) kullanılmaz.

### 4.8 DÜŞME / BAYILMA / YIĞILMA ANİMASYONU
- Bayılma, düşme, yığılma gibi sahneler **gerçekçi fiziksel animasyonla** üretilir; karakter bir karede aniden yatmaz. Sıra: sersemleme/sendeleme → dizlerin boşalması → savrulan kollarla devrilme (ivmelenerek) → zemine çarpma ve sekme → yerde gevşek yatış.
- Birden fazla karakter varsa herkes **aynı anda değil, karışık sırayla** ve farklı yönlere/biçimlerde düşer. Her düşüşün zamanlaması, yönü ve hızı farklıdır.
- Düşen karakter ekran dışına taşmaz; üst üste yığılma doğal görünür. Gölge sabit ve nötr kalır.

### 4.9 OTURMA POZU VE EŞYA/ZEMİN İÇİNE GİRME YASAĞI (tüm karakterler, maskot dahil)
- **Gerçek oturma zorunluluğu:** Koltuk, sandalye, kanepe, araç/tren koltuğu gibi oturma mobilyalarının olduğu sahnelerde karakterler önünde dikilip bırakılmaz veya koltuğun içine sokulmaz; `toon.js` içindeki **`seated: true`** oturma pozuyla (dizler öne/yana bükülmüş, etek/gövde koltuğa oturmuş, ayaklar zemine basan) gerçekçi biçimde oturtulur.
- **Eşya içi kesişme (clipping) yasağı:** 2B karakter kartları hiçbir 3B koltuk, masa, tezgâh, duvar veya araç tabanının içine girmez:
  - Koltuk/kanepede oturan karakter, oturma minderinin ön kenarından en az **4–8 cm önde** (ve sırtlığın önünde) konumlanır.
  - Masa veya tezgâh arkasındaki karakter, masa arka kenarından en az **8–12 cm arkada** konumlanır.
  - Araç, sahne veya platform taban kutularının **üst yüzeyi tam `y = 0.00`** hizasında (kutu merkezi `y = -h/2`) modellenir; maskot dahil hiçbir karakterin ayakları zemin/taban içine gömülmez.

---

## 5. SESLENDİRME METNİ (ElevenLabs)
- Metin **anlatıcı maskotun ağzından**, akıcı, doğal, konuşma diliyle yazılır.
- ElevenLabs'in **güncel ses etiketlerini (audio tags) araştır** ve hangi modelde hangi etiketin çalıştığını doğrula (örnek aile: `[laughs]`, `[whispers]`, `[sighs]`, `[excited]`, `[curious]`, `[sarcastic]`, ayrıca duraklama ve vurgu etiketleri; güncel ve tam liste için kaynağı kontrol et).
- Etiketleri **yerinde ve ölçülü** kullan: 30–35 saniyelik videoda **en fazla 4–6 etiket**. Aşırı etiket sesi yapaylaştırır.
- Etiketleri hook'ta, doruk noktasında ve loop cümlesinde stratejik kullan.
- Türkçe telaffuz için zor kelimeleri gerekirse fonetik not ile belirt.
- Metnin kelime sayısı **30–35 saniye** hedefini (kesin üst sınır **40 saniye**) aşmayacak şekilde ayarlanır (ortalama konuşma hızı dikkate alınır).
- Çıktıda metin **iki sürümle** verilir: etiketli (ElevenLabs'e yapıştırılacak) ve etiketsiz (altyazı için).

---

## 6. SES TASARIMI

### 6.1 Arka plan müziği
- Konuya ve senaryonun duygusuna göre **her video için özgün** müzik **kodla üretilir**.
- Müzik **tekrar eden bir döngü gibi hissettirmemeli**; senaryonun akışına göre gelişmeli (hook'ta dikkat çekici, gelişmede yükselen, dorukta güçlü, loop'ta başa doğru akan).
- Önceki videolarda kullanılan müziği tekrar kullanma. Telifli müzik, sample veya tanınmış melodi benzerliği yok.

### 6.2 Ses efektleri
- Ekrandaki görseller, olaylar ve durumlar vurgulanacaksa **ses efekti** kullan (geçiş, belirme, vurgu, olay anı).
- Her efekt bir sahne olayına bağlı olmalı; **rastgele efekt yok**.
- Efektler anlatımı bastırmaz.

### 6.3 Miks
- Anlatım başladığında müzik otomatik olarak **kısılır (ducking)**.
- Seviye sırası: anlatım > efekt > müzik.
- Son karedeki ses, ilk kareye doğal bağlanmalı (loop için ani kesme veya uzun sessizlik yok).

---

## 7. EKRAN YAZILARI VE TASARIM

### 7.1 Başlık ve üst bilgiler
- Video **bir başlıkla** açılır (kısa, merak uyandırıcı, hook ile uyumlu).
- İlerledikçe konuya uygun **üst bilgi etiketleri** çıkabilir (isim, rakam, yer, tarih gibi). Ekranı doldurmasın.
- Başlık ve üst bilgi etiketleri ekranın en tepesine yapışık olmaz; platform üst arayüzünden uzak duracak şekilde **biraz daha aşağıda** (yaklaşık ekran yüksekliğinin **%17–19** bandında) konumlanır.
- Videonun sonunda klişe `"Kaydet, takip et, arkadaşına gönder"` yerine loop'u bozmayan sade bir kapanış veya tartışma tetikleyici kısa satır kullanılır (Bölüm 3 ve Bölüm 11'deki kurallara uygun).

### 7.2 Altyazı
- **Platformların safe zone** alanına uygun: arayüz butonları, açıklama alanı ve kenar boşlukları altında kalan bölgeye taşmaz. Altyazı ekranın orta-alt bandında, güvenli alanın içindedir.
- **Büyük, kalın, yüksek kontrastlı** yazı. Mobilde rahat okunur boyut.
- Aynı anda ekranda **en fazla 2 kelime yan yana** görünür.
- Altyazı, ses ile tam senkron akar.
- Her final video çıktısının yanına aynı dosya adıyla **`<dosyaadi>.tr_TR.srt`** (UTF-8, gerçek ses zamanlamalı) altyazı dosyası da üretilir.

### 7.3 @bakinmesele filigranı
- Her videoda **@bakinmesele** etiketi ekranda **farklı şekillerde gezinir** (köşeler, kenarlar, yavaş süzülme).
- **Opaklığı düşük** (yaklaşık %15-25), **göz yormayan**, yavaş hareketli olmalı.
- Safe zone dışında kalmalı ve altyazı ile üst üste binmemelidir.

---

## 8. SON KONTROL LİSTESİ (video teslim edilmeden önce)
- [ ] Süre hedefi **30–35 sn** (kesin üst sınır ≤ 40 sn)
- [ ] Hook ilk 1–2 sn içinde, bağlamsız/doğrudan gerilim veya soru ve ilk saniyede görsel hareket var
- [ ] Loop: son cümle + ilk cümle birbirine bağlanıyor, son kare ilk kareyle uyumlu
- [ ] Maskot anlatıcı, görünümü referansla birebir
- [ ] El/kol kilidi uygulandı; parıltı, mobilya/çerçeve titremesi (coplanar z-fighting) ve eşya/zemin içine giren karakter/ayak yok
- [ ] Koltuk/sandalye/araç sahnelerinde karakterler `seated: true` ile gerçekten oturuyor; sakallı erkeklerde çene altında beyazlık ve ağız kapanması yok
- [ ] Tüm karakterler (maskot dahil) eklem eklem animasyonlu; dans edenler farklı stillerle gerçekten dans ediyor (sağa-sola kayma yok)
- [ ] Kadın/erkek karakterler saç, kıyafet ve aksesuarla ayrışıyor; kıyafetler hikâye dönemine uygun
- [ ] Düşme/bayılma sahneleri gerçekçi animasyonlu, karışık sırayla ve farklı yönlerde
- [ ] Yeni mekan/belirgin açı her 3-4 sn'de geliyor; görsel etkiler animasyonla yapılmış
- [ ] Kamera hiç durmuyor, yeni mekan ve yeni yan karakterler var
- [ ] Marka, logo, telif benzerliği yok
- [ ] Altyazı safe zone'da, en fazla 2 kelime; `<dosyaadi>.tr_TR.srt` çıktı klasöründe hazır
- [ ] @bakinmesele filigranı düşük opaklıkta geziniyor
- [ ] Başlık var; kapanış loop'u bozmuyor ve paylaşım paketinde taraf tutturucu sabit yorum sorusu hazır
- [ ] Müzik özgün ve koddan üretildi, efektler olaya bağlı, ducking çalışıyor
- [ ] Doğrulanamayan bilgi yok, kaynak listesi kullanıcıya teslim edildi

---

## 9. FİKİR ÖNERİSİ ŞABLONU (her sohbette geçerli)
- **Tema Dengesi (2+1 Kuralı):** İçerik takviminde ve fikir önerilerinde **3 videodan en az 2'si ilişki, manipülasyon ve insan davranışı** ekseninde; **1'i genel psikoloji / tarih → psikoloji** ekseninde tutulur.
- Kullanıcı yeni video fikri istediğinde bu 2+1 dengesini gözeterek **her zaman iki kategoriden de** (Kategori A: İlişki / Manipülasyon / İnsan Davranışı öncelikli + Kategori B: Tarih / Genel Psikoloji) öneri verilir; aşağıda daha önce işlenen konular asla tekrar önerilmez.

### Kategori A — Tarih → Psikoloji
Tarihteki çarpıcı, doğrulanmış gerçek bir olay anlatılır ve arkasındaki psikolojik mekanizmaya bağlanır.
- **Konu Başlığı** (Tarihi Olay + Psikolojik Kavram)
- **Hook:** En fazla **6–9 kelime**, ilk 1–2 saniyede tek nefeste söylenen kısa ve keskin paradoks/merak cümlesi
- **Tarihi Olay & Psikolojik Bağ:** Gerçek olay → hangi psikolojik mekanizmayı açıklıyor

### Kategori B — Psikoloji → Çıkış & Bağ
Bir psikolojik etki/kavram ele alınır; kökeni (deney/çıkış hikâyesi) ve günlük hayattaki karşılığı gösterilir.
- **Konu Başlığı** (Psikolojik Etki / Kavram)
- **Hook:** En fazla **6–9 kelime**, ilk 1–2 saniyede tek nefeste söylenen kısa ve keskin paradoks/merak cümlesi
- **Çıkış & Bağ:** Bilimsel deney veya köken hikâyesi → günlük hayattaki karşılığı

### Daha Önce İşlenen Konular (Tekrar Önerme)
1. Gaslighting + Lovebombing
2. DARVO
3. İKEA Etkisi
4. Diderot Etkisi
5. Zeigarnik Etkisi
6. Spotlight Etkisi
7. Narsisizm
8. Ben Franklin Etkisi
9. Halo Etkisi
10. Seyirci Etkisi
11. Breadcrumbing
12. Barnum (Forer) Etkisi
13. Asch Uyum Deneyi (Sürü Psikolojisi)
14. 1518 Dans Vebası (Kitlesel Psikojenik Hastalık)
15. Pratfall Etkisi
16. 1943 Kurşunlu Uçaklar & Abraham Wald (Hayatta Kalma Yanılgısı / Survivorship Bias)
17. Dunning-Kruger Etkisi (1995 McArthur Wheeler + 1999 Cornell Üniversitesi Deneyi)
18. Delhi Kobra Ödülü & Kobra Etkisi (Cobra Effect / Perverse Incentive)
19. 1973 Stockholm Banka Soygunu & Stockholm Sendromu
20. 1973 Tuvalet Kâğıdı Paniği & Kendini Gerçekleştiren Kehanet (Self-Fulfilling Prophecy)
21. 1847 El Yıkama Skandalı & Semmelweis Refleksi
22. Taze Başlangıç Etkisi & Sahte Umut Sendromu (Dai-Milkman-Riis 2014 + Polivy & Herman 2002) — 2027 Yılbaşı Özel
22. 1966 MIT ELIZA Deneyi & ELIZA Etkisi (Yapay Empati)
22. Gottman'ın 4 Atlısı (İlişki Psikolojisi)
23. Psikolojik Yansıtma (Projection — Klasik Psikanaliz & Modern Sosyal Psikoloji)
24. 2014 Virginia Üniversitesi Elektrik Şoku Deneyi & Sıkıntıdan Kaçınma (Sessizliğe Tahammülsüzlük)
25. Batık Maliyet Yanılgısı (Sunk Cost Fallacy — Arkes & Blumer, 1985)
26. Geri Vakumlama (Hoovering — İlişki Manipülasyonu & Aralıklı Pekiştirme)

---

## 10. KAPAK FOTOĞRAFI (THUMBNAIL) STİL KURALLARI (global)
Kullanıcı "kapak fotoğrafı üret" dediğinde **her zaman** aşağıdaki sabit `@bakinmesele` kapak tasarım sistemi ve global stil referansları kullanılır:

- **Zorunlu Global Stil & Çizim Referansları (`referans/kapak/`):**
  - Her yeni kapak fotoğrafı üretiminde çizim stili, kontur kalınlığı, renklendirme, ışıklandırma ve tipografi uyumu için `image-generator` aracına aşağıdaki 4 global referans görsel **her zaman** referans olarak verilir:
    1. `referans/kapak/01-seyirci-etkisi.jpg`
    2. `referans/kapak/02-zeigarnik-etkisi.jpg`
    3. `referans/kapak/03-ekmek-kirintisi-taktigi.jpg`
    4. `referans/kapak/04-dunning-kruger-etkisi.jpg`
- **Oran ve Boyut:** 9:16 dikey (`1080×1920`).
- **Üstten ve Alttan EŞİT Boşluk (Global Instagram Grid Safe Zone):**
  - Üst boşluk ve alt boşluk **birbirine eşit ve simetrik** tutulur (**üst ~%18–20** tamamen boş koyu gece laciverti `#171e42` → `#1e2854`, **alt ~%18–20** tamamen boş düz koyu lacivert zemin `#1b2349`).
  - Tüm içerik (hap etiket, başlık, karakter(ler) ve ikon/nesneler) dikeyde tam ortaya, **%20–80** bandının içine simetrik biçimde konumlandırılır; üstte veya altta dengesiz boşluk bırakılmaz.
- **Arka Plan & Işık:** Üstte koyu gece laciverti, ortada (%45–75) illüstrasyonun arkasında sıcak altın-şeftali radyal ışıma (`#f0c078` → `#6e5468`), alt boşluğun başladığı çizgide (~%75–77 hizası) temiz yatay zemin çizgisi.
- **Tipografi (Ortalanmış, %20–46 bandı):**
  - **Üst Hap Etiket (Pill):** İnce, hafif parlak sıcak altın çerçeveli (`#f4c56a`), koyu dolgulu, yuvarlatılmış kutu içinde büyük harf altın-sarı kavram adı (ör. `ZEİGARNİK ETKİSİ`, `DUNNING-KRUGER ETKİSİ`).
  - **1. Satır Başlık:** Çok kalın, yuvarlak hatlı sans-serif, **sıcak altın-sarı (`#ffcb66`)**, kalın koyu mürdüm dış kontur (`#2a152e`) + yumuşak gölge.
  - **2.–3. Satır Başlık:** Aynı font, **saf beyaz (`#ffffff`)**, kalın koyu mürdüm dış kontur (`#2a152e`). Kısa, merak uyandıran günlük hayat sorusu ("... NEDEN ...?").
- **İllüstrasyon (%48–80 bandı):**
  - **Maskot zorunlu değildir:** Kapakta sabit takım elbiseli maskot olmak zorunda değildir; konuya özel, kalın koyu mürdüm (`#2c1630`) konturlu, saf beyaz yumurta gövdeli sevimli 2B karikatür karakter(ler) (kısa yumurta bacaklı, konuya uygun kıyafet/saç/aksesuar, güçlü yüz ifadesi, gerekirse ter damlası) kullanılır.
  - **Kompozisyon:** Referanslardaki gibi ya sol tarafta konuya özel yumurta karakter + sağ tarafta konuyu tek bakışta anlatan 2–3 temiz, hafif parlak ikon/nesne, ya da konuyu anlatan iki/kalabalık yumurta karakterli yalın bir mini sahne kurulur (kalabalık/karmaşa yok).
  - Zemin gölgeleri yumuşak, nötr koyu oval.

---

## 11. 5 PLATFORM PAYLAŞIM METNİ KURALLARI (global)
Kullanıcı 5 platform için paylaşım metni istediğinde her zaman aşağıdaki kurallar uygulanır:

- **Instagram:** Platforma ve Instagram kitlesine uygun üslupla, keşfet/SEO uyumlu düz açıklama yazısı. En sona doğrudan konuyla bağlantılı `#etiketler`.
- **Facebook:** Platforma ve Facebook kitlesine uygun üslupla, keşfet/SEO uyumlu düz açıklama yazısı ve en sonda konuyla bağlantılı `#etiketler`. **Ayrıca** Facebook Reels etiket alanına yapıştırmak için virgülle ayrılmış konuyla alakalı bol etiket listesi.
- **TikTok:** Platforma ve TikTok kitlesine uygun samimi/dinamik üslupla, keşfet/SEO uyumlu düz açıklama yazısı. En sona doğrudan konuyla bağlantılı `#etiketler`.
- **YouTube Shorts:**
  - **Başlık:** Hook bir başlık + parantez içinde psikoloji/konu adı + en sonda `#shorts` (maksimum **100 karakter**).
  - **Açıklama:** Platforma uygun, keşfet/SEO uyumlu daha uzun düz açıklama yazısı. En sona doğrudan konuyla bağlantılı `#etiketler`.
  - **Etiketler (Virgüllü):** YouTube etiket kutusuna yapıştırmak için virgülle ayrılmış konuyla alakalı bol etiket listesi.
- **X:** Akışta/gündemde öne çıkacak, doğal ve keskin kısa açıklama yazısı. **Etiket (`#`) kesinlikle kullanılmaz.**
- **Sabit Yorum (Pinned Comment — Tüm Platformlar İçin Zorunlu):** Her paylaşım paketinin sonuna, YouTube/Instagram/Facebook/TikTok'ta yoruma sabitlenecek **tek bir tartışma sorusu** eklenir.
  - `"Siz ne düşünüyorsunuz?"` gibi genel sorular veya `"Bunu yaşayan arkadaşına gönder"` gibi klişe çağrılar **kullanılmaz**.
  - Soru **taraf tutturucu** ve cevap verme dürtüsü yaratan ikili/keskin bir ayrım kurar (ör. *"Sence bunu yapan kişi bilerek mi manipüle ediyor, yoksa kendi yalanına kendi de mi inanıyor?"*).

---

## 12. VARYASYON SİSTEMİ VE ÖZGÜNLÜK KAPISI (Bölüm 0–14)
YouTube'un "özgün olmayan / seri üretim" (inauthentic content) politikasına takılmamak için her video üretiminde aşağıdaki zorunlu pipeline kapıları uygulanır:

- **Sabit vs Değişken:** Kanal adı/logo (`@bakinmesele`), ana font (`Segoe UI Black`), yumurta-kafa çizim stili, kapak mantığı ve sade Türkçe ton **sabittir**. Süre, müzik, SFX, mekan, karakter, renk paleti, kamera/kurgu ritmi, görsel yerleşim (`mascot_position`, `shot_profile`, `subtitle_preset`, `label_preset`, `cta_text`), anlatım yapısı/iskeleti (`skeleton_type`, `term_reveal_point`, `hook_type`), hook ve kapanış cümlesi **her videoda değişir**.
- **Zorunlu Video Manifesti (`manifests/video_<id>.json`):** Her yeni videodan önce `node pipeline/generate_manifest.mjs --id <id> --konu "<konu>"` ile benzersiz `seed` üzerinden oluşturulur (`validation_mode: "strict"`). Mevcut hazır videolar `video_legacy_<slug>.json` (`validation_mode: "legacy"`) ile uyarı-only modda takip edilir. Manifest eksikse veya `strict` doğrulamadan geçemezse `engine/render.mjs` tam video render'ını durdurur.
- **Havuzlar (`pools/`):** 30 mekan (`locations.json`), 36 karakter (`characters.json`), 45 ticari-güvenli prosedürel müzik (`music.json`), 42 ticari-güvenli SFX (`sfx.json`), 20 renk paleti (`palettes.json`), 12 kısa + 5 uzun anlatım yapısı ve iskelet/hook havuzları (`narrative_structures.json`), 5 maskot konumu + 4 çekim profili + 6 altyazı önayarı + 5 üst etiket + 13 CTA (`layout_presets.json`).
- **Tekrar Pencereleri ve Görsel/İskelet Kuralları (`pipeline/validate_manifest.mjs`):**
  - Son 30 videoda aynı `track_id` yasak; son 5 videoda aynı `tempo_bpm`, `tonalite`, `enstruman_ailesi` yasak; ardışık aynı geçiş SFX'i ve son 10 videoda aynı SFX kombinasyonu yasak.
  - Son 20 videoda aynı mekan ve aynı ana karakter yasak; `(karakter, mekan)` ikilisi hiçbir zaman tekrar etmez.
  - Son 5 videoda aynı `mascot_position + subtitle_preset` kombinasyonu yasak; ardışık aynı `shot_profile`, `hook_type` ve `skeleton_type` yasak; son 4 videoda aynı `term_reveal_point` en fazla 2 kez kullanılabilir.
  - Aynı CTA son 8 videoda tekrar etmez; en az her 4 videodan biri CTA'sız biter.
  - Ardışık aynı anlatım yapısı yasak; aynı konu (`topic_registry.json` dahil), hook, kapanış veya kopya açıklama yasak; yeni anlatım/sahne/analiz içermeyen derleme (compilation) yasak; tüm kaynaklar `dogrulandi` olmalıdır.
- **Uzun Video Öncelikli Akış ve Türetme:** Uzun video (4–8 dk, zorunlu `chapters` + açıklama zaman damgaları, 8–20 sn sahne süresi; detaylar Bölüm 13'te) ana üründür. `pipeline/derive_shorts.mjs` ile 2–3 özgün hook/kapanışlı kısa video (`reel_ready=true` bölümlerden) ve `pipeline/derive_carousel.mjs` ile 6–7 slayt carousel konuyu yeniden araştırmadan türetilir.
- **Gerçek Kişi Görseli Kuralı:** Varsayılan olarak gerçek kişi fotoğrafı yerine kaynak kartı/illüstrasyon kullanılır; yapay zekâyla gerçek kişiye benzetilmiş görsel üretilmez. Zorunluysa `real_person_images` alanında `kaynak_url`, `lisans` ve `izin_durumu` zorunludur.
- **Hassas Konu Güvenliği (Kural 10):** Psikoloji/manipülasyon içeriklerinde teşhis/etiketleme yasaktır; bilgilendirme notu (`profesyonel destek yerine geçmez`) zorunludur.
- **Ses ve Yapay İçerik Şeffaflığı (Kural 8, 9 & F):** `voiceover_source` varsayılan olarak `tts` (ElevenLabs) olabilir; `human` / `mixed` isteğe bağlıdır (`human_voice_ratio` uyumlu tutulur). TTS için SSML/etiket prosodisi şarttır, `mix.py` isteğe bağlı insan sesi bölümlerini ducking ve seviye dengesiyle karıştırabilir; `altered_or_synthetic_content` açıkça işaretlenir.
- **Üretim Kaydı, Çeşitlilik Raporu & İnsan Kontrol Listesi (Kural 12, 14 & G):** `production_log/video_<id>/` içinde taslaklar, araştırma notları, manifest, proje referansları ve 6 maddelik `checklist.md` saklanır. `node pipeline/report_variety.mjs` ile öz-denetim yapılır; `node pipeline/checklist.mjs verify-publish <id>` ve `ONAY` olmadan yayın yapılmaz.

---

## 13. UZUN VİDEO (`format: long`)

> **ÖNCELİK KURALI (`format: long`):** Bu bölüm, yalnızca `format: "long"` (1920×1080 yatay uzun video) üretimleri için §2, §3, §4.1, §5, §7.2 ve §8 ile çelişen tüm maddelerin **ÜZERİNDEDİR**. Kısa videolar (`format: "short"`) için §2–§8 kuralları aynen geçerlidir.

### Çelişen Maddeler Tablosu (Kısa vs Uzun)

| Çelişen Bölüm | Kısa Video (`short`) Kuralı | Uzun Video (`long`) Karşılığı |
|---|---|---|
| **§2 Süre & Tempo** | 30–55 sn süre; yüksek hızlı akış | **240–480 sn (4–8 dk)**; anlatım ≈ **2,4–2,8 kelime/sn**; hızlandırma yok (**`atempo ≤ ×1.1`**) |
| **§2 / §4.1 Sahne Değişimi** | Her 3–4 sn'de mekân veya belirgin açı değişimi | Sahne süresi **8–20 sn**; aynı sahnede **2–3 kamera açısı/planı** değişir; kamera durmaz ama hız düşer |
| **§3 Yapı & Hook** | Tek yapı: Hook (0–2 sn) → Yükselen Olay → Loop | **6–8 bölüm** (her biri **40–70 sn**); tüm videoda tek **ana soru**, bölümler arası merak köprüleri (**açık döngü**), cevap sonda; genel hook yalnız **1. bölüm** için geçerlidir |
| **§3 / §7.1 Loop Kapanışı** | Son cümle yarım biter, ilk kareyle loop olur | Kopyala-yapıştır **loop kapanışı YOK**; kapanış ana sorunun net cevabıdır |
| **§4.1 Whip Geçişi** | Sahne/mekân geçişlerinde sık whip pan | **Whip yalnızca bölüm geçişlerinde** kullanılır; bölüm içinde **glide + creep** |
| **§5 Ses / Boşluk Kesme** | Cümle sonu 0.22 sn, hızlı tempo (×1.2–1.3) | `tools/bosluk_kes.py --long`: cümle sonu **0.5–0.8 sn**, bölüm geçişi **1.0–1.5 sn** duraklama korunur, `atempo ≤ ×1.1` |
| **§7.2 Altyazı & Üst Etiket** | En fazla 2 kelime yan yana; dikey safe zone (%70) | **3–6 kelimelik kısa cümle blokları**; yatay güvenli alan (**alt üçte bir, kenarlardan %6**); bölüm başlığı etiketi bölüm girişinde **3–4 sn** |
| **§8 Son Kontrol Listesi** | Kısa video teslim maddeleri | Aşağıdaki **Uzun Video Ek Kontrol Maddeleri** zorunludur |

### Uzun Video Zorunlu Kuralları
1. **Bölüm Mimarisi (`6–8` bölüm × `40–70 sn`):**
   - `stories/<slug>/chapters.json` ve `chapters/ch01.js..chNN.js` ile bölünür; her bölüm kendi içinde mini hikâyedir (`≤9` kelimelik hook + ilk 2 sn hareketli görsel → gelişme → tek cümlelik bölüm sonucu).
   - `reel_ready: true` işaretlenen bölümler tek başına dikey Reels (`format: short`) olarak kesilebilecek biçimde başı ve sonu görsel olarak temiz kurulur.
   - Ardışık iki bölümde aynı `set_id` (mekân) veya aynı `palette_id` kullanılamaz.
2. **Desen Kırıcılar (Zorunlu Ritim Motoru):**
   - Her `format: long` videoda `pools/pattern_interrupts.json` içinden en az **4 farklı tür** seçilir (`infographic_card`, `overhead_wide`, `side_by_side_compare`, `mascot_direct_question`, `silence_beat`, `timeline_scale`, `mini_diagram`).
   - İki desen kırıcı arasındaki süre **≤ 35 sn** olmalıdır; aynı tür arka arkaya gelemez.
3. **Ses & Bölüm Geçişi:**
   - `mix.py` bölüm bazlı enerji/müzik parametreleri ve bölüm geçişlerinde yumuşak müzik değişimi uygular; `silence_beat` anlarında müziği kısar (ducking).
4. **Uzun Video Son Kontrol Listesi (§8 Eki):**
   - [ ] Toplam süre **240–480 sn** aralığında; `atempo ≤ ×1.1` ve duraklamalar korundu
   - [ ] Bölüm sayısı **6–8**, her bölüm **40–70 sn**; bölümler arası merak köprüsü kuruldu, cevap sonda
   - [ ] Sahne süresi **8–20 sn**; bölüm içi yalnızca glide + creep, whip yalnızca bölüm geçişlerinde
   - [ ] Ardışık bölümlerde mekân (`set_id`) ve renk paleti (`palette_id`) farklı
   - [ ] Desen kırıcı aralığı **≤ 35 sn**, ardışık aynı tür yok ve **≥ 4 farklı tür** kullanıldı
   - [ ] Yatay kadraj (`1920×1080`) güvenli alanda (alt üçte bir, %6 kenar boşluğu); altyazı 3–6 kelimelik bloklar halinde; bölüm başlığı 3–4 sn görünüyor
   - [ ] `chapters_youtube.txt` / açıklama bölüm zaman damgaları (`00:00 ...`) hazır




---

## 14. ŞABLON ÇEŞİTLENDİRME VE GERÇEK KATMAN (YPP / özgünlük stratejisi, Aralık 2026)
Amaç: YouTube'un "özgün olmayan içerik" incelemesinde kanalın "tek şablondan seri üretim" görünmesini engellemek. Bölüm 12'deki teknik kapılara **ek** olarak geçerlidir; çelişirse Bölüm 12'nin sayısal pencereleri korunur, bu bölüm içerik/yapı kuralı ekler. Not: Bölüm 2–3'teki "hook + loop + 30–55 sn" kalıbı Shorts için geçerli kalır; çeşitlendirme **format ve anlatı türü** düzeyinde yapılır (bkz. Çelişki Notu).

### 14.1 Anlatı türü rotasyonu
- Her video şu türlerden birine atanır ve **ardışık iki video aynı türde olamaz**; son 6 videoda en az 3 farklı tür bulunur:
  1. **Vaka hikayesi** (somut kişi/durum üzerinden kavram)
  2. **Mit çürütme** ("Yanlış bildiğimiz…")
  3. **Deney canlandırması** (yıl + araştırmacı + bulgu)
  4. **Yanlış anlaşılan kavram** (kavram nerede kötüye kullanılıyor)
  5. **Tek soru – net cevap** (soruyla açılır, cevapla biter)
  6. **Günlük cümle alt metni** ("Ben senin iyiliğin için…")
- Tür, manifestte `narrative_type` alanında tutulur (validate_manifest'e eklenecek).

### 14.2 Gerçek katman (her videoda zorunlu)
- Konuyla ilgili **yıl, araştırmacı/kurum ve temel bulgu** videoda en az bir kez geçer; kaynak `dogrulandi` değilse video yapılmaz.
- Açıklamada **kaynakça** (en az 1–2 kaynak linki) bulunur.
- Mümkünse kamu malı arşiv görseli, gerçek veri grafiği veya kaynak kartı sahneye girer (Bölüm 12 Gerçek Kişi Görseli Kuralı geçerli).
- **Kendi yorum/sentez katmanı:** "Peki tuzağa düşmemek için ne yapılır / nerede yanlış anlaşılıyor?" sorusunu yanıtlayan **10–15 sn** özgün bakış açısı. Salt tanım okuyan video yapılmaz.
- Türkiye'ye yerel mikro-durum ile açılış/örnek (WhatsApp "görüldü", taksit, kargo bedava sınırı, ofis/metrobüs diyaloğu vb.) tercih edilir.

### 14.3 Ses
- Bölüm 12'deki `voiceover_source` kuralı korunur, ek olarak: **uzun videolarda hedef `human` veya `mixed`** (kullanıcının kendi sesi). Saf `tts` yalnızca Shorts'ta ve ardışık en fazla 3 videoda kullanılır.
- Standart/robotik TTS tonu yasak; doğal tempolu anlatım şarttır.
- **Ses sağlayıcısı (Aralık 2026 kararı):** Kullanıcı kendi sesini kaydetmeyecek; ElevenLabs ücretsiz kredisi yetmediği için seslendirme **Google Cloud TTS Chirp 3: HD** (`tools/google_tts.py`, ses: `Charon`/`Sadaltager`/`Kore`/`Gacrux`) ile yapılır. Chirp 3 HD ElevenLabs tarzı duygu etiketlerini (`[whispers]` vb.) desteklemez; vurgu ve duygu **noktalama, kısa cümle ve `[pause short]/[pause]/[pause long]`** ile verilir. Yabancı isimler ve sayılar seslendirme metninde **Türkçe fonetik/yazıyla** yazılır (`voice/chNN_google.txt`), altyazı/hizalama scripti özgün yazımla tutulur (`chNN_script.txt`); kelime zamanları `tools/kelime_saat.py` (Whisper) ile çıkarılır.

### 14.4 Format dağılımı
- Aylık uzun video hedefi **en az 2** (Bölüm 2'deki "1–2" alt sınırı yükseltildi); uzun video tercihen 6–12 dk (`chapters` kuralları Bölüm 13'te). Shorts'lar mümkün olduğunca uzun videodan türetilir.
- Platform başına içerik türü:
  - **YouTube uzun:** derin analiz, deney hikayeleri
  - **YouTube Shorts:** uzun videonun tek kavramlık kesiti
  - **Instagram Reels:** günlük hayat örnekli, kaydedilebilir kısa hikaye; **Carousel:** videonun infografik özeti
  - **TikTok:** 35–60 sn hikaye, arama odaklı başlık
  - **Facebook:** Reels + 3–5 dk video; aile/iş/harcama temaları
  - **X:** deney özeti, 5–8'lik flood, tartışma açan tek cümle
- Filigranlı yeniden yükleme yapılmaz; her platforma temiz dosya yüklenir (Meta aggregator filtresi).

### 14.5 Hassas alan sınırı
- Sağlık, finans, hukuk tavsiyesi verilmez; psikolojide teşhis/etiketleme yasaktır (Bölüm 12 Kural 10 geçerli). Kavramlar "bilgi" olarak anlatılır, birini veya bir ilişkiyi tanılama dili kullanılmaz.

### 14.6 Kontrol listesi eki (§8'e ek)
- [ ] `narrative_type` önceki videodan farklı, son 6'da ≥3 tür
- [ ] Yıl + araştırmacı/kurum + bulgu videoda geçiyor, kaynakça açıklamada
- [ ] 10–15 sn özgün yorum/sentez bölümü var
- [ ] Yerel (TR) mikro-örnek kullanıldı
- [ ] Ses kaynağı kuralı (14.3) sağlandı
- [ ] Hassas alan sınırı (14.5) ihlal edilmedi

### Çelişki Notu
- Bölüm 2'deki "ayda en az 1–2 uzun video" → 14.4 ile **en az 2**'ye yükseltildi.
- Bölüm 12'deki `voiceover_source: tts` varsayılanı uzun videoda 14.3 ile `human/mixed` hedefine çevrildi.
- Bölüm 3'ün sabit hook→loop yapısı Shorts için korunur; uzun videoda Bölüm 13 geçerlidir.
- Bölüm 5 ve 12'deki ElevenLabs etiket kuralı: uzun videoda ses sağlayıcısı Google Chirp 3 HD olduğundan 14.3'teki noktalama/`[pause]` yöntemi geçerlidir; manifestte `voice.prosody_markup: "google_chirp3_markup"`.

## 15. SAHNELEME KURALLARI: "ANLATILAN NEYSE O YAŞANIR" (global, tüm videolar — kısa ve uzun, Aralık 2026)

Bu bölüm, ekranda "tahta/TV/panel üstünde bilgi gösteren duran karakterler" yaklaşımını **yasaklar**. Bölüm 13'teki "bölüm başına tek set + desen kırıcı kartlar" yaklaşımının yerine geçer.

### 15.1 Birebir sahneleme
- Seste anlatılan **her cümle, o an ekranda yaşanır**: karakterler olayı oynar, mekân anlatılan yere göre değişir. Anlatıcı "otobüste mesaj attın" diyorsa otobüs görünür ve karakter mesaj atar; "ekranda iki mavi tik belirdi" diyorsa o tik telefonda belirir.
- Hikâye **mekân mekân çizilir**. Hedef: 7 dakikalık uzun videoda **en az 70–100 çekim (mekân/açı değişimi) ve 150–200 olay** (karakter eylemi, nesne hareketi, tepki). Ortalama bir çekim en fazla 5 sn sürer; hiçbir çekim 8 sn'yi geçmez. Kısa videoda her 2–3 sn'de çekim.
- Soyut kavramlar (alarm, beyin, güç dengesi) **somut sahneyle** gösterilir (çalan gerçek bir alarm, ofiste duran terazi, karakterin göğsünde kıpırdanma), tahtaya yazı yazarak değil.
- Anlatıcı ne zaman anlatıyorsa değil, **olay ne zaman geçiyorsa** o karakter ekrandadır; anlatıcı maskot ayrı bir "konuşan kafa" olarak her çekimde bulunmak zorunda değildir.

### 15.2 Maskot ve ağız senkronu
- Maskot (veya sesi anlatan herhangi bir karakter) ekranda göründüğü her karede **ağzı sesle senkron** oynar (ses zarfı → ağız). Maskot ekranda olup ağzı sabit kalamaz. Maskotun görünümü sabittir (§4); sadece diğer karakterler değişir.
- Anlatıcı ekranda değilken ağız oynayan karakter olamaz (ses başka bir karaktere ait gibi görünür).

### 15.3 Ekran yazısı minimumu
- İnsanlar altyazıya odaklanır; **altyazı dışındaki yazı minimumdur.** Duvar TV'si, tahta, panel, infografik kartı, etiket bandı varsayılan olarak **kullanılmaz**.
- İzin verilenler: (a) kapanış/outro ve başlık kartı, (b) telefon/ekranın **gerçekten hikâyenin parçası** olduğu yakın plan (kısa mesaj, saat, "mavi tik" gibi, en çok 6 kelime), (c) hikâyede fiziksel olarak var olan tabela/levha (bir kafenin adı gibi), (d) tek bir kritik rakam/yıl (en çok 2–3 kez/video). Her çekimde ekranda altyazı dışı yazı toplamı **en çok 6 kelime**.
- Kaynak, yıl, araştırmacı adı: sadece sesle ve açıklama metninde verilir.

### 15.3b Desen kırıcı (§13) uyarlaması
- Uzun videodaki "desen kırıcı" ihtiyacı yazı kartlarıyla değil **sahne/kamera/olay kırılmasıyla** karşılanır (yeni mekân, ani kamera kesmesi, beklenmedik olay, maskot doğrudan kameraya bakar, sessiz vurgu). Yazılı kart türleri (`infographic_card`, `side_by_side_compare`, `timeline_scale`, `mini_diagram`, `mascot_direct_question` etiketi) yalnız §15.3'teki istisnalarla kullanılır.

### 15.4 Karakter çeşitliliği (video başına tamamen farklı)
- **Her videoda oyuncu kadrosunun tasarımı baştan, tamamen farklı üretilir**: saç rengi/stili, giysi renkleri ve tipi, şapka/aksesuar, boy, yüz oranı, sakal/bıyık, kıyafet silueti. Önceki videoların kadrosuyla aynı kombinasyon tekrar kullanılmaz (üretim kaydına `cast_design_seed` ve oyuncu özeti yazılır).
- Sadece **maskot** (marka karakteri) sabittir. Kadro, videonun konusuna uygun (yaş, meslek, ortam) tasarlanır.
- Aynı videoda iki farklı oyuncu birbirine benzemez; hikâyedeki her kişi (anne, patron, araştırmacı, arkadaş) ayırt edilebilir tek bir özelliğe (renk/aksesuar/silüet) sahiptir.

### 15.5 Kontrol listesi eki (§8'e ek)
- [ ] Her cümlenin görüntüsü o cümlede anlatılanı birebir yaşatıyor
- [ ] Uzun videoda ≥70 çekim / ≥150 olay; hiçbir çekim >8 sn değil
- [ ] Maskot göründüğü her karede ses–ağız senkronu var
- [ ] Altyazı dışı yazı: çekim başına ≤6 kelime, TV/tahta/panel yok
- [ ] Kadro tasarımı önceki videolardan tamamen farklı (`cast_design_seed` kaydedildi)

### Çelişki Notu (§15)
- §13 "bölüm başına tek set + desen kırıcı kartlar" ve §7'deki etiket/kart kullanımı → §15.1, 15.3 ve 15.3b ile değiştirildi; `validate_manifest.mjs`'teki desen kırıcı tür çeşitliliği kuralı sahne/olay kırılmalarıyla karşılanır.


---

## 16. GLOBAL ÜRETİM ANAYASASI (kullanıcının kalıcı kuralları, Aralık 2026 — §7.2, §13, §15 ile çelişen yerde BU BÖLÜM geçerlidir)

### 16.1 Maskot, karakter ve mekân
- Maskot görünüyorsa ağzı sesle senkron oynar (ses zarfı `voice/env.json`). Sessizken kapalı.
- Her videoda sahneler, mekânlar ve karakterler çeşitli ve **önceki videolarla tekrar etmez** (üretim kaydına `cast_design_seed` + mekân listesi yazılır). Sadece maskot sabit.
- Karakterler anlatılırken "mal mal" gösterilmez: anlatıcı o an ne diyorsa ekranda onu yapan bir hikâye oynar (§15.1). Duran, sadece bakan karakter yok.
- **Kalite çıtası = Kehanet videosu.** Odalar elle ve premium çizilir (renkli amaçlı ışık, hikâyeyi taşıyan nesneler, yakın kamera, duvar/tavan boşluğu yok). Basit kutu oda, düz ışık, boş duvar yasak. Her mekân Kehanet'teki gibi özel kurulur; 25 jenerik oda yerine daha az ama detaylı mekân.
- Karakterler basık/ezik durmaz; oturma pozu §4.9'a uygun, gövde oranı bozulmaz.
- Işınlanma, bozulma, bug, siyah/çizilmemiş alan, iç içe geçen geometri, titreşen çizim **yasak**. Teslimden önce kare kare kontrol edilir.
- Kol/el: Kehanet'teki gibi kartın içinde çizilen kısa orantılı kollar; 3B kol yalnızca nesneye gerçekten dokunulan yerde (§4.3, SKILL.md).

### 16.2 Altyazı ve ekran yazısı
- **Videoya gömülü altyazı YOK** (§7.2 iptal). Türkçe ve İngilizce altyazı YouTube'a `.srt` olarak ayrı yüklenir; sese Türkçe + YouTube'da İngilizce otomatik dublaj konur. Motor varsayılanı `captions: false`.
- **Ekran yazısı yasak DEĞİL, az kullanılır.** Kritik yerlerde güzel metinler kullanılır (isim, yıl, kavram, kısa vurgu); sık değil. Büyük, ekranı kaplayan dev yazı yok. (§15.3'teki 'çekim başına ≤6 kelime' sınırı korunur; tahta/TV/panel varsayılan olarak yok ama yazıyı tamamen yasaklama anlamına gelmez.)
- **Başlık/bölüm göstergesi Kehanet stilinde:** kanal rengine uyumlu **yuvarlak/hap şekilli bir balon**, sağdan veya soldan kayarak girip çıkar, içinde kısa yazı. Dev ekran-ortası başlık kartı, uçan harf efekti, "uçma" animasyonu yasak. Bu tek bir **standart şablon** olarak motora oturtulur ve her videoda aynı kalır.

### 16.3 Akış, ses ve geçişler
- Bölüm başı/sonu belli olmaz: bir bölüm soruyla bitip aynı soruyla başlamaz; bölümler arası ses ve müzik akıp gider, anlatım kesintisiz bir hikâye gibi akar. Seslendirme metni yazılırken bölüm sınırları gözetilmez; hook tekrarı yok.
- **Sahne geçişlerinde asla kırpma, ani kesme, siyah ekran, fade-to-black olmaz.** Geçiş fiziksel kamera hareketiyle (süzülme, itme, eşleşen kadraj) yapılır. Kullanıcı kendi çok hızlı reels geçiş efektini editörde ekleyebilir; motor bunun için siyah/boş kare üretmez, geçiş noktalarını `transitions.json`'a yazar.
- Video sürekli hareketlidir: kamera zoom/itme/süzülme, olay, tepki. Hedef: izleyiciyi her saniye videoda tutmak.

### 16.4 Outro (her video için özel, standart şablon)
- Outro her videoda aynı olmaz: **videonun konusuyla bağlantılı** kurulur (konunun sahnesinden outro'ya geçiş).
- Kanal fotoğrafı büyütülür; yanında **kanala abone ol** çağrısı. Outro'da ses susmaz: etkileşim çağrıları (yorum sorusu, bir sonraki videoya yönlendirme) sesle verilir.
- Uçma efekti ve kötü ekran yazıları yok. Tek bir şablon oturtulur (konu bağlantısı + kanal fotoğrafı + abone çağrısı + sesli etkileşim).

### 16.5 Müzik ve ses efekti
- Her videonun konusuna ve olaylarına göre **kodla üretilen telifsiz arka plan müziği** (`mix.py`, numpy): konuya uygun melodi/mod/tempo (gizem, gerilim, hüzün, merak). Ses efektleri sahnedeki olaylara göre üretilir. Aynı müzik her videoda tekrar edilmez (`seed` + konu parametreleri).

### 16.6 Kontrol listesi eki (§8'e ek)
- [ ] Altyazı videoya gömülü değil; `.srt` TR+EN ayrı dosyalar hazır
- [ ] Başlık balonu standart şablon (yuvarlak, kanal rengi, yandan kayar); dev başlık kartı yok
- [ ] Hiçbir geçişte siyah/kırpma/kesme yok; kare kare kontrol edildi
- [ ] Bölüm sonu/başı belli değil; soru tekrarı yok
- [ ] Outro konuya bağlı, büyük kanal fotoğrafı + abone çağrısı + sesli etkileşim
- [ ] Mekân/karakter/müzik önceki videolardan farklı; premium (Kehanet seviyesi) çizim; basık duruş, ışınlanma, bug, siyah alan yok

### Çelişki Notu (§16)
- §7.2 (gömülü altyazı), §13 "bölüm başlığı 3–4 sn" büyük kart, §3/§13 bölüm başında hook ve sonunda tek cümlelik sonuç, §15.1 "70–100 çekim" ve whip-pan geçişleri → §16 ile değiştirildi. Çekim sayısı kalite önceliğine göre azaltılabilir (daha az, daha detaylı).

---

## 17. ÇİZİM, OTURMA, BALON, OUTRO VE MÜZİK KALİTE KURALLARI (global, tüm videolar — Aralık 2026; §15–16 ile çelişirse BU BÖLÜM geçerli)

### 17.1 Oturma ve eşya teması
- Oturan her karakteri kalçası oturağın üstünde, dizleri bükük ve ayakları yere basacak biçimde gerçek oturma pozunda çiz.
- Karakter kartını koltuk, sandalye, bank, kanepe veya yatağın oturma ön kenarının önüne yerleştir ve mobilyayı daima karakterin arkasında bırak.
- Karakterin gövdesinin, kıyafetinin veya bacaklarının koltuk, bank, sandalye, kanepe ya da yatağın içine gömülmesine asla izin verme.
- Oturma sahnesinde karakteri mobilyanın önünde ayakta durur gibi bırakma; kamera açısı değiştikçe oturma temasını ve derinlik sırasını koru.

### 17.2 Eller/kollar
- Maskot ve tüm karakterlerin ellerini, eldivenlerini ve kollarını hiçbir pozda, jestte veya kamera açısında kesik bırakma.
- Uzanan kol ve eldivenlerin sınırda kırpılmaması için karakter çizim tuvaline her kenardan yeterli yan pay ekle.
- Kesik el veya kırpılmış eldiven görülen sahneyi teslim etme; tuval payını artırıp sahneyi yeniden üret.
- Kamera dönünce sahteliği ortaya çıkan dev 3B el gibi gerçek dışı ölçekli uzuv modelleri kullanma.
- El veya nesne detayı gerektiğinde dev 3B model yerine gerçekçi ölçekte ayrı bir 2B yakın plan kartı (insert) kullan.

### 17.3 Konuşma/düşünce balonları
- Konuşma ve düşünce balonlarını dinamik konumlandır; kamera yaklaşıp kafa büyüdükçe balonu kafanın yanına veya üstüne kaydır.
- Balonun hiçbir karede ekran dışına taşmasına veya karakterin kafasının üstüne binmesine izin verme.
- Konuşma kuyruğunu ve düşünce noktalarını her karede karakterin kafasının kenarına net biçimde bağla.
- Balon içindeki metni yatay ve dikey olarak tam ortala; hiçbir harfin balon çerçevesinden taşmasına izin verme.
- Ekrandaki tüm soru ve kart yazılarını kutunun içine kenarlara dayanmadan rahat sığdır; taşma riskinde puntoyu küçült.

### 17.4 Sıra ve senkron
- Anlatımda sayılan kişi, kavram veya örnekleri ekranda sesle birebir aynı sırada getir (ör. "öğrenci de memur da" denince önce öğrenciyi, sonra memuru göster).
- Anlatılan her ögeyi (ör. kalkan kaş, yumuşak ses, yarım gülümseme) kelimenin söylendiği anda ekranda doğrudan ilgili kişi üzerinde göster.
- Liste halindeki tüm maddelerin görsel giriş zamanını doğrudan sesin kelime zamanlamasına kilitle.
- Seslendirmede tek tek sayılan hiçbir ögeyi göstermeden atlama veya tek genel kareye sıkıştırma.

### 17.5 Nesne fiziği (devrilme, çevirme, yürüme yolları)
- Devrilen nesnelerin birbirinin içinden geçmesini önle; her nesneyi çarpışmayacak biçimde kendi alanına çökert veya kameraya doğru düşür.
- Devrilme ve düşme hareketi boyunca nesne yüzeylerinde titreme veya z-çakışması oluşmasını engelle.
- Çevrilen telefonu masanın içinden geçirmemek için önce havaya yeterince kaldır, ardından çevirerek indir.
- Bırakılan telefon ve diğer nesneleri masa üstündeki laptop, bilgisayar veya başka eşyalarla çakışmayacak boş bir alana yerleştir.
- Masadan kalkıp giden karakterlerin yürüme yolunu ara noktalarla (waypoint) masa, tabure ve diğer eşyaların etrafından dolaştır; eşya içinden geçişe izin verme.

### 17.6 Telefon ve ekran içi arayüzler
- Telefon POV çekimlerinde telefon çerçevesini (bezel) üst, alt, sol ve sağ dört kenardan da görünür tut ve ekranı kadraja tam sığdır.
- Bildirim düşmesi, mesajlaşma ve ayar ekranı gibi telefon arayüzlerini hizalı, okunur ve gerçek uygulama kalitesinde çiz.
- Telefon arayüzündeki tüm satır, simge ve bildirim kartlarını ekran sınırlarının içine tam sığdır; taşan veya kesilen öğe bırakma.
- Ayar anahtarlarını (switch) satır yazısının üstüne asla bindirme; her anahtarı kendi satırının sağ ucuna temiz boşlukla hizala.

### 17.7 Yatma/yatak/cihaza giriş
- Yatakta telefona bakan kişiyi yatağın içinde, sırtı yastığa ve yatak başlığına yakın, yorganı beline kadar örtülü biçimde çiz.
- Yatakta olması gereken karakteri asla yatağın önünde ayakta durur konumda bırakma.
- MR gibi cihaza veya makineye giriş sahnelerinde karakteri önce masanın üstüne içine gömülmeden düzgünce uzat, ardından masa ile birlikte cihaz açıklığına kaydır.
- Cihaza giriş sahnesini karakter zaten içerideymiş gibi başlatma; uzanma ve içeri kayma aşamalarını sırayla göster.

### 17.8 Mekân geçişi ve titreme
- Bitişik mekânların duvar, zemin ve tavan yüzeylerini aynı düzlemde üst üste bindirme; aralarına net derinlik ayrımı koyarak z-fighting oluşumunu önle.
- Mekân geçişinde eski mekânın duvar, zemin veya tavan renginin yeni mekânda titreşerek görünmesini tamamen engelle.
- Geçişte geride kalan mekânın çakışma riski taşıyan yüzeylerini temiz biçimde gizle veya yeni mekân düzleminden uzaklaştır.
- Tüm kamera hareketleri boyunca duvar birleşimlerinde ve geçiş karelerinde titreme olup olmadığını ardışık karelerde doğrula.

### 17.9 Outro (bitiş ekranı) düzeni
- Outro ekranında yuvarlak kanal logosu, "Bakın, mesele..." kanal adı ve "ABONE OL" öğesinden oluşan kanal abone alanını ekranın tam ortasına yerleştir.
- Kanal logosu olarak mutlaka kullanıcının verdiği resmi logo dosyasını kullan; yerine başka ikon veya çizim koyma.
- Video alanlarını tam 16:9 oranında ve içi tamamen boş bırak; içine kapak görseli koyma ki YouTube Studio bitiş ekranı öğesi oraya yerleşsin.
- Video alanı çerçevelerini kutu sınırlarının dışına taşırma; temiz ve orantılı kenar çizgisi kullan.
- Outro açılışında ilk büyük 16:9 video alanını ekranın sağ tarafına konumlandır.
- Maskot "görüşürüz" dediğinde yürüyerek kadrajdan çıkmasını sağla ve sol tarafa sağdakiyle simetrik ikinci 16:9 video alanını kaydırarak getir.
- Bitiş ekranı öğelerinin tamamının ekranda kesintisiz en az 5 saniye kalması için video sonuna gerekli kuyruk süresini ekle.

### 17.10 Müzik
- Her video için konuya uygun yeni bir arka plan müziği bestele; önceki videoların müzik parçalarını asla tekrar kullanma.
- Müziği videonun başından sonuna kadar hiçbir yerde kopmayan, kesintisiz bir döngü (loop) akışı halinde kur.
- Sessizlik vuruşlarında müziği tamamen kapatma; yalnızca hafif kısma uygulayarak akışı canlı tut.
- Anlatımın doruk anlarında katman ekleyerek müziği yükselt, sakin anlarda katman azaltarak indir ama müziği hiç durdurma.
- Videonun sonunda müziği ani kesme yerine çözülen bir akorla doğal biçimde bitir.

### 17.11 Kontrol listesi eki
- [ ] Her oturma sahnesini kare kare kontrol et: kalça oturağın üstünde, dizler bükük, ayaklar yerde, mobilya arkada ve gömülme yok.
- [ ] Yatakta ve cihaza giriş sahnelerini kare kare kontrol et: kişi yatağın içinde yorganlı, cihaza önce masaya uzanıp sonra kayarak giriyor.
- [ ] Her maskot jestini ve tüm karakter ellerini uç noktalarına kadar kare kare kontrol et: tuvalden kesik el, kırpılmış eldiven ve dev 3B el yok.
- [ ] Her konuşma/düşünce balonunu ve soru/kart yazısını kare kare kontrol et: dinamik konum doğru, kafaya binme ve taşma yok, metin ortalı ve sığmış.
- [ ] Anlatım sırası ile görsel sırayı ve kelime-öge senkronunu kontrol et: sayılan tüm ögeler kendi kelimesinde ve eksiksiz görünüyor.
- [ ] Devrilme, telefon çevirme, masa üstü yerleşim ve yürüme yollarını kontrol et: iç içe geçme, eşya çakışması ve düşüş titremesi yok.
- [ ] Telefon POV çerçevesini, ekran içi arayüzleri ve mekân geçişlerini kare kare kontrol et: dört kenar bezel tam, anahtarlar sağda, z-fighting ve renk titremesi yok.
- [ ] Outro düzenini ve müziği baştan sona kontrol et: ortada resmi logolu abone alanı, iki boş 16:9 kutu, yürüyerek çıkan maskot, en az 5 sn kuyruk ve kesilmeyip çözülen akorla biten özgün müzik hazır.

### 17.12 Motor karşılıkları (uygulama notu)
- Tuval yan payı: `engine/src/toon.js` → `Toon.mx` (maskot 300, insan 150 tasarım birimi); kol/eldiven artık tuval kenarında kesilmez.
- Oturma: sahnede doğan koltuk, oturağın ön kenarı kartın 3 cm arkasında kalacak şekilde geri çekilir (`SEATBACK`); bank/tabure/yatak gibi sabit eşyada karakterin `z`'si eşyanın ön kenarının önüne yazılır.
- Balon: `gfx3.js` dinamik balon (üst → yan aday konumlar, kuyruk kafanın kenarına, metin ortalı); bağlantı noktası kafa merkezi + ekrandaki kafa yarıçapı (`anchors[id].R`).
- Mekân titremesi: uzatmalı kabuk (`extL/extR`) komşu düzlemden geri/aşağı itilir; kamera bir bölgeye yerleşince komşu bölge gizlenir.
- Müzik: `stories/<ad>/audio/score.py` varsa `mix.py` şablon skor yerine onu kullanır (videoya özel beste, sessizlik kısması yok).
- Outro: `endLayout()` — ortada kanal dairesi, iki 16:9 boş alan (çerçeve kutunun İÇİNDE), ses sonrası ≥4 sn kuyruk.
- Balon bağlantısı (Aralık 2026 düzeltmesi): kafa merkezi `Toon.headC` (oturunca 115 birim aşağı iner) üzerinden alınır; yansıtmadan önce `cam.updateMatrixWorld()` çağrılır — aksi hâlde balon bir önceki karenin kamerasına göre konur ve kesme/kamera hareketinde kafadan kayar.
- Balon zamanlaması: konuşan karakter balon süresince kadrajda olmalı; kamera başka yere kesiyorsa balon kesmeden önce bitecek şekilde kısaltılır veya kesme ertelenir. Kadrajda olmayan karaktere balon verilmez.
- Yüzüstü çevrilen telefon: çerçeve kutusu ile gövde kutusunun arka yüzleri aynı düzlemde olmaz (çerçeve 2–4 mm içeride); arkada kamera modülü olur.

### 17.13 Telefon POV tutuşu (global, tüm videolar)
- POV telefon çekimlerinde eller telefonu ARKADAN kavrar: dört parmak telefonun arkasında kalır ve görünmez; yalnız iki başparmak soldan ve sağdan ekranın alt üçte birinde öne gelir.
- Avuçların dış kenarı telefonun yan kenarlarından hafifçe taşar (tutuş okunur); el/eldiven hiçbir zaman ekranın üstünü kapatmaz, ekrandaki metin ve düğmeler okunur kalır.
- Yazma animasyonunda yalnız başparmak hareket eder.
- Motor: `stage3.js` POV dalı — eldiven merkezi telefon düzleminin 3 cm arkasında, yan kenar ±0.067, alt 0.082; başparmak öne (z 0.047), içe yatık (−0.85 rad), 0.78 boy.

### 17.14 Beyin çizimi (global)
- Beyin gösterilen her sahnede beyin, düz pembe top/blob değil; gerçekçi anatomik beyin çizimi kullanılır: iki yarıküre ve orta yarık, belirgin girus/sulkus kıvrımları, alın–şakak–arka lob silüeti, beyincik ve beyin sapı, yumuşak hacim gölgesi ve parlaklık.
- Aktif bölge (ör. ön singulat korteks) gerçek konumunda, yumuşak ışıma ve dalga halkasıyla vurgulanır; etiket pill ile verilir.
