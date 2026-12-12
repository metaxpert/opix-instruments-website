/* Generates the 28 catalogue section pages and every category landing page,
   with all products PRE-RENDERED into static HTML.

   Why pre-render: before this, the grid was built client-side from a 940 KB
   data file. Googlebot's renderer may or may not get to it, and even when it
   does the products live at no crawlable URL of their own — so 9,720 products
   generated zero long-tail impressions. Now every product name, catalogue
   number and size is in the served HTML, and every category has its own URL. */
const fs = require('fs');
const path = require('path');
const { SITE, SECTION_SEO, CAT_OPENERS, SPECIALTIES, CATEGORY_MIN_ITEMS } = require('./config.js');
const { BY_CODE: DL_BY_CODE } = require('./downloads.js');
const L = require('./lib.js');
const I = require('./i18n.js');
const { header, footer, sectionIndex, overlays, langBar, built, SECTIONS } = require('./chrome.js');

const ROOT = L.ROOT;
const manifest = require(path.join(ROOT, 'tools', 'manifest.json'));
const M = {}; manifest.forEach(m => M[m.code] = m);

/* ---------- derived facts, used to make every page's copy different ---------- */
function sizeRange(items, lang = 'en') {
  const cm = items.map(p => {
    const m = /([\d.]+)\s*cm/i.exec(p[3] || '');
    return m ? parseFloat(m[1]) : null;
  }).filter(n => n && n > 0 && n < 200);
  if (cm.length < 2) return null;
  const lo = Math.min(...cm), hi = Math.max(...cm);
  return lo === hi ? `${lo} cm` : I.t(lang, 'size_range', { lo, hi });
}
function skuRange(items) {
  const s = items.map(p => p[0]).sort();
  return s.length > 1 ? `${s[0]}–${s[s.length - 1]}` : s[0];
}

/* Rotate opener templates by a stable hash so neighbouring category pages
   never share phrasing, but a rebuild produces byte-identical output. */
function hash(s) { let h = 0; for (const c of s) h = (h * 31 + c.charCodeAt(0)) | 0; return Math.abs(h); }
function opener(key, vars, lang = 'en') {
  const O = I.openers(lang);
  return O[hash(key) % O.length]
    .replace('{n}', vars.n).replace('{cat}', vars.cat)
    .replace('{sec}', vars.sec).replace('{sizes}', vars.sizes);
}


/* Compose within a SERP budget instead of truncating: drop optional clauses
   from the tail until it fits. A description cut off mid-word by an ellipsis
   is a wasted snippet — the call to action is the part that must survive. */
function compose(parts, max) {
  const req = parts.filter(p => p.req).map(p => p.t);
  let out = req.join(' ');
  for (const p of parts) {
    if (p.req) continue;
    const idx = parts.indexOf(p);
    const trial = parts.filter(q => q.req || parts.indexOf(q) <= idx).map(q => q.t).join(' ');
    if (trial.length <= max) out = trial;
  }
  return out.replace(/\s+/g, ' ').trim();
}

function factChips(facts) {
  const chips = facts.filter(Boolean).map(f => `<span>${L.esc(f)}</span>`).join('');
  return chips ? `<div class="facts">${chips}</div>` : '';
}

/* Language helpers: P = URL prefix ('' for English, '/ru' …). Catalogue pages,
   the hub and home exist in every language; everything else links to English. */
const secURL = (lang, code) => `${I.prefix(lang)}/catalog-${code.toLowerCase()}.html`;
const catFile = (code, label) => `catalog-${code.toLowerCase()}-${L.slug(label)}.html`;
const alternates = (file) => I.langs().map(l => ({ lang: l, href: `${I.prefix(l)}/${file}` }));
const n0 = (n, lang) => n.toLocaleString(lang === 'en' ? 'en-US' : lang);

/* ---------- category sidebar (real links, not JS buttons) ---------- */
function catNav(code, items, cats, activeCat, lang = 'en') {
  const rows = [`<a class="cat${activeCat ? '' : ' on'}" href="${secURL(lang, code)}"><span>${L.esc(I.t(lang, 'all_products'))}</span><span class="n">${items.length}</span></a>`];
  for (const [key, label] of Object.entries(cats)) {
    const n = items.filter(p => p[4] === key).length;
    if (!n) continue;
    const url = n >= CATEGORY_MIN_ITEMS
      ? `${I.prefix(lang)}/${catFile(code, label)}`
      : `${secURL(lang, code)}#cat-${L.slug(label)}`;
    rows.push(`<a class="cat${key === activeCat ? ' on' : ''}" href="${url}"${key === activeCat ? ' aria-current="page"' : ''}><span>${L.esc(I.cat(lang, code, key, label))}</span><span class="n">${n}</span></a>`);
  }
  // h2, not h3: it sits directly under the page h1 with no h2 before it, and a
  // heading level skipped is a heading level a screen reader reports as missing.
  return `<aside class="side"><h2>${L.esc(I.t(lang, 'categories'))}</h2><nav class="cats" aria-label="${L.attr(I.t(lang, 'categories'))}">${rows.join('')}</nav></aside>`;
}

