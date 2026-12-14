# CubeSciFi3D

20 bölümlük, döndürülebilir 3B modeller ve NOVA 01 lazer atıcıları içeren tarayıcı oyunu. Masaüstü ve dokunmatik ekranları destekler.

## Oyna

Depoyu indirip kök dizindeki `index.html` dosyasını WebGL 2 destekleyen bir tarayıcıda aç. Oyun çevrimdışı çalışır. İlerleme ve hologram koleksiyonu tarayıcıda saklanır.

Ana menüde Play veya Continue ile kayıtlı bölümü aç. Galaxy Map üzerinden 20 bölümün her birine ulaşabilirsin. Altın renkli numara mevcut bölümü, yeşil onay işareti tamamlanan bölümleri gösterir. Ayarlardan Main Menu ile ana menüye döndüğünde aynı oturumda Continue ile hamlelerini kaybetmeden oynayabilirsin. Sayfayı yenilersen kayıtlı bölüm baştan başlar.

Ön sıradan bir atıcı seç, ardından modeli sürükleyerek aynı renkteki küpleri görünür hale getir. Bağlı atıcılar birlikte ön sıraya geldiğinde seçilebilir. Boş yuva sayısı bekleyen atıcı sayısını geçerse kalanlar otomatik yerleşir. Her bölümün modeli tamamlandığında hologram arşivine eklenir. Sol üstteki küp simgesine dokunarak arşivi açabilir ve modelleri döndürebilirsin.

Bölüm görsellerinin altındaki çubuk temizlenen küplerin oranını gösterir. Sayaç ilk atıcıyı yerleştirdiğinde veya vakum kullandığında başlar. Oyun duraklatıldığında süre ilerlemez. Her bölüm için en iyi oyun süren bu tarayıcıda saklanır ve Galaxy Map üzerinde BEST satırında görünür. Önceden tamamlanan bölümlerde süre kaydetmek için bölümü yeniden bitirebilirsin.

Kombo sayacı 5. isabette görünür. İki isabet arasında 1,2 saniye geçerse seri sona erer. Vakumun temizlediği küpler seriye eklenmez. Ana menünün sol üstündeki kupa simgesinden en iyi serini ve altı rozetin ilerlemesini görebilirsin. Rozetler 25 ve 100 isabetlik seriler ile 1, 5, 10 ve 20 farklı hologram için verilir.

## Geliştirme

Node.js 22.12 veya üzeri ve npm gerekir. Testler ve önizleme araçları için Google Chrome kurulu olmalıdır.

```sh
npm ci
npm run build
npm test
```

- `src/` oyun mantığını, 20 modelin geometrisini, arayüzü ve küçük görselleri içerir.
- `nova/` NOVA 01 modelinin kaynağını, GLB dosyasını ve 3B inceleme aracını içerir. `npm run nova` ile modeli ve önizlemeyi yeniden üret.
- `npm run thumbs` bölüm simgelerini model geometrisinden yeniden oluşturur.
- `tests/` otomatik yerleştirme, bölüm geçişleri ve dokunmatik kontrolleri sınar.

Kaynaklarda değişiklik yaptıktan sonra `npm run build` çalıştır ve güncel `index.html` dosyasını kaynaklarla birlikte kaydet.

Three.js lisansı [THREE-LICENSE.txt](THREE-LICENSE.txt) dosyasındadır.
