# Süper Ayak 2D: Yapay zekâ ile oyuncu yüzü yapma

Oyun, her oyuncu için **tek bir kafa görseli** kullanır. Gövde, forma ve animasyonlar oyunun kendi çizimidir. Böylece görsel her yöne koşarken, vururken ve uçarken bozulmaz, forma editörü de çalışmaya devam eder.

## 1. Görseli üret (ücretsiz)

**Önerilen:** Microsoft Designer / Bing Image Creator. Microsoft hesabıyla giriş yapıp tarayıcıda kullanılır.

Aşağıdaki komutu **İngilizce olarak** kopyala ve köşeli parantez içindeki kısımları değiştir:

```
Cute chibi cartoon soccer player head, front view, big round face,
[short curly black hair], [brown eyes], [light tan skin], friendly confident smile,
thick clean dark outlines, flat colors with soft shading, mobile game character style,
only the head and hair, no neck, no body, no text, centered,
plain solid white background
```

Hazır örnekler (köşeli parantezli kısmın yerine yazılır):

| Oyuncu tipi | Yazılacak kısım |
|---|---|
| Kısa saçlı forvet | `short spiky black hair, dark brown eyes, olive skin, determined grin` |
| Uzun saçlı kanat | `long wavy brown hair tied with a red headband, green eyes, fair skin` |
| Sakallı stoper | `buzz cut dark hair, thick short beard, brown eyes, medium brown skin, serious look` |
| Afro saçlı orta saha | `big round afro hair, dark eyes, dark brown skin, big happy smile` |
| Sarışın kaleci | `messy blond hair, blue eyes, light skin, focused expression` |
| Topuzlu oyuncu | `black hair in a top bun, almond eyes, warm beige skin, cheerful smile` |

### Kurallar (oyunun görseli düzgün kesebilmesi için)

- **Arka plan düz ve tek renk olsun.** Beyaz en iyisidir. Gölge, gradyan ya da sahne olmasın.
- **Kafa kenarlara değmesin**, etrafında boşluk kalsın.
- **Kalın, koyu kontür** olsun. Oyun arka planı kenardan başlayarak siler, kontür yüzün içini korur.
- Sadece kafa ve saç olsun, boyun ya da omuz olmasın.
- Bütün takım aynı stilde görünsün diye **her oyuncu için aynı komutu** kullan, sadece köşeli parantezli kısmı değiştir.

## 2. Oyuna yükle

1. Oyunu aç, **Kariyer**'e gir.
2. Kadrodan oyuncuyu seç, **Yüzü düzenle**'ye bas.
3. En üstteki **Görsel yükle** butonuna bas ve indirdiğin resmi seç.
4. Oyun arka planı siler ve kafayı kırpar. Önizlemede önden ve yandan nasıl göründüğüne bak.
5. **Saç ve sakal rengi**'ni görseldeki saça yakın bir renk yap. Oyuncu arkasını döndüğünde bu renk görünür.
6. **Kaydet**.

Arka plan silinmezse resmi düz beyaz arka planla yeniden üret. Windows'taki Paint'in "Arka planı kaldır" özelliğiyle şeffaf PNG yapıp onu da yükleyebilirsin. Görseli kaldırırsan oyuncu eski çizilmiş yüzüne döner.

## Not

Görseller tarayıcının hafızasına kaydedilir. Oyuncu başına yaklaşık 20 KB yer kaplar, 13 oyuncunun hepsine görsel koyabilirsin.
