/* Opix Instruments — SEO build.
   Run:  node tools/seo/build.js
   Idempotent: safe to run after every content change, and it must be run after
   tools/regen.js because it is what puts the products into the served HTML. */
const fs = require('fs');
const path = require('path');
const crypto = require('crypto');
const { SITE, SECTION_SEO, SPECIALTIES, CATEGORY_MIN_ITEMS } = require('./config.js');
const L = require('./lib.js');
const C = require('./chrome.js');
const catalog = require('./catalog.js');
const { DOWNLOADS } = require('./downloads.js');
const sets = require('./sets.js');
const distributors = require('./distributors.js');
const markets = require('./markets.js');
const xrefpage = require('./xrefpage.js');
const oem = require('./oem.js');
const I = require('./i18n.js');
const langpages = require('./langpages.js');

const ROOT = L.ROOT;
const { SECTIONS, built, manifest } = C;
const M = {}; manifest.forEach(m => M[m.code] = m);
const TOTAL = Object.values(SECTIONS).reduce((a, s) => a + s.items.length, 0);
const read = f => fs.readFileSync(path.join(ROOT, f), 'utf8');
const write = (f, s) => fs.writeFileSync(path.join(ROOT, f), s);

/* SITE.markets as an English sentence fragment, so the export answer and the
   areaServed schema are the same list. A handful of country names take "the";
   the rest read wrong with it. */
const THE = new Set(['United States', 'United Kingdom', 'Netherlands', 'United Arab Emirates']);
function marketList() {
  const names = SITE.markets.map(m => (THE.has(m) ? 'the ' : '') + m);
  return names.slice(0, -1).join(', ') + ' and ' + names[names.length - 1];
}

/* ---------------------------------------------------------------- rewrite
   Swaps the generated regions of a hand-written page and leaves the editorial
   body alone.

   Every generated region is wrapped in <!--SEO:NAME--> … <!--/SEO:NAME--> and
   REPLACED, never appended. That is not cosmetic. The first version of this
   function did `h.replace('</main>', block + '</main>')`, which appends a fresh
   copy on every run, and matched the section index on `<nav class="secindex"`
   when the emitted markup is `class="secindex railpad"` — so that never matched
   either and also re-inserted each run. Thirteen builds put thirteen copies of
   both on the home page. Each pattern below therefore matches EITHER the marked
   region (every run after the first) OR the original hand-written markup (the
   first run), so the result is the same no matter how many times it runs. */
const region = (name, body) => `<!--SEO:${name}-->${body}<!--/SEO:${name}-->`;

function rewrite(file, { head, active, extraScripts = '', mainAppend = '', langFile = null }) {
  let h = read(file);

  h = h.replace(/<head>[\s\S]*?<\/head>/, '<head>\n' + head + '\n</head>');

  // Header — marked region, or the original rail+header block.
  h = h.replace(
    /<!--SEO:HEADER-->[\s\S]*?<!--\/SEO:HEADER-->|<a class="skip"[\s\S]*?<\/header>|<div class="rail"[\s\S]*?<\/header>/,
    region('HEADER', C.header(active, 'en', langFile)));

  // Section index + footer — marked region, or the original bare <footer>.
  h = h.replace(
    /<!--SEO:FOOT-->[\s\S]*?<!--\/SEO:FOOT-->|<footer class="railpad">[\s\S]*?<\/footer>/,
    region('FOOT', (langFile != null ? C.langBar('en', langFile) + '\n' : '') + C.sectionIndex() + '\n' + C.footer()));

  // Extra page content appended inside <main>. The optional group is what makes
  // this a replace rather than an append.
  if (mainAppend) {
    h = h.replace(/(?:<!--SEO:MAIN-->[\s\S]*?<!--\/SEO:MAIN-->\s*)?<\/main>/,
                  region('MAIN', '\n' + mainAppend + '\n') + '\n</main>');
  } else {
    h = h.replace(/<!--SEO:MAIN-->[\s\S]*?<!--\/SEO:MAIN-->\s*/g, '');
  }

  // Overlays — marked region, or the original hand-written block. Keeping this
  // generated means the inquiry drawer has one definition instead of seven
  // copies drifting apart in the hand-written pages.
  h = h.replace(
    /<!--SEO:OVERLAY-->[\s\S]*?<!--\/SEO:OVERLAY-->|<div class="(?:zoom" id="zoom|ovl" id="ovl)"[\s\S]*?<div class="toast" id="toast"><\/div>/,
    region('OVERLAY', C.overlays(false)));

  h = h.replace(/<script src="data\/products\.js"><\/script>\s*<script src="assets\/js\/site\.js"><\/script>/,
                `<script src="/assets/js/site.js?v=12" defer></script>${extraScripts}`);

  if (!/<main[^>]*id="main"/.test(h)) h = h.replace(/<main /, '<main id="main" ');
  return h;
}


/* The home and specialty section cards carried onerror="this.remove()" on every
   thumbnail — 56 inline handlers that forced 'unsafe-inline' into the CSP for
   script-src. We know at build time which photos exist, so resolve it here:
   drop the handler, drop the <img> entirely when the file is missing, and add
   intrinsic dimensions while we are in there. */
