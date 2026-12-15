# Süper Ayak 3D

Kullanıcının kendi özgün 3D futbol oyunu. Kullanıcı Türkçe konuşur ve programlamaya yeni başlıyor; cevaplar Türkçe ve sade olmalı.

Bu proje Goley bot projesiyle ilgili değil. Oyun özgündür, var olan bir oyunun kopyası olmamalı.

## Dosyalar
- `index.html`: giriş sayfası. style.css ve js/ altındaki dosyalar sırayla yüklenir. HTML5 Canvas ve düz JavaScript. Kurulum gerekmez.
- `KARAKTER_GORSEL_REHBERI.md`: kullanıcı için yapay zekâ ile oyuncu yüzü üretme rehberi.
- `MESHY_OYUNCU_KOMUTLARI.md`: 19 oyuncu tipi için Meshy'de tam boy chibi futbolcu görseli komutları. Meshy API'si ücretsiz planda görev oluşturmuyor (402).
- Kayıtlar tarayıcının localStorage'ında: `superayak` (ayarlar), `superayak_kariyer` (kariyer, sürüm 3), `superayak_kariyer_yedek` (bozuk kayıt yedeği).

## Çalıştırma ve test
- Kullanıcı oyunu Chrome'da `index.html`'e çift tıklayarak açar.
- Uygulamanın tarayıcı panelinde `file://` adresiyle açılınca JS çalışmaz. Önizleme için `.claude/launch.json` içindeki "super-ayak" sunucusunu kullan: http://localhost:8765.
- Chrome testi: proje kökünde python test.py (kısa kontrol), python test.py --webgl (3D kameralar ve tekrar), python test.py --season (14 tam maç), python test.py --balance (24 eşit kadrolu maç).
- Test kancaları:
  - `window.__S()` oyunun durumunu verir.
  - `window.__sim(n)` oyunu n kare ilerletir.
  - `window.__G` kariyer, pas, çizim ve kamera fonksiyonlarını verir.
- Görüntü almak için: `window.requestAnimationFrame=()=>0` ile döngüyü durdur, sonra `__G.cam`'i ayarlayıp `__G.render(0)` çağır.
- İki takımı da bilgisayara oynatmak için `S.demo=true` yap. Demo kapalıyken kontrol edilen oyuncu klavye bekler.
- Pas testleri: demo maçta takım topu doğal olarak alınca pas attır, topu kimin aldığını say. Topu rastgele bir oyuncuya ışınlamak yanıltıcı sonuç verir.

## Oyunun şu anki durumu (2026-12-15)

