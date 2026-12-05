# Uçuş Keşfi

İstanbul → Antalya uçuşlarını listeleyen, filtreleyip sıralayan ve beğenilen uçuşları favorilere kaydeden React Native (Expo) uygulaması. Veriler `case-kit/` içindeki mock servisten gelir.

## Sürümler

| | Sürüm |
|---|---|
| Expo SDK | 58 (`expo` 58.1.1) |
| React Native | 0.88.1 |
| React | 19.3.0 |
| TypeScript | 6.0.3 |
| Node | 26.14.0 |
| Paket yöneticisi | npm 11.21.3 (kilit dosyası: `package-lock.json`) |

Uygulama **Expo Go** ile çalışır; development build gerekmez.

## Kurulum ve çalıştırma

Bağımlılıkları kur:

```bash
npm install
```

Mock servisi ayrı bir terminalde başlat (`http://localhost:4000`):

```bash
npm run server
```

Uygulamayı başlat, ardından terminalde `i` ile iOS Simulator'da, `a` ile Android Emulator'da aç:

```bash
npx expo start
```

**Servis adresi:** iOS Simulator `localhost:4000`, Android Emulator `10.0.2.2:4000` adresini kendiliğinden kullanır. Fiziksel cihazda bilgisayarın LAN IP'sini ver:

```bash
EXPO_PUBLIC_API_URL=http://<LAN-IP>:4000 npx expo start
```

## Doğrulanan platform ve cihazlar

| Cihaz | Ne denendi |
|---|---|
| iPhone 17 Simulator, iOS 26.5 | Tüm akış: liste, sayfalama, filtre/sıralama, boş ve hata durumları, detay, favoriler, yeniden açılışta favorilerin korunması, `race` modu |
| iPhone 16 Pro Simulator, iOS 18.6 | Liste, favori ekleme, Favoriler sekmesi, detay |
| Pixel 5 Emulator, Android 14 | Liste, filtre/sıralama, favori ekleme, Favoriler sekmesi |

Fiziksel cihazda denenmedi.

## Testler

```bash
npm test
```

| Dosya | Ne sınıyor |
|---|---|
| `src/features/flightList/flightListReducer.test.ts` | Filtre değişince sayfalama başa döner; eski sorgunun geç gelen sayfası yeni sonuca karışmaz |
| `src/features/favorites/favoritesStore.test.ts` | Favori ekleme/çıkarma depolamaya yazılır; uygulama yeniden açılınca favoriler geri yüklenir; kayıtlar okunmadan yapılan dokunuş mevcut kayıtları silmez |
| `src/screens/FlightListScreen.test.tsx` | Ekran testi: ilk istek 500 dönünce "Tekrar dene"ye basılır, liste ve toplam sayı görünür, hata mesajı kaybolur |

