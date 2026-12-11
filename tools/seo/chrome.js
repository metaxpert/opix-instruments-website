/* Shared page chrome: header, footer, section index. Generated into every
   page so internal linking is identical sitewide and stays in one place. */
const path = require('path');
const { SITE, SECTION_SEO, CATEGORY_MIN_ITEMS } = require('./config.js');
const { esc, attr, slug, hasImage } = require('./lib.js');

const ROOT = path.resolve(__dirname, '..', '..');
const manifest = require(path.join(ROOT, 'tools', 'manifest.json'));
const { SECTIONS } = require(path.join(ROOT, 'data', 'products.js'));

const built = manifest.filter(m => SECTIONS[m.code] && SECTIONS[m.code].items.length);

/* Site-wide product search: one compact index of every product, fetched only
   when someone opens the search. Item: [ref, name, pattern, size, section,
   category key, has photo (1/0)]. cats: [label, page] — page is the category
   page when one is built, otherwise the section page. */
let _search = null;
function searchIndex() {
  if (_search) return _search;
  const secs = {}, items = [];
  for (const m of built) {
    const sec = SECTIONS[m.code], low = m.code.toLowerCase();
    const n = {};
    for (const p of sec.items) n[p[4]] = (n[p[4]] || 0) + 1;
    const cats = {};
    for (const [k, label] of Object.entries(sec.cats || {}))
      cats[k] = [label, (n[k] || 0) >= CATEGORY_MIN_ITEMS ? `/catalog-${low}-${slug(label)}.html` : `/catalog-${low}.html`];
    secs[m.code] = { t: sec.title, u: `/catalog-${low}.html`, c: cats };
    for (const p of sec.items) items.push([p[0], p[1], p[2] || '', p[3] || '', m.code, p[4] || '', hasImage(p[0]) ? 1 : 0]);
  }
  const json = JSON.stringify({ secs, items });
  const ver = require('crypto').createHash('sha1').update(json).digest('hex').slice(0, 10);
  return (_search = { json, ver, count: items.length });
}

const NAV = [
  ['',                'Home',            'home'],
  ['catalog-sl.html', 'Catalog',         'catalog'],
  ['specialties.html','Specialties',     'specialties'],
  ['downloads.html',  'Downloads',       'downloads'],
  ['distributors.html','Distributors',   'distributors'],
  ['about.html',      'About &amp; Quality', 'about'],
  ['contact.html',    'Contact / RFQ',   'contact'],
];

function header(active) {
  const links = NAV.map(([href, label, key]) =>
    `<a href="/${href}"${key === active ? ' class="on" aria-current="page"' : ''}>${label}</a>`).join('');
  return `<a class="skip" href="#main">Skip to content</a>
<div class="rail" aria-hidden="true"><div class="ticks"></div><div class="mm">MILLIMETERS</div></div>
<header class="railpad"><div class="hwrap">
  <a class="brand" href="/" title="${attr(SITE.name)} — home"><img class="blogo" src="/assets/img/brand/opix-lockup.png" alt="Opix Instruments" width="149" height="46"></a>
  <button class="mobmenu" id="mobmenu" aria-label="Menu" aria-expanded="false">&#9776;</button>
  <nav class="main" aria-label="Main">${links}</nav>
  <button class="scanbtn srchbtn" id="srchOpen" type="button" data-index="/assets/search/index.json?v=${searchIndex().ver}" title="Search all ${searchIndex().count.toLocaleString('en-US')} instruments (press /)" aria-label="Search all products"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" aria-hidden="true"><circle cx="11" cy="11" r="7"/><path d="m20 20-3.5-3.5"/></svg><span>Search</span></button>
  <a class="scanbtn" href="/udi/scan" title="Scan a product label (QR, DataMatrix or barcode)" aria-label="Scan product"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" aria-hidden="true"><path d="M3 7V5a2 2 0 0 1 2-2h2M17 3h2a2 2 0 0 1 2 2v2M21 17v2a2 2 0 0 1-2 2h-2M7 21H5a2 2 0 0 1-2-2v-2M7 8v8M10.5 8v8M14 8v8M17 8v8"/></svg><span>Scan product</span></a>
  <a class="scanbtn ifubtn" href="/udi/ifu" title="Instructions for use: safe use, cleaning and sterilisation, in 13 languages" aria-label="Instructions for use"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M2 5.5C4.5 4 8 4 12 6c4-2 7.5-2 10-.5V19c-2.5-1.5-6-1.5-10 .5-4-2-7.5-2-10-.5z"/><path d="M12 6v13.5"/></svg><span>Instructions for use</span></a>
  <button class="cartbtn" id="cartOpen" type="button" aria-label="Inquiry"><span class="ctx">Inquiry</span> <span class="count" id="cartCount">0</span></button>
</div></header>`;
}

