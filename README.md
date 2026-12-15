# Süper Ayak 3D

Chrome veya Edge ile `index.html` dosyasını aç. HTML dosyasını, `style.css` dosyasını ve `js` klasörünü birlikte tut. Oyun için kurulum gerekmez.

3D saha için WebGL gerekir. Tarayıcı 3D görüntüyü açamazsa oyun otomatik olarak 2D görünüme geçer. [Three.js lisansı](js/vendor/THREE-LICENSE.txt) oyun klasöründedir.

## İlk maç

Antrenmanda 90 saniyede 5 pas, 2 isabetli şut ve 1 gol hedefle. Hızlı maçta takım, rakip, süre ve saha seçebilirsin. Kariyerin zorluk ayarı ayrıdır.

| Tuş | Top sendeyken | Savunmada |
| --- | --- | --- |
| Oklar | Hareket ve yön | Hareket |
| Shift | Depar | Depar |
| D | Yerden pas, arkadaşa gider | Basılı tutarak pres, rakibe 2 m'den yakınken ayak uzatma. Top havada gelirken kafayla pas |
| E | Orta: havadan arkadaşa iner | |
| S | Şut. Top havada gelirken kafa vuruşu, tam yukarıdan düşen topta vole | Kayarak müdahale. Top havada gelirken kafa vuruşu |
| A | Özel şut: bir kez bas, oyuncu hazırlanıp %60 daha hızlı vurur. 25 saniyede bir | |
| W | Havadan pas: top alçak bir kavisle arkadaşın ayağına iner | |
| C | Gökkuşağı çalımı: top başın üstünden öne aşırtılır | |
| F | Ver-kaç (özel): pas verip boşluğa koşarsın, arkadaşın topu koşunun önüne geri verir | |
| T | Kesme orta (özel): ceza sahasındaki arkadaşın kafasına hızlı, kaleden dışarı kıvrılan orta | |
| G | Falsolu şut (özel): top direğin dışına çıkıp uzak köşeye kıvrılır | |
| H | Ölü yaprak (özel): top yükselir, sonra sertçe aşağı düşüp üst köşeye iner | |
| Boşluk | Yönlü çalım | |
| Z / X / R | Makas / rulet / ters köşe çalımı (basılı yan tuş çıkış tarafını seçer) | |
| Q | | Oyuncu değiştir: topa en yakın oyuncuya geçer. Savunmada bu kendiliğinden de olur |
| P / Esc | Mola ve taktik | Mola ve taktik |
| M | Ses | Ses |
| V | Yan kamera değiştir | Yan kamera değiştir |

Pas ve şutta tuşa basılı tutarak güç topla, bırakınca vur. Top, ayağın topa değdiği anda çıkar. Gövden kaleye dönükken ve koşarak vurduğun şut daha sert ve isabetli gider. Paslarda uzun basış daha uzaktaki arkadaşı seçer. Penaltıda yukarı veya aşağı yön ve S kullan. Özel hareketlerin (F, T, G, H, A ve vole) her birinin kendi bekleme süresi var. Şimdilik bütün saha oyuncuları hepsini kullanabiliyor; ileride her oyuncuya kendi özel hareketleri verilecek. Falsolu şutla ölü yaprak serbest vuruşta da kullanılabilir, kesme orta kornerde de. Devre arasında kariyer kadrosundan aynı mevkide üç oyuncu değiştirebilirsin. Değişiklikler o maç için geçerlidir.

## Kamera ve gol tekrarı

**V** ile geniş yayın açısı ve alçak saha kenarı açısı arasında geçiş yap. Ana menüde **Görüntü ve ses** bölümünden uzaklığı ayarla.

Gollü bir maçın sonuç ekranında golü seç ve **3D tekrar** düğmesine bas. Kamera düğmesi veya **V** ile şut, saha kenarı ve kale arkası açılarını değiştir. Vuruş anı otomatik yavaşlar. Zaman çubuğuyla istediğin anı bulabilir, **Esc** ile sonuçlara dönebilirsin. Tekrarlar sadece o maçın sonuç ekranında saklanır.

