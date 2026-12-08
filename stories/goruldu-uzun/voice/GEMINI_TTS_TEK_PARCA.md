# Gemini TTS — tek parça paket (<> etiketli)

**Stil talimatı** (AI Studio'da "Style instructions" kutusuna; API'de `speech_metadata.style`; 2.5 modellerinde metnin başına yaz):

```
Türkçe konuşan, sakin ve güvenilir bir belgesel anlatıcısı. Ses sıcak ve net, tempo ölçülü (acele yok), hafif meraklı ve zeki bir ton; sorularda hafif yükselen vurgu, 'alarm ağı' düzeltmesinde biraz fısıltıya yakın yumuşak anlatım, 'Bakın, mesele' cümlesinde yavaş ve kendinden emin. Abartılı tiyatro yok, yapay haber spikeri tonu yok.
```

**Metin** (tamamı tek istekte; bölümler `<long pause>` ile ayrılır, böylece Whisper zamanlarıyla bölümlere kesebilirim):

```
Görüldü yemek neden bu kadar acıtır?
Sabah otobüste önemli bir mesaj attın. İki dakika sonra ekranda iki mavi tik belirdi. Ama cevap yok; beş dakikada bir ekranı açıp duruyorsun. Üstelik bunu yaşayan tek kişi sen değilsin. Tüik’in iki bin yirmi altı verisine göre Türkiye’de internet kullananların yüzde doksanı Vatsap kullanıyor; yani milyonlarca insan her gün aynı küçük mavi işarete bakıp bekliyor. <sigh> O küçücük simge belirdiğinde göğsünün ortasına oturan sıkışma hissi nereden geliyor?
Tek bir sorunun peşine düşüyoruz: bir mesaj görüldü kalınca yaşadığımız acı gerçek mi, yoksa beynin yanlış alarmı mı?
Rakamlar bunun gündelik bir alışkanlık olduğunu söylüyor ama içimizde kopan fırtına hiç sıradan değil. Peki hiç tanımadığın insanlardan değil, sahte bir oyundan bile dışlansan aynı sızıyı hisseder misin?
<long pause>
Sahte bir bilgisayar oyunu bile canını yakabilir mi?
İki bin yılında psikolog Vilyıms, Çöng ve Çoy, altmış iki ülkeden bin dört yüz seksen altı kişiyle internette basit bir sanal top atma oyunu oynadı. Katılımcılar diğer iki oyuncuyu gerçek insan sanıyordu; oysa ikisi de bilgisayardı ve bir süre sonra topu katılımcıya atmayı kestiler. Sonuç çarpıcıydı: top ne kadar az geldiyse, dört temel ihtiyaç—aidiyet, kontrol, öz saygı ve anlamlı varoluş—o kadar sert düştü.
Yetmedi; iki bin dörtte Zadro ve ekibi katılımcılara dışlayanların sadece bilgisayar botu olduğunu açıkça söyledi. İnsanlar bile bile botlar tarafından dışlandığında bile aynı düşüş yaşandı. İki bin altıda van Beyst ve Vilyıms işi büyüttü: oyundan dışlanmak katılımcılara para bile kazandırdı; cebi dolanlar yine de sızladı.
Mantığın "oyun" dese bile, dışlanma anında dört temel ihtiyacın otomatik alarm verir. Peki bu alarm sadece bir his mi, yoksa beyin tarayıcısında da iz bırakıyor mu?
<long pause>
Sosyal medya beyinle ilgili neyi abartarak anlatıyor?
Popüler videolarda sıkça "görüldü yiyince beynin fiziksel acıyla birebir aynı bölgesi yanar" denir. Bu cümlenin kaynağı iki bin üçte Ayzenbörgır, Libırmın ve Vilyıms'ın yaptığı çalışma. On üç öğrenci beyin tarayıcısında sanal top oyunundan dışlandığında, dorsal anterior singulat korteks adlı bölge hareketlendi ve bu hareket, hissedilen sıkıntıyla güçlü biçimde örtüştü.
<short pause> Ama hikâyenin devamı çoğu videoda anlatılmaz. İki bin on üçte Yannetti ve ekibi, o bölgenin acıya özel olmadığını gösterdi: beklenmedik her tehdit karşısında öten bir alarm ağı. Aynı yıl Kaçoppo ve ekibi onlarca beyin çalışmasını birleştirdi ve sosyal reddedilmenin fiziksel ağrı ağını tutarlı biçimde yakmadığını buldu. İki bin on dörtte Vu ve ekibi de iki acının beyindeki ince örüntüsünün ayrıştığını kanıtladı.
Bunu şöyle düşün: yangın alarmı sadece yangında değil, tost yanınca da çalar. Bölge çalıyor diye ortada fiziksel yara olmak zorunda değil.
Yani beyin kırılan kemik devresini değil, alarm ağını çalıştırır. Madem bu bir alarm, görüldü atan kişi gerçekten bizi cezalandırıyor mu?
<long pause>
Sana görüldü atan kişi gerçekten güç oyunu mu oynuyor?
Açık ofiste masandasın; telefon titredi, mesaja baktın ama tam o saniye müdürün içeri girdi ve telefonu kilitledin. Karşı tarafsa ekranda sadece iki mavi tik gördü.
Hoyl ve ekibinin iki bin on yedi çalışması, okundu bilgisinin iki taraflı bir baskı kurduğunu gösterdi: alıcı düşünmek ya da uygun anı beklemek için cevabı ertelerken, gönderen o gecikmeyi reddedilme gibi okuyor. <laugh> Yani sen toplantıdayken, karşı taraf kafasında çoktan senaryoyu yazmış olabiliyor.
Peki asıl tetikleyici geçen süre mi? Luts ve Bütner’in iki bin yirmi beşte üç yüz otuz dokuz kişiyle yaptığı araştırma şunu kanıtladı: görmezden gelinmiş hissetmek, dakikaların uzunluğundan çok mesajın aciliyetine ve karşı tarafın alışılmış yanıt hızından sapmasına bağlı.
Çoğu görüldü anı kasıtlı bir ceza değil, bozulan hız beklentisinin yarattığı bir yorum hatasıdır. Peki aynı tuzağa her gün aile grubunda neden düşüyoruz?
<long pause>
Aile grubuna yazdığın soru havada kalınca neden batıyor?
<sigh> Pazar akşamı aile grubuna "Bu hafta toplanıyor muyuz?" diye yazıyorsun; beş kişi görüyor ama tek satır yok. Ya da uzun bir mesajının altına sadece noktasız kuru bir "tamam" düşüyor.
Yüz yüze sohbette ses tonu, kaş hareketi ve yarım bir gülümseme belirsizliği saniyede temizler. Oysa dijital ekranda bunların hiçbiri yoktur; elimizde yalnızca saat damgası ve iki mavi çizgi kalır. Kofud ve Larsen’in iki bin yirmi altıda yayımlanan beş yıllık çalışması, zaman damgalı görüldü bildirimlerinin duygusal dalgalanma yarattığını ve insanların bildirim önizlemeden okuma ya da okundu bilgisini kapatma gibi kaçınma yollarına sığındığını gösterdi. <short pause> Üstelik Vilyıms’ın iki bin yılındaki ikinci deneyinde görüldüğü gibi, dışlanma hissi kişiyi gruba yeniden tutunmak için aşırı uyumlu hale bile getirebilir.
Dijital sessizlik mimikleri sildiği için, boşluğu senin kaygı senaryon doldurur. Peki bu döngüyü kırmak için ne yapmalı, ne yapmamalıyız?
<long pause>
Peki mavi tik görünce paniğe kapılmamak için ne yapmalı?
İşte işin pratik tarafı; kimseyi suçlamadan, teşhis koymadan konuşalım.
Önce ne yapmamalı? Mesajı attıktan sonra sohbeti açıp son görülme saatini takip etmemeli, hızdaki her sapmayı otomatik olarak kasıtlı bir değersizleştirme diye etiketlememeliyiz. Yoğun bir anda cevabını yazamayacağımız mesajı açıp saatlerce havada bırakmak da bu belirsizliği büyütür.
Peki ne yapmalı? Gönderen taraftaysak ilk sıkışma anında kendimize şunu sormak işe yarar: bu aciliyet gerçekten ortada mı, yoksa alışkanlığım bozulduğu için zihnim mi büyütüyor? Alıcı taraftaysak da tek satırlık "Gördüm, akşam yazacağım" notu bütün senaryoyu baştan kapatır.
Belirsizliği yönetmek, başkasının niyetini tahmin etmeye çalışmaktan çok daha az enerji yakar. Şimdi başta sorduğumuz o büyük sorunun net cevabına gelelim.
<long pause>
Sonuç: Yaşadığımız sızı gerçek mi, yoksa yanlış alarm mı?
Başta tek bir soru sormuştuk: bir mesaj görüldü kalınca yaşadığımız acı gerçek mi, yoksa beynin yanlış alarmı mı?
Bakın, mesele tam olarak şu iki ucun kesişiminde duruyor: hissettiğin duygusal sızı son derece gerçek, çünkü beynin aidiyet ve kontrol tehlikesine karşı hâlâ eski alarm ağını ateşliyor. Ama o iki mavi tike bakıp "kesinlikle dışlandım" ya da "fiziksel darbe aldım" sonucunu çıkarmak, beynin modern bildirim hızı karşısında çaldığı bir yanlış alarm.
Yani yaşadığın duygu gerçek; ama o duygunun anlattığı felaket hikâyesi çoğu zaman kurgu. Bir dahaki sefere cevapsız bir mesajla baş başa kaldığında ekranı yenilemeden önce kendine şunu hatırlat: içeride alarm çalıyor olabilir, ama ortada yangın olmak zorunda değil.
Sinyal gerçektir, fakat dijital sessizliğe yüklediğimiz felaket anlamı çoğu zaman beynin yanlış alarmıdır.
```

Etiketler: `<short pause>`, `<long pause>`, `<sigh>`, `<laugh>` (Gemini 3.x TTS'in resmi setinden; Türkçede tutarlılığı garanti edilmedi, önce ch03'ü deneyin). Sayılar yazıyla, yabancı isimler fonetik.
Dosya adı: `voice_full.wav` → `stories/goruldu-uzun/voice/` içine koyun.
