## Çelişki Notu
- **Kısa vs Uzun Süre ve Loop (`SKILL.md` / `MASTER-KURALLAR.md §2, §3` ↔ `§13`):** 30–55 sn süre ve yarım cümleyle başa dönen loop kapanışı kuralları `format: "long"` için atlandı; yerine **§13** uyarınca **365 sn (6 dk 05 sn)**, **7 bölüm (47–61 sn)**, bölümler arası açık döngü ve sonda net cevap uygulandı.
- **Sahne Değişimi ve Whip Pan (`SKILL.md` / `§4.1` ↔ `§13`):** Her 3–4 sn'de mekân/açı değişimi ve sık whip pan yerine **§13** uyarınca **8–18 sn** sahne süresi, bölüm içi `glide + creep` ve yalnızca bölüm geçişlerinde `whip` kullanıldı.
- **Ses Hızı, Duraklama ve Etiket Sayısı (`§5` ↔ `§13` & görev kısıtı):** ×1.2–1.3 hızlandırma, 0.22 sn duraklama ve 4–6 etiket kuralı yerine **2,4–2,8 kelime/sn** (`atempo ≤ ×1.1`), cümle sonu 0.5–0.8 sn / bölüm geçişi 1.0–1.5 sn duraklama ve toplam **12 adet** `eleven_v4` etiketi kullanıldı.
- **Altyazı Biçimi (`§7.2` ↔ `§13`):** Dikeyde en fazla 2 kelime yerine yatay `1920×1080` güvenli alanda **3–6 kelimelik** bloklar ve bölüm girişinde 3–4 sn başlık etiketi uygulandı.
- **Ses Kaynağı (`§14.3` ↔ görev kısıtı):** Uzun videoda `human/mixed` hedefi korunmakla birlikte görev gereği ElevenLabs `eleven_v4` etiketli TTS + altyazı için etiketsiz sürüm birlikte hazırlandı.

---

# `@bakinmesele` — Yatay Uzun Video Senaryo Paketi
**Konu:** Görüldü bırakma / sosyal dışlanma neden bu kadar acıtır?  
**Anlatı Türü (`narrative_type`):** `tek_soru_net_cevap`  
**Anlatıcı:** Takım elbiseli yumurta maskot (`maskot-on-seffaf.png`)  
**Ana Soru:** *Bir mesaj görüldü kalınca yaşadığımız acı gerçek mi, yoksa beynin yanlış alarmı mı?*

---

## 1) Genel Hook Alternatifleri (Bölüm 1 Açılışı)

1. **Önerilen (9 kelime):** `Görüldü yemek gerçekten can yakar mı, yoksa kandırılıyor muyuz?`
   - *Neden önerildi:* Doğrudan ana sorunun iki kutbunu ilk nefeste kuruyor, bağlam cümlesi olmadan gerilim yaratıyor.
2. **Alternatif 2 (9 kelime):** `Cevapsız kalan bir mesaj seni neden bu kadar sarsar?`
3. **Alternatif 3 (8 kelime):** `İki mavi tik neden fiziksel acı gibi hissettirir?`

---

## 2) 7 Bölümlük Yapı, Süre ve Kelime Hesabı

*Not: Konuşma hızı hesabı yalnızca seslendirilen Türkçe kelimeler (etiketler hariç) üzerinden yapılmıştır.*

| Bölüm | Zaman | Süre | Kelime | Hız (kelime/sn) | `set_id` | `palette_id` | `reel_ready` |
|---|---|---:|---:|---:|---|---|---|
| **1. Mavi Tikin Çarptığı An** | `00:00–00:47` | 47 sn | 121 | 2,57 | `loc_belediye_otobusu` | `pal_metro_sari` | `false` |
| **2. Üç Kişilik Oyunda Çıkan Fırtına** | `00:47–01:40` | 53 sn | 144 | 2,72 | `loc_psikoloji_laboratuvari` | `pal_laboratuvar_gok` | **`true`** |
| **3. Beyinde "Fiziksel Acı" Efsanesi** | `01:40–02:41` | 61 sn | 165 | 2,70 | `loc_hastane_bekleme` | `pal_hastane_ferah` | `false` |
| **4. Görüldü Atan Gerçekten Cezalandırıyor mu?** | `02:41–03:35` | 54 sn | 137 | 2,54 | `loc_acik_ofis` | `pal_ofis_petrol` | **`true`** |
| **5. Aile Grubu ve Kuru "Tamam" Etkisi** | `03:35–04:25` | 50 sn | 139 | 2,78 | `loc_ev_salonu` | `pal_aksam_leylak` | **`true`** |
| **6. Tuzağa Düşmemek İçin Ne Yapmalı?** | `04:25–05:12` | 47 sn | 114 | 2,43 | `loc_mahalle_kafesi` | `pal_kafe_krem` | `false` |
| **7. Gerçek Acı mı, Yanlış Alarm mı?** | `05:12–06:05` | 53 sn | 129 | 2,43 | `loc_vapur_guvertesi` | `pal_vapur_turkuaz` | `false` |
| **TOPLAM** | `00:00–06:05` | **365 sn** | **949** | **2,60** | 7 farklı mekân | 7 farklı palet | **3 Reels** |

### Bölümler Arası İskelet (Hook → Gelişme → Tek Cümlelik Sonuç → Merak Köprüsü)

- **Bölüm 1 (47 sn):**
  - **Hook (9 kelime):** *Görüldü yemek gerçekten can yakar mı, yoksa kandırılıyor muyuz?*
  - **Gelişme:** Sabah otobüste gönderilen mesaj, iki mavi tik ve ekranı yenileme dürtüsü; TÜİK 2026 verisiyle Türkiye'de internet kullananların %90,0'ının WhatsApp kullanması; ana sorunun kurulması.
  - **Tek cümlelik sonuç:** Rakamlar bunun gündelik bir alışkanlık olduğunu söylüyor ama içimizde kopan fırtına hiç sıradan değil.
  - **Merak köprüsü:** Peki hiç tanımadığın insanlardan değil, sahte bir oyundan bile dışlansan aynı sızıyı hisseder misin?
- **Bölüm 2 (53 sn — `reel_ready: true`):**
  - **Hook (8 kelime):** *Sahte bir bilgisayar oyunu bile canını yakabilir mi?*
  - **Gelişme:** Williams, Cheung ve Choi (2000) 62 ülkede 1.486 kişiyle sanal top oyunu (Cyberball) ve düşen 4 temel ihtiyaç; Zadro vd. (2004) bot olduğunu bilerek dışlanma; van Beest ve Williams (2006) dışlanmanın para kazandırdığı senaryo.
  - **Tek cümlelik sonuç:** Mantığın "oyun" dese bile, dışlanma anında dört temel ihtiyacın otomatik alarm verir.
  - **Merak köprüsü:** Peki bu alarm sadece bir his mi, yoksa beyin tarayıcısında da iz bırakıyor mu?
  - **`reel_hook` (8 kelime):** *Bir bilgisayar botu seni dışlasa bile üzülür müsün?*
  - **`reel_outro`:** *Beynin dışlanmayı mantıkla değil, saniyeler içinde refleksle karşılar.*
- **Bölüm 3 (61 sn):**
  - **Hook (7 kelime):** *Sosyal medya beyinle ilgili neyi abartarak anlatıyor?*
  - **Gelişme:** Popüler "fiziksel acıyla birebir aynı bölge yanar" anlatısının kökeni Eisenberger, Lieberman ve Williams (2003, N=13 fMRI, dACC); ardından gelen bilimsel düzeltme: Cacioppo vd. (2013) meta-analizi, Iannetti vd. (2013) belirginlik/alarm ağı (*salience network*), Woo vd. (2014) ince örüntü ayrımı ve DeWall (2010) parasetamol iddiasının Durso (2015) ile genel körelme, Hofman (2021) ile replikasyon başarısızlığına dönüşmesi.
  - **Tek cümlelik sonuç:** Yani beyin kırılan kemik devresini değil, alarm ağını çalıştırır.
  - **Merak köprüsü:** Madem bu bir alarm, görüldü atan kişi gerçekten bizi cezalandırıyor mu?
