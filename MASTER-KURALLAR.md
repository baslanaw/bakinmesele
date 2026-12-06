# MASTER KURALLAR: @bakinmesele Video Üretimi

## 0. ÖNCELİK KURALI
Bu dosya `kodlaciz/yumurta-stili` reposundaki kuralların ÜZERİNDEDİR.
- Bu dosya ile repo kuralları çelişirse **bu dosya geçerlidir**.
- Çelişen bir repo kuralı bulursan sessizce atlama; her üretimin başında "Çelişki Notu" başlığı altında kısaca bildir (hangi kural, neden atlandı).
- Çelişmeyen repo kuralları aynen geçerlidir. Bu dosya onları tamamlar.
- Videolar şimdilik **sadece Türkçe**dir (anlatım, altyazı, ekran yazıları).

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
- **Ses ve Yapay İçerik Şeffaflığı (Kural 8, 9 & F):** `voiceover_source` (`tts|human|mixed`) ve `human_voice_ratio` zorunludur; TTS için SSML/etiket prosodisi şarttır, `mix.py` insan sesi bölümlerini ducking ve seviye dengesiyle karıştırır; `altered_or_synthetic_content` açıkça işaretlenir.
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
   - En az bir bölümde insan sesi kaydı (`mixed` / `human`) önerilir (salt TTS ise uyarı verilir).
4. **Uzun Video Son Kontrol Listesi (§8 Eki):**
   - [ ] Toplam süre **240–480 sn** aralığında; `atempo ≤ ×1.1` ve duraklamalar korundu
   - [ ] Bölüm sayısı **6–8**, her bölüm **40–70 sn**; bölümler arası merak köprüsü kuruldu, cevap sonda
   - [ ] Sahne süresi **8–20 sn**; bölüm içi yalnızca glide + creep, whip yalnızca bölüm geçişlerinde
   - [ ] Ardışık bölümlerde mekân (`set_id`) ve renk paleti (`palette_id`) farklı
   - [ ] Desen kırıcı aralığı **≤ 35 sn**, ardışık aynı tür yok ve **≥ 4 farklı tür** kullanıldı
   - [ ] Yatay kadraj (`1920×1080`) güvenli alanda (alt üçte bir, %6 kenar boşluğu); altyazı 3–6 kelimelik bloklar halinde; bölüm başlığı 3–4 sn görünüyor
   - [ ] `chapters_youtube.txt` / açıklama bölüm zaman damgaları (`00:00 ...`) hazır



