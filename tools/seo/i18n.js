/* Language versions of the catalogue (home, catalogue hub, 28 sections and
   their category pages) under /<lang>/. Page text is translated; product
   names, patterns and sizes stay in English, as is usual in this trade.

   tools/seo/i18n/<lang>.json holds one language: { ui, sections, cats, openers }.
   The English source is EN below plus config.js (SECTION_SEO, CAT_OPENERS) and
   the product data; `node tools/seo/i18n.js` writes tools/seo/i18n/_source-en.json
   for translators and reports what each language file is missing.

   A language appears on the site only when its file exists, so a half-finished
   translation can sit in the repo without publishing anything. */
const fs = require('fs');
const path = require('path');
const { SECTION_SEO, CAT_OPENERS } = require('./config.js');

const DIR = path.join(__dirname, 'i18n');

/* code, hreflang, Open Graph locale, text direction, name in its own language,
   and — each in its own language, since the language picker and the browser-
   language suggestion show every language to someone who reads only that one —
   the markets it serves, a one-line slogan, and the suggestion text. */
const LANG_META = {
  en: { hreflang: 'en', locale: 'en_US', dir: 'ltr', name: 'English',
    region: 'Worldwide · USA · UK · Australia',
    slogan: 'Surgical precision from Sialkot, delivered worldwide.',
    sug: 'Our website is available in English.', go: 'Continue in English' },
  ru: { hreflang: 'ru', locale: 'ru_RU', dir: 'ltr', name: 'Русский',
    region: 'Россия · СНГ · Центральная Азия',
    slogan: 'Хирургическая точность из Сиалкота для клиник России и СНГ.',
    sug: 'Наш сайт доступен на русском языке.', go: 'Перейти на русский' },
  ar: { hreflang: 'ar', locale: 'ar_AR', dir: 'rtl', name: 'العربية',
    region: 'الشرق الأوسط · الخليج · أفريقيا',
    slogan: 'دقة جراحية من سيالكوت إلى مستشفيات الخليج والشرق الأوسط.',
    sug: 'موقعنا متاح باللغة العربية.', go: 'الانتقال إلى العربية' },
  es: { hreflang: 'es', locale: 'es_ES', dir: 'ltr', name: 'Español',
    region: 'España · Latinoamérica',
    slogan: 'Precisión quirúrgica de Sialkot para España y Latinoamérica.',
    sug: 'Nuestro sitio está disponible en español.', go: 'Ver en español' },
  pt: { hreflang: 'pt', locale: 'pt_BR', dir: 'ltr', name: 'Português',
    region: 'Brasil · Portugal · África',
    slogan: 'Precisão cirúrgica de Sialkot para o Brasil e Portugal.',
    sug: 'Nosso site está disponível em português.', go: 'Ver em português' },
  de: { hreflang: 'de', locale: 'de_DE', dir: 'ltr', name: 'Deutsch',
    region: 'Deutschland · Europa',
    slogan: 'Chirurgische Präzision aus Sialkot für Deutschland, Österreich und die Schweiz.',
    sug: 'Unsere Website ist auf Deutsch verfügbar.', go: 'Auf Deutsch ansehen' },
  fr: { hreflang: 'fr', locale: 'fr_FR', dir: 'ltr', name: 'Français',
    region: 'France · Europe · Afrique',
    slogan: 'La précision chirurgicale de Sialkot, pour la France et l’Afrique francophone.',
    sug: 'Notre site est disponible en français.', go: 'Voir en français' },
  tr: { hreflang: 'tr', locale: 'tr_TR', dir: 'ltr', name: 'Türkçe',
    region: 'Türkiye · Orta Asya',
    slogan: 'Sialkot’tan cerrahi hassasiyet, Türkiye’deki hastaneler için.',
    sug: 'Web sitemiz Türkçe olarak da mevcut.', go: 'Türkçe görüntüle' },
  /* Polish is not a site language (no pl.json, not in ORDER): this entry only
     serves the Polish OEM page's <html lang>, hreflang and og:locale. */
  pl: { hreflang: 'pl', locale: 'pl_PL', dir: 'ltr', name: 'Polski',
    region: 'Polska', slogan: '', sug: '', go: '' },
};
const ORDER = ['en', 'ru', 'ar', 'es', 'pt', 'de', 'fr', 'tr'];

