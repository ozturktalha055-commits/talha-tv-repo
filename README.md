# Talha TV + Cloudstream Repo

Talha TV eklentileri ve Cloudstream CS3 listesi aynı GitHub deposunda tutulur.

## Talha TV

Uygulamada **Eklentiler → Repolar** bölümüne şu depo adresini ekle:

`https://raw.githubusercontent.com/ozturktalha055-commits/talha-tv-repo/main/repo.json`

Talha TV, `repo.json` içindeki `plugins` listesinden `talha-plugins-v2.json` dosyasını okur. Dizipal sağlayıcısı `talha/dizipal/index.js` girişinden kurulur; ana sayfa katalogu, arama, dizi bölüm listesi ve site oynatıcısını sunar.

## Cloudstream

Cloudstream listesi `repo.json` içindeki `pluginLists` alanından `plugins.json` dosyasına gider. Bu dosyadaki Cloudstream kayıtları Talha TV eklenti listesinden ayrı tutulur.

## Dosyalar

- `repo.json` — iki istemci için depo tanımı
- `talha-plugins-v2.json` — Talha TV JS eklenti listesi
- `talha/dizipal/index.js` — Dizipal Talha TV sağlayıcısı
- `plugins.json` — Cloudstream eklenti listesi
- `builds/` — Cloudstream `.cs3` derlemeleri

