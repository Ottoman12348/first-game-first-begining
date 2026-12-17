# Volley

Chrome veya Edge ile `index.html` dosyasını aç. HTML dosyasını, `style.css` dosyasını ve `js` klasörünü birlikte tut. Oyun için kurulum gerekmez.

3D saha için WebGL gerekir. Tarayıcı 3D görüntüyü açamazsa oyun otomatik olarak 2D görünüme geçer. [Three.js lisansı](js/vendor/THREE-LICENSE.txt) oyun klasöründedir.

## İlk maç

Antrenmanda 90 saniyede 5 pas, 2 isabetli şut ve 1 gol hedefle. **Santra** ekranında takım, rakip, süre ve saha seçebilirsin. **Hareketler** ile 11 hareketi sahada deneyebilirsin. Maçlar Normal zorlukta oynanır. Rakiplerin gücü kadrolarına göre değişir.

| Tuş | Top sendeyken | Savunmada |
| --- | --- | --- |
| Oklar | Hareket ve yön | Hareket |
| Shift | Depar | Depar |
| D | Yerden pas, arkadaşa gider | Basılı tutarak pres, rakibe 2 m'den yakınken ayak uzatma. Top havada gelirken kafayla pas |
| E | Orta: havadan arkadaşa iner | |
| B | | Kapan özel kayışı. Yön vermezsen yakındaki topa yönelir. 12 saniyede yenilenir. |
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
| P / Esc | Mola | Mola |
| M | Ses | Ses |
| V | Yan kamera değiştir | Yan kamera değiştir |

Pas ve şutta tuşa basılı tutarak güç topla, bırakınca vur. Top, ayağın topa değdiği anda çıkar. Gövden kaleye dönükken ve koşarak vurduğun şut daha sert ve isabetli gider. Paslarda uzun basış daha uzaktaki arkadaşı seçer. Penaltıda yukarı veya aşağı yön ve S kullan. Özel hareketlerin (F, T, G, H, A ve vole) her birinin kendi bekleme süresi var. Şimdilik bütün saha oyuncuları hepsini kullanabiliyor; ileride her oyuncuya kendi özel hareketleri verilecek. Falsolu şutla ölü yaprak serbest vuruşta da kullanılabilir, kesme orta kornerde de. Devre arasında kariyer kadrosundan aynı mevkide üç oyuncu değiştirebilirsin. Değişiklikler o maç için geçerlidir.

## Müzik, aura ve kartlar

İlk tıklama veya tuş menü müziğini başlatır. **Ayarlar → Ses** bölümünden müziği tek başına kapatabilirsin. Maça girince müzik tamamen durur. Menüye dönünce kaldığı yerden çalar. Oyuncu paketi açılırken müzik durur.

Genel puan 55–69 ise Ender (kırmızı), 70–84 ise Destansı (mor), 85–94 ise Efsane (altın), 95–100 ise İkonik (siyah). Işık oyuncunun ayaklarında kalır. Özel harekette halka kısa süre genişler. **Kadro → Oyuncu kartını gör** ile kartı tekrar açabilirsin.

İkonik seri 10 farklı futbolcudan oluşur. Santra'da her kulübün bir İkonik oyuncusu vardır. Takım kariyerinde Elmas Paket'ten kadroda bulunmayan bir İkonik çıkabilir. On oyuncunun tamamı kadrodaysa yerine Efsane gelir. Diğer oyuncuların genel puanı en fazla 94 olur.

## Mola ve devre arası

**P** veya **Esc** ile kadro tahtasını aç. Sahadaki oyuncuya tıkladığında kondisyonunu ve maç istatistiklerini görebilirsin. Santra ve takım kariyerinde yedek seçerek özellikleri karşılaştır, ardından değişikliği onayla. Kaleciler kendi aralarında değişir. Maç başına üç değişiklik yapabilirsin.

Canlı oyunda değişiklik ilk duraklamada yapılır. O zamana kadar çıkacak oyuncuyu tekrar seçerek işlemi iptal edebilirsin. Devre arasında veya oyun yeniden başlamak üzereyken değişiklik hemen uygulanır. Maç öncesi kadron korunur.

## Kamera ve gol tekrarı

**V** ile geniş yayın açısı ve alçak saha kenarı açısı arasında geçiş yap. **Ayarlar → Görüntü** bölümünden uzaklığı ayarla. En ayrıntılı gölge ve görüntü için **Yüksek** seç. Oyun takılırsa **Otomatik** veya **Performans** seçeneğini dene.

Gollü bir maçın sonuç ekranında golü seç ve **3D tekrar** düğmesine bas. Kamera düğmesi veya **V** ile şut, saha kenarı ve kale arkası açılarını değiştir. Vuruş anı otomatik yavaşlar. Zaman çubuğuyla istediğin anı bulabilir, **Esc** ile sonuçlara dönebilirsin. Tekrarlar sadece o maçın sonuç ekranında saklanır.

