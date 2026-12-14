/* https://dizipal3092.live — Talha TV yönetim panelinden üretildi. Seçiciler sitenin HTML'ine göre ayarlanır. */
var CFG = {
  "id": "https-dizipal3092-live-api-v1",
  "name": "https://dizipal3092.live",
  "base": "https://dizipal3092.live",
  "homePath": "/",
  "searchUrl": "/?s={q}",
  "itemSel": "article, .item, .movie",
  "linkSel": "a",
  "titleSel": "",
  "posterSel": "img",
  "descSel": "",
  "epSel": "",
  "type": "movie"
};
var ALIASES = [];

function hostOf(u) { try { return new URL(u).hostname.toLowerCase().replace(/^www\./, ""); } catch (e) { return ""; } }
function ours(u) { var h = hostOf(u); return !!h && (h === hostOf(CFG.base) || ALIASES.indexOf(h) >= 0); }
function abs(v, base) { try { var u = new URL(v, base || CFG.base); return (u.protocol === "https:" || u.protocol === "http:") ? u.toString() : ""; } catch (e) { return ""; } }
function fresh(u) { try { if (hostOf(u) === hostOf(CFG.base)) return u; var x = new URL(u), b = new URL(CFG.base); x.protocol = b.protocol; x.host = b.host; return x.toString(); } catch (e) { return u; } }
function txt(e) { return String((e && e.textContent) || "").replace(/\s+/g, " ").trim(); }
function pick(root, sel) { if (!sel) return null; try { return root.querySelector(sel); } catch (e) { return null; } }
function get(url) {
  return Talha.http.get(url, { timeout: 18000, headers: { "Referer": CFG.base + "/", "Accept": "text/html,application/xhtml+xml" } }).then(function (r) {
    if (!r || !r.ok) throw new Error("HTTP " + (r ? r.status : "yanıt yok"));
    if (!r.body || r.body.length < 50) throw new Error("Sayfa içeriği boş");
    return r.body;
  });
}
function kindOf(href) { return CFG.type === "series" ? "series" : CFG.type === "auto" ? (/\/(dizi|diziler|series|sezon)/i.test(href) ? "series" : "movie") : "movie"; }
function cards(html) {
  var doc = Talha.html(html), nodes = []; try { nodes = doc.querySelectorAll(CFG.itemSel); } catch (e) { }
  var out = [], seen = {};
  for (var i = 0; i < nodes.length && out.length < 60; i++) {
    var n = nodes[i], a = (n.tagName === "A" && !CFG.linkSel) ? n : pick(n, CFG.linkSel || "a");
    if (!a) continue;
    var href = abs(a.getAttribute("href"));
    if (!href || !ours(href) || seen[href] || href.replace(/\/$/, "") === CFG.base) continue;
    var img = pick(n, CFG.posterSel || "img"), tEl = pick(n, CFG.titleSel);
    var title = txt(tEl) || (img && img.getAttribute("alt")) || a.getAttribute("title") || txt(a);
    title = String(title || "").replace(/\s+/g, " ").replace(/\s*(film|dizi)?\s*izle\s*$/i, "").trim();
    if (title.length < 2 || title.length > 180) continue;
    var poster = img ? abs(img.getAttribute("data-src") || img.getAttribute("data-lazy-src") || img.getAttribute("data-original") || img.getAttribute("src")) : "";
    if (/^data:/i.test(poster)) poster = "";
    var yr = (txt(n).match(/\b(?:19|20)\d{2}\b/) || [""])[0];
    seen[href] = true;
    out.push({ id: CFG.id + ":" + href, title: "[" + CFG.name + "] " + title, type: kindOf(href), year: yr, rating: "", poster: poster, url: href });
  }
  return out;
}
function metaOf(doc, s) { var e = doc.querySelector(s); return e ? (e.getAttribute("content") || "") : ""; }

registerProvider({
  getMainPage: function () {
    return get(abs(CFG.homePath || "/")).then(function (h) { var items = cards(h); return items.length ? [{ name: CFG.name, items: items.slice(0, 40) }] : []; });
  },
  search: function (query) {
    var q = String(query || "").trim(); if (!q) return [];
    return get(abs(CFG.searchUrl.replace("{q}", encodeURIComponent(q)))).then(cards);
  },
  load: function (item) {
    var url = fresh(item.url);
    return get(url).then(function (h) {
      var doc = Talha.html(h), title = metaOf(doc, 'meta[property="og:title"]') || txt(doc.querySelector("h1")) || item.title;
      title = String(title).replace(/\s+[|–]\s+.*$/, "").replace(/\s+izle\s*$/i, "").trim();
      var d = pick(doc, CFG.descSel), desc = (d ? txt(d) : "") || metaOf(doc, 'meta[name="description"]') || metaOf(doc, 'meta[property="og:description"]');
      var episodes = [], seen = {}, nodes = [];
      if (CFG.epSel) { try { nodes = doc.querySelectorAll(CFG.epSel); } catch (e) { } }
      for (var i = 0; i < nodes.length; i++) {
        var a = nodes[i], href = abs(a.getAttribute("href"), url);
        if (!href || !ours(href) || seen[href]) continue;
        seen[href] = true;
        var label = txt(a), s = (label.match(/(\d+)\s*\.?\s*sezon/i) || href.match(/sezon-?(\d+)/i) || [0, 1])[1];
        var e = (label.match(/(\d+)\s*\.?\s*b[öo]l[üu]m/i) || href.match(/b[öo]l[üu]m-?(\d+)/i) || [0, episodes.length + 1])[1];
        episodes.push({ id: href, url: href, title: label || (e + ". Bölüm"), season: +s || 1, episode: +e || episodes.length + 1, duration: 0 });
      }
      return { title: title, description: desc, poster: abs(metaOf(doc, 'meta[property="og:image"]'), url) || item.poster, year: item.year || "", genres: [], episodes: episodes };
    });
  },
  loadStreams: function (target) {
    var url = fresh(target && target.url);
    if (!ours(url)) throw new Error("Desteklenmeyen site adresi");
    return [{ name: CFG.name, url: url, type: "embed", showSitePlayer: true, headers: { Referer: CFG.base + "/" } }];
  }
});
