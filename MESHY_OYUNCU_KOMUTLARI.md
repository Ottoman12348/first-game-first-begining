# Süper Ayak 2D: Meshy ile futbolcu görselleri

Bu dosyada oyundaki 19 oyuncu tipinin (`TYPES`, js/core.js) her biri için hazır bir görsel komutu var. Komutlar İngilizce, çünkü görsel araçları İngilizceyi daha iyi anlıyor.

## Örnek görsellerden alınan stil kuralları

Attığın görsellerdeki genel tarz buraya uyarlandı. Oyun kendi özgün tarzında kalsın diye kopyalanmayanlar da var.

| Örneklerde gördüğüm | Bizim görsellerde |
|---|---|
| Kafa çok büyük, gövdenin yarısı kadar (chibi) | Aynı oran: kafa gövdenin yaklaşık yarısı |
| Parlak, oyuncak gibi 3B görünüm | Aynı: "3D rendered toy-like cartoon" |
| Her oyuncunun belirgin bir saçı ya da yüz özelliği var | Her tipe kendi saçı, teni ve ifadesi verildi |
| Kartta mevki, güç puanı, isim ve stat çubukları var | Kart çerçevesini oyun kendisi çizecek, görsel sadece oyuncu |
| Gerçek futbolcular, gerçek kulüp formaları, oyunun logosu | **Kullanılmıyor.** Bütün oyuncular hayali, formalar logosuz |

## Ortak kurallar

- Arka plan **düz beyaz** olsun. Oyun ve Paint arka planı kolayca siler.
- Oyuncunun ayakları dahil **tüm vücudu** görünsün. Bu sayede aynı görsel kartta kullanılabilir, kafası da kırpılıp yüz editörüne yüklenebilir.
- En-boy oranı **3:4** (dikey kart) olsun.
- Bütün takım aynı tarzda görünsün diye **başlangıç ve son kısmı hiç değiştirme**, sadece ortadaki oyuncu tarifini değiştir.

## Komutun kalıbı

Her komut üç parçadan oluşur. Aşağıdaki tablolardaki tarifi ortaya koy:

**Başlangıç (her seferinde aynı):**
```
Original cute chibi soccer player character, 3D rendered toy-like cartoon style, oversized round head about half the body height, small sturdy body, big expressive eyes, clean smooth shading.
```

**Orta (tabloda):** oyuncunun görünüşü, forması ve pozu.

**Son (her seferinde aynı):**
```
No logos, no text, no numbers on the kit. Full body visible including feet, centered, plain solid white background, soft studio lighting, mobile sports game character art.
```

Formalar şimdilik iki renkte: kaleciler kendi renginde, diğerleri **lacivert-beyaz**. İstersen bütün tablolarda `navy and white` yazan yeri kendi takım rengine çevir.

## Kaleciler (KL)

| Tip | Orta kısım |
|---|---|
| Dev Kaleci | `A huge, tall and broad goalkeeper with a shaved head, thick black beard, dark brown skin and a calm confident look, wearing a plain green goalkeeper jersey, black shorts and big gloves. Standing in a wide ready stance with arms spread out.` |
| Kedi Refleks | `A slim agile goalkeeper with messy blond hair, blue eyes, fair skin and a focused grin, wearing a plain orange goalkeeper jersey, black shorts and big gloves. Diving sideways mid-air reaching for a ball.` |
| Oyun Kurucu Kaleci | `A goalkeeper with short neat brown hair, olive skin and a relaxed smile, wearing a plain purple goalkeeper jersey, black shorts and gloves. Calmly passing a ball forward with the inside of his foot.` |

## Defans (DEF)

| Tip | Orta kısım |
|---|---|
| Kule Stoper | `A very tall defender with a ginger buzz cut, short red beard, pale skin and a stern frown, wearing a plain navy and white soccer kit. Standing tall with arms crossed.` |
| Buldozer | `A short, very stocky and muscular defender with a black mohawk, tan skin and a fierce grin, wearing a plain navy and white soccer kit. Charging forward shoulder first.` |
| Fırtına Bek | `A lean, long-legged full-back with cornrow braids, dark brown skin and a determined look, wearing a plain navy and white soccer kit. Sprinting fast with arms pumping.` |
| Oyun Okuyan | `A calm defender with neat side-parted black hair, East Asian features, light skin and a thoughtful expression, wearing a plain navy and white soccer kit. Pointing forward with one hand, organizing the defense.` |