- 3D oyuncularda yüz, göz kırpma, saç ve bant aynı kafa hareketini takip eder. Takım kariyerinde ilk 7 ve yedekler kadro sahasından yönetilir. Maç sonrası kondisyon ve sakatlıklar kaydedilir.
- Takım kariyerinde saha ve yedek kartları sürüklenebilir. Kaleciler ayrı. Maç sonrası kondisyon azalır, oynamayanlar 24 puan toparlar. Sakatlık 1–2 maç sürer, markette ücretsiz kit ve enerji içeceği bulunur.
- Kulüp rehberinde sekiz stadyum ve 24 kurgusal personel portresi var.
- Santra ayrı maç hazırlık ekranıdır. Ayarlarda oyun ve kayıtlar, görüntü, ses düzeyi ve tuş atamaları var. Vitrin 5,2 saniyede bir değişir.
- Oyuncu kariyeri başlangıcında beş referans ve 16 portreyi kullanan 3D görünüm editörü ve yüz profiline bağlı dört vücut tipi var. Fizik puanlarından bağımsızdır.
- Oyuncu kariyeri kariyer oluşturulurken seçilen saha oyuncusuna kilitlenir. Q pas ister. Takım kariyeri ayrı _takim kayıt ve yedek anahtarlarında tüm kadroyu yönetir. Altın sınırsız, kadro doluyken paketler önizlemedir.
- Oyuncu kariyerinde Ekipman mağazası, takım kariyerinde transfer ve paket marketi var. Krampon, saç bandı ve bileklik kozmetiktir.
- Paketlerde atlanabilir açılış ve nadirliğe göre efektli özellik kartı var.
- 3D tribünlerde ön sıradaki seyirciler takım atkısı taşır ve golde hareketlenir.
- Menüde demo simülasyonu durur. Vitrinde 4 oyuncu, paketlerde yazısız görsel ve fiyat bulunur. Çekiliş oranları değişmedi.
- Kadroda GLB içe aktarma kulüp ve forma numarasıyla IndexedDB içine kaydedilir. js/models.js önden ayakta duran modele oyun iskeletini uyarlar.
- Ana menüde sekiz kulübün hızlı maç kadroları ayrı ayrı düzenlenir. CFG.lineups kariyerden bağımsızdır.
- Maç sonu 3D tekrarda şut, saha kenarı ve kale arkası kameraları, ağır çekim ve zaman çubuğu var.
- Three.js ile 3D saha, eklemli oyuncular, tribünler, V ile iki yan açı ve gol kamerası. WebGL açılamazsa Canvas görünümüne döner.
- Koşu ritmi, gövde yönü, kollar ve dizler hız ve açıya göre yumuşak geçiş yapar.
- 3D yan açılar uzaklaştırıldı. Mini harita kaldırıldı. Kale 8,4 × 2,95 m. Takip yumuşatıldı ve çim renkleri dengelendi.
- 90 saniyelik antrenman, kamera, ses ve tuş ipuçları ayarları var.
- 3 kayıt yuvası, önceki sürüme dönüş ve kayıt uyarıları var. İlk yuva eski kayıt anahtarını kullanıyor.
- Kariyer → Kadroyu düzenle ekranında kartlarla değişim, otomatik 7 ve üç diziliş var.
- **Kariyer:** 8 takımlı lig, 14 hafta, çift devre.
  - Her takımda 12 kişi (7 as + 5 yedek): 10 Sıradan + 2 Normal. Aynı takımda en az 10 farklı oyuncu tipi olur.
  - 19 oyuncu tipi (`TYPES`); her tip vücut yapısını, statları ve oyun tarzını belirler.
  - Haftalık pazar ve hedefler, oyuncu istatistikleri ve son 10 sezonun sıralaması var.
  - Paketler şimdilik rastgele oyuncu veriyor; kullanıcı ileride kendisi dolduracak.
- **Özel hareketler kapalı** (`SKILLS_ON=false`). Kullanıcı daha sonra ekleyecek.
- Maç sonunda gol seçip son 6 saniyeyi taktik tahtasında izleyebilirsin.
- **Bölgesel savunma:** baskıdaki savunmacı topa koşmaz; iç tarafı kapatıp hücumcuyu çizgiye yönlendirir ve hareketini gecikmeyle okur (`p.rvx`, savunma puanı düşükse daha geç). Destek oyuncusu 7,5 m geride iç koridorda bekler. Diğerleri bölgesini tutup top taşıyanla hücumcu arasındaki pas yoluna girer. Top ayaktan 0,9 m'den fazla açılırsa yakındaki savunmacı hemen ayak uzatır.
- **Çalımlar (`js/moves.js`):** Z makas, X rulet, R ters köşe; basılı yan tuş çıkış tarafını seçer. Her çalım hız, top yolu, gövde dönüşü, sahte hareket (`fakeVx`, savunmacı kanar), top koruma (`shield`) ve bacak animasyonu (`leg`, squad3d.js) verisinden oluşur. Yeni çalım `MOVES` içine aynı biçimde eklenir. Bilgisayar önündeki savunmacıya ara sıra çalım dener (`aiMove`).
- **Müdahale:** bilgisayar savunmacısı kale tarafında yan adımlarla oyalar, sonra ayak uzatır (`aiTackle`, `startLunge`). Kaçırırsa kısa süre dengesiz kalır, hücumcu çalımla kaçabilir (`aiDodge`). Bilgisayar oyuncuları topu yalnızca görünür hamleyle ya da koşan hücumcu gövdelerine çarpınca alır; temasla kapma kullanıcının oyuncusu ve kaleci için kalır. Kullanıcı D ile 2 m'den yakın rakibe ayak uzatır.
- Kayarak müdahale (`startSlide`) hıza ve savunma puanına göre uzar. İnsan oyuncuda ayağın topa varacağı ana göre yön düzeltmesi var.
  - Kayan ayak gövdenin 0,65 m önündedir. Ayak önce topa değerse temiz müdahaledir, rakip sonra düşse de faul olmaz.
  - Ayak topa değmeden rakibin ayaklarına girerse rakip yere düşer (`fallDown`), düdük 0,55 sn sonra çalar (`S.foul`, `callFoul`). Ceza alanında penaltı.
  - Düşme 2D (hud.js) ve 3D (squad3d.js) çizilir, tekrarlara kaydedilir.