- **Bölüm 4 (54 sn — `reel_ready: true`):**
  - **Hook (9 kelime):** *Sana görüldü atan kişi gerçekten güç oyunu mu oynuyor?*
  - **Gelişme:** Açık ofiste toplantı bölünmesi örneği; Hoyle vd. (2017) iki yönlü okundu bilgisi baskısı; Lutz ve Büttner (2025, N=339) yanıt gecikmesi toleransı (mesajın aciliyeti + alışılmış hızdan sapma).
  - **Tek cümlelik sonuç:** Çoğu görüldü anı kasıtlı bir ceza değil, bozulan hız beklentisinin yarattığı bir yorum hatasıdır.
  - **Merak köprüsü:** Peki aynı tuzağa her gün aile grubunda neden düşüyoruz?
  - **`reel_hook` (7 kelime):** *Görüldü atan herkes seni bilerek mi cezalandırıyor?*
  - **`reel_outro`:** *Çoğu zaman niyet değil, alıştığın yanıt hızının bozulması acıtır.*
- **Bölüm 5 (50 sn — `reel_ready: true`):**
  - **Hook (8 kelime):** *Aile grubuna yazdığın soru havada kalınca neden batıyor?*
  - **Gelişme:** Aile grubunda cevapsız kalan kahvaltı sorusu ve noktasız kuru "tamam" mesajı; yüz yüze mimiklerin yokluğunda kalan saat damgası; Kofoed ve Larsen (2026) 5 yıllık çalışmasında duygusal dalgalanma ve kaçınma stratejileri; Williams (2000) 2. deneyde dışlanmanın aşırı uyumu artırması.
  - **Tek cümlelik sonuç:** Dijital sessizlik mimikleri sildiği için, boşluğu senin kaygı senaryon doldurur.
  - **Merak köprüsü:** Peki bu döngüyü kırmak için ne yapmalı, ne yapmamalıyız?
  - **`reel_hook` (7 kelime):** *Aile grubunda cevapsız kalmak neden garip hissettirir?*
  - **`reel_outro`:** *Zaman damgaları sessizliği büyütür ama niyeti okumaz.*
- **Bölüm 6 (47 sn — 10–15 sn Kanal Yorum/Sentez Katmanı Dahil):**
  - **Hook (9 kelime):** *Peki mavi tik görünce paniğe kapılmamak için ne yapmalı?*
  - **Gelişme + `[Sentez Katmanı: 04:41–04:55 / ~14 sn]`:** Teşhis ve suçlama dili olmadan pratik denge: son görülme saatini yenileyip hız sapmasını değersizlik diye etiketlememek, yoğun anda mesajı açıp saatlerce havada bırakmamak; gönderende "aciliyet gerçek mi?", alıcıda "Gördüm, akşam yazacağım" tek satırı.
  - **Tek cümlelik sonuç:** Belirsizliği yönetmek, başkasının niyetini tahmin etmeye çalışmaktan çok daha az enerji yakar.
  - **Merak köprüsü:** Şimdi başta sorduğumuz o büyük sorunun net cevabına gelelim.
- **Bölüm 7 (53 sn — Final Net Cevap):**
  - **Hook (9 kelime):** *Sonuç: Yaşadığımız sızı gerçek mi, yoksa yanlış alarm mı?*
  - **Gelişme (Net Cevap + Organik İmza):** Ana soruya dönüş; **"Bakın, mesele..."** (tüm videoda 1 kez) ile kesişim cevabı: hissedilen duygusal sızı **gerçek** (aidiyet/kontrol alarm ağı), ama mavi tiki kesin dışlanma ya da fiziksel darbe sanmak **yanlış alarm**.
  - **Tek cümlelik kapanış:** Sinyal gerçektir, fakat dijital sessizliğe yüklediğimiz felaket anlamı çoğu zaman beynin yanlış alarmıdır.

---

## 3) Seslendirme Metni (İki Sürüm)

### (a) ElevenLabs `eleven_v4` Etiketli Sürüm (Toplam 12 Etiket)

> **Kullanılan etiketler (12/14):** `[curious]` ×2, `[sighs]` ×2, `[amazed]` ×1, `[sarcastic]` ×1, `[whispers]` ×1, `[pause]` ×2, `[laughs]` ×1, `[warm]` ×1, `[slowly]` ×1.

**Bölüm 1**
[curious] Görüldü yemek gerçekten can yakar mı, yoksa kandırılıyor muyuz?
Sabah otobüste önemli bir mesaj attın. İki dakika sonra ekranda iki mavi tik belirdi. Ama cevap yok; beş dakikada bir ekranı açıp duruyorsun. Üstelik bunu yaşayan tek kişi sen değilsin. TÜİK’in iki bin yirmi altı verisine göre Türkiye’de internet kullananların yüzde doksanı WhatsApp kullanıyor; yani milyonlarca insan her gün aynı küçük mavi işarete bakıp bekliyor. [sighs] O küçücük simge belirdiğinde göğsünün ortasına oturan sıkışma hissi nereden geliyor?
Tek bir sorunun peşine düşüyoruz: bir mesaj görüldü kalınca yaşadığımız acı gerçek mi, yoksa beynin yanlış alarmı mı?
Rakamlar bunun gündelik bir alışkanlık olduğunu söylüyor ama içimizde kopan fırtına hiç sıradan değil. Peki hiç tanımadığın insanlardan değil, sahte bir oyundan bile dışlansan aynı sızıyı hisseder misin?

**Bölüm 2**
Sahte bir bilgisayar oyunu bile canını yakabilir mi?
İki bin yılında psikolog Williams, Cheung ve Choi, altmış iki ülkeden bin dört yüz seksen altı kişiyle internette basit bir sanal top atma oyunu oynadı. Katılımcılar diğer iki oyuncuyu gerçek insan sanıyordu; oysa ikisi de bilgisayardı ve bir süre sonra topu katılımcıya atmayı kestiler. Sonuç çarpıcıydı: top ne kadar az geldiyse, dört temel ihtiyaç—aidiyet, kontrol, öz saygı ve anlamlı varoluş—o kadar sert düştü.
[amazed] Yetmedi; iki bin dörtte Zadro ve ekibi katılımcılara dışlayanların sadece bilgisayar botu olduğunu açıkça söyledi. İnsanlar bile bile botlar tarafından dışlandığında bile aynı düşüş yaşandı. [sarcastic] İki bin altıda van Beest ve Williams işi büyüttü: oyundan dışlanmak katılımcılara para bile kazandırdı; cebi dolanlar yine de sızladı.
Mantığın "oyun" dese bile, dışlanma anında dört temel ihtiyacın otomatik alarm verir. Peki bu alarm sadece bir his mi, yoksa beyin tarayıcısında da iz bırakıyor mu?

**Bölüm 3**
Sosyal medya beyinle ilgili neyi abartarak anlatıyor?
[whispers] Popüler videolarda sıkça "görüldü yiyince beynin fiziksel acıyla birebir aynı bölgesi yanar" denir. Bu cümlenin kaynağı iki bin üçte Eisenberger, Lieberman ve Williams’ın yaptığı çalışma. On üç öğrenci beyin tarayıcısında sanal top oyunundan dışlandığında, dorsal anterior singulat korteks adlı bölge hareketlendi ve bu hareket, hissedilen sıkıntıyla güçlü biçimde örtüştü.
[pause] Ama hikâyenin devamı çoğu videoda anlatılmaz. İki bin on üçte Cacioppo ve ekibi onlarca çalışmayı birleştirdi ve sosyal reddedilmenin fiziksel ağrı ağını tutarlı biçimde yakmadığını buldu. Aynı yıl Iannetti ve ekibi o bölgenin acıya özel olmadığını, beklenmedik her tehditte öten bir belirginlik ve alarm ağı olduğunu gösterdi. İki bin on dörtte Woo ve ekibi ise iki acının ince beyin örüntüsünde ayrıştığını kanıtladı. Hatta DeWall’un iki bin onda parasetamol için bildirdiği etki bile, Durso iki bin on beşte genel körelme olarak açıklandı ve Hofman’ın iki bin yirmi bir replikasyonunda tutmadı.
Yani beyin kırılan kemik devresini değil, alarm ağını çalıştırır. Madem bu bir alarm, görüldü atan kişi gerçekten bizi cezalandırıyor mu?