/* ---------- related sections ---------- */
function relatedSections(code, lang = 'en') {
  const group = SPECIALTIES.find(s => s.codes.includes(code));
  const sibs = new Set((group ? group.codes : []).filter(c => c !== code));
  // Top up from the manifest neighbours so every page gets a full row.
  const order = built.map(m => m.code);
  const i = order.indexOf(code);
  for (const off of [1, -1, 2, -2, 3]) {
    if (sibs.size >= 4) break;
    const c = order[(i + off + order.length) % order.length];
    if (c && c !== code) sibs.add(c);
  }
  const cards = [...sibs].slice(0, 4).map(c => {
    const st = I.section(lang, c, M[c]);
    const n = SECTIONS[c].items.length;
    return `<a href="${secURL(lang, c)}"><b>${L.esc(st.h1)}</b>${L.esc(I.t(lang, 'n_instruments', { n: n0(n, lang) }))} · ${L.esc(st.desc.split(',')[0])}</a>`;
  }).join('');
  return `<section class="related"><h2>${L.esc(I.t(lang, 'related_ranges'))}</h2><div class="rlist">${cards}</div></section>`;
}

function relatedTerms(terms, lang = 'en') {
  if (!terms || !terms.length) return '';
  return `<section class="relterms"><h2>${L.esc(I.t(lang, 'related_searches'))}</h2><ul>${
    terms.map(t => `<li>${L.esc(t)}</li>`).join('')}</ul></section>`;
}

/* ---------- page shell ---------- */
function shell({ head, crumb, h1, code, aside, intro, searchHint, resultTitle, count, grid,
                 terms, related, anchors, lang = 'en', file }) {
  const m = I.meta(lang);
  return `<!DOCTYPE html>
<html lang="${m.hreflang}"${m.dir === 'rtl' ? ' dir="rtl"' : ''}>
<head>
${head}
</head>
<body>
${header('catalog', lang, file)}
<div class="pagehead railpad"><div class="ph">
  <nav class="crumb" aria-label="Breadcrumb">${crumb}</nav>
  <div class="h1row"><span class="seccode" title="${L.attr(code)}">${code}</span><h1>${h1}</h1></div>
</div></div>
<main class="railpad" id="main"><div class="catmain">
  ${aside}
  <section>
    ${intro}
    <div class="searchbox">
      <svg viewBox="0 0 24 24" fill="none" stroke-width="2" aria-hidden="true"><circle cx="11" cy="11" r="7"/><path d="m20 20-3.5-3.5"/></svg>
      <input id="q" type="search" placeholder="${L.attr(I.t(lang, 'search_ph', { hint: searchHint }))}" aria-label="${L.attr(I.t(lang, 'search_here'))}" autocomplete="off">
    </div>
    <div class="rhead"><h2 id="catTitle">${L.esc(resultTitle)}</h2><div class="meta" id="meta">${L.esc(count === 1 ? I.t(lang, 'item') : I.t(lang, 'items', { n: count }))}</div></div>
    <div class="grid" id="grid" data-total="${count}">
${grid}
    </div>
    ${anchors || ''}
    ${terms}
    ${related}
  </section>
</div></main>
${overlays(true, lang)}
${langBar(lang, file)}
${sectionIndex(lang)}
${footer(lang)}
${I.jsStrings(lang)}<script src="/assets/js/site.js?v=10" defer></script>
</body>
</html>
`;
}

/* Several category names legitimately appear in more than one section —
   "Bone Rongeurs" exists in Bone Surgery, Orthopedic and Dental, with different
   products under each. Left alone, those pages compete for the same query and
   Google picks one arbitrarily. Colliding labels therefore carry their section
   in the title, H1 and description; unique labels stay clean. */
const LABEL_SECTIONS = (() => {
  const m = {};
  for (const s of built) {
    for (const [, label] of Object.entries(SECTIONS[s.code].cats)) {
      (m[label] = m[label] || []).push(s.code);
    }
  }
  return m;
})();
const collides = label => (LABEL_SECTIONS[label] || []).length > 1;