/* English interface text. {placeholders} are filled at build time; translations
   keep every placeholder but may move it anywhere in the sentence. */
const EN = {
  skip: 'Skip to content',
  menu: 'Menu',
  nav_home: 'Home', nav_catalog: 'Catalog', nav_specialties: 'Specialties', nav_downloads: 'Downloads',
  nav_distributors: 'Distributors', nav_about: 'About & Quality', nav_contact: 'Contact / RFQ',
  search: 'Search', search_title: 'Search all {n} instruments (press /)', search_aria: 'Search all products',
  scan: 'Scan product', scan_title: 'Scan a product label (QR, DataMatrix or barcode)',
  ifu: 'Instructions for use', ifu_title: 'Instructions for use: safe use, cleaning and sterilisation, in 13 languages',
  inquiry: 'Inquiry',
  language: 'Language',

  crumb_home: 'Home', crumb_catalog: 'Catalog',
  categories: 'Categories', all_products: 'All products',
  search_ph: 'Search by name, catalog # or size — e.g. {hint}', search_here: 'Search these instruments',
  items: '{n} ITEMS', item: '1 ITEM',
  related_ranges: 'Related instrument ranges', n_instruments: '{n} instruments',
  related_searches: 'Related searches', also_here: 'Also in this section',
  sec_para: 'All {n} references below carry their Opix catalogue number and working length. Prices are quoted, never published — send an inquiry and our team returns a formal FOB or CIF quotation, with MOQ and lead time, within one working day.',
  pdf_link: 'View the {sec} catalogue as PDF', pdf_meta: '{pages} pages, {mb} MB, opens in your browser.',
  chip_catnos: '{n} CATALOGUE NUMBERS', chip_cats: '{n} CATEGORIES', chip_sizes: 'SIZES {sizes}',
  chip_photos: '{n} PRODUCT PHOTOS', chip_ref: 'REF {range}',
  size_range: '{lo} cm to {hi} cm', sizes_default: 'a full range of working lengths',
  cat_para: 'Every reference below is listed with its Opix catalogue number and working length. Add the sizes you need to an inquiry and we return a formal quotation — FOB or CIF, with MOQ and lead time — within one working day. Bulk, set-assembly and private-label programmes are quoted on the same terms.',
  cat_title_1: '{cat} — Manufacturer & Supplier | Opix Instruments',
  cat_title_2: '{cat} Manufacturer & Supplier | Opix',
  cat_title_3: '{cat} — {sec} | Opix',
  cat_title_4: '{cat} | Opix',
  cat_desc_1: '{n} items: {cat} by Opix Instruments, {sizes}.',
  cat_desc_2: 'From the {sec} catalogue section.',
  cat_desc_3: 'ISO 13485, CE marked, FDA registered.',
  cat_desc_4: 'Request bulk or OEM pricing.',

  view_catalogue: 'View in catalogue', pdf_title: 'Open the PDF catalogue at page {p} with {sku} highlighted',
  datasheet: 'Data sheet', datasheet_title: 'Technical data sheet for {sku}',
  ifu_short: 'IFU', ifu_item_title: 'Instructions for use for {sku}',
  barcode: 'Barcode', barcode_title: 'Barcode & QR code for {sku}',
  add: 'Add to Inquiry', in_inquiry: '✓ In Inquiry', photos_n: '{n} photos',
  added: 'Added to inquiry', removed: 'Removed from inquiry',
  results_for: 'Results for “{q}”', no_match: 'No matching instruments', no_match_hint: 'Try a different spelling, or search by catalog number.',
  search_all_for: 'Search all products for “{q}” →',
  gs_placeholder: 'Search all instruments — name, catalogue number or size', gs_all_sections: 'All sections',
  gs_count: '{n} instruments', gs_results: '{n} results', gs_result: '1 result',
  gs_hint: 'Type a name (e.g. <b>mayo scissors</b>), a catalogue number (e.g. <b>FR-401</b>) or a size (e.g. <b>14 cm</b>), or pick a section.',
  gs_none: '<b>No matching instruments.</b> Try fewer words, another spelling or a catalogue number.',
  gs_more: 'Show more ({n} more)', gs_loading: 'Loading the catalogue…', gs_error: 'Search could not load. Please check your connection and try again.',
  gs_add: 'Add to inquiry', gs_in: '✓ In inquiry', close: 'Close',

  your_inquiry: 'Your Inquiry', f_name: 'Name', f_company: 'Company', f_email: 'Email', f_country: 'Country',
  f_phone: 'Phone / WhatsApp', optional: '(optional)', f_notes: 'Notes', notes_ph: 'Target market, packing, delivery date…',
  send_rfq: 'Send RFQ to Opix', or_yourself: 'or send it yourself', email: 'Email', whatsapp: 'WhatsApp',
  dnote: 'No prices shown online — our team replies with a formal quotation within 24 hours.',
  empty_cart: 'Add instruments from the catalogue first.', need_name: 'Please enter your name.',
  need_email: 'Please enter a valid email address.', sending: 'Sending…',
  sent: 'Thank you — your RFQ has reached our sales team. Reference {ref}. We reply with a quotation within 24 hours.',
  send_failed: 'Sending failed. You can also send it by Email or WhatsApp below.',
  no_connect: 'Could not connect. Please send it by Email or WhatsApp below.',

  f_h_company: 'Opix Instruments', f_tag: 'Surgical, dental & orthopedic instruments', f_cert: 'ISO 13485 · CE · FDA registered',
  f_h_top: 'Top sections', f_h_buyers: 'Buyers', f_quote: 'Request a quotation', f_pdfs: 'Download PDF catalogs',
  f_dist: 'Become a distributor', f_oem: 'OEM & private label', f_spec: 'Shop by specialty',
  f_h_care: 'Use & care', f_ifu: 'Instructions for use (IFU)', f_care: 'Caring for your instruments',
  f_scan: 'Scan / verify a product', f_udi: 'UDI product register', f_h_contact: 'Contact', f_wa: 'WhatsApp Business',
  f_bottom: '© {year} Opix Instruments — {tagline}. All catalog numbers and specifications subject to change.',
  tagline: 'Surgical, dental and orthopedic instruments from Sialkot, Pakistan',
  all_sections_h: 'All instrument categories', n_products: '{n} products',

  home_title: 'Surgical Instruments Manufacturer & Exporter | Opix',
  home_desc: 'ISO 13485, CE marked and FDA registered manufacturer of {n} surgical, dental and orthopedic instruments in Sialkot, Pakistan. OEM and bulk export.',
  home_eyebrow: 'SIALKOT · PAKISTAN · MANUFACTURER & EXPORTER',
  home_h1: 'Surgical, dental and orthopedic instruments, manufactured in Sialkot for hospitals and distributors worldwide.',
  home_p: 'Opix Instruments manufactures {n} German-pattern surgical, dental and orthopedic instruments under an ISO 13485 quality system — CE marked and FDA establishment registered. We supply distributors, hospitals and private-label brands in more than 40 countries.',
  home_cta_catalog: 'Browse the catalogue', home_cta_quote: 'Request a quotation',
  home_sections_h: 'Instrument catalogue', home_sections_p: '{n} catalogue numbers in {s} sections. Prices are quoted on request — FOB or CIF, with MOQ and lead time, within one working day.',
  n_items: '{n} items',
  home_why_h: 'Why buyers work with Opix',
  why_1_h: 'Own manufacturing', why_1_p: 'Forged, heat-treated and hand-finished in our own facility in Sialkot, then inspected against pattern before packing.',
  why_2_h: 'Certified quality', why_2_p: 'ISO 13485:2016 quality management, CE marking for the European market and FDA establishment registration.',
  why_3_h: 'OEM & private label', why_3_p: 'Your brand, your packaging, your catalogue numbers — loose instruments or complete procedure sets.',
  why_4_h: 'Export ready', why_4_p: 'UDI labelling, instructions for use in 13 languages, and full export documents with every shipment.',
  home_contact_h: 'Request a quotation', home_contact_p: 'Add instruments to your inquiry from the catalogue, or write to us directly — we answer within one working day.',

  hub_title: 'Surgical Instruments Catalog — {s} Sections | Opix Instruments',
  hub_desc: 'Full Opix Instruments catalog: {n} surgical, dental and orthopedic instruments across {s} sections with catalogue numbers, sizes and photos. Request a quote.',
  hub_h1: 'Surgical Instruments Catalog',
  hub_p1: 'The complete Opix Instruments programme — {n} catalogue numbers across {s} sections, every one manufactured in our own facility in Sialkot, Pakistan under an ISO 13485:2016 quality system, CE marked and FDA establishment registered.',
  hub_p2: 'Each section below lists full catalogue numbers, working lengths and product photography. Prices are quoted rather than published: add the references you need to an inquiry and our team returns a formal FOB or CIF quotation, with MOQ and lead time, within one working day.',
  hub_catnos: '{n} catalogue numbers',
  chip_sections: '{s} SECTIONS', chip_export: 'WORLDWIDE EXPORT',
};

