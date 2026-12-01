# Ada oyunu: Sürüm 3 tasarımı

Tarih: 2026-11-29 · Durum: kullanıcı onayladı · Ana belge: `2026-11-29-ada-oyunu-design.md` (oradaki kararlar geçerli)

## Neden

Kullanıcı Sürüm 2'yi oynadı ve "çok basit" buldu. Açıklaması şöyle:
- Yapılar ve meşale oyuncunun dibine kendiliğinden konuyor; yerini oyuncu seçmeli.
- Her şey her yerde üretilebiliyor; ileri üretimler tezgâha, eritme ise fırına yakınken yapılabilmeli.
- Canavarlar basit; farklı tarzda canavarlar lazım.
- Kaynaklar çok sık, ada kalabalık. Kırılan kaynak hep aynı yerde yeniden çıkıyor; başka bir yerde çıkmalı.
- Ekranın altı karışık. Tuş açıklamaları ekranda durmasın, ESC menüsünde "Oynanış" sekmesinde görünsün. Sağ üstte "I" yazan bir envanter düğmesi olsun; envanter büyük olsun ve zırh bölmeleri olsun.
- Ara sıra bir tüccar gelsin ve bir şeyler satsın.
- Karakter "kâğıt gibi" görünüyor; belirgin, hoş, kendine özgü bir karakter olmalı.
- Satın alınan toprak çok büyük; her parça yaklaşık şimdikinin dörtte biri olsun, küçük parçalar birleşip büyük karayı oluştursun. Harita daha geniş olsun.
- Vuruş daha tatmin edici olsun.
- Adada alınamayan yerler olsun: (a) henüz alınmamış topraklar önceden görünsün, (b) ada içinde yürünemeyen doğal bölgeler olsun.
- Işıklandırmayı çok beğeniyor; korunacak.

Bizim önerdiğimiz ve kullanıcının onayladığı ekler: kuşanılan eşyalar karakterin üstünde görünsün; canavarlar saldırmadan önce belli etsin, ara sıra parlayan seçkin canavar çıksın; hasar sayıları çıksın ve ganimet oyuncuya doğru aksın; mini harita olsun.

Başarı: Oyuncu adayı kendi kurduğunu hissetsin, savaş beceri istesin, ekran sade ve şık görünsün. Kullanıcının ölçütü: "oynadıkça oynayası geliyor".

## Yaklaşımlar ve seçim

- **Teslim:** (A) her şey tek sürümde, (B) üç küçük adımda, her adımın sonunda oynanabilir link. **B seçildi** *(kullanıcı)*. Gerekçe: erken geri bildirim alınır, kullanım sınırına takılınca iş yarıda kalmaz.
- **Hayalet topraklar:** Şu an toprak, oyuncunun durduğu kıyıda rastgele büyüyor; bu yöntemle önceden gösterilemez. Bunun yerine deniz oyun başında tohumla küçük parçalara bölünür. Tek mantıklı yol budur *(bizim kararımız, kullanıcıya söylendi)*.
- **Karakter:** Kenney karakterleri tek kare ve küçük; yürümüyor, üstlerine eşya giydirilemiyor. Karakteri kendimiz çiziyoruz (Kenney tarzıyla uyumlu). Canavarlar ve çevre için Kenney çizimleri kullanılıyor *(kullanıcı onayladı)*.

## Adım 3a: Ekran ve inşa

1. **Sade ekran.** Alttaki tuş şeridi (`#keys`), ses düğmesi ve ayrı öğretici kutusu kalkar. Ekranda yalnızca şunlar kalır:
   - sol üst: can, seviye/XP, küçük kaynak sayaçları
   - üst orta: gün/gece göstergesi
   - sağ üst: üzerinde "I" yazan envanter düğmesi (tıklanabilir)
   - sağda: hedef paneli
   - gerektiğinde: bağlama bağlı küçük bir istem ("E: toprak yükselt"), ilgili şeyin yakınında ya da ortada küçük olarak
