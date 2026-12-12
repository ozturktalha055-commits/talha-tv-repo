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
registerProvider({
  getMainPage: function () {
    return request(BASE + "/").then(function (doc) {
      return [{ name: "FullHDFilmizlesene", items: withFeaturedFilm(cards(doc, BASE + "/")) }];
    }).catch(function (e) {
      Talha.log("Katalog alınamadı; site açma kartı gösteriliyor: " + e.message);
      return [{ name: "FullHDFilmizlesene", items: [FEATURED_FILM, homeTile()] }];
    });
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