function load(lang) {
  if (lang === 'en') return null;
  const f = path.join(DIR, lang + '.json');
  return fs.existsSync(f) ? JSON.parse(fs.readFileSync(f, 'utf8')) : null;
}
const CACHE = {};
const data = lang => (lang in CACHE ? CACHE[lang] : (CACHE[lang] = load(lang)));

/* Languages with a translation file, English first. */
function langs() { return ORDER.filter(l => l === 'en' || data(l)); }
const meta = lang => LANG_META[lang];
const prefix = lang => (lang === 'en' ? '' : '/' + lang);

function fill(s, vars) {
  return String(s).replace(/\{(\w+)\}/g, (m, k) => (vars && vars[k] != null ? vars[k] : m));
}
/* UI string */
function t(lang, key, vars) {
  const d = data(lang);
  const s = (d && d.ui && d.ui[key]) || EN[key];
  if (s == null) throw new Error(`i18n: no English text for "${key}"`);
  return fill(s, vars);
}
/* Section texts: {title, desc, h1, seoTitle, metaDesc, intro, terms} */
function section(lang, code, man) {
  const seo = SECTION_SEO[code] || {};
  const en = { title: man.title, desc: man.desc, h1: seo.h1 || man.title, seoTitle: seo.title, metaDesc: seo.desc, intro: seo.intro, terms: seo.terms || [] };
  const d = data(lang);
  const tr = d && d.sections && d.sections[code];
  return tr ? { ...en, ...Object.fromEntries(Object.entries(tr).filter(([, v]) => v && (!Array.isArray(v) || v.length))) } : en;
}
function cat(lang, code, key, label) {
  const d = data(lang);
  return (d && d.cats && d.cats[`${code}.${key}`]) || label;
}
function openers(lang) {
  const d = data(lang);
  return (d && Array.isArray(d.openers) && d.openers.length) ? d.openers : CAT_OPENERS;
}
/* Strings site.js needs at runtime (toasts, search, inquiry drawer). */
const JS_KEYS = ['add', 'in_inquiry', 'added', 'removed', 'items', 'item', 'results_for', 'no_match', 'no_match_hint',
  'search_all_for', 'gs_placeholder', 'gs_all_sections', 'gs_count', 'gs_results', 'gs_result', 'gs_hint', 'gs_none',
  'gs_more', 'gs_loading', 'gs_error', 'gs_add', 'gs_in', 'close', 'photos_n', 'empty_cart', 'need_name', 'need_email',
  'sending', 'sent', 'send_failed', 'no_connect', 'search'];