- Kaleye 30 m'den yakın serbest vuruşta savunan takım 2-3 kişilik baraj kurar, baraj vuruşta zıplar. Taç iki elle baş üstünden atılır.
- Maç sonunda her oyuncuya 3-10 arası not verilir, maçın oyuncusu gösterilir (`playerRating`). Kariyerde ek tecrübeyi en yüksek notu alan oyuncu kazanır.
- Takım tarzı ve kariyer zorluğu desteklenir.
- Mola menüsünde üç taktik, kariyerde devre arasında üç oyuncu değişikliği var.
- **Pas ve şut:** basılı tutunca bar doluyor, oyuncu bu sırada koşmaya devam ediyor. Tuş bırakılınca bacak savrulur, top 0,065 sn sonra ayak değdiği anda çıkar (`strike`, `tickStrike`). Şut ve pas sayısı tuş bırakılınca yazılır.
  - Şut gücü gövdenin kaleye dönüklüğüne ve koşu hızına bağlı. Sert şutta kısa ağır çekim ve sarsıntı var. Kaleci kurtarışı yeni hızlara göre ayarlandı.
  - **Plase ve yerden şut kaldırıldı (kullanıcı isteği).** Tek şut tuşu S. Boşluk yönlü çalım. Z/X/R çalımları test için klavyede ve dokunmatik düğmelerde açık; kullanıcı ileride düzeltecek. Pas hedefi güç ve pas türüne göre gösterilir.
  - Şut hızı `SHOT_K` (1,07) ile çarpılır.
  - **Ara pas kaldırıldı (kullanıcı isteği).** D yerden pas, E orta (havadan, en yüksek noktası en az 2,6 m). Uzun topun en yüksek noktası mesafeye göre en fazla 5,6 m, gerekirse top 29 m/s'ye kadar daha sert gider (`loftT`). Bilgisayar araya rakip girince boş arkadaşa orta atar (`evalPass` kind). `laneRisk` pas yolunun riskini ölçer.
  - Yerden pas alıcıya doğru hafifçe yön düzeltir (`passAssist`). Havadan pası bekleyen oyuncu rakip ceza sahası dışında kafa vurmaz, göğsüyle alır.
  - Savunma pasa kısa bir gecikmeyle tepki verir (`lateRead`).
  - Kullanıcının pas attığı alıcı topu alınca donmaz: pas sırasında yok sayılan yön tuşu (`p.ign`) top alınınca hemen geçerli olur. Tuşa basılmıyorsa alıcı 0,45 sn koşusunu sürdürür (`p.carryT`).
  - Takımın kendi şutu arkadaşlarına çarpmaz, aralarından kaleye gider (`possess`, `b.shotBy`).
  - Her yerden şut çekilebilir. Uzaktan şutta otomatik nişan direkten içeri alınır. Top havaya dikilmez (`vzMax`). 24 m'den uzak sert şut daha hızlı çıkar (`longK`, orta sahadan tam güçte yaklaşık 34 m/s) ve kaleye havadan, sekmeden ulaşır. Orta sahanın gerisinden şut kaleciye zaman tanır.
  - Şut basılı yön tuşunun yönüne gider (`shotTarget`). Kaleye doğru basılıyorsa kalenin o tarafına, çapraz ileri basılıyorsa o köşeye, geri ya da yana basılıyorsa tam o yöne. Yön tuşu yoksa otomatik nişan. Serbest vuruş ve penaltıda eski köşe seçimi kalır.
  - Sert şuttaki yavaşlama çok kısa (0,35 hız), oyun hemen normale döner. Kurtarışta yavaşlama iptal edilir, kaleci topu tutarken oyun duraksamaz.
  - Kaleci: refleksi iyi olan daha erken ve hızlı uçar, kale önüne düşen ortaları çıkıp alır, gövdeye yakın topu tutar, çeldiği topu kanada gönderir. Uzaktan şutta uçuş süresi kurtarışı kolaylaştırır.
  - Kaleci konumu (`aiGK`): bire bir payı `p.gkA` yavaşça değişir, hedef yumuşatılır (`p.gtx`), yerindeyken yüzü topa dönük yan adım atar. Forvet yaklaştıkça öne çıkar, geri kaçmaz; 2,4 m kala ayağa atılır. Ölçüm: forvet kaleye top sürerken ileri-geri yön değişimi dakikada 35'ten 16'ya indi.
  - Kale vuruşu ayakla: top kale önünde yere konur (`gkHands` false). Kaleci 20 m'ye kadar yerden, uzağa havadan pas verir. Elden bırakılan top ayak hizasından çıkar.
  - Otomatik aşırtma pas denendi, isabeti düşürdüğü için kaldırıldı.
