# Kaldığımız yer (devir notu)

> **DURUM (2026-12-01): PROJE ERTELENDİ.** Kullanıcı: "Bu oyun arkadaşla eğlencesine konuştuğumuz bir oyundu, erteliyorum; başka (satılacak) bir oyuna geçiyorum." Geri dönülünce buradan devam edilir.
>
> **Geri dönüşte ilk yapılacaklar:**
> 1. Doğal engelleri (göl/kaya/orman, `parcelFeature`) **kaldır** — kullanıcı: "göl falan yapmana gerek yok, alınamayan yerleri sonra ekleriz" (başlangıç göleti dahil). Testleri (`tests/parcels.test.js`) buna göre güncelle.
> 2. Sonra Sürüm 3c (karakter: fener bekçisi, canavarlar, savaş, sal ile gelen tüccar) → 3d (maden). Ayrıntılar aşağıda ve `docs/superpowers/specs/2026-11-29-surum-3-design.md`.
> 3. Dallar: `main` (temel), `surum-2`, `surum-3` (en güncel; 3a + 3b + düzeltmeler). surum-2/surum-3 henüz main'e aktarılmadı (kullanıcıya sorulacak).
> 4. Son önizleme: https://claude.ai/artifact/NsSeQ7KC7nmLAtF4a5AQ4o (Sürüm 3b + düzeltmeler: küçük hedef paneli, 1-9 ile eldeki eşya, tek karelik engeller).
> 5. Kullanıcıyla çalışma şekli: daha hızlı ilerle; küçük işlerde uzun plan yazma, doğrudan yap-test et-gönder. Görsel kararlarda önce örnek resim göster.

Yeni oturum: önce bunu, sonra `CLAUDE.md` ve tasarım belgesini oku. Kullanıcıyla Türkçe, sade konuş.

## Durum
- Dallar: `main` (temel), `surum-2` (Sürüm 2, bitti ve incelendi, **main'e henüz aktarılmadı**; kullanıcıya soruldu, cevap gelmedi), `surum-3` (surum-2'nin üstüne; şimdilik sadece indirilen içerik).
- Sürüm 2 önizleme linki (Artifact): https://claude.ai/artifact/Hpr1yGPViN6mD3pSNokZR3
- Testler: `npm test` (70 birim testi) ve `node e2e/<ad>.mjs` (smoke, night, panels, audio, save, review, firstminutes). Hepsi geçiyordu.
- Uygulama planı (Sürüm 2): `docs/superpowers/plans/2026-11-29-surum-2.md`.

## İndirilen hazır içerik (surum-3, `assets/`, hepsi CC0, bkz. `assets/CREDITS.md`)
- `assets/tiles/town|dungeon|farm/tile_XXXX.png`: Kenney Tiny Town / Tiny Dungeon / Tiny Farm, 16×16. Önemli numaralar:
  - Town: 0000-0002 çimen; 0012-0042 kumlu toprak (çimen kenarlı, kıyı için); 0003-0011, 0015-0016, 0027-0028 ağaçlar; 0005 çalı; 0029 mantar; 0044-0083 çit; 0083 tabela; 0115 kazma, 0119 ok, 0118 yay, 0129 orak.
  - Dungeon: 0084-0100 kahramanlar; 0108-0124 canavarlar (0108 yeşil balçık, 0109 tek göz, 0110 yengeç, 0111 büyücü, 0120 yarasa, 0121 hayalet, 0122 örümcek, 0123-0124 akrep/fare); 0089-0092 sandıklar; 0103-0107 kılıçlar; 0113-0116 ve 0125-0128 iksirler; 0117-0119 balta ve çekiç.
  - Farm: ekinler, 0120-0122 hayvanlar, 0072-0073 kuyu, 0086-0088 aletler.
- `assets/fx/*.png`: yatay şerit efektler (kare kare; 32 ya da 64 px): crescent_slash, hit_sparks, punch_flash, ground_dust, dust_ring, star_burst, healing_crosses, fairy_sparkles, small_pop, crystal_detonation.
- `assets/sfx/*.ogg`: chop, knifeSlice(2), drawKnife1, handleCoins(2), metalLatch, doorOpen_1, footstep00-01, cloth1, metalPot1, bookPlace1, click1, switch3.
- Bulunamayanlar: deniz/kıyı karosu ve seviye melodisi (kendimiz çizeceğiz / kodla yapacağız).