**Bölüm 4**
Sana görüldü atan kişi gerçekten güç oyunu mu oynuyor?
Açık ofiste masandasın; telefon titredi, mesaja baktın ama tam o saniye müdürün içeri girdi ve telefonu kilitledin. Karşı tarafsa ekranda sadece iki mavi tik gördü.
Hoyle ve ekibinin iki bin on yedi çalışması, okundu bilgisinin iki taraflı bir baskı kurduğunu gösterdi: alıcı düşünmek ya da uygun anı beklemek için cevabı ertelerken, gönderen o gecikmeyi reddedilme gibi okuyor. [laughs] Yani sen toplantıdayken, karşı taraf kafasında çoktan senaryoyu yazmış olabiliyor.
[curious] Peki asıl tetikleyici geçen süre mi? Lutz ve Büttner’in iki bin yirmi beşte üç yüz otuz dokuz kişiyle yaptığı araştırma şunu kanıtladı: görmezden gelinmiş hissetmek, dakikaların uzunluğundan çok mesajın aciliyetine ve karşı tarafın alışılmış yanıt hızından sapmasına bağlı.
Çoğu görüldü anı kasıtlı bir ceza değil, bozulan hız beklentisinin yarattığı bir yorum hatasıdır. Peki aynı tuzağa her gün aile grubunda neden düşüyoruz?

**Bölüm 5**
Aile grubuna yazdığın soru havada kalınca neden batıyor?
[sighs] Pazar akşamı aile grubuna "Bu hafta toplanıyor muyuz?" diye yazıyorsun; beş kişi görüyor ama tek satır yok. Ya da uzun bir mesajının altına sadece noktasız kuru bir "tamam" düşüyor.
Yüz yüze sohbette ses tonu, kaş hareketi ve yarım bir gülümseme belirsizliği saniyede temizler. Oysa dijital ekranda bunların hiçbiri yoktur; elimizde yalnızca saat damgası ve iki mavi çizgi kalır. Kofoed ve Larsen’in iki bin yirmi altıda yayımlanan beş yıllık çalışması, zaman damgalı görüldü bildirimlerinin duygusal dalgalanma yarattığını ve insanların bildirim önizlemeden okuma ya da okundu bilgisini kapatma gibi kaçınma yollarına sığındığını gösterdi. [pause] Üstelik Williams’ın iki bin yılındaki ikinci deneyinde görüldüğü gibi, dışlanma hissi kişiyi gruba yeniden tutunmak için aşırı uyumlu hale bile getirebilir.
Dijital sessizlik mimikleri sildiği için, boşluğu senin kaygı senaryon doldurur. Peki bu döngüyü kırmak için ne yapmalı, ne yapmamalıyız?

**Bölüm 6**
Peki mavi tik görünce paniğe kapılmamak için ne yapmalı?
İşte işin pratik tarafı; kimseyi suçlamadan, teşhis koymadan konuşalım.
Önce ne yapmamalı? Mesajı attıktan sonra sohbeti açıp son görülme saatini takip etmemeli, hızdaki her sapmayı otomatik olarak kasıtlı bir değersizleştirme diye etiketlememeliyiz. Yoğun bir anda cevabını yazamayacağımız mesajı açıp saatlerce havada bırakmak da bu belirsizliği büyütür.
[warm] Peki ne yapmalı? Gönderen taraftaysak ilk sıkışma anında kendimize şunu sormak işe yarar: bu aciliyet gerçekten ortada mı, yoksa alışkanlığım bozulduğu için zihnim mi büyütüyor? Alıcı taraftaysak da tek satırlık "Gördüm, akşam yazacağım" notu bütün senaryoyu baştan kapatır.
Belirsizliği yönetmek, başkasının niyetini tahmin etmeye çalışmaktan çok daha az enerji yakar. Şimdi başta sorduğumuz o büyük sorunun net cevabına gelelim.

**Bölüm 7**
Sonuç: Yaşadığımız sızı gerçek mi, yoksa yanlış alarm mı?
Başta tek bir soru sormuştuk: bir mesaj görüldü kalınca yaşadığımız acı gerçek mi, yoksa beynin yanlış alarmı mı?
[slowly] Bakın, mesele tam olarak şu iki ucun kesişiminde duruyor: hissettiğin duygusal sızı son derece gerçek, çünkü beynin aidiyet ve kontrol tehlikesine karşı hâlâ eski alarm ağını ateşliyor. Ama o iki mavi tike bakıp "kesinlikle dışlandım" ya da "fiziksel darbe aldım" sonucunu çıkarmak, beynin modern bildirim hızı karşısında çaldığı bir yanlış alarm.
Yani yaşadığın duygu gerçek; ama o duygunun anlattığı felaket hikâyesi çoğu zaman kurgu. Bir dahaki sefere cevapsız bir mesajla baş başa kaldığında ekranı yenilemeden önce kendine şunu hatırlat: içeride alarm çalıyor olabilir, ama ortada yangın olmak zorunda değil.
Sinyal gerçektir, fakat dijital sessizliğe yüklediğimiz felaket anlamı çoğu zaman beynin yanlış alarmıdır.

---

### (b) Etiketsiz Altyazı Sürümü

**Bölüm 1 (`00:00–00:47`)**  
Görüldü yemek gerçekten can yakar mı, yoksa kandırılıyor muyuz? Sabah otobüste önemli bir mesaj attın. İki dakika sonra ekranda iki mavi tik belirdi. Ama cevap yok; beş dakikada bir ekranı açıp duruyorsun. Üstelik bunu yaşayan tek kişi sen değilsin. TÜİK’in 2026 verisine göre Türkiye’de internet kullananların %90,0'ı WhatsApp kullanıyor; yani milyonlarca insan her gün aynı küçük mavi işarete bakıp bekliyor. O küçücük simge belirdiğinde göğsünün ortasına oturan sıkışma hissi nereden geliyor? Tek bir sorunun peşine düşüyoruz: bir mesaj görüldü kalınca yaşadığımız acı gerçek mi, yoksa beynin yanlış alarmı mı? Rakamlar bunun gündelik bir alışkanlık olduğunu söylüyor ama içimizde kopan fırtına hiç sıradan değil. Peki hiç tanımadığın insanlardan değil, sahte bir oyundan bile dışlansan aynı sızıyı hisseder misin?

**Bölüm 2 (`00:47–01:40`)**  
Sahte bir bilgisayar oyunu bile canını yakabilir mi? 2000 yılında psikolog Williams, Cheung ve Choi, 62 ülkeden 1.486 kişiyle internette basit bir sanal top atma oyunu oynadı. Katılımcılar diğer iki oyuncuyu gerçek insan sanıyordu; oysa ikisi de bilgisayardı ve bir süre sonra topu katılımcıya atmayı kestiler. Sonuç çarpıcıydı: top ne kadar az geldiyse, dört temel ihtiyaç—aidiyet, kontrol, öz saygı ve anlamlı varoluş—o kadar sert düştü. Yetmedi; 2004'te Zadro ve ekibi katılımcılara dışlayanların sadece bilgisayar botu olduğunu açıkça söyledi. İnsanlar bile bile botlar tarafından dışlandığında bile aynı düşüş yaşandı. 2006'da van Beest ve Williams işi büyüttü: oyundan dışlanmak katılımcılara para bile kazandırdı; cebi dolanlar yine de sızladı. Mantığın "oyun" dese bile, dışlanma anında dört temel ihtiyacın otomatik alarm verir. Peki bu alarm sadece bir his mi, yoksa beyin tarayıcısında da iz bırakıyor mu?

**Bölüm 3 (`01:40–02:41`)**  
Sosyal medya beyinle ilgili neyi abartarak anlatıyor? Popüler videolarda sıkça "görüldü yiyince beynin fiziksel acıyla birebir aynı bölgesi yanar" denir. Bu cümlenin kaynağı 2003'te Eisenberger, Lieberman ve Williams’ın yaptığı çalışma. 13 öğrenci beyin tarayıcısında sanal top oyunundan dışlandığında, dorsal anterior singulat korteks adlı bölge hareketlendi ve bu hareket, hissedilen sıkıntıyla güçlü biçimde örtüştü. Ama hikâyenin devamı çoğu videoda anlatılmaz. 2013'te Cacioppo ve ekibi onlarca çalışmayı birleştirdi ve sosyal reddedilmenin fiziksel ağrı ağını tutarlı biçimde yakmadığını buldu. Aynı yıl Iannetti ve ekibi o bölgenin acıya özel olmadığını, beklenmedik her tehditte öten bir belirginlik ve alarm ağı olduğunu gösterdi. 2014'te Woo ve ekibi ise iki acının ince beyin örüntüsünde ayrıştığını kanıtladı. Hatta DeWall’un 2010'da parasetamol için bildirdiği etki bile, Durso 2015'te genel körelme olarak açıklandı ve Hofman’ın 2021 replikasyonunda tutmadı. Yani beyin kırılan kemik devresini değil, alarm ağını çalıştırır. Madem bu bir alarm, görüldü atan kişi gerçekten bizi cezalandırıyor mu?

