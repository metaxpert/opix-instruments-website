/* Home page and catalogue hub for each translated language (/ru/, /ar/ …).
   The catalogue section and category pages come from catalog.generate(lang);
   these two pages are the entry points that link them together. */
const fs = require('fs');
const path = require('path');
const { SITE, CATEGORY_MIN_ITEMS } = require('./config.js');
const L = require('./lib.js');
const C = require('./chrome.js');
const I = require('./i18n.js');

const { built, SECTIONS } = C;
const TOTAL = built.reduce((n, m) => n + SECTIONS[m.code].items.length, 0);
const alts = file => I.langs().map(l => ({ lang: l, href: `${I.prefix(l)}/${file}` }));
const num = (n, lang) => n.toLocaleString(lang);

function page(lang, { head, active, file, body, zoom = false }) {
  const m = I.meta(lang);
  return `<!DOCTYPE html>
<html lang="${m.hreflang}"${m.dir === 'rtl' ? ' dir="rtl"' : ''}>
<head>
${head}
</head>
<body>
${C.header(active, lang, file)}
${body}
${C.overlays(zoom, lang)}
${C.langBar(lang, file)}
${C.sectionIndex(lang)}
${C.footer(lang)}
${I.jsStrings(lang)}<script src="/assets/js/site.js?v=10" defer></script>
</body>
</html>
`;
}

/* One representative photo per section for the home-page cards. */
function thumb(code, title) {
  const p = SECTIONS[code].items.find(x => L.hasImage(x[0]));
  if (!p) return '';
  const [w, h] = L.dims()[p[0]];
  return `<img src="/assets/img/products/${p[0]}.jpg" alt="${L.attr(title)} — Opix Instruments" width="${w}" height="${h}" decoding="async" loading="lazy">`;
}

function home(lang) {
  const P = I.prefix(lang), T = (k, v) => I.t(lang, k, v), E = (k, v) => L.esc(T(k, v));
  const n = num(TOTAL, lang);
  const cards = built.map(m => {
    const st = I.section(lang, m.code, m);
    return `    <a class="seccard" href="${P}/catalog-${m.code.toLowerCase()}.html"><div class="scthumb">${thumb(m.code, st.title)}</div><span class="sc-code">${m.code}</span><h3>${L.esc(st.title)}</h3><p>${E('n_items', { n: num(SECTIONS[m.code].items.length, lang) })} — ${L.esc(st.desc)}</p></a>`;
  }).join('\n');
  const why = [1, 2, 3, 4].map(i => `<a href="${P}/catalog.html"><b>${E(`why_${i}_h`)}</b>${E(`why_${i}_p`)}</a>`).join('\n    ');

  const head = L.buildHead({
    url: `${P}/`, lang, alternates: alts(''),
    fonts: ['archivo-800', 'inter-400'],
    title: T('home_title'), desc: T('home_desc', { n }),
    schema: [
      L.breadcrumbSchema([{ name: T('crumb_home') }]),
      { "@context": "https://schema.org", "@type": "WebPage", "@id": L.abs(`${P}/`) + "#page", "url": L.abs(`${P}/`),
        "name": T('home_title'), "inLanguage": lang, "isPartOf": L.siteRef(), "about": L.orgRef() },
      { "@context": "https://schema.org", "@type": "ItemList", "numberOfItems": built.length,
        "itemListElement": built.map((m, i) => ({ "@type": "ListItem", "position": i + 1,
          "name": I.section(lang, m.code, m).h1, "url": L.abs(`${P}/catalog-${m.code.toLowerCase()}.html`) })) },
    ],
  });

  const body = `<section class="hero railpad" aria-label="${L.attr(T('home_eyebrow'))}"><div class="hin">
  <div class="code">${E('home_eyebrow')}</div>
  <h1>${E('home_h1')}</h1>
  <p>${E('home_p', { n })}</p>
  <div class="cta">
    <a class="pri" href="${P}/catalog.html">${E('home_cta_catalog')}</a>
    <a class="sec" href="/contact.html">${E('home_cta_quote')}</a>
  </div>
  <div class="certrow"><span>ISO 13485</span><span>CE</span><span>FDA</span><span>SIMAP</span><span>SCCI</span></div>
</div></section>
<main id="main" class="railpad">
<section class="sect"><div class="wrap">
  <h2 id="sections">${E('home_sections_h')}</h2>
  <p class="sub">${E('home_sections_p', { n, s: built.length })}</p>
  <div class="secgrid">
${cards}
  </div>
</div></section>
<section class="sect"><div class="wrap">
  <h2>${E('home_why_h')}</h2>
  <div class="related"><div class="rlist" style="margin-top:4px">
    ${why}
  </div></div>
</div></section>
<section class="sect"><div class="wrap">
  <h2>${E('home_contact_h')}</h2>
  <p class="sub">${E('home_contact_p')}</p>
  <div class="cta"><a class="pri" href="/contact.html">${E('home_cta_quote')}</a> <a class="sec" href="https://wa.me/${SITE.whatsapp}" rel="noopener">WhatsApp</a> <a class="sec" href="mailto:${L.attr(SITE.email)}">${L.esc(SITE.email)}</a></div>
</div></section>
</main>`;
  return page(lang, { head, active: 'home', file: '', body });
}

