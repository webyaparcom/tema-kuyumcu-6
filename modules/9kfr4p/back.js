/* menu-sade-3 — Sade Menü — Bölünmüş (1 Kas 2026, T1-B varyant).
   Yer tutucular: ms3sol ms3sag ms3mobil ms3sticky; {{langbar}} moduleRender çözer. Sayfa listesi menu-10 ile aynı: pagesetting (modulestatus.page) satırları + data[].
   Ortak yardımcılar: esc t guvenliHref gorselYol evet sayi metinleriYaz (desing metinleri kaçışlı). */
var D = json.desing || {};
var L = json.lang || "tr";

/* HTML kaçışı — html'e giden her değer bundan geçer */
function esc(s) {
  return String(s == null ? "" : s)
    .replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;").replace(/'/g, "&#39;");
}
/* Dil seçimi: aktif dil → tr → en → ilk anahtar (motorun wmPickLang'i) */
function t(v) { return wmPickLang(v, L); }
/* Bağlantı: dış/mailto/tel/# aynen; iç sayfa adı → dil önekli yol; javascript: vb. reddedilir */
function guvenliHref(v) {
  var s = String(v == null ? "" : v).trim();
  if (!s) { return ""; }
  if (/^\s*(javascript|vbscript|file|data):/i.test(s)) { return ""; }
  if (/^(https?:)?\/\//i.test(s) || /^(mailto:|tel:|#)/i.test(s) || s.charAt(0) === "/") { return s; }
  return wxLangInternalHref(s);
}
/* Görsel yolu: "/" ve http(s) aynen; yalın ad → /img/<ad>; tehlikeli şema → "" */
function gorselYol(v) {
  var s = String(v == null ? "" : v).trim();
  if (!s) { return ""; }
  if (/^\s*(javascript|vbscript|file|data):/i.test(s)) { return ""; }
  if (s.charAt(0) === "/" || /^https?:\/\//i.test(s)) { return s; }
  return "/img/" + s;
}
function evet(v, d) {
  if (v === undefined || v === null || v === "") { return d; }
  return !(v === false || v === "false" || v === 0 || v === "0");
}
function sayi(v, d, mn, mx) {
  var n = parseInt(v, 10);
  if (!isFinite(n)) { n = d; }
  return Math.min(mx, Math.max(mn, n));
}
/* desing'deki düz metin / {tr,en,ar} değerlerini {{anahtar}} yerine KAÇIŞLI yazar.
   Motor aynı yer tutucuyu ham yazardı; back.js önce davrandığı için kaçışsız değer html'e ulaşmaz. */
function metinleriYaz() {
  var k;
  for (k in D) {
    if (!Object.prototype.hasOwnProperty.call(D, k)) { continue; }
    var v = D[k];
    if (v == null) { continue; }
    var dilli = typeof v === "object" && !Array.isArray(v) && (typeof v.tr === "string" || typeof v.en === "string");
    if (typeof v === "object" && !dilli) { continue; }
    var deger = esc(t(v));
    var desen = new RegExp("\\{\\{" + String(k).replace(/[.*+?^${}()|[\]\\]/g, "\\$&") + "\\}\\}", "g");
    html = html.replace(desen, function () { return deger; });
  }
}

/* Sayfa listesi — menu-10 ile aynı mantık: @home@ + pagesetting sayfası (modulestatus.page) satırları (status "play", category ""),
   href = pathnext || path (wxLangInternalHref), aktif sayfa aria-current; ardından ek bağlantılar ({name{}, url}):
   desing.links[] varsa o (data[] başka amaçla kullanılan modüllerde), yoksa json.data[] (menu-10 ile aynı). */
var mnSayfa = page || {};
var mnOgeler = [{ ad: "@home@", href: wxLangInternalHref(""), aktif: !mnSayfa.path, ham: true }];
var mnPs = (webmakerdata && webmakerdata.pagesetting && Array.isArray(webmakerdata.pagesetting.data))
  ? webmakerdata.pagesetting.data.find(function (it) { return it && it.modulestatus && it.modulestatus.page; })
  : null;
if (mnPs && webmakerdata[mnPs.path] && Array.isArray(webmakerdata[mnPs.path].data)) {
  var mnSatirlar = webmakerdata[mnPs.path].data;
  for (var mni = 0; mni < mnSatirlar.length; mni++) {
    var mnR = mnSatirlar[mni] || {};
    if (mnR.status !== "play" || (mnR.category || "") !== "") { continue; }
    var mnAd = t(mnR.name).trim();
    if (!mnAd) { continue; }
    mnOgeler.push({ ad: mnAd, href: wxLangInternalHref(mnR.pathnext || mnR.path || ""), aktif: !!mnSayfa.path && mnSayfa.path === mnR.path });
  }
}
var mnEk = Array.isArray(D.links) ? D.links : (Array.isArray(json.data) ? json.data : []);
for (var mnj = 0; mnj < mnEk.length; mnj++) {
  var mnE = mnEk[mnj] || {};
  var mnEAd = t(mnE.name || mnE.text).trim();
  var mnEUrl = guvenliHref(mnE.url || mnE.href);
  if (mnEAd && mnEUrl) { mnOgeler.push({ ad: mnEAd, href: mnEUrl, aktif: false }); }
}
/* <li><a> listesi; @home@ motorun lang.json çevirisiyle çözülür (kaçışlanmaz) */
function mnListe(ogeler, sinif) {
  var s = "";
  for (var k = 0; k < ogeler.length; k++) {
    var o = ogeler[k];
    s += '<li><a class="' + sinif + '" href="' + esc(o.href) + '"' + (o.aktif ? ' aria-current="page"' : "") + ">" + (o.ham ? o.ad : esc(o.ad)) + "</a></li>";
  }
  return s;
}

/* Bölünmüş menü: öğelerin ilk yarısı logodan önce, kalanı sonra (tek sayıda öğede fazlası başta) */
var ms3Yari = Math.ceil(mnOgeler.length / 2);
html = html.replace(/\{\{ms3sol\}\}/g, function () { return mnListe(mnOgeler.slice(0, ms3Yari), "modulex-ms3-a"); });
html = html.replace(/\{\{ms3sag\}\}/g, function () { return mnListe(mnOgeler.slice(ms3Yari), "modulex-ms3-a"); });
html = html.replace(/\{\{ms3mobil\}\}/g, function () { return mnListe(mnOgeler, "modulex-ms3-ma"); });
html = html.replace(/\{\{ms3sticky\}\}/g, function () { return evet(D.sticky, true) ? " modulex-ms3-sticky" : ""; });
metinleriYaz();