## Kanat (KAN)

| Tip | Orta kısım |
|---|---|
| Rüzgâr Kanat | `A skinny, very fast winger with a long black ponytail, light brown skin and a big smile, wearing a plain navy and white soccer kit. Sprinting while dribbling a ball, leaning forward.` |
| Cambaz | `A small, nimble trickster winger with curly orange hair, freckles, fair skin and a cheeky grin, wearing a plain navy and white soccer kit. Doing a stepover trick around a ball.` |
| Ortacı | `A winger with wavy shoulder-length dark hair held by a thin hairband, South Asian features, warm brown skin and a focused look, wearing a plain navy and white soccer kit. Curling a cross with one leg swung across the body.` |
| Piston | `An energetic full-back with short dreadlocks, dark skin and a shouting happy face, wearing a plain navy and white soccer kit. Running up the wing with clenched fists.` |

## Orta saha (MO)

| Tip | Orta kısım |
|---|---|
| Orkestra Şefi | `A playmaker with slicked-back black hair, a neat goatee, Middle Eastern features, olive skin and a confident smile, wearing a plain navy and white soccer kit. Playing a pass with the outside of the foot while looking ahead.` |
| Motor | `A tireless midfielder with short spiky brown hair, tanned skin, sweat drops and a determined face, wearing a plain navy and white soccer kit. Running hard mid-stride.` |
| Top Kesici | `A tough defensive midfielder with shaved sides, short black hair on top, a small scar on one eyebrow, medium brown skin and a serious face, wearing a plain navy and white soccer kit. Making a sliding tackle toward a ball.` |
| Uzaktan Topçu | `A powerful midfielder with short curly red hair, a thick moustache, fair skin and an intense look, wearing a plain navy and white soccer kit. Striking a ball hard with a full leg swing.` |

## Forvet (FV)

| Tip | Orta kısım |
|---|---|
| Tank Forvet | `A big, powerful striker with short twisted hair, dark brown skin and a strong confident face, wearing a plain navy and white soccer kit. Shielding a ball with one arm out.` |
| Fırsatçı Tilki | `A quick, sly striker with a black undercut, sharp narrow eyes, light olive skin and a smirk, wearing a plain navy and white soccer kit. Poking a ball with the tip of his boot.` |
| Hava Hakimi | `A tall striker with blond hair in a man bun, light skin and a fierce look, wearing a plain navy and white soccer kit. Jumping high to head a ball.` |
| On Numara | `A creative number-ten forward with long dark curly hair, a white headband, tan skin and a playful smile, wearing a plain navy and white soccer kit. Juggling a ball on one foot.` |

## Sadece kafa lazımsa

Oyun şu an her oyuncu için tek bir **kafa** görseli kullanıyor (bkz. `KARAKTER_GORSEL_REHBERI.md`). İki yol var:

1. Yukarıdaki tam boy görseli üret, sonra Paint'te sadece kafayı kırp.
2. Ya da komutun son kısmını şununla değiştir:
   ```
   Only the head and hair, front view, no neck, no body, no text, centered, thick clean dark outlines, plain solid white background.
   ```

## Meshy'de nerede kullanılır

- Meshy sitesinde **Text to Image** bölümüne komutu yapıştır, oranı **3:4** seç.
- Beğendiğin bir görseli ileride 3B modele çevirmek istersen aynı sayfadaki **Image to 3D** ile devam edebilirsin.
- Meshy'nin API'si (Claude'un kullandığı yol) ücretsiz planda görev oluşturmayı kabul etmiyor. Ücretli plana geçersen bu komutların hepsini Claude senin için toplu üretebilir. Hızlı model görsel başına yaklaşık 3 kredi, 19 tip toplam yaklaşık 57 kredi tutar (fiyat: docs.meshy.ai/en/api/pricing, 2026-12-13).
- Gerçek futbolcu, kulüp ya da başka bir oyunun adını komuta yazma. Oyun özgün kalmalı.