2. **ESC menüsü** oyunu duraklatır ve sekmeleri vardır:
   - **Devam**
   - **Oynanış:** tüm tuşlar ve kısa "nasıl oynanır"
   - **Ayarlar:** ses açık/kapalı (M kısayolu da çalışmaya devam eder)
   - **Yeni oyun:** onay ister
3. **Hedef paneli ve öğretici birleşir** *(kullanıcı onayladı)*. İlk dakikalarda panel, sıradaki adımı ve gereken tuşu gösterir. Ayrı öğretici kutusu kalkar. Ada görevleri gelince (Sürüm 4+) panel kaldırılabilir.
4. **Büyük envanter (I).**
   - Sol tarafta karakter ve kuşanma yuvaları: Silah, Kask, Göğüslük, Çizme, 2 Tılsım. Eski "Zırh" yuvası Göğüslük olur.
   - Sağ tarafta kaynakları ve eşyaları gösteren ızgara (40 yuva), altında toplam güç bilgisi (hasar, zırh, can).
   - Eşyaya tıklayınca kuşanılır; kuşanılı eşyaya tıklayınca çıkarılır. Satma düğmesi korunur.
   - Çanta doluyken düşen eşya yerde kalır ve "Çanta dolu" uyarısı çıkar.
5. **Yerleştirme.**
   - Bir yapı üretilince (tezgâh, fırın) ya da T'ye basılınca (meşale) yarı saydam bir önizleme belirir.
   - Önizleme farenin bulunduğu kareye oturur; fare oyuncudan uzaktaysa oyuncunun 5 kare yakınına sınırlanır.
   - Koyulabilen yerde yeşilimsi, koyulamayan yerde (deniz, kaynak, başka yapı, oyuncunun üstü) kırmızı görünür.
   - Sol tık ya da E koyar; Esc ya da sağ tık vazgeçer. Vazgeçilen yapı kaybolmaz; envanterde "kurulacak" olarak kalır ve envanterden tekrar kurulabilir.
   - Birden fazla tezgâh ya da fırın kurulabilir.
6. **İstasyona yakınlık.**
   - Tarifler üç gruba ayrılır:
     - el işi, her yerde yapılır: meşale, tezgâh
     - tezgâh gerekir: aletler, fırın
     - fırın gerekir: külçe
   - "Yakın" demek, o türden kurulu bir yapıya en fazla 2,5 kare uzaklıkta olmak demektir.
   - Üretim menüsü (C) bütün tarifleri gösterir. Uzaktayken düğme kapalıdır ve "Tezgâha yaklaş" ya da "Fırına yaklaş" yazar. Hiç kurulmamışsa "Önce tezgâh kur" yazar.

7. **Giriş sahnesi** *(kullanıcı)*. Yalnızca yeni oyunda bir kez oynar ve her an atlanabilir (tuş ya da tık).
   - Sahne yaklaşık 20-30 saniye sürer: gece, deniz, yanan bir deniz feneri. Fener söner, karanlıkta kırmızı gözler belirir. Fener son ışığını denize yollar, küçük bir ada denizden yükselir ve karakter oraya sığınır.
   - Ekranda kısa yazılar çıkar, örnek: "Dünya sulara gömüldü. Geriye tek bir fener kaldı. Sen onun bekçisisin..."
   - ESC menüsünde "Girişi tekrar izle" seçeneği bulunur.
   - Şişe mesajları ve hikâyenin devamı Sürüm 4'e kalır (bkz. `docs/DEVAM.md`).

8. **Alt ikon şeridi** *(kullanıcı seçti, örnek `docs/alt-serit-ornek.png` B)*. Ekranın altında ortada yalnızca ikonlardan oluşan bir şerit: balta, kazma, kılıç (kuşanılı olan vurgulu), meşale, odun, taş; sayılar ikon köşesinde; hiç yazı yok. Sol üstteki kutu da zamanla ikonlaşır (can kalplerle vb.). Genel arayüz yönü: yazı yerine ikon, tek tip çerçeve (kullanıcının gösterdiği örnek görsellerden alınan ders; birebir kopya değil). 3a'dan sonra eklenecek (3b'nin başında).

## Adım 3b: Dünya

