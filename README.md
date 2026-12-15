# CubeSciFi3D

40 bölümlük kampanya, özel modlar (Günlük Yörünge, Boss Maratonu, Sonsuz Yörünge), döndürülebilir 3B modeller ve NOVA 01 lazer atıcıları içeren çevrimdışı tarayıcı oyunu. Masaüstü, dokunmatik ekran ve PWA kurulumunu destekler.

## Oyna

Depoyu indirip kök dizindeki `index.html` dosyasını WebGL 2 destekleyen bir tarayıcıda aç. Oyun tamamen çevrimdışı çalışır. İlerleme, yıldızlar, en iyi süreler, rozetler ve hangar seçimleri tarayıcıda saklanır; Ayarlar içindeki **Kayıt Aktarımı** ile cihazlar arasında yedeklenip geri yüklenebilir.

### Kampanya zorluğu

1–9. bölümlerde 5, 10–30. bölümlerde 4, 31–40. bölümlerde 3 yuva ile başlarsın. 18. bölümden itibaren Ek Yuva her bölümde bir kez kullanılabilir. Bağlı çiftler 7. bölümde başlar. İki atıcının da ön sıraya gelmesi ve ikisi için de boş yer olması gerekir.

İlerledikçe daha fazla atıcı sırada gizlenir. Modeli çevirip hedef rengi öne getirmek önem kazanır. Boss'lar evre değiştirdikçe daha hızlı döner. Kalkanı erken kaldırmak için modeli sürükle.

### Kontroller
- **Döndürme:** 3B modeli sürükle, ok tuşlarını veya `WASD` tuşlarını kullan.
- **Yakınlaştırma & Sıfırlama:** Fare tekerleği veya iki parmakla kıstırarak yakınlaştır; çift tık veya `R` ile varsayılan açıya dön.
- **Seçim & Güçlendirmeler:** `1–4` ön sıradaki atıcıyı seçer; `Q` Çekici Işın, `E` Kuantum Karıştırıcı, `F` Anti-Yerçekimi, `G` Tekillik Vakumu, `X` Ek Yuva, `Esc` Duraklat.
- **Kuyruk Vurgusu & Hedef Radarı:** Sıradaki bir atıcının üzerine gelince eşleşen küpler 3B modelde parlar; görünmeyen eşleşen küpler için kenarda yön radarı belirir.

### Yıldızlar, Kombo ve Overdrive
- Her bölümde süre, kombo ve güçlendirme kullanımına göre **1–3 Yıldız** kazanılır; güçlendirme kullanmadan bitirilen bölümler **Saf Yetenek** rozetine sayılır.
- Kombo sayacı 5. isabette görünür (1,2 sn içinde zincirlenir).
- **×25 Kombo (Overdrive):** Atış hızı +%25 artar, boss kalkanı %35 daha hızlı kırılır ve dinamik müzikte ekstra armoni katmanı açılır.
- **×60 Kombo (Hyperdrive):** Atış hızı +%40 artar.

## Galaksi Haritası ve Boss Savaşları

Galaxy Map içinde **Solar System (1–20)** ve **Neon Galaxy (21–40)** arasında geçiş yapabilir, her bölümün en iyi süresini ve yıldızlarını görebilirsin. 4 boss bölümünün her biri faz geçişlerinde kendine özgü bir yetenek kullanır:

| Bölüm | Boss | Evre | İmza Yetenek |
| --- | --- | ---: | --- |
| 10 | Rift Gate | 2 | **Kutup Tersleme:** Dönüş yönünü aniden tersine çevirir. |
| 20 | Hypernova | 3 | Eksen yalpalaması başlatır. |
| 30 | Volt Queen | 4 | **EMP Darbesi:** Aktif bir yuvayı kalkan kırılana kadar kilitler. |
| 40 | Eclipse Eye | 5 | **Güneş Tutulması:** Tutulma aurası ve yön tersleme. |

## Özel Modlar

Ana menüdeki **Modes / Modlar** ekranından üç ek moda ulaşabilirsin:
- **Günlük Yörünge (Daily Orbit):** Her gün tarihe göre üretilen benzersiz 3B model ve özel kural (*Güçlendirmesiz*, *Sadece 4 Yuva*, *Hızlı Dönüş*) + günlük seri takibi.
- **Boss Maratonu (Boss Rush):** 4 sektör bossunu tek kronometrede art arda yen.
- **Sonsuz Yörünge (Endless Orbit):** Katman derinliği ve hızı artan prosedürel 3B modellerle dalga dalga ilerle.

## Hangar, Arşiv ve Rozetler

- **Hangar (3 Sekme):**
  - **Gövdeler (7):** Nova (0), Glide (3), Forge (6), Quartz (12), Solstice (20), Nebula (30), Eclipse (40 hologram).
  - **Lazer Stilleri (5):** Ion (0), Plasma (15), Volt (35), Twin (60), Nova (90 yıldız).
  - **Uzay Gemisi Kaplamaları (5):** Vanguard (0), Crimson (10), Solaris (20), Nebula (30), Eclipse (40 hologram).
- **Hologram Arşivi:** Açılan modelleri hologram veya gerçek renkli görünümle incele, küp/katman/süre istatistiklerini gör ve doğrudan arşivden o bölümü oyna.
- **Rozetler (12):** Hologram koleksiyonu (1–40), kombo (×25 / ×100), 4 Boss zaferi, Saf Yetenek (5 güçlendirmesiz bölüm), Yıldız Toplayıcı (60 yıldız) ve Günlük Gezgin.

## Erişilebilirlik ve Ayarlar

- **Renk Körü Sembolleri:** 16 rengin tamamı için küp yüzeylerine, sıra atıcılarına ve 3B kule başlıklarına yüksek kontrastlı geometrik semboller ekler.
- **Dil Desteği:** Ayarlardan anında **English / Türkçe** geçişi.
- **Dinamik WebAudio Müzik:** Sektöre (Solar / Neon / Boss) ve Overdrive durumuna göre katmanlı synth müzik ve küp ses efektleri.

## Geliştirme

Node.js 22.12 veya üzeri ve npm gerekir. Testler için Google Chrome kurulu olmalıdır.

```sh
npm ci
npm run build
npm test
```

Three.js lisansı [THREE-LICENSE.txt](THREE-LICENSE.txt) dosyasındadır.