/* Titles issued so far per language, normalised the way the audit compares
   them. Seeded with the section titles, which are written by hand. */
const tnorm = t => t.toLowerCase().replace(/[^\p{L}\p{N}]/gu, '').replace(/s(?=[a-z]|$)/g, '');
const USED = {};
function usedTitles(lang) {
  if (!USED[lang]) USED[lang] = new Set(built.map(m => tnorm(I.section(lang, m.code, M[m.code]).seoTitle || '')));
  return USED[lang];
}

/* ---------- SECTION PAGE ---------- */
function requireSEO(code) {
  const seo = SECTION_SEO[code];
  if (!seo) throw new Error(
    `No SECTION_SEO entry for section "${code}".\n` +
    `Add one to tools/seo/config.js with h1, title, desc, intro and terms, then rebuild.\n` +
    `Failing here is deliberate: a catalogue section shipped with no title and no\n` +
    `meta description is worse than one that is not published yet.`);
  return seo;
}

function buildSection(code, lang = 'en') {
  const sec = SECTIONS[code];
  requireSEO(code);
  const man = M[code];
  const st = I.section(lang, code, man);
  const P = I.prefix(lang);
  const file = `catalog-${code.toLowerCase()}.html`;
  const url = `${P}/${file}`;
  const items = sec.items;
  const sizes = sizeRange(items, lang);
  const home = I.t(lang, 'crumb_home'), catl = I.t(lang, 'crumb_catalog');

  const crumbItems = [
    { name: home, url: `${P}/` },
    { name: catl, url: `${P}/catalog.html` },
    { name: `${code} — ${st.title}` },
  ];
  const crumb = `<a href="${P}/">${L.esc(home)}</a> / <a href="${P}/catalog.html">${L.esc(catl)}</a> / <b>${code} — ${L.esc(st.title)}</b>`;

  const withPhoto = items.filter(p => L.hasImage(p[0])).length;

  // This section's PDF. Every catalogue PDF had exactly one inbound link on
  // the whole site — the Downloads page — which is a poor crawl path to 102 MB
  // of catalogue and makes a buyer already reading the section hunt for the
  // file. Sections without a PDF on disk simply omit the line.
  const dl = DL_BY_CODE[code];
  const dlLink = dl
    ? `<p class="seo-dl"><a href="/${dl.file}" target="_blank" rel="noopener">${L.esc(I.t(lang, 'pdf_link', { sec: st.title }))}</a> — ${L.esc(I.t(lang, 'pdf_meta', { pages: dl.pages, mb: dl.mb }))}</p>`
    : '';

  const intro = `<div class="seo-intro">
      <p>${L.esc(st.intro)}</p>
      <p>${L.esc(I.t(lang, 'sec_para', { n: n0(items.length, lang) }))}</p>
      ${dlLink}
      ${factChips([I.t(lang, 'chip_catnos', { n: n0(items.length, lang) }),
                   I.t(lang, 'chip_cats', { n: Object.keys(sec.cats).length }),
                   sizes ? I.t(lang, 'chip_sizes', { sizes: sizes.toUpperCase() }) : null,
                   I.t(lang, 'chip_photos', { n: n0(withPhoto, lang) }),
                   'ISO 13485 · CE · FDA'])}
    </div>`;

  // Small categories get an in-page anchor list so their keywords still exist
  // somewhere crawlable even though they do not earn their own URL.
  const small = Object.entries(sec.cats)
    .map(([k, label]) => [k, label, items.filter(p => p[4] === k).length])
    .filter(([, , n]) => n > 0 && n < CATEGORY_MIN_ITEMS);
  const anchors = small.length
    ? `<section class="relterms"><h2>${L.esc(I.t(lang, 'also_here'))}</h2><ul>${
        small.map(([k, label, n]) => `<li id="cat-${L.slug(label)}">${L.esc(I.cat(lang, code, k, label))} (${n})</li>`).join('')}</ul></section>`
    : '';

  const grid = items.map((p, i) => '      ' + L.cardHTML(p, st.title, i, lang)).join('\n');

  const head = L.buildHead({
    // A count written into the copy goes stale with the next product added
    // (the TS description said 187 while the page listed 194), so a leading
    // number is always replaced with the live count.
    url, title: st.seoTitle, desc: st.metaDesc.replace(/^\d[\d,  ]*(?= )/, n0(items.length, lang)), ogType: 'website',
    lang, alternates: alternates(file),
    schema: [
      L.breadcrumbSchema(crumbItems),
      L.collectionSchema({ url, name: st.h1, desc: st.intro, count: items.length, lang }),
      L.productListSchema(items, url, st.title),
    ],
  });

  return shell({
    head, crumb, h1: L.esc(st.h1), code, lang, file,
    aside: catNav(code, items, sec.cats, null, lang),
    intro,
    searchHint: `${items[0][1]}, ${items[0][0]}`,
    resultTitle: I.t(lang, 'all_products'),
    count: items.length,
    grid, anchors,
    terms: relatedTerms(st.terms, lang),
    related: relatedSections(code, lang),
  });
}