1. **Daha geniş harita** (yaklaşık 160×120 kare; şimdi 96×72).
2. **Toprak parçaları: kare parseller, yuvarlak köşeli kıyı** *(kullanıcı seçti, `docs/parsel-ornek.png` B; eski "düzensiz şekil" kararının yerine)*.
   - Deniz eşit kare parsellere bölünür. Her parsel **4×4 kare** (eski parçanın yaklaşık dörtte biri; bizim kararımız).
   - Başlangıç adası birkaç parselden oluşur ve herkes için aynıdır.
   - Komşu parseller kesintisiz birleşir; adanın dış köşeleri yuvarlatılır (kum kenarı + çimen), böylece ada kutu gibi değil doğal görünür.
3. **Satın alınabilir parseller.**
   - Karaya komşu parseller denizde açık renkli, yuvarlak köşeli kareler olarak görünür; üstünde **altın ikonu ve fiyat** yazar.
   - Oyuncu kıyıda böyle bir parsele bakarken E: onay sorulur, sonra parsel mevcut animasyonla (dalga, köpük, sarsıntı) denizden yükselir.
   - Fiyat parselin uzaklığına ve alım sayısına göre artar; artış yumuşak, toplam ilerleme hızı Sürüm 2'ye yakın.
4. **Girilemeyen doğal bölgeler.**
   - Bazı parçalarda küçük göl, kayalık, uçurum kenarı ya da sık orman olur. Bunların üstünde yürünemez, yalnızca görünüşü süsler.
   - Başlangıç adasında küçük bir göl ya da kaya öbeği bulunur.
   - Bu bölgeler adayı ikiye bölmez; her parçaya karadan yürünerek ulaşılabilir.
5. **Seyrek kaynaklar.**
   - Başlangıç adasında ve yeni parçalarda kaynak sayısı Sürüm 2'nin yaklaşık yarısıdır. Parça başına 1-3 kaynak düşer.
   - Ada ferah görünür; boş çimen alanları kalır.
6. **Başka yerde yeniden çıkma.**
   - Kırılan kaynak (ağaç, taş, bakır, kristal) yerinde kütük ya da moloz bırakır. Bu kalıntı bir süre sonra kaybolur.
   - Bir süre sonra aynı türden yeni bir kaynak, sahip olunan karada rastgele uygun bir yerde çıkar (oyuncunun görüş alanına yakın değil, eski yeri değil).
   - Toplam kaynak sayısı, sahip olunan kara büyüklüğüne bağlı bir üst sınırı geçmez.
7. **Kenney çizimleri.** Zemin (çimen, kumlu kıyı geçişleri), ağaçlar, çalılar, süs öğeleri ve çit için Kenney Tiny Town/Farm karoları kullanılır. Deniz ve kıyı köpüğü bizim çizimimizdir. Ölçek: 16 px karo, büyütülmüş, keskin piksel.
8. **Mini harita** envanter düğmesinin altında, sağ üstte durur. Karayı, hayalet parçaları, oyuncuyu ve (varsa) tüccarı gösterir.
9. **Para: Altın** *(kullanıcı)*. Gök taşı para olmaktan çıkar.
   - Altın kazanma: canavar kesmek (seçkin daha çok), sandık, tüccara satış (3c), görevler (Sürüm 4).
   - Toprak parçaları altınla alınır.
   - Gök taşı, kristal kayadan düşen nadir malzeme olarak kalır (ileride güçlü eşya yapımında kullanılır).
10. **Alet kademeleri anlamlı olur** *(kullanıcı)*:
   - **Kazma:** hem hız hem kademe. Her maden belli bir kazma ister: taş (tahta kazma), bakır (taş kazma), demir (bakır kazma), kristal/gök taşı (demir kazma; "bakır kazmayla kazılmasın, daha yüksek kazmayla kazılsın"). Yetersiz kazmayla vurunca "Daha iyi kazma gerekli" yazar. Bu yüzden 3b'de demir cevheri ve demir külçe eklenir, demir aletlerin kilidi açılır.
   - **Balta:** sadece hız; en üst kademe balta ağacı tek vuruşta keser.
   - **Kılıç:** hasar.