**Bölüm 4 (`02:41–03:35`)**  
Sana görüldü atan kişi gerçekten güç oyunu mu oynuyor? Açık ofiste masandasın; telefon titredi, mesaja baktın ama tam o saniye müdürün içeri girdi ve telefonu kilitledin. Karşı tarafsa ekranda sadece iki mavi tik gördü. Hoyle ve ekibinin 2017 çalışması, okundu bilgisinin iki taraflı bir baskı kurduğunu gösterdi: alıcı düşünmek ya da uygun anı beklemek için cevabı ertelerken, gönderen o gecikmeyi reddedilme gibi okuyor. Yani sen toplantıdayken, karşı taraf kafasında çoktan senaryoyu yazmış olabiliyor. Peki asıl tetikleyici geçen süre mi? Lutz ve Büttner’in 2025'te 339 kişiyle yaptığı araştırma şunu kanıtladı: görmezden gelinmiş hissetmek, dakikaların uzunluğundan çok mesajın aciliyetine ve karşı tarafın alışılmış yanıt hızından sapmasına bağlı. Çoğu görüldü anı kasıtlı bir ceza değil, bozulan hız beklentisinin yarattığı bir yorum hatasıdır. Peki aynı tuzağa her gün aile grubunda neden düşüyoruz?

**Bölüm 5 (`03:35–04:25`)**  
Aile grubuna yazdığın soru havada kalınca neden batıyor? Pazar akşamı aile grubuna "Bu hafta toplanıyor muyuz?" diye yazıyorsun; beş kişi görüyor ama tek satır yok. Ya da uzun bir mesajının altına sadece noktasız kuru bir "tamam" düşüyor. Yüz yüze sohbette ses tonu, kaş hareketi ve yarım bir gülümseme belirsizliği saniyede temizler. Oysa dijital ekranda bunların hiçbiri yoktur; elimizde yalnızca saat damgası ve iki mavi çizgi kalır. Kofoed ve Larsen’in 2026'da yayımlanan beş yıllık çalışması, zaman damgalı görüldü bildirimlerinin duygusal dalgalanma yarattığını ve insanların bildirim önizlemeden okuma ya da okundu bilgisini kapatma gibi kaçınma yollarına sığındığını gösterdi. Üstelik Williams’ın 2000 yılındaki ikinci deneyinde görüldüğü gibi, dışlanma hissi kişiyi gruba yeniden tutunmak için aşırı uyumlu hale bile getirebilir. Dijital sessizlik mimikleri sildiği için, boşluğu senin kaygı senaryon doldurur. Peki bu döngüyü kırmak için ne yapmalı, ne yapmamalıyız?

**Bölüm 6 (`04:25–05:12`)**  
Peki mavi tik görünce paniğe kapılmamak için ne yapmalı? İşte işin pratik tarafı; kimseyi suçlamadan, teşhis koymadan konuşalım. Önce ne yapmamalı? Mesajı attıktan sonra sohbeti açıp son görülme saatini takip etmemeli, hızdaki her sapmayı otomatik olarak kasıtlı bir değersizleştirme diye etiketlememeliyiz. Yoğun bir anda cevabını yazamayacağımız mesajı açıp saatlerce havada bırakmak da bu belirsizliği büyütür. Peki ne yapmalı? Gönderen taraftaysak ilk sıkışma anında kendimize şunu sormak işe yarar: bu aciliyet gerçekten ortada mı, yoksa alışkanlığım bozulduğu için zihnim mi büyütüyor? Alıcı taraftaysak da tek satırlık "Gördüm, akşam yazacağım" notu bütün senaryoyu baştan kapatır. Belirsizliği yönetmek, başkasının niyetini tahmin etmeye çalışmaktan çok daha az enerji yakar. Şimdi başta sorduğumuz o büyük sorunun net cevabına gelelim.

**Bölüm 7 (`05:12–06:05`)**  
Sonuç: Yaşadığımız sızı gerçek mi, yoksa yanlış alarm mı? Başta tek bir soru sormuştuk: bir mesaj görüldü kalınca yaşadığımız acı gerçek mi, yoksa beynin yanlış alarmı mı? Bakın, mesele tam olarak şu iki ucun kesişiminde duruyor: hissettiğin duygusal sızı son derece gerçek, çünkü beynin aidiyet ve kontrol tehlikesine karşı hâlâ eski alarm ağını ateşliyor. Ama o iki mavi tike bakıp "kesinlikle dışlandım" ya da "fiziksel darbe aldım" sonucunu çıkarmak, beynin modern bildirim hızı karşısında çaldığı bir yanlış alarm. Yani yaşadığın duygu gerçek; ama o duygunun anlattığı felaket hikâyesi çoğu zaman kurgu. Bir dahaki sefere cevapsız bir mesajla baş başa kaldığında ekranı yenilemeden önce kendine şunu hatırlat: içeride alarm çalıyor olabilir, ama ortada yangın olmak zorunda değil. Sinyal gerçektir, fakat dijital sessizliğe yüklediğimiz felaket anlamı çoğu zaman beynin yanlış alarmıdır.

### Zor Kelimeler İçin Fonetik Not (Seslendirme Rehberi)
| Metindeki İfade | Önerilen Türkçe Okunuş / Fonetik İpucu |
|---|---|
| `WhatsApp` | *Vatsap* |
| `TÜİK` | *Tü-ik* |
| `Williams, Cheung ve Choi` | *Vilyıms, Çöng ve Çoy* |
| `Zadro` | *Zadro* (düz okunur) |
| `van Beest` | *fan Beyst* (veya *van Beyst*) |
| `Eisenberger, Lieberman` | *Ayzınbergır, Libırmın* |
| `dorsal anterior singulat korteks` | *dorsal anteriyor singulat korteks* |
| `Cacioppo` | *Kaçyoppo* |
| `Iannetti` | *İyanetti* |
| `Woo` | *Vu* |
| `DeWall` | *Dıvol* |
| `Durso` | *Durso* |
| `Hofman` | *Hofman* |
| `Hoyle` | *Hoyl* |
| `Lutz ve Büttner` | *Luts ve Bütner* |
| `Kofoed ve Larsen` | *Kofud ve Larsen* |

---

## 4) Sahne Tablosu (Tüm Bölümler — Aydınlık Ortam, Maskot Anlatıcı, El/Kol Kilidi)

> **Genel Görsel Kurallar:** Kamera 1920×1080 yatayda hiç durmaz; bölüm içi yalnızca `glide + creep`, bölüm geçişlerinde (`00:47`, `01:40`, `02:41`, `03:35`, `04:25`, `05:12`) tam kapalı 360° odada siyah boşluksuz `whip pan + reverse whip-in`. Maskotun kolları kısa/orantılı, eller kameraya uzatılmaz (telefon/balonlar sahnede havada veya masada durur); oturan karakterler `seated: true` ile minderin 4–8 cm önünde oturur.

### Bölüm 1: Mavi Tikin Çarptığı An (`00:00–00:47`)
- **Mekân / Palet:** `loc_belediye_otobusu` / `pal_metro_sari` (`reel_ready: false`)
- **Bölüm Başlığı Etiketi:** `00:00–00:03.5` üst bantta *"1. MAVİ TİKİN ÇARPTIĞI AN"*

| Saniye aralığı | Ekranda ne var | Ses / Efekt | Altyazı notu | Kamera |
|---|---|---|---|---|
| `00:00–00:12` | Aydınlık otobüs içi. Yolcu yumurta karakterler `seated: true` oturuyor; ön planda takım elbiseli maskot koridorda elleri göğsünde kaşlarını kaldırıp soruyor. Havada dev 3B sohbet balonu iki mavi tike dönüyor. | İlk 0.5 sn: mesaj gönderim sesi + yumuşak piyano/marimba nabız başlar; konuşmada ducking. | Yatay safe zone (alt 1/3, %6 kenar), 3–5 kelimelik bloklar; `00:00–00:03.5` bölüm etiketi. | `glide` sağdan sola + hafif `creep` maskot göğüs planına. |
| `00:12–00:26` | Maskot yanındaki boş koltuğun üstündeki sanal ekrana işaret ediyor; `t=14.0` **`infographic_card`** (*TR WHATSAPP KULLANIMI: %90*) sağ üstten kayarak %90 barını dolduruyor. | `t=14.0` `chime_ping`; arkada otobüs hafif uğultusu + hafif tik-tak ritmi. | *"Türkiye'de internet kullananların %90,0'ı WhatsApp kullanıyor"* vurgulu bloklar. | Yavaş sağa `glide` + `subtle_push` (`t=14.0–17.5`). |
| `00:26–00:38` | Arka koltuktaki yolcunun yanında havada duran telefon 5 saniyede bir parlıyor (elde tutulmuyor), cevap yok; göğüs hizasında ince nabız halkası yayılıyor (zemin gölgesi sabit nötr). | `[sighs]` ile senkron maskot omuz bırakır; düşük nabız `boom`. | *"O sıkışma hissi nereden geliyor?"* blokları. | Yumuşak `creep` ileri, yolcu yüzünden maskota geçiş. |
| `00:38–00:47` | Maskot kameraya dönüyor; `t=35.0` **`mascot_direct_question`** (*GERÇEK ACI MI, YANLIŞ ALARM MI?*) sol alttan balonla açılır. Son 1 sn'de sonraki mekâna dönüş başlar. | `t=35.0` `spark_bell`; `00:46.5` bölüm geçişi `whoosh`. | İki seçenekli ana soru blokları net beyaz-altın kontrastta. | `mascot_push_in` (`t=35.0–38.2`), ardından `00:47` **whip pan** çıkış. |