- Top sürme dokunuşlarla olur (`dribble`): topun yeri oyuncuya göre ileri (hızı `p.dva`) ve yan uzaklıkla tutulur. Dokunulan top 0,3-1,1 m arası açılıp geri gelir (koşarken ortalama 0,73 m). Oyuncu dönünce yan sapmayı ayak hızla kapatır, top yana açılmaz. Vuruş başlarken oyuncu topa yetişir, top ayağın 0,6 m önünden çıkar. Çalım puanı düşük oyuncunun dokunuşu biraz uzun. İniş açısı sekmeyi, temas konumu file esnemesini etkiler.
- Kamera top sürülürken titreyen topu değil top süreni izler, koşu yönünü yumuşatarak öne bakar (`cam.lvx`). 3D'de hızlı giden topun arkasında ince, solan bir iz var (`updateTrail`, world3d.js). Şutun kalkış açısı en fazla yaklaşık 19°.
- 3D'de kaleci topun gittiği yana uçar (sağ kaledeki kaleci ters yöne devriliyordu, düzeltildi).
- Topa vuruş ve file teması çevrimdışı CC0 ses kayıtları kullanıyor. Kaynaklar AUDIO.md içinde.
- Hisar Park ve Ayışığı Arena hızlı maçta açık. Tribünlü sahalarda maç geniş açıyla başlar.
- 8 kulübün forma ve isimleri sabit. js/heads.png ve js/backs.png içinde 16 özgün portrenin ön ve arka görünümleri var.
- **Görseller:** yüz editöründe "Görsel yükle" ile yapay zekâ yüz görseli eklenebiliyor. Gövde ve animasyonlar kodla çiziliyor (`chibi`, `drawPlayer`).
- **Statlar oyunda hissedilir:** hız puanı en yüksek hızı (40 hız ≈ 6,7 m/s, 76 hız ≈ 8,1 m/s) ve ivmeyi belirler. Şut puanı şutun sertliğini ve isabetini, savunma puanı kaymanın hızını ve topa ulaşmayı, çalım puanı top sürerken yavaşlamayı belirler.
- **Kondisyon:** iki çeşit. Shift deparı kısa süreli enerjiyi (`p.stam`) tüketir, hemen dolar. Maç boyu kondisyon (`p.fit`) koşup depar attıkça yavaşça azalır; kondisyon puanı yüksek olan daha az yorulur. Ortalama oyuncu maçı yaklaşık %70 ile bitirir. Yorgunluk hızı en fazla %12, şutu en fazla %7 düşürür. Devre arasında 12 puan toparlanır. Kontrol edilen oyuncunun kondisyonu alt panelde ve isminin altında gösterilir. Takım kariyerinde maça `readiness` ile başlanır (Codex).