## Kadro ve saha

**Santra → Dizilişi düzenle** bölümünden bir kulüp seç. Yer değiştirmesi için iki kart seçip **Kaydet** düğmesine bas. Hızlı maçta iki taraf da kendi kaydedilmiş dizilişini kullanır.

Kadro portreleri ve hızlı maçtaki bazı yüzler klasöre eklenen beş PNG üzerinden çizilir. Çift tıklayarak açıldığında da çalışmaları için görseller js/faceAssets.js içine gömülüdür.

10 kulübün her biri kendi arması ve renkleriyle oynar. Maçlar gündüz **Sunrise Park** veya gece **Nova Arena** sahasında yapılır. Maç seslerinin kaynakları [AUDIO.md](AUDIO.md), kapak ve arma bilgileri [ART.md](ART.md) dosyasındadır.

## Kariyer

Maç gününde iç saha veya deplasman formasını seçebilirsin. Seçimin sadece o maç için geçerlidir. Yeni sezonlarda maçlar sırayla iç sahada ve deplasmanda oynanır.

Tedavi paketi 75, enerji paketi 45 altın karşılığında üçer ürün verir. Oyuncu kariyerinde krampon +5, saç bandı +4, bileklik +3 verir. Her kategorinin altı modeli farklı özellikleri artırır. Ekipman maçta etkilidir, kartın kalıcı puanını değiştirmez. Önceden kuşanılan ürünler tekrar ücret alınmadan takılabilir.

- **Oyuncu kariyeri** başında kulübünü seç. Oyuncu, Yüz ve Stil sekmelerinde mevkini, adını ve görünümünü belirle. Modeli sürükleyerek çevirebilirsin. Sahada sadece kendi oyuncunu yönetirsin. Takım arkadaşından Q ile pas iste.
- **Takım kariyerinde** ilk 7 ve yedekler arasında kartları seçerek ya da sürükleyerek oyuncu değiştir. Kaleciler kendi aralarında değişir. Kondisyonu ve özellikleri karşılaştır veya **En iyi 7** seçeneğini dene. **Kaydet** ile onayla.
- **Market** bölümünde oyuncu kariyerinde ekipman, takım kariyerinde transfer, oyuncu paketleri ve sağlık paketleri bulunur. Paketi açtıktan sonra tedavi kitini sakat, enerji içeceğini yorgun futbolcuya uygula.
- Yeni sezon 18 haftadır. Başlamış 8 takımlı sezonda puanlar korunur. Sonraki sezon 10 takımla başlar.

## Kayıtlar

Tarayıcıda üç ayrı yuva var. Eski kayıt ilk yuvada kalır. Son işlemi geri almak için **Ayarlar → Oyun** bölümünde kariyer türünü seçip **Önceki kayda dön** düğmesine bas. Yedek de aynı tarayıcıdadır. Tarayıcı verilerini silmek ikisini de silebilir. Dosyayı taşımak, başka profilden veya localhost üzerinden açmak farklı bir kayıt alanı gösterebilir. Git oyun kodunu saklar, kariyer verilerini saklamaz.

## Geliştirme

Dosyalar index.html sonundaki sırayla yüklenir. Klasik tarayıcı betiklerinin ortak kapsamını kullanırlar. Yeni dosyayı kullanan kod çalışmadan önce yükle.

| js/ altındaki dosyalar | Sorumluluk |
| --- | --- |
| core, career, club, crests | Sabitler, takım ve oyuncu üretimi, kayıt, lig, pazar ve hedefler |
| match, ball, actions, specials | Maç başlangıcı, top fiziği, pas ve şut |
| ai, simulation, tactics | Kararlar, hareket, zaman, taktik ve değişiklik |
| world3d, stadium3d, squad3d, motion | WebGL kamerası, saha ve tribünler, oyuncu modelleri ve animasyonlar |
| textures, pitch, players, hud, audio | Saha, karakter, arayüz ve ses |
| lobby, hub, board, editor, results, replay, main | Kariyer ekranı, editör, sonuçlar, tekrar, girişler ve ana döngü |

Windows'ta Python ve Chrome ile proje klasöründe çalıştırılabilecek testler geçici profil kullanır.

- `python test.py` kısa maçlarla ekranları, kayıtları, saha hareketlerini ve sezon geçişini kontrol eder.
- `python test.py --webgl` Chrome yazılım çizicisiyle 3D sahayı ve gol tekrarını da doğrular.
- `python test.py --season` 18 adet üç dakikalık maçı hızlandırarak oynatır.
- `python test.py --balance --season` bunlara 24 eşit kadrolu karşılaşma ekler. Sayılar rastgeleliğe bağlı değişir.