### Bölüm 2: Üç Kişilik Oyunda Çıkan Fırtına (`00:47–01:40` — `reel_ready: true`)
- **Mekân / Palet:** `loc_psikoloji_laboratuvari` / `pal_laboratuvar_gok`
- **Bölüm Başlığı Etiketi:** `00:47–00:50.5` *"2. ÜÇ KİŞİLİK OYUNDA ÇIKAN FIRTINA"*

| Saniye aralığı | Ekranda ne var | Ses / Efekt | Altyazı notu | Kamera |
|---|---|---|---|---|
| `00:47–00:59` | Aydınlık psikoloji laboratuvarına oturma. Ortada üçgen dizilmiş 3 sanal figür top paslaşıyor; sağda maskot elleri yanında not panosuna bakıyor (el-obje teması yok, pano sehpa üstünde). | Reverse whip-in bitişi; top paslaşma `pop` efektleri; anlatım net önde. | `00:47–00:50.5` bölüm başlığı; 3–6 kelimelik bloklar. | **Reverse whip-in** → duraksamadan yavaş sol `glide`. |
| `00:59–01:15` | `t=14.0` (`01:01`) **`overhead_wide`**: kamera yükselip diğer iki oyuncunun aslında metalik kablolu bot figürü olduğunu ve topu hep birbirine attığını gösterir; 4 ihtiyaç barı (Aidiyet, Kontrol, Öz Saygı, Anlamlı Varoluş) düşer. | `t=14.0` `soft_whoosh`; barlar düşerken hafif alçalan tonlar. | *"1.486 katılımcı • 62 ülke"* üst etiket + 4 ihtiyaç isimleri senkron. | `elevate_wide` üst-geniş açı → yumuşak `creep` geri dönüş. |
| `01:15–01:29` | Maskot kaşlarını hayretle kaldırır (`[amazed]`): ekranın solunda dev "BOT" damgalı iki oyuncu görünür; yine de alttaki 4 ihtiyaç barı kırmızıya iner. | `[amazed]` mimikle eşzamanlı; damga `card_snap` sesi. | *"Dışlayanın bot olduğunu bilseler bile..."* kısa bloklar. | Yandan 3/4 açıya `glide` + hafif yakınlaşma. |
| `01:29–01:40` | `t=38.0` (`01:25`) **`timeline_scale`** (*2000: Sanal Top → 2004: Bot → 2006: Para Ödülü*). Altın paralar dışlanan karaktere yağarken yüzü hâlâ buruktur (`[sarcastic]`). | `t=38.0` `clock_tick`; para şıngırtısı + bölüm sonu `whoosh` (`01:39.5`). | Bölüm sonu tek cümle net; Reels kesimi için temiz bitiş. | `lateral_glide` sağa, `01:40` **whip pan** çıkış. |

### Bölüm 3: Beyinde "Fiziksel Acı" Efsanesi (`01:40–02:41`)
- **Mekân / Palet:** `loc_hastane_bekleme` / `pal_hastane_ferah` (`reel_ready: false`)
- **Bölüm Başlığı Etiketi:** `01:40–01:43.5` *"3. BEYİNDE FİZİKSEL ACI EFSANESİ"*

| Saniye aralığı | Ekranda ne var | Ses / Efekt | Altyazı notu | Kamera |
|---|---|---|---|---|
| `01:40–01:54` | Ferah, aydınlık klinik salonu; duvarda sade beyin illüstrasyon panosu. Maskot `[whispers]` anında elini hafifçe ağzına yaklaştırır (kameraya uzatmaz). Sosyal medya balonu "BİREBİR AYNI BÖLGE!" yazar. | Reverse whip-in; hafif fMRI ritmik darbe tonu. | `01:40–01:43.5` bölüm etiketi; *"Sosyal medya neyi abartıyor?"* | **Reverse whip-in** → maskot omuz planına `creep`. |
| `01:54–02:11` | Beyin modelinde dACC bölgesi kehribar ışıkla yanar; üstünde "Eisenberger 2003 (N=13)" kartı açılır. Ardından `t=15.0` (`01:55`) **`side_by_side_compare`** (*POPÜLER MİT: BİREBİR AYNI* vs *BİLİM: ALARM AĞI FARKLI*). | `[pause]` anında 0.7 sn nefes; `t=15.0` `card_snap` efekti. | Terim bloğu: *"dorsal anterior singulat korteks"* sade okunur blokta. | `center_hold` + yavaş `glide` beyin panosuna. |
| `02:11–02:29` | 3 boyutlu beyin kesitinde fiziksel acı noktaları (mavi) ve sosyal reddedilme noktaları (mercan) yakın ama ayrı düğümlere ayrışır; yanlarda "Cacioppo 2013", "Iannetti 2013", "Woo 2014" etiketleri açılır. | Hafif veri geçiş `rise` efekti; anlatım temposu net ve sakin. | *"Aynı ağrı değil, belirginlik ve alarm ağı"* blokları. | Yavaş yatay `glide` + derinlik `creep`. |
| `02:29–02:41` | `t=44.0` (`02:24`) **`silence_beat`** (*DİKKAT: TEHLİKE SİNYALİ*): müzik 1.4 sn kısılır. Ardından masada duran markasız beyaz ağrı kesici kutusu üstünde ince bir soru işareti söner (DeWall 2010 → Hofman 2021). | `t=44.0` `music_duck_silence`; `02:40.5` geçiş `whoosh`. | *"Replikasyonda tutmadı"* kısa cümle blokları. | `slow_pull` geri açılma → `02:41` **whip pan** çıkış. |

### Bölüm 4: Görüldü Atan Gerçekten Cezalandırıyor mu? (`02:41–03:35` — `reel_ready: true`)
- **Mekân / Palet:** `loc_acik_ofis` / `pal_ofis_petrol`
- **Bölüm Başlığı Etiketi:** `02:41–02:44.5` *"4. GÖRÜLDÜ ATAN CEZALANDIRIYOR MU?"*

| Saniye aralığı | Ekranda ne var | Ses / Efekt | Altyazı notu | Kamera |
|---|---|---|---|---|
| `02:41–02:55` | Aydınlık açık ofis. Çalışan karakter masada oturuyor (`seated: true`); masa üstündeki telefon titrer, bakar, tam o an müdür figürü kapıdan yürüyerek girer (pop-in yok), telefon masaya kapanır. | Reverse whip-in; masa telefonu titreşim `buzz` + klavye sesi. | `02:41–02:44.5` bölüm etiketi; 3–6 kelimelik bloklar. | **Reverse whip-in** → masa yönüne `glide`. |
| `02:55–03:11` | `t=15.0` (`02:56`) **`mini_diagram`** (*BEKLENTİ İHLALİ DÖNGÜSÜ:* `Normal Hız` → `Sapma` → `Dışlanma Algısı`). İki karakter arası ekran ikiye açılır: biri düşünüyor, diğeri mavi tike bakıp geriliyor. | `t=15.0` `pen_scratch`; `[laughs]` anında maskot kıkırdar ve kafa sallar. | *"Hoyle 2017: İki taraflı baskı"* blokları. | `center_hold` + diyagrama hafif `creep`. |
| `03:11–03:25` | `t=38.0` (`03:19`) **`overhead_wide`** (*339 KİŞİLİK HIZ TESTİ — LUTZ & BÜTTNER 2025*). Sahnede iki hız ibresi: "2 dk alışkanlık" ibresi birden "2 saat"e sapınca alarm ışığı yanıp söner. | `t=38.0` `soft_whoosh`; ibre sapmasında hafif `clock_tick`. | *"Alışılmış yanıt hızından sapma"* vurgulu altyazı. | `elevate_wide` üst açı → çalışan masasına dönüş. |
| `03:25–03:35` | Maskot öne gelip ellerini iki yana açarak sade bir el işareti yapar; masa üstündeki mavi tik simgesi soluklaşır. | Müzik hafif yükselir; `03:34.5` geçiş `whoosh`. | Tek cümlelik sonuç; Reels bitişi için temiz çerçeve. | `creep` ileri, `03:35` **whip pan** çıkış. |

