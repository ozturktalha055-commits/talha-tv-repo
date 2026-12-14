/* Yabancıdizi — Talha TV yönetim panelinden üretildi (şablon 2: yönlendirme/alan adı desteği, otomatik kart algılama). */
var CFG = {
  "id": "yabancidizi",
  "name": "Yabancıdizi",
  "base": "https://yabancidizi.news",
  "homePath": "/",
  "searchUrl": "/?s={q}",
  "itemSel": ".poster",
  "linkSel": "a[href]",
  "titleSel": "h2",
  "posterSel": "a > img",
  "descSel": "",
  "epSel": "",
  "type": "auto"
};
var ALIASES = [];

var ROOT = CFG.base;   /* sitenin gerçek adresi: yönlendirme olursa otomatik güncellenir */
var UA = "Mozilla/5.0 (Linux; Android 10; K) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/124.0.0.0 Mobile Safari/537.36";
var BAD_PATH = /\/(category|kategori|tag|etiket|page|sayfa|author|yazar|wp-|login|giris|kayit|register|iletisim|hakkimizda|contact|dmca|gizlilik|privacy|feed|search|ara|arama|takvim|takip|profil|uye|forum)(\/|$)/i;
var GOOD_PATH = /(dizi|film|izle|series|movie|anime|bolum|episode|watch|sezon)/i;

function hostOf(u) { try { return new URL(u).hostname.toLowerCase().replace(/^www\./, ""); } catch (e) { return ""; } }
function ours(u) { var h = hostOf(u); return !!h && (h === hostOf(CFG.base) || h === hostOf(ROOT) || ALIASES.indexOf(h) >= 0); }
function abs(v, base) { v = String(v || "").trim(); if (!v) return ""; try { var u = new URL(v, base || ROOT); return (u.protocol === "https:" || u.protocol === "http:") ? u.toString() : ""; } catch (e) { return ""; } }
function fresh(u) { try { if (ours(u)) return u; var x = new URL(u), b = new URL(ROOT); x.protocol = b.protocol; x.host = b.host; return x.toString(); } catch (e) { return u; } }
function txt(e) { return String((e && e.textContent) || "").replace(/\s+/g, " ").trim(); }
function pick(root, sel) { if (!sel || !root) return null; try { return root.querySelector(sel); } catch (e) { return null; } }
function pickAll(root, sel) { if (!sel || !root) return []; try { return root.querySelectorAll(sel); } catch (e) { return []; } }