function fixSectionCardImages(h) {
  return h.replace(
    /<img src="(?:\/)?assets\/img\/products\/([^"]+)\.jpg" alt="([^"]*)"([^>]*?)>/g,
    (m, sku, alt, rest) => {
      if (!L.hasImage(sku)) return '';
      const [w, hh] = L.dims()[sku];
      // Emit a CANONICAL tag: strip every attribute this function manages and
      // re-add it, rather than appending to whatever is already there. The
      // first version stripped onerror/width/height but not decoding, so
      // decoding="async" accumulated once per build.
      const keep = rest
        .replace(/\s*(?:onerror|width|height|decoding|loading)="[^"]*"/g, '')
        .trim();
      // "Scissors instruments" describes nothing. Say what the photograph is.
      const a = /\binstruments$/.test(alt)
        ? `${alt.replace(/\s*instruments$/, '')} — surgical instruments manufactured by Opix Instruments, Sialkot`
        : alt;
      return `<img src="${L.imgUrl(sku)}" alt="${a}" width="${w}" height="${hh}"`
           + ` decoding="async" loading="lazy"${keep ? ' ' + keep : ''}>`;
    });
}

/* ---------------------------------------------------------------- FAQ
   Real answers to the questions export buyers actually send. Doubles as the
   FAQPage structured data and as the text an AI answer engine can quote. */
const FAQ = [
  ["Are Opix Instruments ISO 13485 certified?",
   "Yes. Opix Instruments manufactures under an ISO 13485:2016 quality management system, certified by InterCert, an IAF-accredited certification body, under registration IC-MD-2610227, valid to 20 October 2027. The range is CE compliant to MDR 2017/745 as Class I reusable, non-sterile devices under registration SCS/EC/2025050102, and the facility holds a US FDA establishment registration. The ISO 13485 and CE certificates can be downloaded from the Quality section of our home page; technical files and material declarations are issued on request."],
  /* The two questions an EU or US buyer asks before anything else. Both are
     written to the documents we can actually produce, and both say what a
     registration is NOT: the FDA treats "approved" or "cleared" on a Class I
     establishment registration as misbranding, and we hold a certificate of
     CE compliance rather than a notified-body certificate. Regulatory buyers
     read the difference as competence, not as a hedge. */
  ["What documentation do you provide for the EU market?",
   "Opix supplies the documentation an EU importer or distributor needs for its own obligations under MDR 2017/745: the ISO 13485:2016 certificate, the CE Declaration of Conformity, technical documentation compiled to Annex II and III, EN 10204 3.1 material certificates for the stainless steel, reprocessing instructions for use, and certificates of origin and free sale. A summary pack goes out with the first quotation; the complete technical file is released under NDA once a supply agreement is in place. Tell us which market you are registering in and we will confirm exactly which documents your authorised representative or competent authority will ask for."],
  ["What documentation do you provide for the US market?",
   "For the United States we provide our FDA establishment registration details, the ISO 13485:2016 certificate, device specifications and catalogue numbers for your device listing, EN 10204 3.1 material certificates, reprocessing instructions for use, and certificates of origin and free sale. Most hand-held instruments in this range are Class I and 510(k)-exempt. An establishment registration is a registration, not an FDA approval or clearance, and we state it that way deliberately. The full documentation pack is released under NDA once a supply agreement is in place."],
  ["What is your minimum order quantity?",
   "MOQ is set per item and per finish, and is negotiable on mixed orders. Most catalogue instruments start at 10 pieces per reference; assembled sets and private-label runs are quoted individually. Send the catalogue numbers you need and we will confirm the MOQ with the quotation."],
  ["Do you supply OEM and private-label instruments?",
   "Yes. Opix runs private-label programmes for distributors and resellers — your brand name, logo and reference numbers laser-marked on the instrument, your artwork on the packaging, and your catalogue structure applied to the range. Tooling for custom patterns is quoted separately."],
  ["Which countries do you export to?",
   `Opix ships worldwide from Sialkot, Pakistan. Regular export markets include ${marketList()}. Quotations are given on FOB or CIF terms, and we supply the ISO 13485 certificate, the CE declaration of conformity and the technical file an importer needs for its own registration.`],
  ["What are your lead times?",
   "Stocked catalogue references typically ship in 2 to 4 weeks. Larger orders, assembled sets and private-label runs generally take 6 to 10 weeks depending on quantity and finish. Confirmed lead time is stated on every quotation."],
  ["Why are no prices shown on the website?",
   "Instrument pricing depends on quantity, finish, marking and delivery terms, so a published price would be wrong for almost every buyer. Add the references you need to an inquiry and our team returns a formal quotation — with MOQ, lead time and FOB or CIF pricing — within one working day."],
  ["What steel do you use?",
   "German-pattern surgical instruments are manufactured from martensitic stainless steels in the AISI 410, 420 and 440 families, selected by instrument type, with austenitic 304/316 used where corrosion resistance matters more than edge retention. Tungsten-carbide inserts are fitted on the TC scissors, forceps and needle-holder lines."],
  ["Can you supply complete surgical sets?",
   "Yes. Opix assembles procedure sets to a customer's own list — general surgery, ENT, orthopedic, dental, gynecology and specialty trays — supplied kitted and labelled. Send your set list with catalogue numbers or pattern names and we will quote it as a unit."],
];

function faqHTML() {
  return `<section class="sect" id="faq"><div class="wrap">
  <div class="eyebrow">Buyer FAQ</div>
  <h2>Questions we are asked before every first order</h2>
  <div class="faq">
${FAQ.map(([q, a]) => `    <details><summary>${L.esc(q)}</summary><p>${L.esc(a)}</p></details>`).join('\n')}
  </div>
</div></section>`;
}