/* ---------- CATEGORY PAGE ---------- */
function buildCategory(code, catKey, label, lang = 'en') {
  const sec = SECTIONS[code];
  requireSEO(code);
  const man = M[code];
  const st = I.section(lang, code, man);
  const P = I.prefix(lang);
  const low = code.toLowerCase();
  const items = sec.items.filter(p => p[4] === catKey);
  const file = catFile(code, label);           // URL slug stays English in every language
  const url = `${P}/${file}`;
  const sizes = sizeRange(items, lang);
  const lab = I.cat(lang, code, catKey, label);
  const home = I.t(lang, 'crumb_home'), catl = I.t(lang, 'crumb_catalog');

  const crumb = `<a href="${P}/">${L.esc(home)}</a> / <a href="${P}/catalog.html">${L.esc(catl)}</a> / `
    + `<a href="${P}/catalog-${low}.html">${code} — ${L.esc(st.title)}</a> / <b>${L.esc(lab)}</b>`;
  const crumbItems = [
    { name: home, url: `${P}/` },
    { name: catl, url: `${P}/catalog.html` },
    { name: `${code} — ${st.title}`, url: `${P}/catalog-${low}.html` },
    { name: lab },
  ];

  const dupe = collides(label);
  const heading = dupe ? `${lab} — ${st.title}` : lab;

  let title;
  if (lang === 'en') {
    // Longest-fitting title variant, so nothing is ever cut off in the SERP.
    const variants = dupe ? [
      `${label} — ${man.title} | Opix Instruments`,
      `${label} — ${man.title} | Opix`,
      `${label} for ${man.title} | Opix`,
      `${code} ${label} — ${man.title}`,
      `${label} | Opix`,
    ] : [
      `${label} — Manufacturer & Supplier | Opix Instruments`,
      `${label} Manufacturer & Supplier | Opix`,
      `${label} — ${man.title} | Opix`,
      `${label} | Opix Instruments`,
      // Without this a long label fell through to the slice below, which cut
      // the brand to "| Opix Instrument".
      `${label} | Opix`,
    ];
    title = variants.find(t => t.length <= 62) || variants[variants.length - 1].slice(0, 62);
  } else {
    // Two English labels can translate to the same word ("Bone Chisels" and
    // "Chisels" are both "Ciseaux à os"), and a category can translate to its
    // own section's name. Titles already used in this language are skipped,
    // falling back to the variants that name the section.
    const v = { cat: lab, sec: st.title };
    const used = usedTitles(lang);
    const variants = [...(dupe ? [] : [I.t(lang, 'cat_title_1', v), I.t(lang, 'cat_title_2', v)]),
      I.t(lang, 'cat_title_3', v), I.t(lang, 'cat_title_4', v), `${code} · ${lab} — ${st.title}`, `${code}-${catKey} · ${lab}`];
    // Very long labels fit nothing: cut the label at a word, never mid-word.
    const cut = (x, n) => (x.length <= n ? x : x.slice(0, n + 1).replace(/\s+\S*$/, '').replace(/[\s,;:—–-]+$/, ''));
    variants.push(`${cut(lab, 54)} | Opix`, `${code} ${cut(lab, 50)} | Opix`, `${code}-${catKey} ${cut(lab, 40)} | Opix`);
    title = variants.find(t => t.length <= 62 && !used.has(tnorm(t)))
      || variants.find(t => !used.has(tnorm(t))) || variants[variants.length - 1];
    used.add(tnorm(title));
  }

  const desc = lang === 'en' ? compose([
    { t: `${items.length} ${label.toLowerCase()} by Opix Instruments${sizes ? `, ${sizes}` : ''}.`, req: true },
    ...(dupe ? [{ t: `From the ${man.title} catalogue section.`, req: true }] : []),
    { t: 'ISO 13485, CE marked, FDA registered.' },
    ...(dupe ? [] : [{ t: `From the ${man.title} range.` }]),
    { t: 'Request bulk or OEM pricing.' },
  ], 158) : compose([
    { t: I.t(lang, 'cat_desc_1', { n: items.length, cat: lab, sizes: sizes || I.t(lang, 'sizes_default') }), req: true },
    { t: I.t(lang, 'cat_desc_2', { sec: st.title }), req: dupe },
    { t: I.t(lang, 'cat_desc_3') },
    { t: I.t(lang, 'cat_desc_4') },
  ], 158);

  const body = opener(code + catKey, {
    n: items.length, cat: lang === 'en' ? label.toLowerCase() : lab, sec: st.title, sizes: sizes || I.t(lang, 'sizes_default'),
  }, lang);
  const intro = `<div class="seo-intro">
      <p>${L.esc(body)}</p>
      <p>${L.esc(lang === 'en' && !sizes ? I.t(lang, 'cat_para').replace(' and working length', '') : I.t(lang, 'cat_para'))}</p>
      ${factChips([I.t(lang, 'chip_catnos', { n: items.length }), sizes ? I.t(lang, 'chip_sizes', { sizes: sizes.toUpperCase() }) : null,
                   I.t(lang, 'chip_ref', { range: skuRange(items) }), 'ISO 13485 · CE · FDA'])}
    </div>`;

  const grid = items.map((p, i) => '      ' + L.cardHTML(p, lab, i, lang)).join('\n');

  const head = L.buildHead({
    url, title, desc, ogType: 'website', lang, alternates: alternates(file),
    schema: [
      L.breadcrumbSchema(crumbItems),
      L.collectionSchema({ url, name: `${lab} — ${st.title}`, desc: body, count: items.length, lang }),
      L.productListSchema(items, url, lab),
    ],
  });

  return {
    file,
    html: shell({
      head, crumb, lang, file,
      h1: L.esc(heading), code,
      aside: catNav(code, sec.items, sec.cats, catKey, lang),
      intro,
      searchHint: `${items[0][1]}, ${items[0][0]}`,
      resultTitle: lab,            // shell() escapes it; escaping here too
                                   // rendered "Calipers &amp; Measuring Gauges"
      count: items.length,
      grid,
      terms: relatedTerms((st.terms || []).slice(0, 4), lang),
      related: relatedSections(code, lang),
    }),
  };
}

