/* Talha TV v36 mock provider, adapted from the supplied example. */
var CATALOG = [
  { id: "bbb", title: "Big Buck Bunny", type: "movie", year: "2008", description: "Açık lisanslı test filmi.", stream: "https://download.blender.org/peach/bigbuckbunny_movies/BigBuckBunny_320x180.mp4", streamType: "mp4" },
  { id: "sintel", title: "Sintel", type: "movie", year: "2010", description: "Açık lisanslı test filmi.", stream: "https://bitdash-a.akamaihd.net/content/sintel/hls/playlist.m3u8", streamType: "hls" }
];

registerProvider({
  search: function (query, page) {
    var q = String(query || "").toLowerCase();
    return CATALOG.filter(function (x) { return x.title.toLowerCase().indexOf(q) !== -1; })
      .map(function (x) { return { id: x.id, title: x.title, type: x.type, year: x.year, poster: "", url: "" }; });
  },
  load: function (item) {
    var x = CATALOG.filter(function (c) { return c.id === item.id; })[0];
    if (!x) throw new Error("İçerik bulunamadı");
    return { title: x.title, description: x.description, poster: "", year: x.year, genres: ["Animasyon"], episodes: [] };
  },
  loadStreams: function (item) {
    var x = CATALOG.filter(function (c) { return c.id === item.id; })[0];
    return x ? [{ name: "Test akışı", url: x.stream, quality: "", type: x.streamType, headers: {} }] : [];
  },
  getSubtitles: function () { return []; }
});
