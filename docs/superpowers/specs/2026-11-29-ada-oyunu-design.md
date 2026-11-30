# Ada oyunu: tasarım (isim sonra konacak)

Tarih: 2026-11-29 · Durum: kullanıcı onayı bekliyor · Önceki sürüm: "Gök Adaları" deneme sürümü (oynandı, beğenildi)

## Amaç ve neden

Kullanıcı insanları uzun süre içinde tutan, sürekli geliştireceğimiz uzun soluklu bir oyun istiyor.
Örnek aldığı tür "topla, üret, toprak aç, genişle" türü (Island of Mine, Forager, Nova Lands bu türde).
Sevdiği şey tek bir mekanik değil, hepsi. Hepsini bağlayan şey **ilerleme hissi**: "oynadıkça oynayası geliyor".
Deneme sürümü (toplama, sis açma, gece-gündüz, meşale ışığı, karanlıkta doğan canavarlar, düşen sandıklar) oynandı ve "fikir çok iyi, bunu ilerletelim" dendi.

## Hedefler

- Ana döngü: **topla → üret → güçlen → yeni toprak satın al → yeni kaynak, yeni tehlike, daha iyi ganimet**.
- **Ödüller canavarlardan rastgele düşer**, her canavardan değil. Sabit zamanlı ödül yok. Güçlü canavar = daha iyi ganimet şansı.
- **Gece-gündüz:** Gündüz toplama ve inşa; gece karanlıkta canavarlar doğar, tehlikeli ama ganimeti daha iyi.
- **Işık:** Meşale ve ışık kaynakları; canavarlar yalnızca karanlıkta doğar.
- **Yetenek ağacı:** Seviye atladıkça yetenek puanı; oyuncu puanları kendi seçtiği kalıcı güçlendirmelere harcar.
- Güzel, tutarlı, kendimize ait piksel sanat; ses ve müzik.
- İlerleme otomatik kaydedilir.

## Hedef olmayanlar (şimdilik)

- Telefon desteği (sonraki bir aşamada). Çok oyunculu, hesap, bulut kaydı, mağaza sürümü, reklam, gerçek para.

## Başarısızlık sayılacak durumlar

- İlerleme duvarı: yapacak anlamlı bir şey olmadan bekleme ya da uzun süre aynı hareketi tekrar.
- Oyuncunun sıradaki hedefi görememesi.
- Sıradan ya da "yapay zekâ yapmış" görünüm.
- Başka bir oyunun adını, karakterlerini, çizimlerini, haritasını ya da kendine özgü görünüşünü kopyalamak. Tür ve mekanikler serbest, kimlik bize ait.
- Kaydın kaybolması.

## Dünya

- **Deniz:** Oyuncu denizin ortasında küçük bir adada başlar. Etrafta gizli bir şey yoktur, sadece deniz vardır.
- **Toprak satın alma (kenardan büyüme):** Yeterli kaynağı olan oyuncu adanın kenarında bir yer seçer ve satın alır;
  o toprak parçası **denizden yükselerek oluşur** (dalga, köpük, sarsıntı). Fiyat her seferinde artar.
  Toprak parçaları düzensiz şekillidir (kare blok görünümü yok); ada organik bir kıyı çizgisiyle büyür.
  Yeni toprakta rastgele ama dengeli içerik çıkar: kaynaklar, nadir kaynak, sandık, rün sunağı, canavar yuvası.
- **Tekne ve uzak adalar (sonraki aşama):** İleride tekne üretilince denizdeki özel adalara gidilir: zindan adası, volkan adası vb.
- Başlangıç bölümü elle tasarlanır (herkes için aynı); sonraki toprakların içeriği kayda yazılan bir tohumla üretilir.

## Yaklaşım

Tarayıcıda **Phaser 3** + kendi piksel çizimlerimiz (kodda tanımlı) + **GitHub deposu ve GitHub Pages**.
Diğer seçenekler (Godot; tek sayfada kodla çizim) daha önce değerlendirilip elendi: burada test edilememesi ve görsel kalite nedeniyle.

## Kısıtlar

- Hazır çizim paketi sitelerine geliştirme ortamından ulaşılamıyor; tüm çizimler projede tanımlanır (ileride kullanıcı PNG getirebilir; çizimler tek yerden yüklenir).
- Phaser depoya konur (dış yüklemeye bağımlı olmasın).
- Derleme adımı yok (düz JS modülleri), böylece GitHub Pages'te doğrudan çalışır.
- Kayıt tarayıcı belleğinde (cihaza bağlı), sürümlü.
- Depoyu kullanıcı açmalı (bu ortam depo oluşturamıyor).

## Sonraki sürüm (Sürüm 2) kapsamı

Deneme sürümündeki her şey kalır, üstüne:

