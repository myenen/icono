# Yerel denetim ve görsel inceleme

SKILL değişkenini bu SKILL.md dosyasının bulunduğu mutlak dizine, SET değişkenini hedef koleksiyon dizinine ayarla. Node.js 24+ kullan. Bağımlılıklar eksikse bir kez `npm ci --prefix "$SKILL" --ignore-scripts --no-audit --no-fund` çalıştır. Komutlar yerelde çalışır.

```sh
node "$SKILL/scripts/icono.ts" init "$SET" demo
node "$SKILL/scripts/icono.ts" audit "$SET"
node "$SKILL/scripts/icono.ts" preview "$SET"
```

init yalnızca var olmayan dizin içindir. demo yerine set kimliğini ver. audit salt okunurdur ve JSON'u stdout'a yazar. preview başarılı kontrolden sonra preview/contact-sheet.png ve reports/audit.json dosyalarını yeniler. Çıkış kodları 0 otomatik kontrol geçti, 1 doğrulama hatası, 2 çalışma veya kullanım hatasıdır. Hata sonrası eski önizlemeyi yeni sonuç olarak sunma.

## Desteklenen outline biçimi

[Örnek DNA](../assets/icon-system.json) ile düz, yuvarlak uç ve birleşimli çizgiler kullan. Kökten miras alınan stil zorunludur. Örnek kaynak

```svg
<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.75" stroke-linecap="round" stroke-linejoin="round">
  <circle cx="10.5" cy="10.5" r="7.5"/>
  <path d="M15.8 15.8 21 21"/>
</svg>
```

Yalnızca path, circle ve rect kullan. rect için x, y, width, height ve isteğe bağlı rx kabul edilir. Dönüşümleri koordinatlara işle. XML bildirimi, yorum, DTD, entity, CSS, metin, olay, bağlantı ve diğer kaynakları reddet. Bilinmeyen SVG'yi doğrudan tarayıcıda açma. Kapsam dışı biçimlerde güvenli eşdeğer araç yoksa ilgili kontrolü yapılmadı olarak bildir.

## Görsel inceleme

Plakayı gerçek piksel boyutunda aç. Satırlar manifest sırasındadır. Solda açık, sağda koyu zemin bulunur. Her bölümde 16, 24, 32, 48 px ve büyütülmüş 24 birimlik kılavuz vardır. Küçük boyutta anlam kaybını, birleşen boşlukları, komşulara göre ağırlığı, rozet uyumunu ve birbirine karışan kavramları denetle. Her sorun için kimlik, boyut, gözlem ve öneri yaz. Düzeltmeden sonra aynı ölçüde yeniden karşılaştır. Sonucu otomatik rapordan ayrı kaydet.

## Duotone

init bir outline seti açar. Yeni duotone seti için üretimden önce styles değerini ["duotone"], design.strokeWidth değerini 0, colors.secondary değerini currentColor ve colors.secondaryOpacity değerini örneğin 0.32 yap. icons/duotone dizinini aç. Manifestte her ikonun tek varyantını duotone anahtarıyla bu dizine bağla. audit ve preview stili DNA'dan okur. Birden fazla stili tek manifestte denetleme henüz desteklenmez.

Kökte fill="currentColor" ve fill-rule="evenodd" kullan. İlk path üzerinde data-role="secondary" ve DNA ile eşleşen opacity, ikinci path üzerinde data-role="primary" kullan. İki yolu da kapat. Aynı path içindeki kesişimler evenodd nedeniyle delik açar. Her iki katmanın görünürlüğünü görsel olarak kontrol et.
