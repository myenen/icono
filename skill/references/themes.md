# Temalı koleksiyon üretimi

Kullanıcı doğa, deniz, uzay gibi bir tema verdiğinde önce kapsamı belirle. “Yaprak ve çiçek ikonları” konu seçer (subject). “Yaprak biçimli arama ikonu” bir arayüz kavramının biçimini değiştirir (form). Belirsizse ve iki yorum farklı teslimlere yol açıyorsa kısa bir tercih sor. Açık listeyi ve önceki stil seçimlerini koru.

## Konu seçimi

1. Ürünün gerektirdiği kavramları ailelere ayır. Örneğin botanik için büyüme, çiçekler, ağaçlar, tohumlar ve habitat. Kullanıcının istediği kapsam dışına çıkma. Bir bitki bakım uygulamasında sulama eylemiyle su damlasını ayrı düşün.
2. Her kavram için belirleyici bir siluet özelliği yaz. Yaprak tek sivri uç ve damar taşır. Filiz ortak sapta ayrılan iki yapraktır. Çiçekte merkez etrafında ayrı taç yapraklar okunur. Aynı şekle farklı adlar verme.
3. Tema ile çizim stilini ayrı seç. Duotone için gövde ve tamamlayıcı hacmi iki opaklıkta ayır. Outline için aynı ayrımı iç çizgi veya boşlukla kur. Renk çıkarıldığında kavram korunmalı.
4. Yeni projede tema kurallarını icon-system.json içindeki theme alanına kaydet. [Botanik profili](../assets/botanical.json) bir örnektir. Başka temalarda id, scope, motifs ve pilot alanlarını yeni konuya göre düzenle. Manifestte motif alanına ilgili motif anahtarını, signature alanına ayırt edici özelliği yaz. Pilot listesi adaydır, kullanıcı listesini genişletmez.
5. Pilotları farklı siluetlerden seç. Etiketsiz, nötr renkli 16 ve 24 px önizlemelerde yakın kavramları eşleştir. Özellikle filiz ve fidan, lale ve çiçek, palamut ve mantar çiftlerinde ayırıcı özelliğin görünmesini kontrol et. Karışıyorsa ana kütleyi değiştir. Detay eklemeyi son seçenek olarak değerlendir.

## Biçim seçimi

Arayüz eyleminin alışılmış işaretini koru. Örneğin arama merceğinin dış çeperini yaprak ucu gibi daraltırken sapı ve iç boşluğu koru. Her ikona aynı rozeti yapıştırma. Önceki seti genişletirken mevcut DNA ve tema sözlüğünü kullan. Yeni bir motif gerektiren tasarımda sözlüğü değiştirmeden önce kullanıcıyla netleştir.

## Hazır başlangıç

```sh
node "$SKILL/scripts/icono.ts" init "$SET" filiz --theme botanical
```

Bu komut boş bir duotone projesi ve botanik profili oluşturur. SVG'leri agent çizer. Başka stil istendiğinde o stilin sözleşmesini kullan ve profili yeni DNA'ya ayrı ekle. Denetim, beyan edilen motif ve açıklamayı kontrol eder. Görsel uygunluğu plaka üzerinden değerlendir.