## Kullanıcının son geri bildirimi (Sürüm 2 hakkında)
1. "Çok basit." Kullanıcının açıklaması: meşale/yapı oyuncunun dibine kendiliğinden konuyor, yerini oyuncu seçmeli (bkz. 5). Üretim her yerde yapılabiliyor; ileri tarifler sadece **tezgâha yakınken**, eritme sadece **fırına yakınken** yapılabilmeli. (Brainstorming sürüyor.)
   Devamı (kullanıcı):
   - Canavarlar çok basit: farklı tarzda canavarlar lazım.
   - Kırılan kaynak (ağaç, taş vb.) **başka bir yerde** yeniden çıksın; hep aynı yere gitmek gerekmesin.
   - Ekim/tarım: istiyor ama biraz daha sonra.
   - Ekranın altı çok karışık. Sağ üstte "I" yazan bir envanter düğmesi olsun; envanter büyük olsun, zırh bölmeleri olsun.
   - Ara sıra gelen gezgin tüccar bir şeyler satsın.
   - "Her şey bu kadar sık olmasın": **kaynaklar (ağaç/taş) çok sık**, ada kalabalık görünüyor; seyrekleşsin.
   - Işıklandırmayı çok beğeniyor (korunacak).
   - "Adada alınamayan yerler olsun, daha hoş ve niş görüntü": **ikisi birden**. (a) Satın alınmamış topraklar soluk/gri görünsün, ne alınacağı önceden görülsün. (b) Ada içinde yürünemeyen doğal süs bölgeleri (kayalık, göl, uçurum, sık orman).
   - Kilitli topraklar için önerildi: denizin üstünde silik "hayalet kara" görünsün, satın alınınca denizden yükselsin (önceki kararla uyumlu). Kullanıcı "bence de" dedi (onaylandı).
   - Ekranda tuş açıklamaları olmasın (altta "K ..." gibi yazılar kalksın). ESC'ye basınca açılan bir menüde "Oynanış" sekmesi tüm tuşları ve anlatımı göstersin.
   - Karakter "kâğıt gibi" görünüyor: daha belirgin, daha hoş, kendine özgü bir karakter olmalı.
   - Bizim önerilerimiz **onaylandı**: kuşanılan zırh/silahın karakterde görünmesi; saldırısını önceden belli eden canavarlar + parlayan "seçkin" canavar; hasar sayıları ve oyuncuya doğru akan ganimet; mini harita.
   - **Sürüm 4 için onaylandı** (Sürüm 3'e girmeyecek): kızıl ay gecesi (birkaç gecede bir, önceden haber verilir, güçlü canavarlar + gece sonunda büyük canavar); kıyıdan balık tutma (olta, balık, nadiren şişede hazine); depo sandığı; koleksiyon defteri (canavar, eşya, balık).
   - **Sürüm 4 ve sonrası için ek fikirler** (kullanıcı kararıyla):
     - Hava durumu (yağmurda meşale kısa yanar, fırtınada kıyıya enkaz/sandık vurur, sis görüşü azaltır): **kesin**.
     - Kıyıya vuran olaylar (batık gemi enkazı, sal üstünde yardım isteyen biri, tuhaf yaratık): **evet**, "sürükleyicilik sağlar".
     - Evcil yol arkadaşı: **kararsız**, sonra tekrar konuşulacak.
     - Yemek pişirme (kısa süreli güç veren yemekler): **kesin**.
     - Ada görevleri (köylü/tüccar istekleri, nadir ödül): **evet**. Kullanıcı "kendi hedef panelimizi kaldırabiliriz" dedi; öneri: ilk dakikaların öğretici hedefleri, görevler gelene kadar kalsın (soruldu).
     - Adayı süsleme (çiçek, yol, çit, heykel): **kesin**.
     - Yeniden doğuş (sıfırlayıp kalıcı bonusla baştan başlama): **olabilir ama test edilmeli**, en sona.
   - Kapsam kararı: Sürüm 3 = kullanıcının istekleri + onaylanan 4 önerimiz (görünen ekipman, saldırısını belli eden/seçkin canavarlar, hasar sayıları + akan ganimet, mini harita) + önceki notlar (küçük toprak parçaları, geniş harita, tatmin edici vuruş, yerleştirme, Kenney çizimleri). Tarım ve yukarıdaki 4 fikir Sürüm 4.
   - Sıradaki adım: başka istek yoksa Sürüm 3 tasarımını belgeye yazıp onaya sun.
   - "Daha çok şey var, aklıma gelince söylerim."
2. Satın alınan toprak çok büyük: her alım ≈ şimdikinin 1/4'ü olsun; 4 küçük parça birleşip büyük bir kara oluştursun.
3. Harita daha geniş olsun.
4. Vuruş animasyonu daha tatmin edici olsun (efekt, geri savrulma, kısa donma, sarsıntı).
5. Eşya (yapı) yerleştirme geliştirilsin: hayalet önizleme ile oyuncu yerini seçsin.
6. Görseller indirilen Kenney çizimleriyle yenilenecek.

## Sürüm 3 durumu (son oturum)
- Tasarım yazıldı: `docs/superpowers/specs/2026-11-29-surum-3-design.md`. Teslim üç adım: 3a ekran+inşa, 3b dünya, 3c savaş+karakter.
- Kullanıcı kararları: yerleştirme **fare** ile; para birimi **Altın** (gök taşı nadir malzeme olarak kalır); tüccar alım-satım yapar; kazma kademesi madeni belirler (kristal demir kazma ister), balta hız (en üst kademe tek vuruş), kılıç hasar. Dünya 3b'de sıfırlanır, oyuncu ilerlemesi korunur (itiraz gelmedi).
- **3a bitti** (plan `docs/superpowers/plans/2026-11-29-surum-3a.md`): sade ekran, ESC menüsü (Oynanış/Ayarlar), I envanter (6 yuva, 40 hücre, tek tıkla kuşan, hücrede Sat), fareyle yerleştirme, tezgâh/fırın yakınlığı, giriş sahnesi (fener). Önizleme: https://claude.ai/artifact/NsSeQ7KC7nmLAtF4a5AQ4o . Testler: `npm test` (86) + `e2e/*.mjs` (intro, s3a dahil) hepsi geçti. Ertelenen küçükler: çanta doluyken çıkarma 40'ı aşabiliyor; giriş tekrar izlenince göz listesi birikiyor; 'Çanta dolu' uyarısı örtülebiliyor; fare hiç oynamadan T/E ile önizleme eski konumda.
- Sıradaki: kullanıcı 3a'yı denesin → 3b planı (dünya, altın, alet kademeleri).
- (eski not) Kullanıcı "bu oturumda sadece kaydedelim, kota sıfırlanınca bütün sürümleri çıkartırız" dedi. **Yeni oturumda:** tasarım onayını kısaca teyit et → writing-plans (3a) → uygula → link → 3b → 3c.

## Sıradaki adımlar (genel)
1. Kullanıcının "çok basit" açıklamasını dinle (brainstorming becerisi).
2. Tasarım belgesini güncelle (Sürüm 3), onay al.
3. writing-plans → executing-plans, TDD, sonunda bağımsız inceleme; oynanabilir link ver.
4. Kullanıcıya surum-2'yi (ve sonra surum-3'ü) main'e aktarma onayını yeniden sor; aktarılınca GitHub Pages: https://unalarda013-svg.github.io/Ada-oyunu/

