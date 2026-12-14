# CubeSciFi3D

40 bölümlük, döndürülebilir 3B modeller ve NOVA 01 lazer atıcıları içeren tarayıcı oyunu. Masaüstü ve dokunmatik ekranları destekler.

## Oyna

Depoyu indirip kök dizindeki `index.html` dosyasını WebGL 2 destekleyen bir tarayıcıda aç. Oyun çevrimdışı çalışır. İlerleme ve hologram koleksiyonu tarayıcıda saklanır.

Ana menüde Play veya Continue ile kayıtlı bölümü aç. Galaxy Map üzerinden 40 bölümün her birine ulaşabilirsin. Altın renkli numara mevcut bölümü, yeşil onay işareti tamamlanan bölümleri gösterir. Ayarlardan Main Menu ile ana menüye döndüğünde aynı oturumda Continue ile hamlelerini kaybetmeden oynayabilirsin. Sayfayı yenilersen kayıtlı bölüm baştan başlar.

Ön sıradan bir atıcı seç, ardından modeli sürükleyerek aynı renkteki küpleri görünür hale getir. Bağlı atıcılar birlikte ön sıraya geldiğinde seçilebilir. Boş yuva sayısı bekleyen atıcı sayısını geçerse kalanlar otomatik yerleşir. Her bölümün modeli tamamlandığında hologram arşivine eklenir. Sol üstteki küp simgesine dokunarak arşivi açabilir ve modelleri döndürebilirsin.

Bölüm görsellerinin altındaki çubuk temizlenen küplerin oranını gösterir. Sayaç ilk atıcıyı yerleştirdiğinde veya vakum kullandığında başlar. Oyun duraklatıldığında süre ilerlemez. Her bölüm için en iyi oyun süren bu tarayıcıda saklanır ve Galaxy Map üzerinde BEST satırında görünür. Önceden tamamlanan bölümlerde süre kaydetmek için bölümü yeniden bitirebilirsin.

Kombo sayacı 5. isabette görünür. İki isabet arasında 1,2 saniye geçerse seri sona erer. Vakumun temizlediği küpler seriye eklenmez. Ana menünün sol üstündeki kupa simgesinden en iyi serini ve altı rozetin ilerlemesini görebilirsin. Rozetler 25 ve 100 isabetlik seriler ile 1, 5, 10 ve 20 farklı hologram için verilir.

## Galaksi haritası ve boss bölümleri

Galaxy Map içinde Solar System (Güneş Sistemi, 1–20) ve Neon Galaxy (Neon Galaksisi, 21–40) arasında geçiş yapabilirsin. Haritayı sürükleyerek bakış açısını değiştir. Bir modele dokunduğunda gemi o bölüme gider. Play ile başlat. Bölümler sırayla ilerler, 20. bölümden sonra 21. bölüm açılır. 40. bölümden sonra koleksiyon korunarak 1. bölüme dönülür.

| Bölüm | Boss | Evre sayısı |
| --- | --- | ---: |
| 10 | Rift Gate | 2 |
| 20 | Hypernova | 3 |
| 30 | Volt Queen | 4 |
| 40 | Eclipse Eye | 5 |

Boss her evre değişiminde hızlanır ve kalkanını açar. Kalkan açıkken yeni atışlar durur. Modeli sürükleyerek ya da yön tuşlarıyla döndürerek kalkanı erken kırabilirsin. Beklersen kalkan birkaç saniye sonra kendiliğinden kapanır.

İlk altı model tek katmanlıdır. Sonraki aşamalarda küp katmanlarının sayısı dörde kadar çıkar. Dönüş hızı ve özel küp yoğunluğu kademeli artar. Neon Galaksisi'nde gizli sıralar derinleşir, bağlı gruplar çoğalır ve birim başına kapasite azalır. Boss sonrasında kısa bir rahatlama bölümü gelir.

## Hangar

Ana menüde Hangar düğmesini seç. Kilitli tasarımlar dahil tüm modelleri sürükleyerek döndürebilirsin. Equip ile seçtiğin tasarım hem sıradaki hem de aktif atıcılara uygulanır. Seçimin bu tarayıcıda saklanır. Tasarımlar renk eşleşmesini, kapasiteyi ve özel yetenekleri değiştirmez.

| Atıcı tasarımı | Gereken farklı hologram |
| --- | ---: |
| Nova | 0 |
| Glide | 3 |
| Forge | 6 |
| Quartz | 12 |
| Solstice | 20 |

Önceden topladığın hologramlar da sayılır. Aynı bölümü tekrar tamamlamak koleksiyon sayısını artırmaz.

## Özel küpler ve atıcılar

| İlk bölüm | Özellik | Nasıl çalışır? |
| --- | --- | --- |
| 3 | Buz | İsabetten sonra 0,58 saniye içinde çözülür. Yanındaki küpü kırmak buzu hemen çözer. |
| 4 | Zırh | İlk isabet plakayı söker, ikinci isabet küpü temizler. İlgili renge ek kapasite verilir. |
| 5 | Patlama | Yakındaki aynı renkli normal küplerden en fazla üçünü de hedefler. |
| 7 | Prizma ◆ | Kendi renginin yanında başka aktif atıcıların renklerini de kullanır. Her isabet ilgili rengin kapasitesinden düşer. |
| 9 | Elektrik ϟ | Aynı renkteki en fazla iki ek normal küpe sıçrar. |
| 10 | Portal | Aynı renkli eşine isabet aktarabilir. Eşi henüz görünmese de çalışır. |

Ek hedeflerin her biri bir birim kapasite harcar. Yola çıkmış bir atışın hedefi başka bir atışa ayrılmaz.

## Geliştirme

Node.js 22.12 veya üzeri ve npm gerekir. Testler ve önizleme araçları için Google Chrome kurulu olmalıdır.

```sh
npm ci
npm run build
npm test
```

- `src/` oyun mantığını, 40 modelin geometrisini, arayüzü ve küçük görselleri içerir.
- `nova/` NOVA 01 modelinin kaynağını, GLB dosyasını ve 3B inceleme aracını içerir. `npm run nova` ile modeli ve önizlemeyi yeniden üret.
- `npm run thumbs` bölüm simgelerini model geometrisinden yeniden oluşturur.
- `tests/` otomatik yerleştirme, bölüm geçişleri ve dokunmatik kontrolleri sınar.

Kaynaklarda değişiklik yaptıktan sonra `npm run build` çalıştır ve güncel `index.html` dosyasını kaynaklarla birlikte kaydet.

Three.js lisansı [THREE-LICENSE.txt](THREE-LICENSE.txt) dosyasındadır.
