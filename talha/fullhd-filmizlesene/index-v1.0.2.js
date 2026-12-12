var BASE = "https://www.fullhdfilmizlesene.now";
var UA = "Mozilla/5.0 (Linux; Android 10) AppleWebKit/537.36 Chrome/120 Mobile Safari/537.36";
function request(url) {
  return Talha.http.get(url, { headers: { "Accept": "text/html,application/xhtml+xml", "Referer": BASE + "/", "User-Agent": UA }, timeout: 20000 })
    .then(function (r) { if (!r || !r.ok) throw new Error("FullHDFilmizlesene HTTP " + (r ? r.status : "yanıt yok")); return Talha.html(r.body || ""); });
}
function text(node) { return node ? String(node.textContent || "").replace(/\s+/g, " ").trim() : ""; }
function absolute(value, base) { try { var u = new URL(value, base); return /^https?:$/.test(u.protocol) ? u.toString() : ""; } catch (e) { return ""; } }
function image(node, pageUrl) {
  var img = node && (node.querySelector("img") || (node.matches && node.matches("img") ? node : null));
  return img ? absolute(img.getAttribute("data-src") || img.getAttribute("data-lazy-src") || img.getAttribute("src"), pageUrl) : "";
}
function cards(doc, pageUrl) {
  var out = [], seen = {};
  Array.prototype.forEach.call(doc.querySelectorAll('a[href*="/film/"]'), function (a) {
    var href = absolute(a.getAttribute("href"), pageUrl), path = "";
    if (!href) return;
    try { var u = new URL(href); if (u.hostname !== new URL(BASE).hostname) return; path = u.pathname; } catch (e) { return; }
    if (!/^\/film\/[^/]+\/?$/i.test(path) || seen[href]) return;
    var card = a.closest("article,li,.film,.poster,.movie,.item,.film-kutu,.filmbox") || a;
    var img = card.querySelector("img");
    var title = text(card.querySelector("h2,h3,h4,.title,.film-adi")) || a.getAttribute("title") || a.getAttribute("aria-label") || text(a) || (img && (img.getAttribute("alt") || img.getAttribute("title")));
    if (!title) return;
    var info = text(card), year = (info.match(/\b(?:19|20)\d{2}\b/) || [""])[0];
    seen[href] = true;
    out.push({ id: href, title: title, type: "movie", year: year, poster: image(card, pageUrl), url: href });
  });
  return out;
}
function homeTile() {
  return { id: "fullhd-site-home", title: "FullHDFilmizlesene’yi aç", type: "movie", poster: "", url: BASE + "/", _fullhdHome: true };
}
var FEATURED_FILM = {
  id: BASE + "/film/minyonlar-ve-canavarlar-minions-monsters/",
  title: "Minyonlar ve Canavarlar (Minions & Monsters)",
  type: "movie",
  year: "2026",
  poster: "https://img.fullhdfilmizlesene.now/poster/izle-lg/minyonlar-ve-canavarlar-minions-monsters-63459.jpg",
  description: "Minyonlar ve Canavarlar (2026) Aile filmini Türkçe dublaj ve altyazı seçenekleriyle Full HD izleyebilirsiniz.",
  url: BASE + "/film/minyonlar-ve-canavarlar-minions-monsters/"
};
function withFeaturedFilm(items) {
  var out = [FEATURED_FILM], featuredUrl = FEATURED_FILM.url;
  (items || []).forEach(function (item) {
    if (item && item.url !== featuredUrl) out.push(item);
  });
  return out;
}
var FILM_GENRES = [
  { name: "Aile", slug: "aile", path: "/filmizle/aile-filmleri" },
  { name: "Aksiyon", slug: "aksiyon", path: "/filmizle/aksiyon-filmleri" },
  { name: "Animasyon", slug: "animasyon", path: "/filmizle/animasyon-filmleri-izle" },
  { name: "Belgesel", slug: "belgesel", path: "/filmizle/belgesel-filmleri" },
  { name: "Bilim Kurgu", slug: "bilim-kurgu", path: "/filmizle/bilim-kurgu-filmleri" },
  { name: "Dram", slug: "dram", path: "/filmizle/dram-filmler-izle" },
  { name: "Fantastik", slug: "fantastik", path: "/filmizle/fantastik-filmler" },
  { name: "Gerilim", slug: "gerilim", path: "/filmizle/gerilim-filmleri" },
  { name: "Gizem", slug: "gizem", path: "/filmizle/gizem-filmleri" },
  { name: "Hint", slug: "hint", path: "/filmizle/hint-filmleri" },
  { name: "Komedi", slug: "komedi", path: "/filmizle/komedi-filmleri" },
  { name: "Korku", slug: "korku", path: "/filmizle/korku-filmleri" },
  { name: "Macera", slug: "macera", path: "/filmizle/macera-filmleri-izle-1" },
  { name: "Polisiye", slug: "polisiye", path: "/filmizle/polisiye-filmleri" },
  { name: "Psikolojik", slug: "psikolojik", path: "/filmizle/psikolojik-filmler" },
  { name: "Romantik", slug: "romantik", path: "/filmizle/romantik-filmler" },
  { name: "Savaş", slug: "savas", path: "/filmizle/savas-filmleri" },
  { name: "Suç", slug: "suc", path: "/filmizle/suc-filmleri" },
  { name: "Tarih", slug: "tarih", path: "/filmizle/tarih-filmleri" },
  { name: "Western", slug: "western", path: "/filmizle/western-filmler" }
];
var HOME_ROWS = [
  { name: "Yeni Eklenen Filmler", path: "/", featured: true },
  { name: "En Çok İzlenen Filmler", path: "/en-cok-izlenen-filmler" },
  { name: "Aksiyon Filmleri", path: "/filmizle/aksiyon-filmleri" },
  { name: "Korku Filmleri", path: "/filmizle/korku-filmleri" },
  { name: "Bilim Kurgu Filmleri", path: "/filmizle/bilim-kurgu-filmleri" },
  { name: "Komedi Filmleri", path: "/filmizle/komedi-filmleri" },
  { name: "Animasyon Filmleri", path: "/filmizle/animasyon-filmleri-izle" },
  { name: "Aile Filmleri", path: "/filmizle/aile-filmleri" },
  { name: "Gerilim Filmleri", path: "/filmizle/gerilim-filmleri" },
  { name: "Dram Filmleri", path: "/filmizle/dram-filmler-izle" },
  { name: "Macera Filmleri", path: "/filmizle/macera-filmleri-izle-1" },
  { name: "Romantik Filmler", path: "/filmizle/romantik-filmler" }
];
function pageCount(doc) {
  var max = 1;
  Array.prototype.forEach.call(doc.querySelectorAll(".sayfalama a"), function (a) {
    var label = a.getAttribute("aria-label") || text(a), m = label.match(/(\d+)\s*$/);
    if (!m) m = String(a.getAttribute("href") || "").match(/\/(\d+)\/?(?:[?#].*)?$/);
    if (m) max = Math.max(max, +m[1] || 1);
  });
  return max;
}
function catalogPath(query) {
  if (query.genre) {
    for (var i = 0; i < FILM_GENRES.length; i++) if (FILM_GENRES[i].slug === query.genre) return FILM_GENRES[i].path;
    return "";
  }
  if (query.sort === "popularity" || query.sort === "trending" || query.sort === "rating") return query.sort === "rating" ? "/filmizle/imdb-puani-yuksek-filmler" : "/en-cok-izlenen-filmler";
  return "/";
}
function fullhdCatalog(query) {
  var q = query || {}, kind = String(q.kind || "both"), page = Math.max(1, +q.page || 1);
  if (kind === "series") return Promise.resolve({ items: [], total: 0, hasMore: false, page: page });
  var path = catalogPath(q);
  if (!path) return Promise.resolve({ items: [], total: 0, hasMore: false, page: page });
  var url = BASE + path + (page > 1 ? "/" + page : "");
  return request(url).then(function (doc) {
    var items = cards(doc, url), pages = pageCount(doc);
    return { items: items, total: pages * Math.max(items.length, 1), hasMore: page < pages, page: page };
  });
}
function fullhdHomeRows() {
  return Promise.all(HOME_ROWS.map(function (row) {
    var url = BASE + row.path;
    return request(url).then(function (doc) {
      var items = cards(doc, url);
      if (row.featured) items = withFeaturedFilm(items);
      return { name: row.name, items: items };
    }).catch(function (e) {
      Talha.log("FullHDFilmizlesene " + row.name + ": " + e.message);
      return { name: row.name, items: [] };
    });
  })).then(function (rows) {
    return rows.map(function (row) { row.items = row.items.slice(0, 24); return row; }).filter(function (row) { return row.items.length; });
  });
}
registerProvider({
  getMainPage: function () {
    return fullhdHomeRows().then(function (rows) {
      return rows.length ? rows : [{ name: "FullHDFilmizlesene", items: [FEATURED_FILM, homeTile()] }];
    });
  },
  getCatalogGenres: function () {
    return Promise.resolve(FILM_GENRES.map(function (g) { return { name: g.name, slug: g.slug }; }));
  },
  catalog: function (query) {
    return fullhdCatalog(query);
  },
  search: function (query, page) {
    var q = String(query || "").trim(); if (!q) return Promise.resolve([]);
    var path = "/arama/" + encodeURIComponent(q).replace(/%20/g, "+") + (Number(page) > 1 ? "/" + Number(page) : "");
    return request(BASE + path).then(function (doc) { return cards(doc, BASE + path); });
  },
  load: function (item) {
    if (!item || !item.url) return Promise.reject(new Error("İçerik adresi eksik"));
    if (item._fullhdHome || item.id === "fullhd-site-home") return Promise.resolve({ title: "FullHDFilmizlesene", description: "Site uygulama içinde açılır.", poster: "", year: "", genres: [], episodes: [] });
    return request(item.url).then(function (doc) {
      var title = text(doc.querySelector("h1")) || item.title;
      var meta = doc.querySelector('meta[name="description"]'), og = doc.querySelector('meta[property="og:image"]');
      var body = text(doc.body), year = (body.match(/\b(?:19|20)\d{2}\b/) || [""])[0] || item.year || "";
      return { title: title, description: meta ? meta.getAttribute("content") || "" : text(doc.querySelector(".ozet,.description,.film-aciklama,.film-bilgi")), poster: og ? absolute(og.getAttribute("content"), item.url) : image(doc.querySelector("main") || doc, item.url), year: year, genres: [], episodes: [] };
    }).catch(function (e) {
      if (item.url === FEATURED_FILM.url) return { title: FEATURED_FILM.title, description: FEATURED_FILM.description, poster: FEATURED_FILM.poster, year: FEATURED_FILM.year, genres: [], episodes: [] };
      throw e;
    });
  },
  loadStreams: function (target) {
    var url = target && target.url;
    if (!url || !/^https:\/\/www\.fullhdfilmizlesene\.now\//i.test(url)) return [];
    return [{ name: "FullHDFilmizlesene site oynatıcısı", url: url, type: "embed", showSitePlayer: true, headers: { Referer: BASE + "/" } }];
  },
  getSubtitles: function () { return []; }
});
