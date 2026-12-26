/* Shared page chrome: header, footer, section index. Generated into every
   page so internal linking is identical sitewide and stays in one place. */
const path = require('path');
const { SITE, SECTION_SEO, CATEGORY_MIN_ITEMS } = require('./config.js');
const { esc, attr, slug, hasImage, imgVer } = require('./lib.js');
const I = require('./i18n.js');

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
    for (const p of sec.items) items.push([p[0], p[1], p[2] || '', p[3] || '', m.code, p[4] || '', hasImage(p[0]) ? (imgVer(p[0]) || 1) : 0]);
  }
  const json = JSON.stringify({ secs, items });
  const ver = require('crypto').createHash('sha1').update(json).digest('hex').slice(0, 10);
  return (_search = { json, ver, count: items.length });
}

const NAV = [
  ['',                'Home',            'home',         'nav_home'],
  ['catalog-sl.html', 'Catalog',         'catalog',      'nav_catalog'],
  ['specialties.html','Specialties',     'specialties',  'nav_specialties'],
  ['downloads.html',  'Downloads',       'downloads',    'nav_downloads'],
  ['distributors.html','Distributors',   'distributors', 'nav_distributors'],
  ['about.html',      'About &amp; Quality', 'about',    'nav_about'],
  ['contact.html',    'Contact / RFQ',   'contact',      'nav_contact'],
];
/* Pages that exist in every language; the rest of the site stays English. */
const LOCAL = { home: '', catalog: 'catalog.html' };

/* Top strip above the header: the visitor's market slogan on the left and the
   language picker on the right. The picker is a <details> element, so it opens
   without JavaScript, and its links are plain <a hreflang> links crawlers follow.
   `file` is the page's name inside a language root when the page exists in
   every language ("" for home); null sends each language to its home page. */
const GLOBE = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" aria-hidden="true"><circle cx="12" cy="12" r="9"/><path d="M3 12h18M12 3c2.6 2.6 3.9 5.6 3.9 9s-1.3 6.4-3.9 9c-2.6-2.6-3.9-5.6-3.9-9S9.4 5.6 12 3z"/></svg>';
function topBar(lang = 'en', file = null) {
  const ls = I.langs(), cur = I.meta(lang);
  if (ls.length < 2) return '';
  const items = ls.map(l => {
    const m = I.meta(l), on = l === lang;
    const href = `${I.prefix(l)}/${file == null ? '' : file}`;
    return `<a href="${href}" hreflang="${m.hreflang}" lang="${m.hreflang}" dir="${m.dir}"${on ? ' class="on" aria-current="true"' : ''} data-sug="${attr(m.sug)}" data-go="${attr(m.go)}">`
      + `<span class="lscode">${l.toUpperCase()}</span><span class="lstx"><b>${esc(m.name)}</b><small>${esc(m.region)}</small><em>${esc(m.slogan)}</em></span></a>`;
  }).join('');
  return `<div class="topbar railpad" id="topbar"><div class="tbwrap">
  <p class="tbslo"><span class="tbreg">${esc(cur.region)}</span><span class="tbtxt">${esc(cur.slogan)}</span></p>
  <details class="lsw" id="lsw"><summary aria-label="${attr(I.t(lang, 'language'))}: ${attr(cur.name)}">${GLOBE}<span>${esc(cur.name)}</span><svg class="chev" viewBox="0 0 12 12" aria-hidden="true"><path d="M2.5 4.5 6 8l3.5-3.5" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round"/></svg></summary>
    <div class="lspanel" role="menu"><div class="lshead">${esc(I.t(lang, 'language'))}</div><div class="lsgrid">${items}</div></div>
  </details>
</div></div>`;
}