### Bölüm 5: Aile Grubu ve Kuru "Tamam" Etkisi (`03:35–04:25` — `reel_ready: true`)
- **Mekân / Palet:** `loc_ev_salonu` / `pal_aksam_leylak`
- **Bölüm Başlığı Etiketi:** `03:35–03:38.5` *"5. AİLE GRUBU VE KURU TAMAM"*

| Saniye aralığı | Ekranda ne var | Ses / Efekt | Altyazı notu | Kamera |
|---|---|---|---|---|
| `03:35–03:48` | Akşamüstü aydınlık ev salonu. Maskot kanepenin yanında duruyor; havada büyük 3B aile grubu penceresi: *"Bu hafta toplanıyor muyuz?"* altında 5 küçük gördü ikonu, ardından noktasız kuru *"tamam"*. | Reverse whip-in; `[sighs]` ile eşzamanlı kuru tek `pop` mesaj sesi. | `03:35–03:38.5` bölüm etiketi; 3–6 kelimelik bloklar. | **Reverse whip-in** → kanepe ve sohbet kartına `glide`. |
| `03:48–04:03` | `t=14.0` (`03:49`) **`side_by_side_compare`** (*YÜZ YÜZE: TON VE MİMİK* vs *EKRAN: SAAT VE MAVİ TİK*). Solda gülen iki karakter, sağda sadece saat damgası ve iki mavi çizgi. | `t=14.0` `card_snap`; yumuşak piyano akorları. | *"Ses tonu yok, sadece saat damgası var"* blokları. | `center_hold` + yavaş yatay `glide`. |
| `04:03–04:16` | `t=36.0` (`04:11`) **`timeline_scale`** (*ZAMAN DAMGASI ETKİSİ:* `Okundu` → `Sessizlik` → `Kaçınma`). Kofoed & Larsen (2026) kartı açılır; karakter bildirim önizlemesini kapatır. | `t=36.0` `clock_tick`; `[pause]` ile 0.8 sn sessiz nefes. | *"5 yıllık çalışma • Kofoed & Larsen 2026"* blokları. | `lateral_glide` sola → karakter tepkisine `creep`. |
| `04:16–04:25` | Williams (2000) 2. deney görselleştirmesi: dışlanan küçük karakter gruba dönmek için fazla uzun, açıklamalı bir mesaj yazar. Maskot omuz silker. | Hafif gerilim azalır; `04:24.5` geçiş `whoosh`. | *"Boşluğu kaygı senaryon doldurur"* tek cümle sonuç. | Yavaş `creep`, `04:25` **whip pan** çıkış. |

### Bölüm 6: Tuzağa Düşmemek İçin Ne Yapmalı? (`04:25–05:12`)
- **Mekân / Palet:** `loc_mahalle_kafesi` / `pal_kafe_krem` (`reel_ready: false`)
- **Bölüm Başlığı Etiketi:** `04:25–04:28.5` *"6. TUZAĞA DÜŞMEMEK İÇİN NE YAPMALI?"*

| Saniye aralığı | Ekranda ne var | Ses / Efekt | Altyazı notu | Kamera |
|---|---|---|---|---|
| `04:25–04:38` | Gün ışığı alan sıcak mahalle kafesi. Maskot masanın önünde (masaya 10 cm mesafe, kesişme yok). Üstte "NE YAPMAMALI?" kırmızımsı-mercan başlık. | Reverse whip-in; sıcak akustik gitar/marimba ritmi. | `04:25–04:28.5` bölüm etiketi; *"Suçlamadan, teşhis koymadan"* blokları. | **Reverse whip-in** → sıcak kafe masasına `glide`. |
| `04:38–04:53` | **[14 sn Kanal Sentez Katmanı]:** `t=14.0` (`04:39`) **`mini_diagram`** (*SAĞLIKLI YANIT KURALI:* `Açtın` → `Kısa Not` → `Sıfır Kaygı`). "Son görülme" saatini yenileyen ikonun üstüne yumuşak çarpı animasyonu gelir; ardından `[warm]` ile *"Gördüm, akşam yazacağım"* yeşil balonu açılır. | `t=14.0` `pen_scratch`; `[warm]` yumuşak ton + olumlu `chime_ping`. | *"Bu aciliyet gerçekten ortada mı?"* ve *"Gördüm, akşam yazacağım"* blokları. | `center_hold` + maskota sıcak `creep`. |
| `04:53–05:04` | `t=34.0` (`04:59`) **`mascot_direct_question`** (*SEN HANGİ TARAFTASIN?*). Sağda gönderen, solda alıcı taraf ikonları dengelenir. | `t=34.0` `spark_bell`; tempo dengeli. | *"Niyeti tahmin etmekten daha az enerji yakar"* blokları. | `mascot_push_in` (`t=34.0–37.2`). |
| `05:04–05:12` | Maskot iki elini nazikçe birleştirip göğsünde tutar; arka planda kafe penceresinden gün ışığı parlar. | Final geçişi öncesi yükselen sıcak `rise`; `05:11.5` `whoosh`. | *"Büyük sorunun net cevabına gelelim"* köprü bloğu. | Yavaş geri `glide`, `05:12` **whip pan** çıkış. |

### Bölüm 7: Gerçek Acı mı, Yanlış Alarm mı? (`05:12–06:05`)
- **Mekân / Palet:** `loc_vapur_guvertesi` / `pal_vapur_turkuaz` (`reel_ready: false`)
- **Bölüm Başlığı Etiketi:** `05:12–05:15.5` *"7. GERÇEK ACI MI, YANLIŞ ALARM MI?"*

| Saniye aralığı | Ekranda ne var | Ses / Efekt | Altyazı notu | Kamera |
|---|---|---|---|---|
| `05:12–05:25` | Güneşli şehir vapuru güvertesi, arkada deniz ufku ve martılar. Maskot korkuluk yanında durur; havada ana soru iki parçaya bölünür. | Reverse whip-in; hafif martı ve ferah dalga ambiyansı. | `05:12–05:15.5` bölüm etiketi; ana soru tekrar bloğu. | **Reverse whip-in** → vapur güvertesinde yan `glide`. |
| `05:25–05:41` | `t=14.0` (`05:26`) **`silence_beat`** (*NET CEVAP*). Müzik 1.4 sn durulur; maskot `[slowly]` **"Bakın, mesele..."** derken göğsünden iki katmanlı bir grafik açılır: alt katmanda gerçek alarm sinyali, üst katmanda abartılı hikâye bulutu. | `t=14.0` `music_duck_silence`; ardından sıcak yaylı/piyano çözülmesi. | *"Hissettiğin sızı gerçek, felaket yorumu yanlış alarm"* blokları. | `slow_pull` → maskot yakın göğüs planına yumuşak `creep`. |
| `05:41–05:54` | `t=34.0` (`05:46`) **`side_by_side_compare`** (*HİSSEDİLEN SIZI: GERÇEK* vs *FELAKET YORUMU: YANLIŞ ALARM*). Yanlış alarm tarafındaki yangın ikonu söner, yerine sade bir bildirim zili kalır. | `t=34.0` `card_snap`; yumuşak `chime_ping`. | *"Alarm çalıyor olabilir, ortada yangın olmak zorunda değil"* blokları. | `center_hold` + sağdan sola ferah `glide`. |
| `05:54–06:05` | Maskot başını hafifçe onaylar gibi eğer; ekranda sade outro kapanış sorusu (≤12 kelime) belirir, vapur ufka doğru süzülür. (Loop yok, net final.) | Müzik doğal çözülme akoruyla 1.5 sn'de fade-out olur. | Kapanış sorusu ekran ortası-alt bantta net, loop etiketi yok. | Yavaş yukarı-geri `glide` + ufuk `creep` ile kapanış. |