## Ortamla ilgili notlar
- Bu ortamda paket indirip çalıştırmak (ör. esbuild) ve internetten inen programları çalıştırmak engellenebiliyor; Artifact önizlemesi için dosyalar scratchpad'e kopyalanıp `files` ile yayınlandı (sayfadaki doctype/html/head/body etiketleri çıkarılarak).
- Headless tarayıcıda oyun zamanı gerçek zamandan yavaş akıyor; tarayıcı testleri sabit beklemek yerine koşul bekliyor.
- Depo adı GitHub'da `unalarda013-svg/Ada-oyunu` (büyük A).

## Hikâye ve oyunun sonu (kullanıcı onayladı, sürümü sonra belirlenecek)
- Oyunun adı: şimdilik gerek yok.
- Başlangıç: "Deniz Fenerinin Son Bekçisi" + "Şişe mesajları" karışımı. Dünya sular altında; karakter son deniz fenerinin bekçisi. Bir gece fener söner, karanlıktan canavarlar çıkar; fener son ışığıyla denizden küçük bir toprak yükseltir (giriş sahnesi). Sonra kıyıya ara sıra şişe mesajları vurur, hikâye parça parça açılır ("Adayı büyüt, ışığı yak, bizi bekle"). Toprak yükseltme ve ışığın canavarları uzak tutması böylece hikâyeye bağlanır. Kıyıya vuran olaylarla (Sürüm 4) birleşir.
- Son: oyun bitmez; büyük bir zafer anı olur (ör. feneri yeniden yakmak), kutlama sahnesi, ardından oynamaya devam; isteyen "yeniden doğuş" ile baştan başlar.

