# Talha TV + Cloudstream Repo

Bu repo, TalhaTV-AndroidTV v36 eklenti sistemine göre hazırlanmış JavaScript örnek sağlayıcısı ile ileride eklenecek Cloudstream CS3 eklentilerini aynı katalogda listeler.

## Talha TV

Ayarlar → Eklentiler → Repolar bölümüne şu adresi ekle:

`https://raw.githubusercontent.com/ozturktalha055-commits/talha-tv-repo/main/repo.json`

Uygulama `repo.json` içindeki `plugins` alanını okur; kayıt `id`, `version` ve `entry` alanlarını kullanır. JS sağlayıcısı `Talha.http` ağ köprüsüyle çalışacak şekilde tasarlanmalıdır. Bu repodaki örnek sağlayıcı, arama ve akış akışını göstermek için mock veri kullanır.

## Cloudstream

`repo.json` içinde Cloudstream için `manifestVersion` ve `pluginLists` alanları da bulunur. `plugins.json` kaydındaki `url`, gelecekteki `builds/OrnekSinema.cs3` dosyasını gösterir. CS3 henüz derlenip eklenmediği için Cloudstream kurulumu şu an hazır değildir.

## Dosyalar

- `repo.json` — ortak depo tanımı
- `plugins.json` — iki platformun alanlarını taşıyan katalog
- `talha/ornek-sinema/index.js` — Talha TV mock sağlayıcısı
- `builds/` — Cloudstream CS3 derlemesi için hedef klasör