/* The strings site.js needs, as a small external script per language
   (/assets/js/i18n/<lang>.js). It cannot be inline: the site's Content Security
   Policy is script-src 'self', which blocks inline scripts. Loaded with defer
   before site.js, so it runs first. Written once per build, content-hashed. */
const _jsFile = {};
function jsStrings(lang) {
  if (lang === 'en') return '';
  if (!_jsFile[lang]) {
    const o = {};
    for (const k of JS_KEYS) o[k] = t(lang, k);
    const body = `window.OPIX_T=${JSON.stringify(o)};\n`;
    const dir = path.resolve(__dirname, '..', '..', 'assets', 'js', 'i18n');
    fs.mkdirSync(dir, { recursive: true });
    const f = path.join(dir, `${lang}.js`);
    if (!fs.existsSync(f) || fs.readFileSync(f, 'utf8') !== body) fs.writeFileSync(f, body);
    _jsFile[lang] = require('crypto').createHash('sha1').update(body).digest('hex').slice(0, 10);
  }
  return `<script src="/assets/js/i18n/${lang}.js?v=${_jsFile[lang]}" defer></script>`;
}

/* English source for translators: everything a language file can contain. */
function source() {
  const root = path.resolve(__dirname, '..', '..');
  const { SECTIONS } = require(path.join(root, 'data', 'products.js'));
  const manifest = require(path.join(root, 'tools', 'manifest.json'));
  const sections = {}, cats = {};
  for (const m of manifest) {
    if (!SECTIONS[m.code] || !SECTIONS[m.code].items.length) continue;
    const s = section('en', m.code, m);
    sections[m.code] = s;
    for (const [k, label] of Object.entries(SECTIONS[m.code].cats || {})) cats[`${m.code}.${k}`] = label;
  }
  return { ui: EN, sections, cats, openers: CAT_OPENERS };
}