---

## 5) `chapters.json` İçin Yapıştırılabilir JSON Bloğu

*Tüm zamanlar saniye cinsindendir; desen kırıcı türleri 7/7 çeşitlilikte, ardışık aynı türsüz ve video genelinde maksimum aralık **32,0 sn ≤ 35 sn** olacak biçimde doğrulanmıştır.*

```json
{
  "story": "goruldu-birakma",
  "konu": "Görüldü bırakma / sosyal dışlanma neden bu kadar acıtır?",
  "narrative_type": "tek_soru_net_cevap",
  "ana_soru": "Bir mesaj görüldü kalınca yaşadığımız acı gerçek mi, yoksa beynin yanlış alarmı mı?",
  "chapters": [
    {
      "id": "ch01",
      "title": "1. Mavi Tikin Çarptığı An",
      "start": 0.0,
      "end": 47.0,
      "set_id": "loc_belediye_otobusu",
      "palette_id": "pal_metro_sari",
      "reel_ready": false,
      "reel_hook": "",
      "reel_outro": "",
      "summary_line": "Rakamlar bunun gündelik bir alışkanlık olduğunu söylüyor ama içimizde kopan fırtına hiç sıradan değil.",
      "pattern_interrupts": [
        {
          "t": 14.0,
          "type": "infographic_card",
          "dur": 3.5,
          "label": "TR WHATSAPP KULLANIMI (TÜİK 2026)",
          "value": 90
        },
        {
          "t": 35.0,
          "type": "mascot_direct_question",
          "dur": 3.2,
          "label": "GERÇEK ACI MI, YANLIŞ ALARM MI?"
        }
      ]
    },
    {
      "id": "ch02",
      "title": "2. Üç Kişilik Oyunda Çıkan Fırtına",
      "start": 47.0,
      "end": 100.0,
      "set_id": "loc_psikoloji_laboratuvari",
      "palette_id": "pal_laboratuvar_gok",
      "reel_ready": true,
      "reel_hook": "Bir bilgisayar botu seni dışlasa bile üzülür müsün?",
      "reel_outro": "Beynin dışlanmayı mantıkla değil, saniyeler içinde refleksle karşılar.",
      "summary_line": "Mantığın oyun dese bile, dışlanma anında dört temel ihtiyacın otomatik alarm verir.",
      "pattern_interrupts": [
        {
          "t": 14.0,
          "type": "overhead_wide",
          "dur": 3.2,
          "label": "CYBERBALL DENEYİ • 62 ÜLKE"
        },
        {
          "t": 38.0,
          "type": "timeline_scale",
          "dur": 3.6,
          "label": "DIŞLANMA DENEYLERİ",
          "steps": ["2000: Sanal Top", "2004: Bot", "2006: Para Ödülü"]
        }
      ]
    },
    {
      "id": "ch03",
      "title": "3. Beyinde Fiziksel Acı Efsanesi",
      "start": 100.0,
      "end": 161.0,
      "set_id": "loc_hastane_bekleme",
      "palette_id": "pal_hastane_ferah",
      "reel_ready": false,
      "reel_hook": "",
      "reel_outro": "",
      "summary_line": "Beyin kırılan kemik devresini değil, alarm ağını çalıştırır.",
      "pattern_interrupts": [
        {
          "t": 15.0,
          "type": "side_by_side_compare",
          "dur": 3.8,
          "leftTitle": "POPÜLER MİT: BİREBİR AYNI",
          "rightTitle": "BİLİM: ALARM AĞI FARKLI"
        },
        {
          "t": 44.0,
          "type": "silence_beat",
          "dur": 1.4,
          "label": "DİKKAT: TEHLİKE SİNYALİ"
        }
      ]
    },
    {
      "id": "ch04",
      "title": "4. Görüldü Atan Cezalandırıyor mu?",
      "start": 161.0,
      "end": 215.0,
      "set_id": "loc_acik_ofis",
      "palette_id": "pal_ofis_petrol",
      "reel_ready": true,
      "reel_hook": "Görüldü atan herkes seni bilerek mi cezalandırıyor?",
      "reel_outro": "Çoğu zaman niyet değil, alıştığın yanıt hızının bozulması acıtır.",
      "summary_line": "Çoğu görüldü anı kasıtlı bir ceza değil, bozulan hız beklentisinin yarattığı bir yorum hatasıdır.",
      "pattern_interrupts": [
        {
          "t": 15.0,
          "type": "mini_diagram",
          "dur": 3.8,
          "label": "BEKLENTİ İHLALİ DÖNGÜSÜ",
          "nodes": ["Normal Hız", "Sapma", "Dışlanma Algısı"]
        },
        {
          "t": 38.0,
          "type": "overhead_wide",
          "dur": 3.2,
          "label": "339 KİŞİLİK HIZ TESTİ"
        }
      ]
    },
    {
      "id": "ch05",
      "title": "5. Aile Grubu ve Kuru Tamam",
      "start": 215.0,
      "end": 265.0,
      "set_id": "loc_ev_salonu",
      "palette_id": "pal_aksam_leylak",
      "reel_ready": true,
      "reel_hook": "Aile grubunda cevapsız kalmak neden garip hissettirir?",
      "reel_outro": "Zaman damgaları sessizliği büyütür ama niyeti okumaz.",
      "summary_line": "Dijital sessizlik mimikleri sildiği için, boşluğu senin kaygı senaryon doldurur.",
      "pattern_interrupts": [
        {
          "t": 14.0,
          "type": "side_by_side_compare",
          "dur": 3.8,
          "leftTitle": "YÜZ YÜZE: TON VE MİMİK",
          "rightTitle": "EKRAN: SAAT VE MAVİ TİK"
        },
        {
          "t": 36.0,
          "type": "timeline_scale",
          "dur": 3.6,
          "label": "ZAMAN DAMGASI ETKİSİ",
          "steps": ["Okundu", "Sessizlik", "Kaçınma"]
        }
      ]
    },
    {
      "id": "ch06",
      "title": "6. Tuzağa Düşmemek İçin Ne Yapmalı?",
      "start": 265.0,
      "end": 312.0,
      "set_id": "loc_mahalle_kafesi",
      "palette_id": "pal_kafe_krem",
      "reel_ready": false,
      "reel_hook": "",
      "reel_outro": "",
      "summary_line": "Belirsizliği yönetmek, başkasının niyetini tahmin etmeye çalışmaktan çok daha az enerji yakar.",
      "pattern_interrupts": [
        {
          "t": 14.0,
          "type": "mini_diagram",
          "dur": 3.8,
          "label": "SAĞLIKLI YANIT KURALI",
          "nodes": ["Açtın", "Kısa Not", "Sıfır Kaygı"]
        },
        {
          "t": 34.0,
          "type": "mascot_direct_question",
          "dur": 3.2,
          "label": "SEN HANGİ TARAFTASIN?"
        }
      ]
    },
    {
      "id": "ch07",
      "title": "7. Gerçek Acı mı, Yanlış Alarm mı?",
      "start": 312.0,
      "end": 365.0,
      "set_id": "loc_vapur_guvertesi",
      "palette_id": "pal_vapur_turkuaz",
      "reel_ready": false,
      "reel_hook": "",
      "reel_outro": "",
      "summary_line": "Sinyal gerçektir, fakat dijital sessizliğe yüklediğimiz felaket anlamı çoğu zaman beynin yanlış alarmıdır.",
      "pattern_interrupts": [
        {
          "t": 14.0,
          "type": "silence_beat",
          "dur": 1.4,
          "label": "NET CEVAP"
        },
        {
          "t": 34.0,
          "type": "side_by_side_compare",
          "dur": 3.8,
          "leftTitle": "HİSSEDİLEN SIZI: GERÇEK",
          "rightTitle": "FELAKET YORUMU: YANLIŞ ALARM"
        }
      ]
    }
  ]
}
```

---

## 6) Yayın ve Çıktı Paketi

- **Video Başlığı (81 karakter ≤ 100):**  
  `Görüldü Bırakmak Neden Bu Kadar Acıtır? | Beynin Gerçekliği mi, Yanlış Alarmı mı?`