/* ---------------------------------------------------------------- pages */
/* The certificates, rendered from SITE.certificates so the page and the PDF
   in assets/certificates/ can never drift apart. Each card is a link to the
   document itself: a compliance claim a buyer cannot open is worth nothing,
   and "certificates available on request" is what every competitor says. */
const SEAL_SVG = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><circle cx="12" cy="9" r="6"/><path d="m9 14.5-1.5 7L12 19l4.5 2.5-1.5-7"/><path d="m9.6 9 1.7 1.7L14.6 7.4"/></svg>';

function certificatesHTML() {
  const cards = (SITE.certificates || []).map(c => `    <a class="certcard" href="${c.file}" target="_blank" rel="noopener">
      <div class="certtop">
        <span class="certseal">${SEAL_SVG}</span>
        <span class="certname"><b>${L.esc(c.name)}</b><span>${L.esc(c.kicker)}</span></span>
      </div>
      <dl class="certrows">${c.rows.map(([k, v]) =>
        `<div><dt>${L.esc(k)}</dt><dd>${L.esc(v)}</dd></div>`).join('')}</dl>
      <span class="certfoot"><span class="certissuer">Issued by ${L.esc(c.issuer)}</span><span class="certopen">View certificate (PDF)</span></span>
    </a>`).join('\n');

  return cards ? `<div class="certgrid">\n${cards}\n  </div>` : '';
}

/* Extra home-page content, inserted inside <main> as a single managed region. */
function indexSections() {
  return `<section class="sect" id="who-we-supply"><div class="wrap">
  <div class="eyebrow">Who we supply</div>
  <h2>Four kinds of buyer, one manufacturing floor</h2>
  <div class="related"><div class="rlist" style="margin-top:4px">
    <a href="/contact.html"><b>Importers &amp; distributors</b>Container and part-container orders across the full ${TOTAL.toLocaleString()}-instrument range, quoted FOB Karachi or CIF to your port, with consolidated documentation.</a>
    <a href="/oem-private-label.html"><b>OEM &amp; private label</b>Your brand laser-marked on the instrument, your artwork on the packaging, your reference numbers applied across the catalogue.</a>
    <a href="/specialties.html"><b>Hospitals &amp; surgical centres</b>Procedure sets assembled to your own list — general surgery, ENT, orthopedic, dental and specialty trays, kitted and labelled.</a>
    <a href="/downloads.html"><b>Medical device resellers</b>Full PDF catalogues with photography and catalogue numbers you can drop straight into your own price list.</a>
  </div></div>
</div></section>

<section class="sect" id="quality"><div class="wrap">
  <div class="eyebrow">Quality &amp; compliance</div>
  <h2>What every export buyer checks first</h2>
  <p class="sub" style="max-width:820px">Every Opix instrument is forged, milled, heat-treated, hand-assembled and passivated in Sialkot, then inspected against pattern before packing. The quality system is certified to ISO 13485:2016 by InterCert, an IAF-accredited certification body; the range is CE marked for placement on the European market and the facility holds a US FDA establishment registration. Read the certificates below, or ask us for the technical file and material declarations — they go out with first orders and to any buyer who asks before placing one.</p>
  ${C.marks('full')}
  ${certificatesHTML()}
</div></section>

${faqHTML()}`;
}

function buildIndex() {
  const url = '/';
  const head = L.buildHead({
    url, alternates: langpages.alts(''),
    fonts: ['archivo-800', 'inter-400'],   // the hero <h1> is Archivo 800
    title: 'Surgical Instruments Manufacturer & Exporter | Opix',
    desc: `ISO 13485, CE marked and FDA registered manufacturer of ${TOTAL.toLocaleString()} surgical, dental and orthopedic instruments in Sialkot, Pakistan. OEM and bulk export.`,
    schema: [
      L.orgSchema(),
      L.websiteSchema(),
      L.breadcrumbSchema([{ name: 'Home' }]),
      L.faqSchema(FAQ),
      {
        "@context": "https://schema.org", "@type": "ItemList",
        "name": "Opix Instruments catalogue sections",
        "numberOfItems": built.length,
        "itemListElement": built.map((m, i) => ({
          "@type": "ListItem", "position": i + 1,
          "name": (SECTION_SEO[m.code] || {}).h1 || m.title,
          "url": L.abs(`/catalog-${m.code.toLowerCase()}.html`)
        }))
      },
    ],
  });

  let h = rewrite('index.html', { head, active: 'home', mainAppend: indexSections(), langFile: '' });

  // Keyword-bearing but still human H1, and a lead paragraph that names the
  // four buyer types the site sells to.
  h = h.replace(/<h1>[\s\S]*?<\/h1>/,
    '<h1>Surgical, dental and orthopedic instruments, manufactured in Sialkot for hospitals worldwide.</h1>');
  h = h.replace(/<h1>([\s\S]*?)<\/h1>\s*<p>[\s\S]*?<\/p>/,
    `<h1>$1</h1>\n  <p>Opix Instruments manufactures and exports ${TOTAL.toLocaleString()} German-pattern surgical, dental and orthopedic instruments — from scalpel handles to complete operating-room sets — under an ISO 13485 quality system, CE marked and FDA establishment registered. We supply importers and distributors, hospitals and surgical centres, OEM private-label partners and medical device resellers in more than 40 countries.</p>`);

  // Give the section grid a stable anchor for the breadcrumb hub link.
  h = h.replace('<div class="eyebrow">Catalog Sections</div>',
                '<div class="eyebrow" id="sections">Catalog Sections</div>');

  // The hero used to send everyone to the Scalpels section; point it at the
  // catalogue hub so the strongest internal link on the site lands on the hub.
  h = h.replace('<a class="pri" href="catalog-sl.html">Browse the Catalog</a>',
                '<a class="pri" href="/catalog.html">Browse the full catalog</a>');



  write('index.html', fixSectionCardImages(h));
}