## Kullanıcının tercihleri
- Yapay zekâ ileri oynamalı: orta sahada geri pas yok, pas boş alana değil arkadaşa gitmeli, şuttan önce çalım ya da ileri pas denemeli. Ara pas istemiyor; ileride oyunculara özel yetenek eklenecek.
- Yaptığın her değişikliği tarayıcıda gerçekten test et, sonucu sayılarla anlat.
- Görselleri ileride kullanıcı başka bir yapay zekâya ürettirip getirecek.

## Ortak çalışma (Claude + Codex)
- Bu projede Codex de çalışıyor. Codex'in talimatları `AGENTS.md` içinde ve o da bu dosyayı okuyor.
- Değişiklik yapmadan önce dosyayı yeniden oku, Codex onu az önce değiştirmiş olabilir.
- Her değişiklikten sonra aşağıdaki "Son değişiklikler" bölümüne tarih, "Claude" ve kısa açıklama içeren bir satır ekle.
- Bu projede yaptığın her değişiklikten sonra açıklayıcı bir mesajla Git commit’i at. Yalnızca kendi değişikliklerini ve ilgili CLAUDE.md kaydını commit’e dahil et.
- Her commit mesajının başına değişikliği yapan Codex ise `[Codex]`, Claude ise `[Claude]` yaz. Bir boşluk bırakıp değişikliği açıkla.
- Commit’ten sonra `git push` ile GitHub’a da gönder. Kullanıcı değişikliklerin GitHub’da görünmesini istiyor. Gönderim başarısız olursa kullanıcıya sade bir dille söyle.
- Her oyun güncellemesinden sonra son yanıtta güncel `index.html` dosyasını tıklanabilir bağlantı olarak göster.