function header(active, lang = 'en', file = null) {
  const P = I.prefix(lang), T = k => esc(I.t(lang, k));
  const links = NAV.map(([href, label, key, tk]) => {
    const h = lang === 'en' ? `/${href}` : (key in LOCAL ? `${P}/${LOCAL[key]}` : `/${href}`);
    return `<a href="${h}"${key === active ? ' class="on" aria-current="page"' : ''}>${lang === 'en' ? label : T(tk)}</a>`;
  }).join('');
  const n = searchIndex().count.toLocaleString(lang === 'en' ? 'en-US' : lang);
  return `<a class="skip" href="#main">${T('skip')}</a>
<div class="rail" aria-hidden="true"><div class="ticks"></div><div class="mm">MILLIMETERS</div></div>
${topBar(lang, file)}
<header class="railpad"><div class="hwrap">
  <a class="brand" href="${P}/" title="${attr(SITE.name)}"><img class="blogo" src="/assets/img/brand/opix-lockup.png" alt="Opix Instruments" width="149" height="46"></a>
  <button class="mobmenu" id="mobmenu" aria-label="${attr(I.t(lang, 'menu'))}" aria-expanded="false">&#9776;</button>
  <nav class="main" aria-label="Main">${links}</nav>
  <button class="scanbtn srchbtn" id="srchOpen" type="button" data-index="/assets/search/index.json?v=${searchIndex().ver}" title="${attr(I.t(lang, 'search_title', { n }))}" aria-label="${attr(I.t(lang, 'search_aria'))}"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" aria-hidden="true"><circle cx="11" cy="11" r="7"/><path d="m20 20-3.5-3.5"/></svg><span>${T('search')}</span></button>
  <a class="scanbtn" href="/udi/scan" title="${attr(I.t(lang, 'scan_title'))}" aria-label="${attr(I.t(lang, 'scan'))}"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" aria-hidden="true"><path d="M3 7V5a2 2 0 0 1 2-2h2M17 3h2a2 2 0 0 1 2 2v2M21 17v2a2 2 0 0 1-2 2h-2M7 21H5a2 2 0 0 1-2-2v-2M7 8v8M10.5 8v8M14 8v8M17 8v8"/></svg><span>${T('scan')}</span></a>
  <a class="scanbtn ifubtn" href="/udi/ifu${lang === 'en' ? '' : '/ifu-01/' + lang}" title="${attr(I.t(lang, 'ifu_title'))}" aria-label="${attr(I.t(lang, 'ifu'))}"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M2 5.5C4.5 4 8 4 12 6c4-2 7.5-2 10-.5V19c-2.5-1.5-6-1.5-10 .5-4-2-7.5-2-10-.5z"/><path d="M12 6v13.5"/></svg><span>${T('ifu')}</span></a>
  <button class="cartbtn" id="cartOpen" type="button" aria-label="${attr(I.t(lang, 'inquiry'))}"><span class="ctx">${T('inquiry')}</span> <span class="count" id="cartCount">0</span></button>
</div></header>`;
}

/* Language switcher: plain links to the same page in each language, so
   crawlers find every version and buyers can switch. `file` is the page's
   name within a language root (e.g. "catalog-fr.html", "" for home). */
function langBar(lang = 'en', file = '') {
  const ls = I.langs();
  if (ls.length < 2 || file == null) return '';
  const links = ls.map(l => {
    const m = I.meta(l);
    return `<a href="${I.prefix(l)}/${file}" hreflang="${m.hreflang}" lang="${m.hreflang}"${l === lang ? ' class="on" aria-current="true"' : ''}>${esc(m.name)}</a>`;
  }).join('');
  return `<nav class="langbar railpad" aria-label="${attr(I.t(lang, 'language'))}"><div class="lbwrap"><span>${esc(I.t(lang, 'language'))}:</span>${links}</div></nav>`;
}

/* Every page links to every catalogue section — this is what keeps all 28
   sections (and through them the 286 category pages) at crawl depth 1. */