/* ---------- run ---------- */
/* Delete generated pages the build no longer produces. Without this, renaming
   or re-slugging a category leaves the old file on disk, still linked from
   nowhere but still reachable and indexable — a duplicate of the page that
   replaced it. Only files matching the generated naming scheme are removed;
   catalog.html and every hand-written page are left alone. */
function prune(dir, keep) {
  const kept = new Set(keep);
  let removed = 0;
  if (!fs.existsSync(dir)) return 0;
  for (const f of fs.readdirSync(dir)) {
    if (!/^catalog-[a-z]{2}(-[a-z0-9-]+)?\.html$/.test(f)) continue;
    if (kept.has(f)) continue;
    fs.unlinkSync(path.join(dir, f));
    console.log(`  pruned stale page: ${path.relative(ROOT, path.join(dir, f))}`);
    removed++;
  }
  return removed;
}

function generate(lang = 'en') {
  const written = [];
  delete USED[lang];                 // fresh per build, so the output is stable
  const dir = lang === 'en' ? ROOT : path.join(ROOT, lang);
  fs.mkdirSync(dir, { recursive: true });
  const rel = f => (lang === 'en' ? f : `${lang}/${f}`);
  for (const m of built) {
    const f = `catalog-${m.code.toLowerCase()}.html`;
    fs.writeFileSync(path.join(dir, f), buildSection(m.code, lang));
    written.push({ file: rel(f), code: m.code, kind: 'section', count: SECTIONS[m.code].items.length, lang, base: f });

    const sec = SECTIONS[m.code];
    for (const [key, label] of Object.entries(sec.cats)) {
      const n = sec.items.filter(p => p[4] === key).length;
      if (n < CATEGORY_MIN_ITEMS) continue;
      const out = buildCategory(m.code, key, label, lang);
      fs.writeFileSync(path.join(dir, out.file), out.html);
      written.push({ file: rel(out.file), code: m.code, kind: 'category', count: n, lang, base: out.file });
    }
  }
  prune(dir, written.map(w => w.base));
  return written;
}

module.exports = { generate, buildSection, buildCategory, sizeRange, alternates };
