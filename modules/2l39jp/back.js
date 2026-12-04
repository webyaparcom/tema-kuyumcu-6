/* koleksiyon-vitrin back.js — kuyum ürün kartları (ayar / gram / taş / işçilik ayrı satır, fiyat yok).
   Veri: data.items (ya da data dizi) [{name,cat,ayar,gram,tas,iscilik,img,url}]; kategoriler desing.cats.
   Tüm kartlar sunucuda basılır; istemci süzgeci yalnız gizler. Tüm metinler kaçışlı. */
var kvL = json.lang || "tr";
var kvD = json.desing && typeof json.desing === "object" ? json.desing : {};
var kvData = json.data && typeof json.data === "object" && !Array.isArray(json.data) ? json.data : {};
var kvItems = Array.isArray(kvData.items) ? kvData.items : (Array.isArray(json.data) ? json.data : []);
var kvCats = Array.isArray(kvD.cats) ? kvD.cats : [];

function kvEsc(s) {
  return String(s == null ? "" : s)
    .replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;")
    .replace(/\{\{/g, "&#123;&#123;");
}
function kvP(v) { return wmPickLang(v, kvL); }
function kvT(v) { return kvEsc(kvP(v)); }
function kvKey(s) { return String(s == null ? "" : s).replace(/[^A-Za-z0-9_-]/g, ""); }
function kvSet(k, val) { html = html.replace(new RegExp("\\{\\{" + k + "\\}\\}", "g"), function () { return val; }); }
function kvImg(v) {
  var s = String(v == null ? "" : v).trim();
  if (!s || /^\s*(javascript|vbscript|file|data):/i.test(s)) { return ""; }
  if (s.charAt(0) === "/" || /^https?:\/\//i.test(s)) { return s; }
  return "/img/" + s;
}
function kvHref(raw) {
  var s = String(raw == null ? "" : raw).trim();
  if (!s || /^\s*(javascript|data|vbscript):/i.test(s)) { return ""; }
  if (/^(https?:)?\/\//i.test(s) || /^(mailto:|tel:|#)/i.test(s)) { return s; }
  return wxLangInternalHref(s.replace(/^\/[a-z]{2}(\/|$)/i, "/"));
}
var kvNum = new Intl.NumberFormat("tr-TR", { maximumFractionDigits: 2 });

var kvCatName = {};
var kvChips = '<button type="button" class="modulex-kv-chip" data-kv-cat="" aria-pressed="true">' + kvT(kvD.allLabel) + "</button>";
for (var ci = 0; ci < kvCats.length; ci++) {
  var c = kvCats[ci];
  if (!c || !kvKey(c.key)) { continue; }
  kvCatName[kvKey(c.key)] = kvP(c.name);
  kvChips += '<button type="button" class="modulex-kv-chip" data-kv-cat="' + kvKey(c.key) + '" aria-pressed="false">' + kvT(c.name) + "</button>";
}

var kvCta = kvHref(kvP(kvD.ctaUrl));
var kvCards = "";
var kvCount = 0;
for (var i = 0; i < kvItems.length; i++) {
  var it = kvItems[i];
  if (!it || typeof it !== "object") { continue; }
  kvCount++;
  var name = kvP(it.name);
  var cat = kvKey(it.cat);
  var img = kvImg(it.img);
  var url = kvHref(it.url);
  var spec = "";
  var ayar = Number(it.ayar);
  var gram = Number(it.gram);
  if (isFinite(ayar) && ayar > 0) { spec += "<div><dt>" + kvT(kvD.ayarLabel) + "</dt><dd>" + kvEsc(kvP(kvD.ayarFmt).replace(/\{n\}/g, kvNum.format(ayar))) + "</dd></div>"; }
  if (isFinite(gram) && gram > 0) { spec += "<div><dt>" + kvT(kvD.gramLabel) + "</dt><dd><bdi>" + kvEsc(kvP(kvD.gramFmt).replace(/\{n\}/g, kvNum.format(gram))) + "</bdi></dd></div>"; }
  if (kvP(it.tas)) { spec += "<div><dt>" + kvT(kvD.tasLabel) + "</dt><dd>" + kvT(it.tas) + "</dd></div>"; }
  if (kvP(it.iscilik)) { spec += "<div><dt>" + kvT(kvD.iscilikLabel) + "</dt><dd>" + kvT(it.iscilik) + "</dd></div>"; }

  kvCards += '<li class="modulex-kv-card" data-kv-item="' + cat + '"><article>';
  kvCards += '<div class="modulex-kv-media">';
  kvCards += img
    ? '<img src="' + kvEsc(img) + '" alt="' + kvEsc(name) + '" loading="lazy" decoding="async" />'
    : '<span class="modulex-kv-ph" aria-hidden="true"><span class="material-symbols-outlined">diamond</span></span>';
  kvCards += "</div><div class=\"modulex-kv-body\">";
  if (kvCatName[cat]) { kvCards += '<span class="modulex-kv-cat">' + kvEsc(kvCatName[cat]) + "</span>"; }
  kvCards += '<h3 class="modulex-kv-name">' + kvEsc(name) + "</h3>";
  if (spec) { kvCards += '<dl class="modulex-kv-spec">' + spec + "</dl>"; }
  kvCards += '<div class="modulex-kv-actions">';
  if (url) { kvCards += '<a class="modulex-kv-link" href="' + kvEsc(url) + '">' + kvT(kvD.detailText) + "<span class=\"modulex-kv-sr\"> — " + kvEsc(name) + "</span></a>"; }
  if (kvCta) { kvCards += '<a class="modulex-kv-cta" href="' + kvEsc(kvCta) + '">' + kvT(kvD.ctaText) + "<span class=\"modulex-kv-sr\"> — " + kvEsc(name) + "</span></a>"; }
  kvCards += "</div></div></article></li>";
}

/* Dengeli ızgara: en çok `en` sütun; son satırda tek kart kalacaksa bir sütun azaltılır (5 → 3+2, 9 → 3+3+3);
   kart sayısı sütundan azsa kart genişliği korunur (ortalanır). İstemci süzgeci aynı kuralı uygular. */
function kvSutun(n, en) {
  if (n <= en) { return en; }
  for (var c = en; c >= Math.max(2, en - 1); c--) { if (n % c !== 1) { return c; } }
  return en;
}
var kvGridStyle = "--kv-c4:" + kvSutun(kvCount, 4) + ";--kv-c3:" + kvSutun(kvCount, 3) + ";--kv-c2:" + kvSutun(kvCount, 2);
var kvCountFmt = kvP(kvD.countFmt);
kvSet("kvChips", kvChips);
kvSet("kvCards", kvCards);
kvSet("kvGridStyle", kvGridStyle);
kvSet("kvSample", kvData.ornek === true ? '<p class="modulex-kv-sample" role="note">' + kvT(kvD.sampleNote) + "</p>" : "");
kvSet("kvCountText", kvEsc(kvCountFmt.replace(/\{n\}/g, String(kvCount))));
kvSet("kvCountFmt", kvEsc(kvCountFmt));
["title", "description", "filterLabel", "emptyText"].forEach(function (k) { kvSet(k, kvT(kvD[k])); });
