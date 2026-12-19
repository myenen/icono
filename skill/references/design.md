# Tasarım ve dosya sözleşmesi

Yeni bir outline projesi için denetim rehberindeki init komutunu kullan veya [örnek DNA](../assets/icon-system.json) dosyasını kopyalayıp systemId ve brief'e ait değerleri ayarla. Mevcut proje farklı bir sözleşme kullanıyorsa onu koru.

Manifest örneği

```json
{
  "schemaVersion": 1,
  "systemId": "demo",
  "icons": [{
    "id": "folder", "label": "Folder", "family": "folder",
    "concept": "file container", "keyline": "horizontal",
    "aliases": [], "tags": ["files"],
    "variants": {"outline": "icons/outline/folder.svg"},
    "status": "draft"
  }]
}
```

Kimlikleri küçük harfli kebab-case tut. Bir varyant için aynı kayda stil yolunu ekle. Farklı bir eylem için yeni kayıt aç, örneğin folder-plus için base=folder ve modifier=plus. Görsel kontrol tamamlanana kadar draft kullan. Stil kapsamını DNA'daki styles listesine göre kontrol et.

## Geometri

24 birimlik varsayılan tuvalde 2 birim güvenli alan ve 1.75 çizgi için merkez hattını 2.875–21.125 arasında tut. Ana yatay ve dikey çizgileri 0.25 adıma oturt. Kontrol noktalarını zorla yuvarlama. Yatay nesneleri geniş, dikeyleri uzun tut. Daireyi kareye göre biraz büyüterek algılanan ağırlığı karşılaştır. Sapmaları gerekçelendir.

Önce dış konturu, sonra zorunlu iç işareti çiz. 16 px ölçekte kapanan aralıkları genişlet veya ikincil ayrıntıyı çıkar. İki şeklin kesiştiği yerde üst üste binen çizgileri temizle. Optik merkezi tüm setle karşılaştır.

## Aile

Örneğin folder, folder-open ve folder-plus aynı sekmenin yüksekliğini, eğimini ve gövde yarıçapını paylaşır. Rozet konumunu, yarıçapını ve çizgi boşluğunu aile kaydında sakla. Aynı eylemin işaretini diğer ailelerde de kullan. Rozet altında kalan konturu geometriyle kes. Arka plan rengiyle örtme. Yalnızca anlamı izin veren yön çiftlerini aynala.

## Profil

Mümkünse 5–10 veya daha fazla yetkili SVG'yi güvenli bir ayrıştırıcıyla incele. Farklı grid ve stilleri ayrı grupla. Grup başına örnek sayısı, viewBox, çizgi genişliği dağılımı, uç, birleşim, yarıçap, dolgu, katman ve görünür kenar paylarını kaydet. Ölçülemeyenleri boş bırak. Metafor, perspektif ve detay yoğunluğu yorumlarına örnek ve güven düzeyi ekle. Sonucu inferred-profile.json olarak sun. Az örnek veya çelişkili ölçü varsa belirsizliği bildir.