## Telefondan fikir notları (2026-11-30)
- Karakter: kullanıcı önce görmek istiyor; çizim kodlanmadan önce görsel seçenekler gösterilecek (telefondan bakılabilir resim).
- Tüccar: **sal ile gelen biri**.
- Canavarlar: **uçan, zıplayan, bölünen** olsun; zorluk buna göre dengelenmeli (yeni türler kademeli gelsin, ilk geceler kolay).

## Kullanıcının örnek gösterdiği görseller (Island of Mine ekran görüntüleri, 2026-11-30)
Kullanıcı "bunun gibi düzenli bir oyun, biraz farklı ama düzenli" istiyor. Kopyalamıyoruz (CLAUDE.md); alınacak dersler:
- Karakter: iri, kalın dış çizgili, ~2 kafa boyu oranlı, net okunan, altında yumuşak gölge; elinde alet/fener.
- Çevre: doygun renkler, ağaç/kaya altında gölge, kum kıyıda çimen kenarı kabartılı, sığ su açık renk şerit, seyrek süs (çimen tutamı, çiçek, küçük taş), bol boş çimen.
- Arayüz: yazı yerine ikon; tek tip çerçeve ve düğme stili; köşelerde küçük tuş harfli düğmeler; can kalp ikonuyla; seviye çubuğu.
- Toprak satın alma: alınabilir yerler denizde açık renkli hayalet alan + üstünde fiyat ve para ikonu. Bizde parçalar düzensiz şekilli kalacak ve denizden yükselecek (kare blok yok, ana tasarım kararı).
- Kopyalanmayacak: karakterleri, binaları, kare parsel düzeni, arayüz düğmelerinin birebir görünüşü.
- Görsel seçimi (2026-11-30): ağaçlar **karışık** olsun (seçim tablosu: scratchpad'de gorsel-secim.png; ağaç 1-8, taş 1-3, süs 1-5). Taş ve süs seçimi henüz yapılmadı.
- Kullanıcı fikri: **takvim ve mevsimler** (mevsim değişsin). **Sürüm 4, hava durumuyla birlikte** (kullanıcı: "sen bilirsin"). İlkbahar: kaynak hızlı; yaz: uzun gün; sonbahar: turuncu ağaçlar, tüccar sık; kış: uzun gece, çok canavar, iyi ganimet, kar. Takvim gün göstergesinin yanında.

## Fener (hikâyenin kalbi) — kullanıcıyla kararlaştırıldı (2026-11-30)
- Fener **ayrı bir adanın ortasında**, sönük. Ana adadan görünür (3b'de uzakta görünsün), ama yürüyerek/parsel alarak ulaşılmaz.
- Oraya **tekne yapıp** gidilir (kullanıcı: "insanlar direkt fenere gider, etrafı açmaz"). Tekne tarifi yalnızca adayı büyüterek bulunan malzemeleri ister (bakır, demir, gök taşı), böylece genişleme zorunlu kalır.
- Fener **kat kat tamir edilir**; her kat malzeme ister (en üst kat gök taşı = fenerin ışığı) ve kalıcı güçlendirme verir (ışık alanı, geceleri güvenli bölge, şişe mesajları, ...). Son kat: fener yanar, zafer/kutlama sahnesi, oyun devam eder.
- Şişe mesajları fenerin geçmişini anlatır. Oyuncunun elindeki küçük fener "son ışığın kıvılcımı".
- Sürüm: 3b'de fener adası uzakta görünür; tekne, fener adası ve tamir Sürüm 4 (tekne/uzak adalar aşamasıyla birlikte).

## Maden (kullanıcı fikri, 2026-11-30)
- Yeryüzünde yalnız **taş ve odun**; bakır, demir, gök taşı **madende**. Maden girişinden merdivenle kat kat aşağı inilir; aşağı indikçe canavarlar zorlaşır. Amaç: "madene girip hem savaşma hem maden toplama hissi".
- Önerilerimiz (kullanıcıya sunuldu, cevap bekleniyor): maden hep karanlık (fener ışığı = görüş, meşale madende de dikilir); kademeli madenler (kat 1-4 bakır, 5-9 demir, 10+ gök taşı/kristal); merdiven taş kırarak bulunur; her 5 katta bir kalıcı iniş noktası (asansör/ip) ki baştan inilmesin; 10. katta büyük canavar; derin katlarda daha iyi sandık; yetersiz kazma derin madenleri kıramaz (alet kademesi kararıyla uyumlu).
- Taşlar: daha "maden gibi" görünsün (çatlak, damar, parıltı); ağaçlar karışık ve canlı (kullanıcı: "sen ayarla").
- **Karar: Maden = Sürüm 3'ün son adımı (3d)**, 3c'den sonra (kullanıcı: "sen hangisi dersen"). Önerilerimizin hepsi kabul. Maden gelene kadar bakır yeryüzünde kalır.

## Sürüm 4 ve sonrası için ek fikirler (2026-11-30, kullanıcı onayı)
- **Kaçan altın yaratık**: ara sıra parlayan küçük yaratık belirir, kaçar, birkaç sn sonra kaybolur; yakalanırsa çok altın/nadir eşya. **Evet.**
- **Yatak ve uyku**: yatakla geceyi atlama; uyursan gece ganimetini kaçırırsın. **Evet.**
- **Alet ustalığı**: kullandıkça balta/kazma/kılıç ustalığı artar (hız, fazladan düşme). **Evet.**
- **Hazine haritası** (şişeden çıkan X işaretli harita): kullanıcı "biraz saçma geldi, düşünülmesi gerek". **Şimdilik yok**, ileride farklı biçimde düşünülebilir.
- Kullanıcı 3a'yı denedi: "giriş animasyonu güzel olmuş". Girişteki karakter yeni karakterle (3c) güzelleşecek. Örnek karakter görseli: `docs/ornek-karakter-2.png` (iri kafa, kalın çizgi, kılıcı çapraz tutuyor, hafif gölgelendirme). 3b'ye geçildi.

## Sürüm 3b bitti (2026-12-01)
- Plan: `docs/superpowers/plans/2026-12-01-surum-3b.md`. Önizleme (aynı link, sürüm 2): https://claude.ai/artifact/NsSeQ7KC7nmLAtF4a5AQ4o
- Kare parseller (4x4, yuvarlak köşe), fiyatlı hayalet parseller, altın (başlangıç 15), göl/kaya/orman engelleri, uzakta sönük fener adası, karışık Kenney ağaçları, yeni taş/bakır çizimi, bakır için taş kazma, seyrek + başka yerde yeniden çıkan kaynaklar, alt ikon şeridi, mini harita, kayıt sürüm 3 (sürüm 2 kaydı: dünya sıfırlanır, ilerleme korunur).
- Testler: `npm test` (98) + bütün `e2e/*.mjs` (s3b dahil) geçti. Bağımsız inceleme: kritik yok; 1 önemli düzeltildi (öğretici metni).
- Ertelenen küçükler: yeniden çıkan kaynak ekranda belirebilir (5 kare); sürüm 2'deki gök taşı birikimi altına çevrilmiyor (kullanıcıya soruldu); istasyon yanındaki bakırda uyarı tekrarı; onaydan sonra uzaktan satın alma; yükselme sırasında yenilenirse parsel kaynaksız; GameScene'de küçük fazlalıklar.
- Sıradaki: kullanıcı 3b'yi denesin → 3c (karakter, canavarlar, savaş, tüccar).