function sectionIndex(lang = 'en') {
  const items = built.map(m => {
    const st = I.section(lang, m.code, m);
    const n = SECTIONS[m.code].items.length;
    return `<li><a href="${I.prefix(lang)}/catalog-${m.code.toLowerCase()}.html" title="${attr(st.h1)} — ${attr(I.t(lang, 'n_products', { n }))}"><b>${m.code}</b>${esc(st.title)}</a></li>`;
  }).join('');
  return `<nav class="secindex railpad" aria-label="${attr(I.t(lang, 'all_sections_h'))}"><div class="siwrap">
  <h2>${esc(I.t(lang, 'all_sections_h'))}</h2>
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

function footer(lang = 'en') {
  const year = 2026, P = I.prefix(lang), T = k => esc(I.t(lang, k));
  const sec = c => esc(lang === 'en' ? ({ SS: 'Surgical scissors', AF: 'Artery & hemostatic forceps', BS: 'Bone surgery instruments', DN: 'Dental instruments', OR: 'Orthopedic instruments' })[c]
    : I.section(lang, c, built.find(m => m.code === c) || { title: c, desc: '' }).title);
  return `<footer class="railpad"><div class="fwrap">
  <div><h3>${esc(SITE.name)}</h3>
    <a href="/about.html">${T('f_tag')}</a>
    <a href="/about.html">${esc(SITE.street)}, ${esc(SITE.locality)} ${esc(SITE.postal)}, ${esc(SITE.countryName)}</a>
    <a href="/about.html">${T('f_cert')}</a></div>
  <div><h3>${T('f_h_top')}</h3>
${['SS', 'AF', 'BS', 'DN', 'OR'].map(c => `    <a href="${P}/catalog-${c.toLowerCase()}.html">${sec(c)}</a>`).join('\n')}
    <a href="/sets/">Procedure sets</a></div>
  <div><h3>${T('f_h_buyers')}</h3>
    <a href="/contact.html">${T('f_quote')}</a>
    <a href="/downloads.html">${T('f_pdfs')}</a>
    <a href="/distributors.html">${T('f_dist')}</a>
${lang === 'en' ? '    <a href="/cross-reference.html">Cross-reference your list</a>\n' : ''}${lang === 'en' ? '    <a href="/usa-canada.html">USA &amp; Canada</a>\n    <a href="/uk-ireland.html">UK &amp; Ireland</a>\n    <a href="/australia-new-zealand.html">Australia &amp; New Zealand</a>\n' : ''}    <a href="${require('./oem.js').footerHref(lang)}">${T('f_oem')}</a>
    <a href="/specialties.html">${T('f_spec')}</a></div>
  <div><h3>${T('f_h_care')}</h3>
    <a href="/udi/ifu">${T('f_ifu')}</a>
    <a href="/#care">${T('f_care')}</a>
    <a href="/udi/scan">${T('f_scan')}</a>
    <a href="/udi/products">${T('f_udi')}</a></div>
  <div><h3>${T('f_h_contact')}</h3>
    <a href="mailto:${esc(SITE.email)}">${esc(SITE.email)}</a>
${(SITE.phones || [{ label: '', number: SITE.phone }]).map(p =>
    `    <a href="tel:${esc(p.number.replace(/[^+\d]/g, ''))}">${esc(p.number)}`
    + (p.label ? ` <span class="ftel">${esc(p.label)}</span>` : '') + `</a>`).join('\n')}
    <a href="https://wa.me/${SITE.whatsapp}" rel="noopener">${T('f_wa')}</a></div>
</div>${marks('compact')}<div class="fbot">${lang === 'en'
    ? `© ${year} ${esc(SITE.name)} — ${esc(SITE.tagline)}. All catalog numbers and specifications subject to change.`
    : esc(I.t(lang, 'f_bottom', { year, tagline: I.t(lang, 'tagline') }))}</div></footer>`;
}

/* Inquiry drawer + toast on every page; the zoom overlay only where there is a
   product grid to zoom, so the other pages do not carry markup nothing uses. */
function overlays(withZoom = true, lang = 'en') {
  const T = k => esc(I.t(lang, k));
  const zoom = withZoom
    ? `<div class="zoom" id="zoom"><div class="zin"><div class="zstage"><button class="znav zprev" id="zprev" type="button" aria-label="Previous photo">&#8249;</button><img id="zimg" alt=""><button class="znav znext" id="znext" type="button" aria-label="Next photo">&#8250;</button></div><div class="zthumbs" id="zthumbs"></div><div class="zt" id="zt"></div><div class="zs" id="zs"></div></div></div>\n`
    : '';
  return `${zoom}<div class="ovl" id="ovl"></div>
<aside class="drawer" id="drawer" aria-label="${T('your_inquiry')}">
  <div class="dhead"><h2>${T('your_inquiry')}</h2><button id="cartClose" type="button" aria-label="${T('close')}">&times;</button></div>
  <div class="ditems" id="ditems"></div>
  <div class="dfoot">
    <form class="rfq" id="rfqForm" novalidate>
      <div class="rfqgrid">
        <label>${T('f_name')}<input name="name" autocomplete="name" required maxlength="120"></label>
        <label>${T('f_company')}<input name="company" autocomplete="organization" maxlength="160"></label>
        <label>${T('f_email')}<input name="email" type="email" autocomplete="email" required maxlength="160"></label>
        <label>${T('f_country')}<input name="country" autocomplete="country-name" maxlength="80"></label>
        <label class="wide">${T('f_phone')} <span class="opt">${T('optional')}</span><input name="phone" type="tel" autocomplete="tel" maxlength="40"></label>
        <label class="wide">${T('f_notes')} <span class="opt">${T('optional')}</span><textarea name="message" rows="2" maxlength="4000" placeholder="${T('notes_ph')}"></textarea></label>
      </div>
      <label class="hp" aria-hidden="true">Website<input name="website" tabindex="-1" autocomplete="off"></label>
      <button class="send ff" id="sendRfq" type="submit">${T('send_rfq')}</button>
      <div class="rfqmsg" id="rfqMsg" role="status" aria-live="polite"></div>
    </form>
    <div class="dalt">${T('or_yourself')}</div>
    <div class="daltbtns">
      <button class="send email" id="sendEmail" type="button">${T('email')}</button>
      <button class="send wa" id="sendWa" type="button">${T('whatsapp')}</button>
    </div>
    <div class="dnote">${T('dnote')}</div>
  </div>
</aside>
<div class="toast" id="toast" role="status" aria-live="polite"></div>`;
}

module.exports = { searchIndex, langBar, topBar, header, footer, marks, sectionIndex, overlays, built, manifest, SECTIONS, NAV };