## Kadro ve saha

Ana menüde **Takım kadroları** bölümünden bir kulüp seç. Aynı mevkide iki kart seçip **Kaydet** düğmesine bas. Hızlı maçta iki taraf da kendi kaydedilmiş dizilişini kullanır.

**GLB model seç** düğmesi bir kartı seçince görünür. Ayakta, öne bakan, dokuları dosyanın içinde olan sıkıştırılmamış bir GLB kullan. Oyun modelin boyunu ayarlar ve kendi hareket iskeletini uygular. Farklı oranlar, kapalı kollar ve aksiyon pozları eklemlerde bozulma yapabilir. Model kendi kıyafetini korur. Model ayarı kulüp ve forma numarasına bağlıdır, yerel tarayıcıya hemen kaydedilir. **Kaldır** ile varsayılan görünüme dönebilirsin.

Kadro portreleri ve hızlı maçtaki bazı yüzler klasöre eklenen beş PNG üzerinden çizilir. Çift tıklayarak açıldığında da çalışmaları için görseller js/faceAssets.js içine gömülüdür.

Kariyerde **Kadroyu düzenle** düğmesine bas. Aynı mevkiden iki kartı seçerek veya birini diğerinin üzerine sürükleyerek yer değiştir. Dizilişini seç ve **Kaydet** düğmesine bas. Oyuncunun portresini **Yüzü düzenle** menüsünde değiştirebilirsin. Her kulüp kendi sabit formasını giyer.

Hızlı maç ayarlarında Ayışığı Arena ve Hisar Park açıktır. Maç seslerinin kaynakları [AUDIO.md](AUDIO.md) dosyasındadır.

## Kayıtlar

Tarayıcıda üç ayrı yuva var. Eski kayıt ilk yuvada kalır. Son işlemi geri almak için ana menüde **Önceki kayda dön** seçeneğini kullan. Yedek de aynı tarayıcıdadır. Tarayıcı verilerini silmek ikisini de silebilir. Dosyayı taşımak, başka profilden veya localhost üzerinden açmak farklı bir kayıt alanı gösterebilir. Git oyun kodunu saklar, kariyer verilerini saklamaz.

## Geliştirme

Dosyalar index.html sonundaki sırayla yüklenir. Klasik tarayıcı betiklerinin ortak kapsamını kullanırlar. Yeni dosyayı kullanan kod çalışmadan önce yükle.

| js/ altındaki dosyalar | Sorumluluk |
| --- | --- |
| core, career, club | Sabitler, takım ve oyuncu üretimi, kayıt, lig, pazar ve hedefler |
| match, ball, actions | Maç başlangıcı, top fiziği, pas ve şut |
| ai, simulation, tactics | Kararlar, hareket, zaman, taktik ve değişiklik |
| world3d, stadium3d, squad3d | WebGL kamerası, saha ve tribünler, oyuncu modelleri ve animasyonlar |
| textures, pitch, players, hud, audio | Saha, karakter, arayüz ve ses |
| hub, editor, results, replay, main | Kariyer ekranı, editör, sonuçlar, tekrar, girişler ve ana döngü |

Windows'ta Python ve Chrome ile proje klasöründe çalıştırılabilecek testler geçici profil kullanır.

- `python test.py` kısa maçlarla ekranları, kayıtları, saha hareketlerini ve sezon geçişini kontrol eder.
- `python test.py --webgl` Chrome yazılım çizicisiyle 3D sahayı ve gol tekrarını da doğrular.
- `python test.py --season` 14 adet üç dakikalık maçı hızlandırarak oynatır.
- `python test.py --balance --season` bunlara 24 eşit kadrolu karşılaşma ekler. Sayılar rastgeleliğe bağlı değişir.