11. **Kayıt:** sürüm 3 kayıt biçimi. Sürüm 2 kaydı yeni dünya biçimine çevrilemez. Bu yüzden eski kayıt bulunursa "Yeni sürüm: dünya yeniden kuruldu" denir ve dünya sıfırlanır. Oyuncunun seviyesi, yetenekleri, aletleri ve eşyaları korunur *(bizim kararımız)*.

12. **Sonradan verilen kararlarla 3b'ye eklenenler / değişenler** (2026-12-01):
   - **Alt ikon şeridi** (yukarıdaki 3a/8) 3b'nin ilk işi.
   - **Fener adası** uzakta, denizde, sönük fenerle görünür; yürünemez, satın alınamaz (tekne Sürüm 4).
   - **Ağaçlar karışık** (Kenney ağaç türleri + bizim ağaç, gölgeli); **taşlar "maden gibi"** yeniden çizilir (çatlak, damar, parıltı).
   - **Zemin bizim çizimimiz kalır** (yuvarlak köşeler, kum-çimen kabartması, sığ su şeridi); Kenney karoları ağaç, çalı ve süs için *(bizim kararımız: Kenney zemin karoları farklı bir tarzda, kendi zeminimiz paletle tutarlı)*.
   - **Maden 3d'de geldiği için:** kristal (gök taşı) kayaları yeryüzünden kalkar; demir cevheri ve demir aletler 3d'de gelir. 3b'de kazma kademesi: taş = tahta kazma, bakır = taş kazma. Gök taşı yalnız nadir düşme olarak kalır *(bizim kararımız)*.
   - **Altın:** başlangıçta 15 altın; canavarlar çoğu zaman 1-3 altın, sandıklar daha çok altın düşürür; çantadan satış altın verir (3c'de tüccara taşınır). Gök taşı fiyatlı her şey altına geçer.

## Adım 3c: Savaş ve karakter

1. **Yeni karakter: Fener bekçisi** *(kullanıcı seçti; taslak `docs/karakter-fener-bekcisi.png`)*. Sarı yağmurluk ve başlık. **Bir elde her zaman fener. Diğer el: silah kuşanılınca o silah elde görünür; silah çıkarılınca el boş** (kullanıcı düzeltmesi). Karakter **daha gerçekçi/ayrıntılı** görünmeli; kullanıcı örnek fotoğraf gönderebilir (esinlenilir, başka oyunun karakteri kopyalanmaz). Oyuncunun etrafındaki ışık bu fenerden çıkar (ışık merkezi fenerin konumu, hafif titrer; ışık yarıçapını artıran yetenek ve eşyalar "fener daha parlak" olarak görünür). Kullanıcı: "oyuna bunu güzel ayarlamak lazım".
   - Belirgin silüet: saç ya da başlık, renkli kıyafet ve kolayca tanınan bir ayrıntı (atkı ya da çanta).
   - 4 yön; yürürken adım animasyonu, vururken kol savurma, hasar alınca kısa parlama.
   - **Görünen ekipman:** kask, göğüslük ve elde tutulan silah karakterin üstünde çizilir.
     - Kademeye göre görünüş değişir: tahta, taş, bakır, demir.
     - Nadirliğe göre hafif renkli bir parıltı olur.
2. **Farklı tarzda canavarlar.** En az 7 tür olacak, her biri farklı davranacak. Mevcut 4 tür kalır ama yeni görünüm alır. Öneri listesi (kesin liste uygulayıcıya kalır):
   - bölünen balçık: ölünce iki küçük balçık olur
   - atılan yarasa: uzaktan hızla dalar
   - kıyıdan çıkan yengeç: yan yürür, önden vurulunca az hasar alır
   - ışıkta görünen hayalet: engellerin içinden geçer
   - ağ atan örümcek: oyuncuyu yavaşlatır
3. **Saldırıyı belli etme.** Her yakın dövüş saldırısından önce 0,4-0,6 sn hazırlanma olur: kırmızı parlama ya da geri çekilme, ardından atılma. Uzaktan saldıranlarda atış öncesi parlama olur. Zamanında yuvarlanan oyuncu hasar almaz; yuvarlanma sırasında kısa bir dokunulmazlık vardır.
4. **Seçkin canavar.** 3. geceden sonra yaklaşık her 12 canavardan biri seçkin olur: parlak çerçeveli, daha büyük, yaklaşık 2,5 kat canlı. Ganimet şansı ve nadirliği yüksektir.
5. **Tatmin edici vuruş:**
   - kısa donma (50-70 ms)
   - geri savrulma
   - beyaz parlama
   - Kenney efektleri (hilal kesik, kıvılcım)
   - ölümlerde hafif ekran sarsıntısı
   - indirilen vuruş sesleri
6. **Hasar sayıları** vurulan şeyin üstünden yükselip kaybolur; kritik vuruşlar daha büyük görünür. **Ganimet akışı:** düşen kaynaklar ve eşyalar kısa bir süre sonra oyuncuya doğru süzülür.
7. **Gezgin tüccar.**
   - Yaklaşık 2-3 günde bir, gündüz kıyıya bir sandalla gelir ve akşam olunca gider. Geldiğinde bir uyarı çıkar; mini haritada da görünür.
   - Altınla rastgele 3-4 şey satar: eşya (çoğu nadir ya da destansı), nadir kaynak, meşale destesi.
   - **Alım da yapar** *(kullanıcı)*: eşya ve fazla kaynak satılabilir. Çantadaki "Sat" düğmesi bu adımda kalkar; satış sadece tüccara olur.

## Adım 3d: Maden *(kullanıcı fikri; ayrıntılar `docs/DEVAM.md` "Maden" bölümünde)*

- Yeryüzünde yalnız taş ve odun; bakır, demir, gök taşı madende. Maden girişinden merdivenle kat kat inilir, aşağıda canavarlar zorlaşır.
- Maden hep karanlık (fener ışığı = görüş; meşale dikilebilir). Kat 1-4 bakır, 5-9 demir, 10+ gök taşı/kristal; kazma kademesi gerekir.
- Merdiven taş kırarak bulunur; her 5 katta kalıcı iniş noktası; 10. katta büyük canavar; derinde daha iyi sandık.
- Ayrıntılı tasarım 3c bitince yapılır (kat üretimi, giriş yeri, sayılar).

## Hedef olmayanlar (Sürüm 3)

- Tarım, kızıl ay gecesi, balık tutma, depo sandığı, koleksiyon defteri, hava durumu, kıyıya vuran olaylar, yemek, ada görevleri, adayı süsleme, yeniden doğuş: Sürüm 4 ve sonrasına kaldı (bkz. `docs/DEVAM.md`).
- Yapıyı taşıma ya da yıkma.
- Telefon desteği.

## Başarısızlık sayılacak durumlar

- Ekranın yine kalabalık görünmesi.
- Oyuncunun ne yapacağını bilememesi (hedef paneli bunu karşılamalı).
- Işıklandırmanın bozulması ya da zayıflaması.
- Savaşın hâlâ "yan yana durup otomatik vuruşma" gibi hissettirmesi.
- Başka bir oyunun görünüşünü kopyalamak (Kenney CC0 çizimleri serbest, karakter bize ait).

## Kısıtlar

- Phaser 3, derleme adımı yok, düz JS modülleri. Kurallar ve veriler ayrı modüllerde ve `node --test` ile test edilir.
- Her adımda Playwright ile otomatik oynatma testi. Her adım sonunda Artifact önizleme linki verilir.
- Saldırı otomatik kalır (ana tasarım kararı). Beceri, yuvarlanma ve konumlanmadan gelir.

## Uygulayıcıya kalanlar

- Bütün sayılar: fiyatlar, süreler, canavar değerleri, yeniden çıkma süresi ve üst sınırı, tüccar fiyatları.
- Parçalara bölme yöntemi, kıyı çizimi ve karo seçimi.
- Canavar türlerinin kesin listesi ve çizimleri.
- Karakterin çizimi (kullanıcıya görsel olarak gösterilip onay alınır).
- Kod yapısı.
