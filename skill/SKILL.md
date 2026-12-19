---
name: icono
description: Design, extend, convert and review coherent SVG UI icon sets using a shared design DNA and family rules. Use for temalı ikon üretimi, botanical and nature icon collections, özgün SVG ikon seti, ikon ailesi, mevcut sete ikon ekleme, outline, solid, duotone or two-tone variants, and visual icon audits. Skip app launcher artwork, logos and generic illustrations.
---

# Icono

Kullanıcının dilinde çalış. Kavramı ve geometriyi sen tasarla. Ölçüm ve karşılaştırma için yerel araçları kullan. Harici model veya servis gerekmez.

## Önce bağlamı belirle

- Hedef koleksiyonun kökünü bul. Varsa önce `icon-system.json`, `manifest.json`, ilgili `families/*.json` ve komşu SVG'leri oku. Skill dizinini çıktı hedefi olarak kullanma.
- Ürün bağlamını, kavramları, hedef boyutları, stilleri ve istenen çıktıyı belirle. Yalnızca sonucu değiştirecek belirsizlikleri sor. Yeni sette varsayımları belirt. Mevcut DNA'yı açık talep olmadan değiştirme.
- [Tasarım ve dosya sözleşmesini](references/design.md) üretim veya değişiklik öncesi oku. [Denetim rehberini](references/review.md) kontrol ve önizleme için kullan.

## İsteğe göre çalış

**Temalı üretim** — Bir konu veya görsel çağrışım istenirse [tema rehberini](references/themes.md) oku. Pilotları temadan seç.

**Yeni koleksiyon** — Yeni bir dizinde DNA ve manifest oluştur. Önce istenen listeden farklı geometrileri temsil eden en fazla beş kavram çiz. Tema ve liste belirtilmemiş genel arayüz işlerinde home, search, folder, settings ve user kullan. Küçük bir talebe fazladan ikon ekleme. İlk plakayı denetle ve göster. Daha büyük etkileşimli işlerde tasarım dilini kullanıcıyla netleştir. Kullanıcı tek seferde teslim istediyse veya iş otomatikse varsayımları kaydedip aileler halinde devam et.

**Genişletme** — İlgili aileden mümkünse 2–5 örnek seç. Mevcut dosyaların özetlerini al, kimlik, takma ad ve metafor çakışmalarını kontrol et. Yeni SVG'leri ve manifest kayıtlarını ekle. Eski ikonların özetlerini karşılaştır. Eski kayıtlarda veya kaynaklarda istemsiz fark varsa teslimden önce kendi değişikliklerini düzelt.

**Stil dönüşümü** — [Stil rehberinden](references/styles.md) hedef bölümü oku. Aynı kavramın kaynak ve hedef sürümünü yan yana incele. Kaynağı koru. Sadece gerçekten üretilen varyantları kaydet.

**Referanstan öğrenme** — Kullanımı yetkili örneklerde ölçülen özelliklerle görsel yorumları ayır. [Tasarım rehberindeki](references/design.md) profil yöntemini izle. Profil önerisini onay almadan DNA'ya dönüştürme.

**Denetim veya onarım** — Salt denetimde kaynakları değiştirme. Onarım istenirse güvenli normalizasyonları uygula. Geometri değişikliklerini önizlemede karşılaştır. En çok iki otomatik düzeltme turu yap. Kalan sorunları ikon ve kural bazında bildir.

**Teslim** — Yeni veya değişen ikonları set içinde incele. Raporla birlikte kaynak, manifest ve önizleme yollarını ver. Otomatik kontrolleri, görsel incelemeyi ve yapılmayan kontrolleri ayır. Bloklayıcı hata varken yayın paketi üretme. [Dışa aktarım](references/styles.md#dışa-aktarım) yalnızca istendiğinde uygulanır.