## Son değişiklikler
- 2026-12-13, Claude: Codex ile ortak çalışma için `AGENTS.md` eklendi, bu bölüm oluşturuldu.
- 2026-12-13, Codex: Git başlatıldı ve proje dosyaları ilk commit için hazırlandı.
- 2026-12-13, Codex: AGENTS.md dosyasına her değişiklikten sonra commit atma kuralı eklendi.
- 2026-12-13, Codex: Claude için her değişiklikten sonra commit atma kuralı eklendi.
- 2026-12-13, Codex: İki talimat dosyasına da commit mesajlarına [Codex] veya [Claude] ile başlama kuralı eklendi.
- 2026-12-13, Codex: Oyun 16 JavaScript dosyasına ayrıldı, ayrı Chrome profiliyle sezon testi eklendi.
- 2026-12-13, Codex: Kayıt yuvaları, yedek ve çakışma kontrolü eklendi. Kapalı yeteneklerin tanıtımı ve enerji çubukları gizlendi.
- 2026-12-13, Codex: Devre arası yönetimi, taktikler, yedekler ve ileri pas kararları eklendi.
- 2026-12-13, Codex: Transfer pazarı, satış onayı, haftalık görevler, oyuncu ve sezon geçmişi eklendi.
- 2026-12-13, Codex: Şut çeşitleri, yönlü çalım, kaleci açı kapatma ve pas göstergesi eklendi.
- 2026-12-13, Codex: Ana menü yenilendi, hedefli antrenman ve kalıcı görüntü ve ses seçenekleri eklendi.
- 2026-12-13, Codex: İki yönde aynı kadroyla çalışan denge testi eklendi.
- 2026-12-13, Codex: Maç sonuna gol seçimi ve taktik tahtasında yavaş çekim tekrar eklendi.
- 2026-12-13, Codex: Faul, serbest vuruş, penaltı ve bilgisayarın kayarak müdahalesi eklendi.
- 2026-12-13, Codex: Takım tarzları, kariyer zorluğu, mobil vuruşlar ve maçtan çıkış onayı eklendi.
- 2026-12-13, Codex: Mobil bilgi ekranı, kayıt okuma testi ve README kullanım rehberi güncellendi.
- 2026-12-13, Codex: JavaScript ve CSS dosyaları okunabilirlik için Prettier ile biçimlendirildi.
- 2026-12-13, Codex: Kamera açısı yükseltildi, kadraj genişletildi, sarsıntı ve çim dokusunun kontrastı azaltıldı.
- 2026-12-13, Codex: Sağ, sol ve çapraz dönüşler yumuşatıldı. Chrome testine 30, 60 ve 120 FPS için yön ve gövde kontrolleri eklendi.
- 2026-12-13, Claude: 19 oyuncu tipi için Meshy görsel komutları rehberi (`MESHY_OYUNCU_KOMUTLARI.md`) eklendi.
- 2026-12-13, Codex: Kulüpler yenilendi, sabit formalar ve 16 seçilebilir yüz eklendi. Eski özel forma bilgileri saklanır ancak kullanılmaz.
- 2026-12-13, Codex: Kartlı saha ve yedek listesi ile maça yansıyan 2–3–1, 2–1–3 ve 3–2–1 dizilişleri eklendi.
- 2026-12-13, Codex: İki stadyum, katlı tribünler, projektörler ve geniş açıdan maç açılışı eklendi.
- 2026-12-13, Codex: Vuruş ve file kayıtları eklendi. Seslerin başındaki sessizlik atlanır ve saha yankısı uygulanır.
- 2026-12-13, Codex: Top sürme, plase falsosu, yüzeye göre sekme ve yerel file esnemesi geliştirildi.
- 2026-12-13, Codex: 16 portrenin arka görünümü eklendi, yüz seçimi tarayıcı testine alındı ve rehber güncellendi. Denge testi iki tarafa aynı dizilişi verir.
- 2026-12-13, Codex: Yerel Three.js motoruyla 3D yan kamera, oyuncular, saha ve gol kutlaması eklendi.
- 2026-12-13, Codex: Açılışta Ayışığı Arena, seçilen forma ve yüzü kapatmayan top sektirme hareketi ayarlandı.
- 2026-12-13, Codex: Golü ve file tepkisini kaydeden, maçtan bağımsız üç kameralı 3D tekrar eklendi.
- 2026-12-13, Codex: Chrome testine 3D tekrar, ileri geri sarma ve maç kaydının korunduğu kontroller eklendi.
- 2026-12-13, Codex: Zaman çubuğunda son kareye hassas erişim ve baştan oynatma düzeltildi.
- 2026-12-13, Codex: Taç çizgisi ve köşelerde topun kadrajı, V geçişi ve gol kutlaması düzeltildi. Dördüncü tribün eklendi.
- 2026-12-13, Codex: Kamera, WebGL, 3D tekrar ve testler kullanım rehberine eklendi.
- 2026-12-13, Codex: Varsayılan tarayıcı testi WebGL kapalıyken 2D görünümü denetliyor. 3D dosyaları biçimlendirildi.
- 2026-12-14, Claude: Yapay zekâ düzeltildi: üst üste kafa vuruşu sınırlandı, yavaş top göğüsle alınıyor, oyuncu sırtı dönükken pas atmadan önce dönüyor, kaleci çizgiden çıkıp bire birde forvete çıkıyor, savunma kale ağzına yığılmıyor.
- 2026-12-14, Claude: Fizik geliştirildi: sert şut üstten falsoyla düşüyor, havadan pas alttan falsoyla süzülüp yerde frenleniyor, hızlı topta ilk dokunuş kaçabiliyor, 3D top gittiği yöne doğru yuvarlanıyor, yavaş bilgisayarda güncelleme küçük adımlara bölünüyor.
- 2026-12-14, Claude: Taç sonsuz döngüsü (maç başına 9,5 taç), topu taç çizgisinden dışarı sürme, kalecinin fileye girmesi ve hiç kaçmayan şutlar düzeltildi. Baraj, köşeye çelme, top kapma sonrası toparlanma, oyuncu notları ve maçın oyuncusu eklendi.
- 2026-12-14, Codex: Kamera, kale ölçüleri, tribün ve kulübeler, koşu, virajda eğilme, şut takibi ve kramponlar geliştirildi. Mini harita kaldırıldı.
- 2026-12-14, Codex: Yükleme ekranı, yeni menü, fikstür kartı ve 8 kulübün kalıcı hızlı maç kadro düzeni eklendi.
- 2026-12-14, Codex: Takım sekmeleri, kaleci değişikliği ve diziliş kaydı Chrome testine eklendi.
- 2026-12-14, Codex: GLB seçimi, yerel model saklama ve oyun iskeletine uyarlama eklendi. PNG referansına göre kaleci sakalı, eldivenleri ve duruşu yenilendi.
- 2026-12-14, Codex: Klasördeki kaleci ve 1–4 PNG karakterleri hızlı maç kadro kartlarına ve 3D yüz dokularına bağlandı.
- 2026-12-14, Codex: PNG portrelerinin açısına göre iki yana ayrı doku koordinatları verildi.
- 2026-12-14, Codex: Hızlı maç kadroları, GLB biçimi, model bağlantısı ve PNG kaynakları rehbere yazıldı.
- 2026-12-14, Codex: Açılışta hatalı koşan oyuncuların yerine seçilebilir vitrin ve kariyere üç farklı paket kapağı eklendi.
- 2026-12-14, Codex: Kaleci görselinin kırpılması önlendi. Vitrin ve üç paket için satın alma testleri eklendi.
- 2026-12-14, Codex: Stadyumun dört tarafına farklı formalarla ve atkılarla golü kutlayan 3D taraftarlar eklendi.
- 2026-12-14, Codex: Tribünün ön sıralarına basamaklar eklendi ve 3D seyirci sayısı test kapsamına alındı.
- 2026-12-14, Codex: Paket animasyonu, nadirlik efektleri, özellik çubukları ve Atla düğmesi eklendi.
- 2026-12-14, Codex: Üç pakette kartın oyuncuyla eşleşmesi ve tek ücret kesilmesi test edildi.
- 2026-12-14, Codex: Ana menü yenilendi, hatalı görsel ve maç özeti kaldırıldı. Geçişli vitrin ve kalıcı tuş atamaları eklendi.
- 2026-12-14, Codex: Kariyer ekranı beş sekmeye ayrıldı, market taşındı, fikstür eklendi ve enderlik tablosu kaldırıldı.
- 2026-12-14, Codex: Eski çizim editörü kapatıldı. Yüz, saç, sakal, göz, ifade ve vücut seçimleri maç modeliyle aynı önizlemeye bağlandı.
- 2026-12-14, Codex: Vücut ve sakal kaydı ile vazgeçme davranışına tarayıcı testi eklendi.
- 2026-12-14, Codex: Yüz seçimleri, market ve oyuncu kartları 3D modelle eşleştirildi. Üç ağız ifadesi eklendi.
- 2026-12-14, Codex: Kariyer dizilişinde de maç modeli kullanılıyor. WebGL kapalıyken eski çizim gövde yerine yalnızca portre gösteriliyor.
- 2026-12-14, Codex: Oyuncu ve takım kariyerlerinin kayıtları, ekranları, kamera ve kontrolleri ayrıldı. Sınırsız altın ve dolu kadroda paket önizleme eklendi.
- 2026-12-14, Codex: Tek oyunculu 3D maçta ekran dışındaki topun yönü gösteriliyor. Dolu kadroda paket önizlemesi ve takımda kontrol geçişi testleri eklendi.
- 2026-12-14, Claude: İki talimat dosyasına commit’ten sonra GitHub’a gönderme (push) kuralı eklendi.
- 2026-12-14, Codex: Normal maç seçenekleri Santra’ya taşındı. Ayarlar dört sekmeye ayrıldı, kamera açısı ve ses düzeyi eklendi.
- 2026-12-14, Codex: Beş özgün oyuncu ve 16 portreyi 3D yüz dokularına bağladım. Santra, kadro, kariyer ve tekrarlar aynı yüz seçimini kullanıyor.
- 2026-12-14, Codex: Yakın planda kaleci sakalını, örgü sıralarını, kıvırcık saçları ve yüz hizasını iyileştirdim.
- 2026-12-14, Codex: Her güncellemede oyun dosyasının bağlantısını gösterme kuralını iki talimat dosyasına ekledim.
- 2026-12-14, Claude: Ara pas kaldırıldı, E orta oldu. Savunmacı artık donmuyor: oyalıyor, ayak uzatıyor, topu saklayan oyuncunun yanından dolaşıyor. Şutta top ayak değdiği anda çıkıyor. Kayma, pas yön düzeltmesi ve havadan pasın göğüsle alınması geliştirildi. İnsan pası %70'ten %80'e çıktı.
- 2026-12-14, Codex: Kulüp rehberine sekiz saha, başkan, teknik direktör ve kondisyoner bilgilerini ekledim. Maç zorluğu seçimini düzenledim.
- 2026-12-14, Codex: Yeni kariyerde altı mevki kartı ve tek seferlik tasarım adımı var. Ten rengi artık seçilen yüz dokusunu koruyor. Eski editör düğmesini kaldırdım.
- 2026-12-14, Codex: Oyuncu mağazasına 18 ücretsiz ekipman ekledim. Kayıt, çıkarma ve sekiz kulübün rehberini tarayıcı testine bağladım.
- 2026-12-14, Codex: İlk 7 sahasını, serbest saha oyuncusu değişimini, kalıcı kondisyonu, sakatlıkları ve sağlık ürünlerini takım kariyerine bağladım.
- 2026-12-14, Codex: Yüz dokusunu tek bir kafa yüzeyine oturttum. Saç çizgisi, ense, saç bandı ve göz kırpma hareketi modele bağlı.
- 2026-12-14, Claude: Kaymada faul artık rakip yere düştükten sonra çalınıyor, topa önce değen kayış faul değil. Kendi şutu takım arkadaşına çarpmıyor, her yerden şut kaleye gidebiliyor. Kaleci güçlendi (isabet %28'den %20'ye). Hız, şut, savunma ve çalım puanları oyunda belirgin. Maç boyu kondisyon eklendi.
- 2026-12-14, Claude: Uzak şut artık havaya dikilmiyor. Şut basılan yön tuşunun yönüne gidiyor. Top sürme dokunuşlarla gerçekçi oldu. 3D'de sağ kalecinin ters uçması ve kurtarışta oyunun duraksaması düzeltildi.
- 2026-12-15, Claude: Top sürmede top ayağa yakın kalıyor (1,2 m'den uzak kare %25'ten %0,1'e), dönüşte yana açılmıyor. Kamera dönüşlerde titremiyor. Şut ayağın önünden çıkıyor, daha alçak ve düz gidiyor, 3D'de topun arkasında iz var.
- 2026-12-15, Claude: Orta sahadan sert şut hızlı (123 km/s) ve havadan gidiyor, kaleye 1,9 yerine 1,45 sn'de varıyor. Pas alan oyuncu topu alınca donmuyor: basılı yön tuşu hemen geçerli, tuş yoksa koşusunu sürdürüyor.
- 2026-12-15, Codex: Alın ve yanak geçişini, göz kırpmayı düzelttim. Kadro sahası, sakatlık, dinlenme ve sağlık ürünleri için otomatik test ekledim.
- 2026-12-15, Claude: Bölgesel savunma eklendi: savunmacılar topa koşmuyor, yön kapatıp pas yollarını tutuyor. Defanstan uzun top 19 m yerine en fazla 6 m yükseliyor. Makas (Z), rulet (X) ve ters köşe (R) çalımları için `js/moves.js` altyapısı kuruldu.
- 2026-12-15, Claude: Kalecinin forvet karşısında ileri geri gidip gelmesi giderildi, kaleci güçlendi ve bire birde ayağa atılıyor. Kale vuruşu ayakla. Kaleci paslarının %97'si alıcıya ulaşıyor (önce %72). Şutlar %7 hızlı, maç başına gol 3,8. Plase ve yerden şut kaldırıldı, çalımlar dokunmatik düğmelere ve tuş ipuçlarına eklendi.