function get(url) {
  return Talha.http.get(url, { timeout: 18000, headers: { "User-Agent": UA, "Referer": ROOT + "/", "Accept": "text/html,application/xhtml+xml,application/xml;q=0.9,*/*;q=0.8", "Accept-Language": "tr-TR,tr;q=0.9,en;q=0.8" } }).then(function (r) {
    if (!r) throw new Error("Yanıt yok");
    var body = r.body || "";
    if (!r.ok) {
      var why = r.error ? " (" + r.error + ")" : "";
      if (/^(403|429|503)$/.test(String(r.status)) && /just a moment|cf-chl|cloudflare|attention required/i.test(body)) throw new Error("Site Cloudflare korumasına takıldı (HTTP " + r.status + "). Uygulamanın kendi ağ isteği geçemiyor; site tarayıcıda açılıyor olsa bile burada engelleniyor.");
      throw new Error("HTTP " + r.status + why + " — " + url);
    }
    if (body.length < 50) throw new Error("Sayfa içeriği boş — " + url);
    if (r.url && /^https?:\/\//i.test(r.url)) {                    /* yönlendirme: yeni alan adını benimse */
      try { var nu = new URL(r.url); if (nu.host.toLowerCase() !== new URL(ROOT).host.toLowerCase()) ROOT = nu.protocol + "//" + nu.host; } catch (e) { }
    }
    return { html: body, url: r.url || url, status: r.status };
  });
}
function kindOf(href) { return CFG.type === "series" ? "series" : CFG.type === "auto" ? (/\/(dizi|diziler|series|sezon|cizgi|çizgi|anime)/i.test(href) ? "series" : "movie") : "movie"; }
function srcOf(img) {
  if (!img) return "";
  var ss = img.getAttribute("data-srcset") || img.getAttribute("srcset") || "", v = "";
  v = img.getAttribute("data-src") || img.getAttribute("data-lazy-src") || img.getAttribute("data-original") || img.getAttribute("data-lazy") || img.getAttribute("data-img") || img.getAttribute("data-image") || "";
  if (!v || /^data:/i.test(v)) v = ss ? ss.split(",")[0].trim().split(/\s+/)[0] : "";
  if (!v || /^data:/i.test(v)) v = img.getAttribute("src") || "";
  return /^data:/i.test(v) ? "" : v;
}
function posterOf(img, n, base) {
  var v = srcOf(img);
  if (!v && n) {                                           /* <picture><source> */
    var so = n.querySelector("source[srcset],source[data-srcset]");
    if (so) v = (so.getAttribute("data-srcset") || so.getAttribute("srcset") || "").split(",")[0].trim().split(/\s+/)[0];
  }
  if (!v && n) {                                           /* arka plan resmi */
    var st = n.querySelector("[style*='url(']") || (n.getAttribute && n.getAttribute("style") && n), m = st && (st.getAttribute("style") || "").match(/url\(["']?([^"')]+)/i);
    if (m) v = m[1];
  }
  if (!v && n) { var any = n.querySelector("[data-bg],[data-background]"); if (any) v = any.getAttribute("data-bg") || any.getAttribute("data-background") || ""; }
  return abs(v, base);
}
function cleanTitle(t) {
  return String(t || "").replace(/\s+/g, " ").replace(/\s*(türkçe|turkce)?\s*(altyazılı|dublaj(lı)?)?\s*(film|dizi|bölüm)?\s*izle\s*$/i, "").replace(/^\s*izle\s*[-:]?\s*/i, "").trim();
}
function nearImg(a) {
  var n = a;
  for (var i = 0; i < 4 && n; i++, n = n.parentElement) {
    var im = n.querySelector && n.querySelector("img");
    if (im && (i === 0 || n.querySelectorAll("a[href]").length <= 3)) return { img: im, node: n };
    if (n.querySelectorAll && n.querySelectorAll("a[href]").length > 3) break;     /* komşu kartlara taşma */
  }
  return { img: null, node: a };
}
function makeCard(n, a, out, seen, mode, base) {
  var href = abs(a.getAttribute("href"), base);
  if (!href || !ours(href) || seen[href]) return;
  var path = ""; try { path = new URL(href).pathname; } catch (e) { return; }
  if (path === "/" || path === "") return;
  var sg = path.split("/").filter(Boolean);
  if (sg.length > 2 && /^(dizi|diziler|series|anime)$/i.test(sg[0]) && /^(sezon|season|bolum|bölüm|episode)/i.test(sg[2])) {   /* .../dizi/ad/sezon-4 -> .../dizi/ad */
    href = href.replace(/^(https?:\/\/[^\/]+)[^?#]*/, "$1/" + sg[0] + "/" + sg[1]);
    if (seen[href]) return;
  }
  if (mode !== "sel" && BAD_PATH.test(path)) return;
  var img = mode === "sel" ? (pick(n, CFG.posterSel || "img") || n.querySelector("img")) : n.querySelector("img");
  var tEl = mode === "sel" ? pick(n, CFG.titleSel) : null;
  var head = n.querySelector && n.querySelector("h1,h2,h3,h4,h5,[class*=title],[class*=name],[class*=baslik],[class*=isim]");
  var title = txt(tEl) || txt(head) || (img && (img.getAttribute("alt") || img.getAttribute("title"))) || a.getAttribute("title") || a.getAttribute("aria-label") || txt(a);
  title = cleanTitle(title);
  if (title.length < 2 || title.length > 140) return;
  var yr = (txt(n).match(/\b(?:19|20)\d{2}\b/) || [""])[0];
  seen[href] = true;
  out.push({ id: CFG.id + ":" + href, title: title, type: kindOf(href), year: yr, rating: "", poster: posterOf(img, n, base), url: href });
}
/* Katman 1: senin seçicilerin. Katman 2: resimli bağlantılar. Katman 3: içerik gibi görünen bağlantılar. */
function cards(html, base) {
  var doc = Talha.html(html), nodes = pickAll(doc, CFG.itemSel), out = [], seen = {}, i, n, a, l;
  out.layers = [];
  for (i = 0; i < nodes.length && out.length < 60; i++) {
    n = nodes[i];
    if (n.closest && n.closest("nav, header, footer, aside, .menu, .navbar, #menu, #search-results, .footer")) continue;
    a = (n.tagName === "A" && !CFG.linkSel) ? n : pick(n, CFG.linkSel || "a");
    if (!a && n.tagName === "A") a = n;
    if (a) makeCard(n, a, out, seen, "sel", base);
  }
  out.nSel = nodes.length; out.layers.push("seçici:" + out.length);
  var links = doc.querySelectorAll("a[href]");
  out.nLinks = links.length;
  if (out.length < 4) {
    for (i = 0; i < links.length && out.length < 60; i++) {
      l = links[i];
      if (!l.querySelector("img, picture, [style*='url(']")) continue;
      if (l.closest && l.closest("nav, header, footer, .menu, .navbar, #menu")) continue;
      makeCard(l, l, out, seen, "img", base);
    }
    out.layers.push("resimli:" + out.length);
  }
  if (out.length < 4) {
    for (i = 0; i < links.length && out.length < 60; i++) {
      l = links[i];
      if (l.closest && l.closest("nav, header, footer, .menu, .navbar, #menu, aside")) continue;
      var h = abs(l.getAttribute("href"), base), p = "";
      if (!h || !ours(h)) continue;
      try { p = new URL(h).pathname; } catch (e) { continue; }
      var segs = p.split("/").filter(Boolean);
      if (!segs.length || BAD_PATH.test(p)) continue;
      if (!(GOOD_PATH.test(p) || segs[segs.length - 1].indexOf("-") > 0)) continue;
      var near = nearImg(l);
      makeCard(near.node, l, out, seen, "link", base);
    }
    out.layers.push("bağlantı:" + out.length);
  }
  out.title = txt(doc.querySelector("title"));
  return out;
}
function nothing(res, items) {
  var hint = /just a moment|cf-chl|attention required/i.test(res.html) ? " Sayfa bir Cloudflare/robot doğrulaması gibi görünüyor." : (res.html.length < 4000 || (items.nLinks || 0) < 10 ? " Sayfa çok kısa/boş; içerik JavaScript ile yükleniyor olabilir." : "");
  return "Kart bulunamadı. Adres: " + res.url + " · sayfa başlığı: “" + (items.title || "yok") + "” · bağlantı: " + (items.nLinks || 0) + " · kart seçicisi eşleşen: " + (items.nSel || 0) + " · denenen: " + (items.layers || []).join(", ") + "." + hint + " Ana adres/ana yol yanlışsa panelden düzeltip eklentiyi yeniden üret.";
}
function metaOf(doc, s) { var e = pick(doc, s); return e ? (e.getAttribute("content") || "") : ""; }

registerProvider({
  getMainPage: function () {
    return get(abs(CFG.homePath || "/", CFG.base)).then(function (res) {
      var items = cards(res.html, res.url);
      if (!items.length) throw new Error(nothing(res, items));
      return [{ name: CFG.name, items: items.slice(0, 40) }];
    });
  },
  search: function (query) {
    var q = String(query || "").trim(); if (!q) return [];
    return get(abs(String(CFG.searchUrl || "/?s={q}").replace("{q}", encodeURIComponent(q)), CFG.base)).then(function (res) { return cards(res.html, res.url); });
  },
  load: function (item) {
    var url = fresh(item.url);
    return get(url).then(function (res) {
      var doc = Talha.html(res.html), title = metaOf(doc, 'meta[property="og:title"]') || txt(doc.querySelector("h1")) || item.title;
      title = String(title).replace(/\s+[|–-]\s+[^|–-]*$/, "").replace(/\s+izle\s*$/i, "").trim() || item.title;
      var d = pick(doc, CFG.descSel), desc = (d ? txt(d) : "") || metaOf(doc, 'meta[name="description"]') || metaOf(doc, 'meta[property="og:description"]');
      var episodes = [], seen = {}, nodes = pickAll(doc, CFG.epSel), i;
      if (!nodes.length && CFG.type !== "movie") {            /* seçici yoksa: bölüm/sezon geçen bağlantılar */
        var all = doc.querySelectorAll("a[href]"), keep = [];
        for (i = 0; i < all.length; i++) if (/(sezon|bolum|bölüm|episode)[-/ ]?\d*/i.test(all[i].getAttribute("href") || "")) keep.push(all[i]);
        nodes = keep;
      }
      for (i = 0; i < nodes.length; i++) {
        var a = nodes[i], href = abs(a.getAttribute("href"), res.url);
        if (!href || !ours(href) || seen[href] || href === url) continue;
        seen[href] = true;
        var label = txt(a), s = (label.match(/(\d+)\s*\.?\s*sezon/i) || href.match(/sezon-?(\d+)/i) || [0, 1])[1];
        var e = (label.match(/(\d+)\s*\.?\s*b[öo]l[üu]m/i) || href.match(/b[öo]l[üu]m-?(\d+)/i) || [0, episodes.length + 1])[1];
        episodes.push({ id: href, url: href, title: label || (e + ". Bölüm"), season: +s || 1, episode: +e || episodes.length + 1, duration: 0 });
      }
      return { title: title, description: desc, poster: abs(metaOf(doc, 'meta[property="og:image"]'), res.url) || item.poster, year: item.year || "", genres: [], episodes: episodes };
    });
  },
  loadStreams: function (target) {
    var url = fresh(target && target.url);
    if (!ours(url)) throw new Error("Desteklenmeyen site adresi");
    return [{ name: CFG.name, url: url, type: "embed", showSitePlayer: true, headers: { Referer: ROOT + "/" } }];
  }
});
