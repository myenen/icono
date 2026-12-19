# Stil rehberi

- **Outline** — Dış çizgi ve iç işaretler aynı çizgi dilini paylaşır. Kök üzerinde fill="none", stroke="currentColor" ve DNA'nın width, cap, join değerlerini kullan. Örneğin arama sapını mercek çemberine teğet değil, merkezden çıkan diyagonal doğrultusunda bağla.
- **Solid** — Dış silueti kapalı şekillerle yeniden çiz. Mercek deliği veya evin kapısı gibi anlamı taşıyan boşlukları ters yönlü alt yol ya da evenodd ile aç. Küçük ölçekte kapanan boşlukları büyüt. Çizgi rengini dolguya taşımak tek başına dönüşüm sağlamaz.
- **Duotone** — Önce secondary dolguyu DNA'daki secondaryOpacity ile çiz. Üstte primary kontur veya ana biçimi tam opak tut. İkisi de currentColor kullanır. Kesişen yarı saydam yüzeylerin koyulaşmasını kontrol et.
- **Two-tone** — Ana öğeye primary, anlamlı vurguya secondary renk tokenını uygula. Örneğin dosyada kıvrım ikincil olabilir. Her iki renk eşitlendiğinde de kat ve gövde ayrılmalı. Katman rolleri eşleşiyorsa duotone geometrisini yeniden kullan.

Katmanlı stillerde data-role="secondary" ve data-role="primary" kullan. Stilleri aynı ölçekte ve iki zeminde karşılaştır. Yerel yardımcı tek stilli outline ve iki dolgulu path kullanan duotone setlerini destekler.

## Dışa aktarım

İstenen hedefleri dist altında kimliğe ve stile göre sıralı üret. Kaynakları değiştirme. Sürüm ve bilinen kaynak/lisans bilgilerini ekle. Bilinmeyen hakları varsayma.

- SVG için viewBox ve renk tokenlarını koru.
- Sprite için symbol kimliklerine set, stil ve ikon öneki ekle. İç kimliklerle referanslarını birlikte güncelle. Çakışma testi yap.
- React TSX için size, primary, secondary, className, title, aria-label ve SVG özelliklerini destekle. Dekoratif kullanımda aria-hidden, anlamlı kullanımda erişilebilir ad sağla. Derlemeyi test et.

İki üretimin dosya içeriklerini karşılaştır. Kullanılmayan hedefler veya doğrulanmamış varyantlar için başarı bildirme.