- **YouTube Açıklaması (Kısa, SEO Uyumlu + Bilgilendirme Notu):**  
  Bir mesajın "görüldü" olarak kalması neden göğsümüzde gerçek bir sızı yaratır? "Beynin fiziksel acıyla birebir aynı yeri yanar" iddiası bilimsel olarak ne kadar doğru? Cyberball deneylerinden fMRI taramalarına, WhatsApp okundu bilgisinden aile grubu sessizliğine kadar sosyal dışlanmanın ardındaki gerçek beyin mekanizmasını inceliyoruz.

  *Not: Bu içerik yalnızca bilimsel bilgilendirme amaçlıdır; psikolojik tanı veya profesyonel tıbbi destek yerine geçmez.*

  **Bölümler:**  
  `00:00` Mavi Tikin Çarptığı An  
  `00:47` Üç Kişilik Oyunda Çıkan Fırtına (Cyberball)  
  `01:40` Beyinde "Fiziksel Acı" Efsanesi ve Gerçekler  
  `02:41` Görüldü Atan Gerçekten Cezalandırıyor mu?  
  `03:35` Aile Grubu ve Kuru "Tamam" Etkisi  
  `04:25` Tuzağa Düşmemek İçin Ne Yapmalı?  
  `05:12` Gerçek Acı mı, Yanlış Alarm mı?

  #psikoloji #görüldü #sosyaldışlanma #beyin #iletişim #bakinmesele

- **Kaynakça (Yalnızca Doğrulanmış Araştırmalar):**
  - Williams, K. D., Cheung, C. K. T., & Choi, W. (2000). *Cyberostracism* (N=1.486, 62 ülke). [https://doi.org/10.1037/0022-3514.79.5.748](https://doi.org/10.1037/0022-3514.79.5.748)
  - Zadro, L., Williams, K. D., & Richardson, R. (2004). Bilgisayar botu dışlanması. [https://doi.org/10.1016/j.jesp.2003.11.006](https://doi.org/10.1016/j.jesp.2003.11.006)
  - van Beest, I., & Williams, K. D. (2006). Maddi kazanç karşılığı dışlanma. [https://doi.org/10.1037/0022-3514.91.5.918](https://doi.org/10.1037/0022-3514.91.5.918)
  - Eisenberger, N. I., Lieberman, M. D., & Williams, K. D. (2003). *Does Rejection Hurt? An fMRI Study of Social Exclusion* (N=13). [https://doi.org/10.1126/science.1089134](https://doi.org/10.1126/science.1089134)
  - Cacioppo, S. vd. (2013). Sosyal reddedilme fMRI meta-analizi. [https://doi.org/10.1038/srep02027](https://doi.org/10.1038/srep02027)
  - Iannetti, G. D. vd. (2013). dACC/insula ve belirginlik (*salience*) ağı eleştirisi. [https://doi.org/10.1016/j.tics.2013.06.002](https://doi.org/10.1016/j.tics.2013.06.002)
  - Woo, C.-W. vd. (2014). MVPA ile fiziksel acı ve sosyal reddedilme ayrımı. [https://doi.org/10.1038/ncomms6380](https://doi.org/10.1038/ncomms6380)
  - DeWall, C. N. vd. (2010). *Acetaminophen Reduces Social Pain*. [https://doi.org/10.1177/0956797610374741](https://doi.org/10.1177/0956797610374741)
  - Durso, G. R. O. vd. (2015). Asetaminofenin genel duygusal değerlendirmeyi köreltmesi. [https://doi.org/10.1177/0956797615570366](https://doi.org/10.1177/0956797615570366)
  - Hofman, D. vd. (2021). Asetaminofen kardiyak/beyin replikasyon çalışması. [https://doi.org/10.1080/17470919.2021.1924260](https://doi.org/10.1080/17470919.2021.1924260)
  - Hoyle, R. vd. (2017, ACM CHI). Okundu bilgisi ve cevaplama baskısı / kaygısı. [https://doi.org/10.1145/3025453.3025925](https://doi.org/10.1145/3025453.3025925)
  - Lutz, S., & Büttner, C. M. (2025, N=339). Yanıt gecikmesi toleransı, aciliyet ve hızdan sapma. [https://doi.org/10.1016/j.chb.2025.108774](https://doi.org/10.1016/j.chb.2025.108774)
  - Kofoed, J., & Larsen, M. C. (2026). 5 yıllık "left on read" dijital etnografisi. [https://doi.org/10.5210/fm.v31i5.14520](https://doi.org/10.5210/fm.v31i5.14520)
  - TÜİK Hanehalkı Bilişim Teknolojileri Kullanım Araştırması (2026, 16–74 yaş %90,0 WhatsApp). [https://data.tuik.gov.tr](https://data.tuik.gov.tr)

- **Taraf Tutturucu Sabit Yorum Sorusu:**  
  `Görüldü kalınca seni daha çok ne geriyor: belirsizliğin kendisi mi, yoksa karşı tarafın bilerek sustuğu şüphesi mi?`

- **Outro Ekranında Gösterilecek Tek Satır Soru (11 kelime ≤ 12):**  
  `Görüldü kalınca seni belirsizlik mi, kasıt şüphesi mi daha çok geriyor?`

---

## 7) Kural Kontrol Listesi Öz-Denetimi (`§8` + `§13` + `§14.6`)

- [x] **Toplam süre ve hız (§13):** 365 sn (330–420 sn aralığında); hız her bölümde **2,43–2,78 kelime/sn** (toplam 2,60 kelime/sn, `2,4–2,8` hedefi içinde). İlk taslakta Bölüm 1 (2,25) ve Bölüm 6 (2,30) düşük çıktığı için süre ve kelime sayısı dengelenip yeniden doğrulandı.
- [x] **Bölüm mimarisi (§13):** 7 bölüm (47–61 sn, her biri 40–70 sn), tek ana soru, bölümler arası açık döngü, cevap son bölümde net, loop kapanışı yok.
- [x] **Hook ve bölüm hook'ları:** 3 genel hook (8–9 kelime) ve 7 bölüm hook'u (7–9 kelime) ≤9 kelime sınırında.
- [x] **Bilimsel doğruluk ve dürüstlük:** Yalnızca `tmp/gemini_goruldu_arastirma.md` içindeki doğrulanmış bilgiler kullanıldı (`doğrulanamadı` işaretli Smith & Williams 2004, Williams 2009 DOI ve Williams 2000 2. deney N sayısı dışarıda bırakıldı). Eisenberger 2003 abartısı Iannetti 2013 / Cacioppo 2013 / Woo 2014 ile düzeltildi; DeWall 2010 / Durso 2015 / Hofman 2021 dürüstçe aktarıldı; Hoyle 2017 & Lutz & Büttner 2025 ile "cezalandırma" miti çürütüldü; TÜİK 2026 (%90,0) 1 kez kullanıldı.
- [x] **Mekân, palet ve sahne ritmi (§13):** 7 farklı `set_id` ve 7 farklı `palette_id` (ardışık tekrar yok). Sahne süreleri **8–18 sn** (`8–20 sn` içinde); bölüm içi `glide + creep`, yalnızca bölüm geçişlerinde `whip`.
- [x] **Desen kırıcılar (§13):** 7/7 farklı tür, toplam 14 kırıcı, ilk kırıcı 14. sn'de, iki kırıcı arası en fazla **32,0 sn** (`≤ 35 sn`), son kırıcı–bitiş arası 19 sn (`≤ 35 sn`), ardışık aynı tür yok. (`infographic_card` yalnızca yüzdelik `%90` verisi için kullanıldı.)
- [x] **`reel_ready` bölümler:** 3 bölüm (`ch02`, `ch04`, `ch05`) `reel_ready: true`, süreleri 50–54 sn, her birinde ≤9 kelimelik `reel_hook` ve temiz `reel_outro`.
- [x] **Seslendirme ve altyazı (§5, §13):** `eleven_v4` toplam 12 etiket (10–14 aralığında), etiketsiz sürüm + fonetik not hazır; altyazı yatay güvenli alanda 3–6 kelimelik bloklar.
- [x] **Görsel güvenlik ve karakter kuralları (§4, §8):** Maskot anlatıcı sabit, tüm mekânlar aydınlık, oturan karakterlerde `seated: true`, telefon/pano gibi objelerde el/kol kilidi (havada veya masa üstünde, kameraya uzatma yok), marka/logo yok.
- [x] **Gerçek katman ve hassas alan (§14.2, §14.5):** Yıl + araştırmacı + bulgu doğal anlatımda, TR mikro-örnekleri (otobüs mavi tik, aile grubu, kuru "tamam"), 14 sn sentez katmanı ("ne yapmalı / ne yapmamalı"), `"Bakın, mesele..."` yalnızca 1 kez (Bölüm 7), teşhis/etiketleme/tıbbi tavsiye dili yok.
