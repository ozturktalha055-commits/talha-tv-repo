var BASE = "https://dizipal1603.com";
function getPage(url, referer) {
  return Talha.http.get(url, { timeout: 20000, headers: { "Accept": "text/html,application/xhtml+xml", "Referer": referer || BASE + "/" } }).then(function (r) {
    if (!r || !r.ok) throw new Error("Dizipal HTTP " + (r ? r.status : "yanıt yok"));
    if (!r.body || r.body.length < 100) throw new Error("Dizipal sayfası boş");
    return Talha.html(r.body);
  });
}
function cleanText(node) { return node ? String(node.textContent || "").replace(/\s+/g, " ").trim() : ""; }
function absolute(value, base) { try { var u = new URL(value, base); return /^https?:$/.test(u.protocol) ? u.toString() : ""; } catch (e) { return ""; } }
function imageOf(a, base) { var img = a && a.querySelector("img"); return img ? absolute(img.getAttribute("data-src") || img.getAttribute("data-lazy-src") || img.getAttribute("data-original") || img.getAttribute("src"), base) : ""; }
function cardItems(doc, pageUrl) {
  var out = [], seen = {};
  Array.prototype.forEach.call(doc.querySelectorAll("a[href]"), function (a) {
    var href = absolute(a.getAttribute("href"), pageUrl), path = ""; if (!href) return;
    try { path = new URL(href).pathname; } catch (e) { return; }
    var match = path.match(/^\/(movies|series)\/([^/]+)\/?$/i); if (!match || seen[href]) return;
    var img = a.querySelector("img"), title = cleanText(a.querySelector("h2,h3,h4,[class*=title]")) || (img && (img.getAttribute("alt") || img.getAttribute("title"))) || a.getAttribute("aria-label") || a.getAttribute("title") || cleanText(a);
    title = String(title || "").replace(/\s+/g, " ").trim(); if (!title || title.length > 180) return;
    var info = cleanText(a), year = (info.match(/\b(?:19|20)\d{2}\b/) || [""])[0]; seen[href] = true;
    out.push({ id: href, title: title, type: match[1].toLowerCase() === "series" ? "series" : "movie", year: year, poster: imageOf(a, pageUrl), url: href });
  });
  return out;
}
function detailFrom(doc, item) {
  var title = cleanText(doc.querySelector("h1")) || item.title, meta = doc.querySelector('meta[name="description"]'), og = doc.querySelector('meta[property="og:image"]');
  var episodes = [], seen = {};
  Array.prototype.forEach.call(doc.querySelectorAll('a[href*="/bolum/"]'), function (a) {
    var href = absolute(a.getAttribute("href"), item.url); if (!href || seen[href]) return;
    var label = cleanText(a.querySelector("h2,h3,h4,[class*=title]")) || a.getAttribute("aria-label") || cleanText(a); if (!label) return;
    var path = ""; try { path = new URL(href).pathname; } catch (e) { }
    var nums = (label + " " + path).match(/(?:sezon\s*)?(\d+)\s*[x×]\s*(\d+)|(?:sezon\s*)(\d+).*?(?:bölüm|bolum)\s*(\d+)|(?:bölüm|bolum)\s*(\d+)/i);
    var season = nums ? +(nums[1] || nums[3] || 1) : 1, episode = nums ? +(nums[2] || nums[4] || nums[5] || episodes.length + 1) : episodes.length + 1;
    seen[href] = true; episodes.push({ id: href, url: href, title: label, season: season, episode: episode });
  });
  episodes.sort(function (a, b) { return a.season - b.season || a.episode - b.episode; });
  return { title: title, description: meta ? meta.getAttribute("content") || "" : "", poster: og ? absolute(og.getAttribute("content"), item.url) : item.poster, year: item.year || "", genres: [], episodes: episodes };
}
function trySearch(urls, index) {
  if (index >= urls.length) return Promise.resolve([]);
  return getPage(urls[index], BASE + "/").then(function (doc) { return cardItems(doc, urls[index]).slice(0, 100); }).catch(function () { return trySearch(urls, index + 1); });
}
registerProvider({
  getMainPage: function () {
    return getPage(BASE + "/", BASE + "/").then(function (doc) {
      var all = cardItems(doc, BASE + "/"), movies = all.filter(function (x) { return x.type === "movie"; }), series = all.filter(function (x) { return x.type === "series"; }), rows = [];
      if (movies.length) rows.push({ name: "Dizipal · Filmler", items: movies });
      if (series.length) rows.push({ name: "Dizipal · Diziler", items: series });
      return rows;
    }).catch(function (error) {
      Talha.log("Katalog HTTP ile alınamadı; Dizipal site kartı gösteriliyor: " + error.message);
      return [{ name: "Dizipal", items: [{ id: "dizipal-site-home", title: "Dizipal’ı aç", type: "movie", year: "", poster: "", url: BASE + "/", _dizipalHome: true }] }];
    });
  },
  search: function (query, page) {
    var q = String(query || "").trim(); if (!q) return Promise.resolve([]);
    var enc = encodeURIComponent(q), p = Math.max(1, Number(page) || 1);
    return trySearch([BASE + "/arama?q=" + enc + (p > 1 ? "&page=" + p : ""), BASE + "/search?q=" + enc + (p > 1 ? "&page=" + p : ""), BASE + "/?s=" + enc + (p > 1 ? "&page=" + p : "")], 0);
  },
  load: function (item) {
    if (!item || !item.url) return Promise.reject(new Error("İçerik adresi eksik"));
    if (item._dizipalHome || item.id === "dizipal-site-home") return Promise.resolve({ title: "Dizipal", description: "Dizipal kataloğunu uygulama içindeki sayfada aç.", poster: "", year: "", genres: [], episodes: [] });
    return getPage(item.url, BASE + "/").then(function (doc) { return detailFrom(doc, item); });
  },
  loadStreams: function (target) {
    var url = target && target.url;
    if (!url || !/^https:\/\/dizipal1603\.com\//i.test(url)) return [];
    return [{ name: "Dizipal site oynatıcısı", url: url, type: "embed", showSitePlayer: true, headers: { Referer: BASE + "/" } }];
  }
});