/* Every page links to every catalogue section — this is what keeps all 28
   sections (and through them the 286 category pages) at crawl depth 1. */
function sectionIndex() {
  const items = built.map(m => {
    const seo = SECTION_SEO[m.code] || {};
    const n = SECTIONS[m.code].items.length;
    return `<li><a href="/catalog-${m.code.toLowerCase()}.html" title="${attr(seo.h1 || m.title)} — ${n} products"><b>${m.code}</b>${esc(m.title)}</a></li>`;
  }).join('');
  return `<nav class="secindex railpad" aria-label="All catalogue sections"><div class="siwrap">
  <h2>All instrument categories</h2>
  <ul>${items}</ul>
</div></nav>`;
}

/* The CE mark, built the way Regulation 765/2008 Annex II builds it: two
   letters on circles of equal diameter, each a 240° arc opening to the right,
   the E carrying a middle bar. Drawn rather than shipped as an image so it
   stays sharp at any size and inherits the surrounding colour. */
// Each letter is drawn as two 120° segments through the leftmost point rather
// than one 240° arc: a single large arc depends on the large-arc/sweep flag
// pair, and getting that pair wrong renders a mirrored "Ɔ" that still looks
// plausible in source. Two small arcs are unambiguous. The E's middle bar
// starts at the circle's left edge so it joins the stroke instead of floating.
const CE_MARK = '<svg class="cemark" viewBox="0 0 68 44" fill="none" stroke="currentColor" stroke-width="7.7" aria-hidden="true">'
  + '<path d="M27.1 8.66A15.4 15.4 0 0 0 4 22A15.4 15.4 0 0 0 27.1 35.34"/>'
  + '<path d="M60.1 8.66A15.4 15.4 0 0 0 37 22A15.4 15.4 0 0 0 60.1 35.34"/>'
  + '<path d="M37 22H62"/></svg>';

function markGlyph(m) {
  // Real artwork wins as soon as there is any (see SITE.marks in config.js).
  if (m.img) return `<img src="${m.img}" alt="${esc(m.name)}" loading="lazy" decoding="async">`;
  if (m.glyph === 'ce') return CE_MARK;
  return `<span class="marktype">${esc(m.glyph)}</span>`;
}

/* variant 'full' — home page, with the caption line.
   variant 'compact' — footer, name only. */
function marks(variant = 'full') {
  const items = (SITE.marks || []).map(m => `<li class="mark mark-${esc(m.id)}">`
    + `<span class="markglyph">${markGlyph(m)}</span>`
    + `<span class="marklabel"><b>${esc(m.name)}</b>`
    + (variant === 'full' ? `<span>${esc(m.sub)}</span>` : '')
    + `</span></li>`).join('');
  if (!items) return '';
  return `<ul class="marks${variant === 'compact' ? ' compact' : ''}" aria-label="Compliance and membership">${items}</ul>`;
}

