# Volley müziği ve maç sesleri

## Maç efektleri

Kullanıcının sağladığı iki MP3, yerel dosyadan açıldığında da çalışması için `js/matchSounds.js` içinde saklanır.

- `forza1903-a-football-hits-the-net-goal-313216.mp3` gol anında bir kez çalar. İlk darbe ve file hışırtısı için 1,48 saniyelik bölüm kullanılır.
- `homemade_sfx-soft-body-impact-295404.mp3` rakiplerin hızlı gövde temasında ve müdahalelerde çalar. Aynı anda gelen darbeler arasında en az 230 ms vardır.

Tribün sesi aşağıdaki Gol_Ses2 kaydının yedi farklı zamanlama, hız ve stereo konumla çalınmasıyla oluşur. Kalın sesler merkezde, diğer sesler yanlarda duyulur. Alkış ve iki kısa ıslık Web Audio ile üretilir. Tezahürat 2,05 saniyede söner ve kısa saha yankısı kalır.

## Özgün müzik ve CC0 kayıtları

`js/volley.wav` bu oyun için bestelenen 120 BPM, 32 ölçülük stereo döngüdür. Davullar, bas, telli ve üflemeli sesleri ile tribün korosu sentezlenmiştir. Örnekleme hızı 32 kHz, süre 64 saniyedir. `js/music.js` müziği sadece ana menü ve kariyer ekranında çalar.

Freesound üzerinde CC0 1.0 ile yayımlanmış seslerin MP3 sürümü `js/recordings.js` içinde yer alır. Oyunun sesleri internet gerektirmez.

- [Soccer Kick.wav — musita182](https://freesound.org/people/musita182/sounds/261267/) · [MP3](https://cdn.freesound.org/previews/261/261267_2399519-hq.mp3)
- [Soccer net — Luisa_Sanchez](https://freesound.org/people/Luisa_Sanchez/sounds/813410/) · [MP3](https://cdn.freesound.org/previews/813/813410_17552599-hq.mp3)

[CC0 1.0](https://creativecommons.org/publicdomain/zero/1.0/)

Ses motoru başlangıç sessizliğini atlar, şiddeti temas hızına göre ayarlar ve vuruşu saha yankısıyla karıştırır. Aşağıdaki iki CC0 kayıt kesilip ses seviyeleri dengelendi ve js/stands.js içine MP3 olarak gömüldü. Düğme sesleri Web Audio ile üretiliyor.

- [Rustling grass — Wigglesworth](https://freesound.org/people/Wigglesworth/sounds/767220/) · Kayarken duyulan çim hışırtısı, 4,18–4,84 sn.
- [Gol_Ses2.wav — freesound](https://freesound.org/people/freesound/sounds/25304/) · Gol sonrası toplu tezahürat, 0,48–3,65 sn arası yavaşlatılmış kesit.