1. **Deniz dünyası ve toprak satın alma** (yukarıdaki gibi). Sis kaldırılır.
2. **Kayıt** (otomatik, sık) ve "Yeni oyun".
3. **Üretim ve aletler:** Tezgâh inşası; balta, kazma, kılıç; seviyeleri tahta → taş → bakır → daha nadir bir maden.
   Daha iyi alet = daha hızlı toplama / daha güçlü vuruş. Bakır için bakır damarı ve eritme (fırın) gerekir.
4. **Ekipman ganimeti:** Sandıklardan ve nadiren canavarlardan **nadirliği olan eşyalar**: silah, zırh, tılsım.
   Nadirlik: sıradan → nadir → destansı → efsanevi. Kuşanılan eşyalar karakteri güçlendirir. Tahta, demir ve altın sandık.
5. **Yetenek ağacı:** Toplama ve savaş tecrübe (XP) verir; seviye başına yetenek puanı. Dallar:
   - Şans: sandık düşme şansı, nadir eşya şansı, gök taşı bulma şansı
   - Toplama: toplama hızı, fazladan malzeme
   - Savaş: hasar, can, saldırı hızı, yuvarlanma bekleme süresi
   - Gezgin: yürüme hızı, ışık yarıçapı
   Bazı yetenekler önceki yeteneği gerektirir (gerçek bir ağaç).
6. **Savaşta oyuncu becerisi:** Saldırı otomatik kalır; **boşluk tuşuyla yuvarlanıp kaçma** eklenir.
7. **Canavar çeşitleri:** En az 3 tür (hızlı-zayıf, yavaş-güçlü, uzaktan saldıran). Gece ilerledikçe ve oyuncu güçlendikçe zorlaşır.
8. **Ses ve müzik:** Kodla üretilen ses efektleri (vuruş, toplama, sandık, seviye) ve gündüz/gece müziği; ses kapatma düğmesi.
9. **Hedef paneli:** Köşede sıradaki 1-3 hedef ("Tezgâh kur", "İlk sandığını aç"...), tamamlanınca küçük ödül.
10. **Öğretici:** Alttaki kalıcı tuş açıklaması kaldırılır; ilk dakikalarda kısa, adım adım bir öğretici.
11. Gün süresi gerçek oyun süresine çıkarılır (ör. 6-8 dk gündüz, 3-4 dk gece; ayarlanabilir).

## Sonraki aşamalar (her biri ayrı tasarlanır)

- **Rün sunakları:** Yeni topraklarda bulunan rünler yeni mekanikler açar (fırın, tarım...). Sürüm 2'ye sığmazsa Sürüm 3.
- **Tekne ve zindan adaları:** Zindanlar dalga dalga ilerler, son dalgada **boss**; zindanın rastgele yerlerinde sandıklar; içerisi karanlık.
- **Köy:** Gelen köylüler, evler, hizmetler (tüccar, demirci).
- **Telefon desteği.**

## Kararlaştırılanlar

- Tür: topla, üret, inşa et, toprak aç, savaş, köy; ilerleme hissi merkezde. *(Kullanıcı)*
- Ödüller canavarlardan rastgele; zamanlı ödül yok. *(Kullanıcı)*
- Gece-gündüz, gece rastgele canavarlar; meşale ve ışık; canavarlar sadece karanlıkta doğar. *(Kullanıcı)*
- Zindanlar dalga dalga, sonunda boss, rastgele sandıklar. *(Kullanıcı)*
- Seviye sistemi yerine yetenek ağacı (ör. sandık düşme şansı). *(Kullanıcı)*
- Dünya deniz; toprak satın alınınca denizden yükselir; önce kenardan büyüme, sonra tekneyle uzak adalar (seçenek C). *(Kullanıcı)*
- Şimdilik sadece bilgisayar. *(Kullanıcı)*
- Toprak parselleri kare (yuvarlak köşeli kıyıyla), denizde fiyatlı hayalet kareler olarak görünür; eski "düzensiz şekil" kararının yerine (2026-11-30). *(Kullanıcı)*
- Teknik yol, kayıt, ekipman nadirliği, yuvarlanma, canavar çeşitleri, ses, hedef paneli, öğretici. *(Bizim önerimiz; kullanıcı itiraz etmedi.)*

## Uygulayıcıya kalanlar

- Bütün sayılar (fiyatlar, XP eğrisi, düşme oranları, eşya güçleri, gün süreleri), yeteneklerin tam listesi ve ağaç yapısı.
- Çizimlerin detayı ve palet (tutarlı kalmak şartıyla), denizden yükselme animasyonu.
- Kod yapısı: oyun kuralları ve veriler (tarifler, eşyalar, yetenekler, düşme tabloları) ayrı dosyalarda ve birim testli.
- Her sürümde tarayıcıda otomatik oynatma testi (Playwright): açılıyor mu, hata var mı, ilk dakikaların ilerlemesi akıyor mu.
- Oyunun adı (kullanıcıyla birlikte).