module.exports = { LANG_META, langs, meta, prefix, t, section, cat, openers, jsStrings, source, EN };

if (require.main === module) {
  const src = source();
  fs.mkdirSync(DIR, { recursive: true });
  fs.writeFileSync(path.join(DIR, '_source-en.json'), JSON.stringify(src, null, 1) + '\n');
  console.log(`wrote tools/seo/i18n/_source-en.json — ${Object.keys(src.ui).length} UI strings, ${Object.keys(src.sections).length} sections, ${Object.keys(src.cats).length} categories, ${src.openers.length} openers`);
  for (const l of ORDER.slice(1)) {
    const d = load(l);
    if (!d) { console.log(`  ${l}: no file`); continue; }
    const miss = [...Object.keys(src.ui).filter(k => !(d.ui || {})[k]),
      ...Object.keys(src.sections).filter(k => !(d.sections || {})[k]).map(k => 'section ' + k),
      ...Object.keys(src.cats).filter(k => !(d.cats || {})[k]).map(k => 'cat ' + k)];
    const ph = Object.keys(src.ui).filter(k => (d.ui || {})[k] && (EN[k].match(/\{\w+\}/g) || []).some(p => !d.ui[k].includes(p)));
    console.log(`  ${l}: ${miss.length ? miss.length + ' missing (' + miss.slice(0, 6).join(', ') + (miss.length > 6 ? ', …' : '') + ')' : 'complete'}${ph.length ? ' · placeholders lost in: ' + ph.join(', ') : ''}`);
  }
}