/* Counts written into hand-made page bodies (the Specialties grid, the 404
   copy) go stale whenever products are added. Rewrite them from the data on
   every build: each section card's "N items", each specialty block's total
   (the sum of its cards), and any "9,720 instruments"-style site total. */
function liveCounts(h) {
  h = h.replace(/(<a class="seccard" href="\/?catalog-([a-z]{2})\.html">[\s\S]*?<p>)[\d,]+( items — )/g,
    (m, a, code, b) => SECTIONS[code.toUpperCase()] ? a + SECTIONS[code.toUpperCase()].items.length + b : m);
  h = h.replace(/(<div class="eyebrow">Specialty · )[\d,]+( items<\/div>)([\s\S]*?)(?=<\/section>)/g, (m, a, b, body) => {
    let n = 0;
    for (const c of body.matchAll(/href="\/?catalog-([a-z]{2})\.html"/g)) n += (SECTIONS[c[1].toUpperCase()] || { items: [] }).items.length;
    return a + n + b + body;
  });
  return h.replace(/~?\b\d{1,2},\d{3}(?= (?:instruments|products|catalogue references))/g, TOTAL.toLocaleString('en-US'));
}

function buildStatic(file, active, spec, mutate, mainAppend) {
  const head = L.buildHead(spec);
  let h = rewrite(file, { head, active, extraScripts: spec.extraScripts || '', mainAppend });
  if (mutate) h = mutate(h);
  write(file, fixSectionCardImages(h));
}

/* The catalogue hub. The nav used to point at catalog-sl.html, which meant the
   word "catalog" had no page of its own and the breadcrumb had nowhere to go. */
function buildCatalogHub() {
  const url = '/catalog.html';
  const rows = built.map(m => {
    const seo = SECTION_SEO[m.code] || {};
    const sec = SECTIONS[m.code];
    const cats = Object.entries(sec.cats)
      .map(([k, label]) => [label, sec.items.filter(p => p[4] === k).length])
      .filter(([, n]) => n >= CATEGORY_MIN_ITEMS)
      .slice(0, 6)
      .map(([label]) => `<a href="/catalog-${m.code.toLowerCase()}-${L.slug(label)}.html">${L.esc(label)}</a>`)
      .join(' · ');
    return `  <section class="sect" style="padding:20px 0;border-bottom:1px solid var(--line)"><div class="wrap">
    <h2 style="font-size:19px"><a href="/catalog-${m.code.toLowerCase()}.html"><span class="seccode sm">${m.code}</span> ${L.esc(seo.h1 || m.title)}</a></h2>
    <p class="sub" style="margin-bottom:8px">${sec.items.length.toLocaleString()} catalogue numbers · ${L.esc(m.desc)}</p>
    ${cats ? `<p style="font-size:13px;color:var(--mist)">${cats}</p>` : ''}
  </div></section>`;
  }).join('\n');

  const head = L.buildHead({
    url, alternates: langpages.alts('catalog.html'),
    title: 'Surgical Instruments Catalog — 28 Sections | Opix Instruments',
    desc: `Full Opix Instruments catalog: ${TOTAL.toLocaleString()} surgical, dental and orthopedic instruments across ${built.length} sections with catalogue numbers, sizes and photos. Request a quote.`,
    schema: [
      L.breadcrumbSchema([{ name: 'Home', url: '/' }, { name: 'Catalog' }]),
      L.collectionSchema({
        url, name: 'Surgical Instruments Catalog',
        desc: `The complete Opix Instruments catalogue — ${TOTAL.toLocaleString()} instruments in ${built.length} sections.`,
        count: TOTAL,
      }),
    ],
  });

  write('catalog.html', `<!DOCTYPE html>
<html lang="en">
<head>
${head}
</head>
<body>
${C.header('catalog', 'en', 'catalog.html')}
<div class="pagehead railpad"><div class="ph">
  <nav class="crumb" aria-label="Breadcrumb"><a href="/">Home</a> / <b>Catalog</b></nav>
  <h1>Surgical Instruments Catalog</h1>
</div></div>
<main class="railpad" id="main">
<section class="sect" style="padding-bottom:8px"><div class="wrap">
  <div class="seo-intro">
    <p>The complete Opix Instruments programme — ${TOTAL.toLocaleString()} catalogue numbers across ${built.length} sections, every one manufactured in our own facility in Sialkot, Pakistan under an ISO 13485:2016 quality system, CE marked and FDA establishment registered.</p>
    <p>Each section below lists full catalogue numbers, working lengths and product photography. Prices are quoted rather than published: add the references you need to an inquiry and our team returns a formal FOB or CIF quotation, with MOQ and lead time, within one working day. Bulk, set-assembly and private-label programmes are quoted on the same terms.</p>
    <div class="facts"><span>${TOTAL.toLocaleString()} CATALOGUE NUMBERS</span><span>${built.length} SECTIONS</span><span>ISO 13485 · CE · FDA</span><span>WORLDWIDE EXPORT</span></div>
  </div>
</div></section>
${rows}
</main>
${C.overlays(false)}
${C.langBar('en', 'catalog.html')}
${C.sectionIndex()}
${C.footer()}
<script src="/assets/js/site.js?v=12" defer></script>
</body>
</html>
`);
}