function hub(lang) {
  const P = I.prefix(lang), T = (k, v) => I.t(lang, k, v), E = (k, v) => L.esc(T(k, v));
  const n = num(TOTAL, lang), s = built.length;
  const rows = built.map(m => {
    const st = I.section(lang, m.code, m);
    const sec = SECTIONS[m.code];
    const cats = Object.entries(sec.cats)
      .map(([k, label]) => [k, label, sec.items.filter(p => p[4] === k).length])
      .filter(([, , c]) => c >= CATEGORY_MIN_ITEMS).slice(0, 6)
      .map(([k, label]) => `<a href="${P}/catalog-${m.code.toLowerCase()}-${L.slug(label)}.html">${L.esc(I.cat(lang, m.code, k, label))}</a>`)
      .join(' · ');
    return `  <section class="sect" style="padding:20px 0;border-bottom:1px solid var(--line)"><div class="wrap">
    <h2 style="font-size:19px"><a href="${P}/catalog-${m.code.toLowerCase()}.html"><span class="seccode sm">${m.code}</span> ${L.esc(st.h1)}</a></h2>
    <p class="sub" style="margin-bottom:8px">${E('hub_catnos', { n: num(sec.items.length, lang) })} · ${L.esc(st.desc)}</p>
    ${cats ? `<p style="font-size:13px;color:var(--mist)">${cats}</p>` : ''}
  </div></section>`;
  }).join('\n');

  const url = `${P}/catalog.html`;
  const head = L.buildHead({
    url, lang, alternates: alts('catalog.html'),
    title: T('hub_title', { s }), desc: T('hub_desc', { n, s }),
    schema: [
      L.breadcrumbSchema([{ name: T('crumb_home'), url: `${P}/` }, { name: T('crumb_catalog') }]),
      L.collectionSchema({ url, name: T('hub_h1'), desc: T('hub_p1', { n, s }), count: TOTAL, lang }),
    ],
  });
  const body = `<div class="pagehead railpad"><div class="ph">
  <nav class="crumb" aria-label="Breadcrumb"><a href="${P}/">${E('crumb_home')}</a> / <b>${E('crumb_catalog')}</b></nav>
  <h1>${E('hub_h1')}</h1>
</div></div>
<main class="railpad" id="main">
<section class="sect" style="padding-bottom:8px"><div class="wrap">
  <div class="seo-intro">
    <p>${E('hub_p1', { n, s })}</p>
    <p>${E('hub_p2')}</p>
    <div class="facts"><span>${E('chip_catnos', { n })}</span><span>${E('chip_sections', { s })}</span><span>ISO 13485 · CE · FDA</span><span>${E('chip_export')}</span></div>
  </div>
</div></section>
${rows}
</main>`;
  return page(lang, { head, active: 'catalog', file: 'catalog.html', body });
}

/* Writes /<lang>/index.html and /<lang>/catalog.html; returns their URLs. */
function generate(lang) {
  const dir = path.join(L.ROOT, lang);
  fs.mkdirSync(dir, { recursive: true });
  fs.writeFileSync(path.join(dir, 'index.html'), home(lang));
  fs.writeFileSync(path.join(dir, 'catalog.html'), hub(lang));
  return [`/${lang}/`, `/${lang}/catalog.html`];
}

module.exports = { generate, alts };