Testlerin gerçekten bir şey yakaladığını görmek için korudukları satırlar (reducer'daki `generation` kontrolü, favori deposundaki yükleme koruması, liste ekranındaki `retry`) geçici olarak bozuldu; ilgili test her seferinde kırıldı.

Tip ve stil kontrolü:

```bash
npm run typecheck
npm run lint
```

## Mimari

```
src/
  app/          Sadece route dosyaları (Expo Router)
    (tabs)/     Uçuşlar ve Favoriler sekmeleri
    flights/    Detay ekranı ([id].tsx)
  screens/      Ekranlar
  components/   Tekrar kullanılan arayüz parçaları
  features/     State ve iş kuralları (reducer, hook'lar, favori deposu)
  api/          HTTP istemcisi, istekler ve servis tipleri
  domain/       Gösterim kuralları (fiyat, saat, tarih, bagaj)
  testing/      Test verisi
```

HTTP çağrıları yalnızca `api/` içinde; ekranlar veriye `features/` altındaki hook'lar üzerinden ulaşır.

### Kararlar ve gerekçeleri

- **Navigasyon (Expo Router):** İki sekme var: Uçuşlar ve Favoriler. Detay, sekmelerin üstündeki Stack'te açılır. Böylece iki sekmeden de açılabilir ve geri dönünce aynı sekmeye gelinir. Liste sekmesi kapanmadığı için seçili filtre, sıralama ve yüklenmiş sayfalar korunur.
- **Liste state'i (`useReducer` + hook):** Liste state'ini sadece liste ekranı kullandığı için global store'a koymadım. Kurallar saf bir reducer'da toplandı, bu yüzden ekransız test edilebiliyor:
  - Filtre veya sıralama değişince bir `generation` sayacı artar. Eski sorgunun cevabı gelirse yok sayılır.
  - Bir istek sürerken yenisi başlatılmaz.
  - Sadece sıradaki sayfa kabul edilir, aynı uçuş iki kez eklenmez.
  - Ekran durumu (ilk yükleme, hata, boş, liste) ayrı değişkenlerde tutulmaz, mevcut state'ten hesaplanır. Böylece bu durumlar hiç üst üste binmez.
  - Hata olunca eldeki veri silinmez. "Daha fazla yükle" hatası listenin altında, "Tekrar dene" ile birlikte gösterilir.
- **Filtre ve sıralama sunucuda:** `onlyDirect` ve `sort` parametre olarak gönderilir, istemcide yeniden sıralama yapılmaz.
- **Favoriler (Zustand + AsyncStorage):** Favorileri üç ekran kullandığı için tek bir global store'da tuttum. Kurulum yükü Redux'tan az olduğu için Zustand'ı seçtim. `persist` ile her değişiklik AsyncStorage'a yazılır.
  - **Yükleme koruması:** Kayıtlı favoriler okunana kadar ekleme/çıkarma yok sayılır. Böylece açılışta boş liste kayıtların üstüne yazılamaz. Okuma hata verirse depo bu durumda kalır ve diskteki kayıt korunur.
- **Favorileri sadece id olarak saklama:** Telefona sadece uçuş kimlikleri yazılır. Favoriler sekmesi her açıldığında bu kimliklerle `GET /flights?ids=…&limit=50` çağrılır, böylece fiyatlar her zaman güncel olur. Favoriden çıkarılan uçuş yeni istek atılmadan listeden hemen kalkar. Bedeli: Favoriler sekmesi ağ ister, çevrimdışı açılırsa hata mesajı gösterir.
- **Detay:** Her açılışta `GET /flights/:id` ile güncel bilgi alınır. Ekrandan çıkılınca istek iptal edilir.
- **Veri kuralları (`domain/format.ts`):**
  - Fiyat tam sayı kuruştan biçimlendirilir.
  - Saat ve tarih cihazın saat diliminden bağımsız olarak Europe/Istanbul gösterilir; FL024'ün ertesi gün varışı doğru tarihle görünür.
  - `baggageKg` `0` ve `null` farklı metinlerle gösterilir.
- **iOS 26 başlığı:** iOS 26'da Stack başlığı içeriğin üstüne bindiği için detay ekranı başlık yüksekliği kadar boşluk bırakır (`useHeaderOverlapInset`).
- **Erişilebilirlik:**
  - Favori butonunun adı "Favorilere ekle" / "Favorilerden çıkar"dır, seçili durumu `accessibilityState` ile bildirilir. Dolu ve boş kalp şekli sayesinde durum sadece renkle anlatılmaz.
  - Sıralama iki parçalı tek bir kutu (segmented control), "Yalnızca direkt" filtresi kutucuk (checkbox) olarak çizilir. Böylece hangisinin "biri mutlaka seçili", hangisinin "aç/kapa" olduğu şekilden anlaşılır. Seçili durum ayrıca `accessibilityState` ile bildirilir.
- **İkonlar:** Expo'nun artık önermediği `@expo/vector-icons` yerine `@react-native-vector-icons/ionicons` kullanıldı.

## P1

1. **Üçüncü test: yapıldı.** `FlightListScreen.test.tsx` ekranı çizer. `fetch` ilk istekte `500 FLIGHTS_UNAVAILABLE` döner. Test "Tekrar dene" düğmesine basar, listenin ve toplam sayının göründüğünü, hata mesajının kaybolduğunu kontrol eder.
2. **Sırasız yanıt dayanıklılığı: yapıldı.** İki şekilde doğrulandı:
   - **Otomatik:** Reducer testi, eski sorgunun geç gelen 1. sayfasının yok sayıldığını kontrol eder. `generation` kontrolü kaldırılınca bu test kırılıyor.
   - **Elle:** `GET /debug/mode?value=race` açıkken simülatörde art arda "En kısa süre", "Yalnızca direkt" ve "En düşük fiyat"a basıldı. Bütün cevaplar geldikten sonra ekranda "17 uçuş bulundu" yazıyordu ve sıra EH204, AE383, EH246 idi. Bu, `GET /flights?onlyDirect=true&sort=price` cevabıyla aynı.

## Bilinen eksikler

- Detayda bilinmeyen bir uçuş (404) için de "Tekrar dene" gösteriliyor; bu durumda tekrar denemek işe yaramaz.
- Servis cevaplarının biçimi çalışma anında doğrulanmıyor; TypeScript tiplerine güveniliyor.
- Favoriler tek istekte en fazla 50 kimlikle yükleniyor (servis sınırı). 24 uçuş olduğu için pratikte sınıra ulaşılmıyor.
- Favoriler sekmesine dönüşte tazeleme hata verirse eldeki liste yerine hata mesajı gösteriliyor.
- Fiziksel cihazda denenmedi.

## Harcanan süre

Yaklaşık 4,5 saat (okuma, kurulum, geliştirme, test ve README dahil).

## AI kullanımı

Geliştirme boyunca Claude Code kullanıldı. Yararlanılan bölümler:
- case gereksinimlerine göre adımları planlama
- kod ve testleri yazma
- Expo SDK 58 dokümanlarını kontrol etme
- bu README'nin taslağı

Çıktı şöyle doğrulandı:
- Her adımda `typecheck` ve `lint` çalıştırıldı.
- Değişiklikler simülatörde açılıp gözle kontrol edildi.
- Sonuçlar mock servise `curl` ile atılan isteklerle karşılaştırıldı.
- Testlerin koruduğu kod geçici olarak bozuldu ve testlerin kırıldığı görüldü.

Her adım ayrıca okunup gözden geçirildi.