/* ---------------------------------------------------------------- sitemaps */
/* <lastmod> that only moves when the page moved.

   Google treats lastmod as a crawl-scheduling hint and discounts it on a site
   where it is demonstrably wrong. Every build rewrites every catalogue page,
   so stamping today's date on all 317 URLs announced a site-wide change on
   every run — publishing one PDF claimed 9,720 products had been revised.

   The emitted file is hashed instead and the date kept in lastmod.json, so a
   URL's date moves only when that URL's bytes moved. Keep that file in git:
   delete it and every date resets to the day of the next build. */
const LASTMOD_CACHE = path.join(__dirname, 'lastmod.json');

function lastmodStamps(pages, today) {
  let prev = {};
  try { prev = JSON.parse(fs.readFileSync(LASTMOD_CACHE, 'utf8')); } catch { /* first run */ }

  const next = {};
  for (const p of pages) {
    const file = p.url.endsWith('/') ? p.url.slice(1) + 'index.html' : p.url.replace(/^\//, '');
    let hash = null;
    try {
      hash = crypto.createHash('sha1')
        .update(fs.readFileSync(path.join(ROOT, file))).digest('hex');
    } catch { /* nothing on disk — stamp today rather than invent a date */ }
    const was = prev[p.url];
    next[p.url] = { hash, date: (hash && was && was.hash === hash) ? was.date : today };
  }

  fs.writeFileSync(LASTMOD_CACHE, JSON.stringify(next, null, 1) + '\n');
  return url => (next[url] || {}).date || today;
}

function sitemaps(pages) {
  const today = new Date().toISOString().slice(0, 10);
  const lastmod = lastmodStamps(pages, today);
  const chunk = (a, n) => a.reduce((r, v, i) => (i % n ? r[r.length - 1].push(v) : r.push([v]), r), []);
  const newest = list => list.reduce((d, p) => (lastmod(p.url) > d ? lastmod(p.url) : d), '1970-01-01');

  const urlset = list => `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9" xmlns:image="http://www.google.com/schemas/sitemap-image/1.1">
${list.map(p => {
    const imgs = (p.images || []).slice(0, 40)
      .map(i => `\n    <image:image><image:loc>${L.abs(i.loc)}</image:loc><image:title>${L.esc(i.title)}</image:title></image:image>`).join('');
    return `  <url>\n    <loc>${L.abs(p.url)}</loc>\n    <lastmod>${lastmod(p.url)}</lastmod>\n    <changefreq>${p.freq}</changefreq>\n    <priority>${p.pri}</priority>${imgs}\n  </url>`;
  }).join('\n')}
</urlset>
`;

  const core = pages.filter(p => p.group === 'core');
  const cat = pages.filter(p => p.group !== 'core' && !p.group.startsWith('lang-'));
  const parts = chunk(cat, 200);
  const langs = [...new Set(pages.filter(p => p.group.startsWith('lang-')).map(p => p.group.slice(5)))];

  write('sitemap-pages.xml', urlset(core));
  parts.forEach((p, i) => write(`sitemap-catalog-${i + 1}.xml`, urlset(p)));
  for (const f of fs.readdirSync(ROOT)) if (/^sitemap-[a-z]{2}\.xml$/.test(f) && !langs.includes(f.slice(8, 10))) fs.unlinkSync(path.join(ROOT, f));
  const lgroups = langs.map(l => pages.filter(p => p.group === 'lang-' + l));
  langs.forEach((l, i) => write(`sitemap-${l}.xml`, urlset(lgroups[i])));

  const files = ['sitemap-pages.xml', ...parts.map((_, i) => `sitemap-catalog-${i + 1}.xml`), ...langs.map(l => `sitemap-${l}.xml`)];
  const groups = [core, ...parts, ...lgroups];
  write('sitemap.xml', `<?xml version="1.0" encoding="UTF-8"?>
<sitemapindex xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">
${files.map((f, i) => `  <sitemap><loc>${L.abs('/' + f)}</loc><lastmod>${newest(groups[i])}</lastmod></sitemap>`).join('\n')}
</sitemapindex>
`);
  return { files, count: pages.length };
}

function robots() {
  write('robots.txt', `# Opix Instruments — https://www.opixinst.com
User-agent: *
Allow: /

# Tooling and source data are not content. They are already 404'd at the
# origin; this keeps them out of crawl logs entirely.
Disallow: /tools/
Disallow: /data/
Disallow: /deploy/
Disallow: /docs/

# Product photography is a genuine discovery surface for this catalogue —
# it must stay crawlable for Google Images.
User-agent: Googlebot-Image
Allow: /assets/img/

Sitemap: ${SITE.origin}/sitemap.xml
Sitemap: ${SITE.origin}/udi/sitemap.xml
`);
}

function webmanifest() {
  write('site.webmanifest', JSON.stringify({
    name: SITE.name + ' — Surgical Instruments',
    short_name: 'Opix',
    description: 'ISO 13485 manufacturer and exporter of surgical, dental and orthopedic instruments.',
    start_url: '/',
    display: 'browser',
    background_color: '#F5F7F9',
    theme_color: SITE.themeColor,
    icons: [
      { src: '/assets/img/brand/favicon.png', sizes: '192x192', type: 'image/png' },
      { src: '/assets/img/brand/opix-logo.png', sizes: '512x512', type: 'image/png', purpose: 'any' },
    ],
  }, null, 2) + '\n');
}

/* ---------------------------------------------------------------- run */
function main() {
  const pages = [];
  const push = (url, pri, freq, group, images) => pages.push({ url, pri, freq, group, images });

  buildIndex();
  buildCatalogHub();
  distributors.generate(write);
  const marketPages = markets.generate(write);
  xrefpage.generate(write);
  const oemPages = oem.generate(write);

  buildStatic('specialties.html', 'specialties', {
    url: '/specialties.html',
    title: 'Surgical Instruments by Specialty — Shop by Procedure | Opix',
    desc: 'Browse surgical instruments by specialty — general surgery, ENT, cardiovascular, ophthalmic, neurosurgery, orthopedic, gynecology, dental and dermatology sets.',
    schema: [
      L.breadcrumbSchema([{ name: 'Home', url: '/' }, { name: 'Shop by Specialty' }]),
      L.collectionSchema({ url: '/specialties.html', name: 'Surgical instruments by specialty',
        desc: 'The Opix range grouped by surgical specialty and procedure.', count: SPECIALTIES.length }),
    ],
  }, liveCounts);

  buildStatic('downloads.html', 'downloads', {
    url: '/downloads.html',
    title: 'Surgical Instrument Catalogs — Free PDF Downloads | Opix',
    desc: 'Download the full Opix Instruments PDF catalogs — scalpels, scissors, forceps, retractors, bone surgery, cardiovascular, neurosurgery, ophthalmic and dental.',
    schema: [
      L.breadcrumbSchema([{ name: 'Home', url: '/' }, { name: 'Catalog Downloads' }]),
      // One DigitalDocument per PDF that is actually on disk, pointing at the
      // PDF itself. It used to point at /catalog-<code>.html while still
      // claiming encodingFormat application/pdf — an HTML page described as a
      // PDF — and was built from the manifest, so it would have listed a
      // catalogue whose file had not been produced yet.
      {
        "@context": "https://schema.org", "@type": "ItemList",
        "name": "Opix Instruments PDF catalogs",
        "numberOfItems": DOWNLOADS.length,
        "itemListElement": DOWNLOADS.map((d, i) => ({
          "@type": "ListItem", "position": i + 1,
          "item": {
            "@type": "DigitalDocument",
            "name": `${d.title} — Opix Instruments catalog`,
            "description": `${d.pages}-page PDF catalogue of the Opix ${d.title} range, with catalogue numbers, sizes and product photographs.`,
            "url": L.abs('/' + d.file),
            "encodingFormat": "application/pdf",
            "inLanguage": "en",
            "isPartOf": L.siteRef(),
            "about": { "@type": "Thing", "name": M[d.code] ? M[d.code].title : d.title },
            "publisher": L.orgRef()
          }
        }))
      },
    ],
  }, h => {
    // Search box above the catalogue cards, and each card's page count / size
    // refreshed from downloads/_index.json (the OCR pass changes the sizes).
    const box = `<form class="dlsearch" action="/catalog-viewer.html" role="search"><b>Search inside the catalogues</b>`
      + `<input name="q" type="search" placeholder="Catalogue number or instrument name — e.g. SS-414-1" aria-label="Catalogue number or instrument name">`
      + `<button type="submit">Search</button>`
      + `<small>Opens the catalogue page with the product highlighted — or <a href="/catalog-viewer.html">browse and search any catalogue</a>. Every PDF is also text-searchable (Ctrl+F), and each catalogue number in it links to the product on this site.</small></form>`;
    h = L.hasRegion(h, 'DLSEARCH') ? L.replaceRegion(h, 'DLSEARCH', box)
      : h.replace('<div class="dlgrid">', `<!--SEO:DLSEARCH-->${box}<!--/SEO:DLSEARCH-->\n  <div class="dlgrid">`);
    for (const d of DOWNLOADS) {
      const re = new RegExp(`(href="/?${d.file.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')}"[\\s\\S]*?<span class="dlmeta">)[^<]*`);
      h = h.replace(re, `$1${d.pages} pages · ${d.mb} MB · PDF, searchable`);
      const sc = d.code || (d.file.match(/opix-([a-z]{2})-/) || [])[1];
      if (sc && SECTIONS[sc.toUpperCase()]) {
        const re2 = new RegExp(`(href="/?${d.file.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')}"[\\s\\S]*?<span class="dltext"><b>)(?:<span class="seccode sm">[A-Z]{2}</span> )?`);
        h = h.replace(re2, `$1<span class="seccode sm">${sc.toUpperCase()}</span> `);
      }
    }
    return h;
  });

  // ---- PDF catalogue search ------------------------------------------
  // The viewer's product index: every catalogue number, its name and where
  // tools/ocr_catalogs.py found it printed. Rebuilt with the site so a new
  // product or a re-OCR'd catalogue shows up in search on the next build.
  {
    const PI = L.pdfIndex(), codes = {}, items = [];
    for (const d of DOWNLOADS) codes[d.code] = { title: d.title, file: '/' + d.file, pages: d.pages };
    for (const [code, sec] of Object.entries(SECTIONS)) for (const it of sec.items) {
      const at = PI[it[0]];
      if (at && codes[at[0]]) items.push([it[0], [it[1], it[2] && it[2] !== 'N/A' ? it[2] : '', it[3] && it[3] !== 'N/A' ? it[3] : ''].filter(Boolean).join(', '), at[0], at[1]]);
    }
    fs.mkdirSync(path.join(ROOT, 'assets', 'catalog-index'), { recursive: true });
    write('assets/catalog-index/_products.json', JSON.stringify({ codes, items }));
  }
  const cvOptions = '<option value="">All catalogues</option>' + DOWNLOADS
    .filter(d => fs.existsSync(path.join(ROOT, 'assets', 'catalog-index', d.code.toLowerCase() + '.json')))
    .map(d => `<option value="${d.code}">${L.esc(d.title)}</option>`).join('');
  buildStatic('catalog-viewer.html', 'downloads', {
    url: '/catalog-viewer.html',
    title: 'Search the PDF Catalogues by Catalogue Number | Opix',
    desc: 'Search every Opix Instruments PDF catalogue by catalogue number or instrument name. The page opens with the product highlighted, ready to quote or download.',
    schema: [
      L.breadcrumbSchema([{ name: 'Home', url: '/' }, { name: 'Catalog Downloads', url: '/downloads.html' }, { name: 'Search the catalogues' }]),
      { "@context": "https://schema.org", "@type": "WebPage", "url": L.abs('/catalog-viewer.html'),
        "name": "Search the Opix Instruments PDF catalogues", "isPartOf": L.siteRef(),
        "potentialAction": { "@type": "SearchAction", "target": L.abs('/catalog-viewer.html') + '?q={search_term_string}', "query-input": "required name=search_term_string" } },
    ],
  }, h => L.replaceRegion(h, 'CVOPTS', cvOptions));

  buildStatic('about.html', 'about', {
    url: '/about.html',
    title: 'About Opix Instruments — ISO 13485 Manufacturer, Sialkot',
    desc: 'Opix Instruments: ISO 13485 certified, CE marked and FDA registered surgical instrument manufacturer in Sialkot, Pakistan. OEM and private-label capability.',
    schema: [
      L.breadcrumbSchema([{ name: 'Home', url: '/' }, { name: 'About & Quality' }]),
      { "@context": "https://schema.org", "@type": "AboutPage",
        "url": L.abs('/about.html'), "mainEntity": L.orgRef(),
        "isPartOf": L.siteRef() },
      L.orgSchema(),
      L.faqSchema(FAQ),
    ],
  }, h => h.replace(
       // The (?![^>]*\bid=) guard is what makes this idempotent: without it the
       // capture group swallows the id added by the previous run and a second
       // one is prepended each time. Footers link to /about.html#oem sitewide.
       /<h2(?![^>]*\bid=)([^>]*)>(\s*OEM\b[^<]*)<\/h2>/i,
       '<h2 id="oem"$1>$2</h2>'),
     faqHTML());

  buildStatic('contact.html', 'contact', {
    url: '/contact.html',
    title: 'Contact Opix Instruments — Request a Quotation | Sialkot',
    desc: 'Request a quotation for surgical, dental or orthopedic instruments. Email or WhatsApp Opix Instruments, Sialkot, Pakistan. Formal quote within one working day.',
    extraScripts: '\n<script src="/assets/js/contact.js?v=2" defer></script>',
    schema: [
      L.breadcrumbSchema([{ name: 'Home', url: '/' }, { name: 'Contact / RFQ' }]),
      { "@context": "https://schema.org", "@type": "ContactPage",
        "url": L.abs('/contact.html'), "isPartOf": L.siteRef(),
        "mainEntity": L.orgRef() },
      {
        "@context": "https://schema.org", "@type": "LocalBusiness",
        "@id": SITE.origin + "/#localbusiness",
        "parentOrganization": L.orgRef(),
        "name": SITE.name, "url": SITE.origin + "/",
        "image": L.abs(SITE.ogImage), "logo": L.abs(SITE.logo),
        "email": SITE.email, "telephone": SITE.phone,
        "priceRange": "$$",
        "address": { "@type": "PostalAddress", "streetAddress": SITE.street,
          "addressLocality": SITE.locality, "addressRegion": SITE.region,
          "postalCode": SITE.postal, "addressCountry": SITE.country },
        "geo": { "@type": "GeoCoordinates", "latitude": SITE.lat, "longitude": SITE.lon },
        "openingHoursSpecification": [{
          "@type": "OpeningHoursSpecification",
          "dayOfWeek": ["Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday"],
          "opens": "09:00", "closes": "18:00"
        }],
        "areaServed": SITE.markets.map(m => ({ "@type": "Country", "name": m }))
      },
    ],
  }, h => h.replace(/<script>\s*document\.getElementById\("sendForm"\)[\s\S]*?<\/script>\s*/, ''));

  buildStatic('404.html', null, {
    url: '/404.html', noindex: true,
    title: 'Page not found — Opix Instruments',
    desc: 'That page does not exist. Browse the surgical instrument catalog or request a quotation.',
  }, liveCounts);

  // Catalogue + category pages (this is what pre-renders the 9,720 products).
  const written = catalog.generate();
  const langWritten = [], langCore = [];
  for (const lg of I.langs().filter(l => l !== 'en')) {
    langCore.push(...langpages.generate(lg));
    langWritten.push(...catalog.generate(lg));
  }

  // Procedure-set pages. The Procedure Sets PDF links to every one of these by
  // name, so they have to exist before the catalogue reaches another buyer.
  const setPages = sets.generate();

  /* ---- sitemap entries ---- */
  push('/', '1.0', 'weekly', 'core');
  push('/catalog.html', '0.9', 'weekly', 'core');
  push('/specialties.html', '0.8', 'monthly', 'core');
  push('/downloads.html', '0.7', 'monthly', 'core');
  push('/catalog-viewer.html', '0.6', 'monthly', 'core');
  push('/about.html', '0.6', 'yearly', 'core');
  push('/contact.html', '0.7', 'yearly', 'core');
  push('/distributors.html', '0.8', 'yearly', 'core');
  for (const u of marketPages) push(u, '0.8', 'monthly', 'core');
  push('/cross-reference.html', '0.7', 'monthly', 'core');
  // OEM page: English and Polish in core, German and French with their language.
  for (const u of oemPages) push(u, '0.8', 'monthly', /^\/(de|fr)\//.test(u) ? 'lang-' + u.split('/')[1] : 'core');

  // The PDFs themselves. Google indexes PDFs and ranks them for the
  // "<specialty> instrument catalogue pdf" queries a buyer actually types;
  // until now the only route to 102 MB of catalogue was a single download
  // link on one page, and nothing in any sitemap.
  for (const d of DOWNLOADS) push('/' + d.file, '0.5', 'yearly', 'core');

  // The certificates. "opix instruments iso 13485 certificate" is a query a
  // due-diligence buyer actually runs, and the answer should be our document.
  for (const c of (SITE.certificates || [])) push(c.file, '0.5', 'yearly', 'core');

  for (const p of setPages) push(p.url, p.kind === 'index' ? '0.8' : '0.7', 'monthly', 'catalog');

  for (const w of written) {
    const sec = SECTIONS[w.code];
    // A handful of representative photos per page, so Google Images has an
    // explicit route into the catalogue photography.
    const imgs = sec.items.filter(p => L.hasImage(p[0])).slice(0, 12).map(p => ({
      loc: L.imgUrl(p[0]),
      title: `${p[1]}${p[2] && p[2] !== 'N/A' ? ', ' + p[2] : ''} — ${p[0]}`,
    }));
    push('/' + w.file, w.kind === 'section' ? '0.9' : '0.8', 'monthly', 'catalog', imgs);
  }

  // Language versions: same priorities as English, one sitemap group per
  // language so Search Console reports coverage per market.
  for (const u of langCore) push(u, u.endsWith('/') ? '0.9' : '0.8', 'weekly', 'lang-' + u.split('/')[1]);
  for (const w of langWritten) push('/' + w.file, w.kind === 'section' ? '0.8' : '0.7', 'monthly', 'lang-' + w.lang);

  const sm = sitemaps(pages);
  robots();
  webmanifest();

  const sections = written.filter(w => w.kind === 'section').length;
  const cats = written.filter(w => w.kind === 'category').length;
  // Accessibility pass over every generated page (WCAG landmarks and
  // keyboard access). Idempotent: each pattern only matches markup that does
  // not carry the attribute yet.
  for (const f of L.listPages()) {
    const p = path.join(ROOT, f);
    const h0 = fs.readFileSync(p, 'utf8');
    const h1 = h0
      .replace(/<div class="pagehead railpad">/g, '<div class="pagehead railpad" role="region" aria-label="Page heading">')
      .replace(/<section class="hero railpad">/g, '<section class="hero railpad" aria-label="Introduction">')
      .replace(/<div class="settable"><table>/g, '<div class="settable" tabindex="0" role="region" aria-label="Instrument list"><table>')
      .replace(/\/assets\/js\/site\.js\?v=\d+"/g, '/assets/js/site.js?v=12"');
    // Several tables on one page need distinct names: use each one's heading.
    let lastH = '';
    const h2 = h1.replace(/<h[23][^>]*>([\s\S]*?)<\/h[23]>|<div class="settable" tabindex="0" role="region" aria-label="[^"]*">/g, (m, head) => {
      if (head !== undefined) { lastH = head.replace(/<[^>]+>/g, ' ').replace(/&amp;/g, '&').replace(/\s+/g, ' ').trim(); return m; }
      return `<div class="settable" tabindex="0" role="region" aria-label="${L.attr(lastH ? lastH + ' — instrument list' : 'Instrument list')}">`;
    });
    if (h2 !== h0) fs.writeFileSync(p, h2);
  }

  // Site-wide search index (see chrome.js searchIndex).
  fs.mkdirSync(path.join(ROOT, 'assets', 'search'), { recursive: true });
  write('assets/search/index.json', C.searchIndex().json);

  console.log(`SEO build complete
  ${sections} section pages   (${TOTAL.toLocaleString()} products pre-rendered into HTML)
  ${cats} category pages
  ${setPages.length - 1} procedure-set pages + index
  7 core pages + 404
  ${sm.count} URLs across ${sm.files.length} sitemap files`);
}

main();