function footer() {
  const year = 2026;
  return `<footer class="railpad"><div class="fwrap">
  <div><h3>${esc(SITE.name)}</h3>
    <a href="/about.html">Surgical, dental &amp; orthopedic instruments</a>
    <a href="/about.html">${esc(SITE.street)}, ${esc(SITE.locality)} ${esc(SITE.postal)}, ${esc(SITE.countryName)}</a>
    <a href="/about.html">ISO 13485 · CE · FDA registered</a></div>
  <div><h3>Top sections</h3>
    <a href="/catalog-ss.html">Surgical scissors</a>
    <a href="/catalog-af.html">Artery &amp; hemostatic forceps</a>
    <a href="/catalog-bs.html">Bone surgery instruments</a>
    <a href="/catalog-dn.html">Dental instruments</a>
    <a href="/catalog-or.html">Orthopedic instruments</a>
    <a href="/sets/">Procedure sets</a></div>
  <div><h3>Buyers</h3>
    <a href="/contact.html">Request a quotation</a>
    <a href="/downloads.html">Download PDF catalogs</a>
    <a href="/distributors.html">Become a distributor</a>
    <a href="/about.html#oem">OEM &amp; private label</a>
    <a href="/specialties.html">Shop by specialty</a></div>
  <div><h3>Use &amp; care</h3>
    <a href="/udi/ifu">Instructions for use (IFU)</a>
    <a href="/#care">Caring for your instruments</a>
    <a href="/udi/scan">Scan / verify a product</a>
    <a href="/udi/products">UDI product register</a></div>
  <div><h3>Contact</h3>
    <a href="mailto:${esc(SITE.email)}">${esc(SITE.email)}</a>
${(SITE.phones || [{ label: '', number: SITE.phone }]).map(p =>
    `    <a href="tel:${esc(p.number.replace(/[^+\d]/g, ''))}">${esc(p.number)}`
    + (p.label ? ` <span class="ftel">${esc(p.label)}</span>` : '') + `</a>`).join('\n')}
    <a href="https://wa.me/${SITE.whatsapp}" rel="noopener">WhatsApp Business</a></div>
</div>${marks('compact')}<div class="fbot">© ${year} ${esc(SITE.name)} — ${esc(SITE.tagline)}. All catalog numbers and specifications subject to change.</div></footer>`;
}

/* Inquiry drawer + toast on every page; the zoom overlay only where there is a
   product grid to zoom, so the other pages do not carry markup nothing uses. */
function overlays(withZoom = true) {
  const zoom = withZoom
    ? `<div class="zoom" id="zoom"><div class="zin"><div class="zstage"><button class="znav zprev" id="zprev" type="button" aria-label="Previous photo">&#8249;</button><img id="zimg" alt=""><button class="znav znext" id="znext" type="button" aria-label="Next photo">&#8250;</button></div><div class="zthumbs" id="zthumbs"></div><div class="zt" id="zt"></div><div class="zs" id="zs"></div></div></div>\n`
    : '';
  return `${zoom}<div class="ovl" id="ovl"></div>
<aside class="drawer" id="drawer" aria-label="Inquiry cart">
  <div class="dhead"><h2>Your Inquiry</h2><button id="cartClose" type="button" aria-label="Close">&times;</button></div>
  <div class="ditems" id="ditems"></div>
  <div class="dfoot">
    <form class="rfq" id="rfqForm" novalidate>
      <div class="rfqgrid">
        <label>Name<input name="name" autocomplete="name" required maxlength="120"></label>
        <label>Company<input name="company" autocomplete="organization" maxlength="160"></label>
        <label>Email<input name="email" type="email" autocomplete="email" required maxlength="160"></label>
        <label>Country<input name="country" autocomplete="country-name" maxlength="80"></label>
        <label class="wide">Phone / WhatsApp <span class="opt">(optional)</span><input name="phone" type="tel" autocomplete="tel" maxlength="40"></label>
        <label class="wide">Notes <span class="opt">(optional)</span><textarea name="message" rows="2" maxlength="4000" placeholder="Target market, packing, delivery date…"></textarea></label>
      </div>
      <label class="hp" aria-hidden="true">Website<input name="website" tabindex="-1" autocomplete="off"></label>
      <button class="send ff" id="sendRfq" type="submit">Send RFQ to Opix</button>
      <div class="rfqmsg" id="rfqMsg" role="status" aria-live="polite"></div>
    </form>
    <div class="dalt">or send it yourself</div>
    <div class="daltbtns">
      <button class="send email" id="sendEmail" type="button">Email</button>
      <button class="send wa" id="sendWa" type="button">WhatsApp</button>
    </div>
    <div class="dnote">No prices shown online — our team replies with a formal quotation within 24 hours.</div>
  </div>
</aside>
<div class="toast" id="toast" role="status" aria-live="polite"></div>`;
}

module.exports = { searchIndex, header, footer, marks, sectionIndex, overlays, built, manifest, SECTIONS, NAV };
