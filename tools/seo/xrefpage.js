/* /cross-reference.html — paste a list from your current supplier, get the
   matching Opix references. The matching runs in the browser (assets/js/xref.js)
   on the product index the site search already ships; the page itself carries
   the explanation search engines index. */
const L = require('./lib.js');
const { header, footer, sectionIndex, overlays } = require('./chrome.js');
const { SITE } = require('./config.js');
const { SECTIONS: SECTIONS_ALL } = require('./chrome.js');
const TOTAL_ITEMS = Object.values(SECTIONS_ALL).reduce((a, s) => a + s.items.length, 0);

const FAQ = [
  ['Can I match my current supplier’s catalogue numbers?', 'Match on the instrument description: pattern name, size and features such as curved, tungsten carbide or 1 x 2 teeth. Supplier codes differ from maker to maker, so a code on its own cannot be matched — paste the description next to it and both are kept in your list.'],
  ['Is my list uploaded anywhere?', 'No. The matching runs in your browser against our published catalogue. Nothing leaves your computer until you send the inquiry.'],
  ['What if an instrument is not found?', 'Send it anyway. Our online catalogue lists over 10,000 patterns, and we make many more to drawing or sample — including private-label versions of your existing range.'],
  ['Can you make the matched instruments under our brand?', 'Yes. Matched references can be laser-marked with your brand and your own catalogue numbers, and packed in your artwork with a UDI on the label.'],
];

function generate(write) {
  const url = '/cross-reference.html';
  const title = 'Surgical Instrument Cross-Reference — Match Your List | Opix';
  const desc = 'Paste your current supplier’s instrument list and find the matching Opix catalogue references by pattern, size and features. Free, instant, private.';
  const head = L.buildHead({
    url, title, desc, ogType: 'website',
    schema: [
      L.breadcrumbSchema([{ name: 'Home', url: '/' }, { name: 'Cross-reference' }]),
      {
        "@context": "https://schema.org", "@type": "WebApplication", "name": "Surgical instrument cross-reference",
        "url": L.abs(url), "applicationCategory": "BusinessApplication", "operatingSystem": "Any",
        "description": desc, "provider": L.orgRef(), "offers": { "@type": "Offer", "price": "0", "priceCurrency": "USD" },
      },
      L.faqSchema(FAQ),
    ],
  });
  write('cross-reference.html', `<!DOCTYPE html>
<html lang="en">
<head>
${head}
<style>
.xbox{background:#fff;border:1px solid var(--line,#e3e8ef);border-radius:14px;padding:18px;margin-top:18px}
.xbox textarea{width:100%;min-height:190px;font:14px/1.5 ui-monospace,Menlo,Consolas,monospace;border:1px solid var(--line,#d6dde6);border-radius:10px;padding:12px;resize:vertical;box-sizing:border-box}
.xbtns{display:flex;gap:10px;flex-wrap:wrap;margin-top:12px}
.xbtns button,.xact button{font:inherit;font-weight:600;border-radius:10px;padding:11px 18px;cursor:pointer;border:1px solid var(--blue,#1675b3)}
.xbtns .pri,.xact .pri{background:var(--blue,#1675b3);color:#fff}.xbtns .sec,.xact .sec{background:#fff;color:var(--blue,#1675b3)}
.xsum{margin:22px 0 10px;color:#334}
.xrow{border:1px solid var(--line,#e3e8ef);border-radius:12px;padding:12px 14px;margin:10px 0;background:#fff}
.xrow.none{background:#fffaf2}
.xq{display:flex;gap:10px;align-items:baseline;margin-bottom:8px}.xn{color:#8a94a6;font-size:12px;min-width:18px}.xt{font-weight:600;flex:1}.xqty{color:#556;font-size:13px}
.xm{display:flex;gap:10px;align-items:center;padding:7px 8px;border-radius:8px;cursor:pointer;font-size:14px}.xm.on{background:#eef6fc}
.xm input{margin:0}.xp{flex:1;min-width:0}.xsku{font:13px ui-monospace,Menlo,monospace;color:var(--blue,#1675b3);font-weight:600;white-space:nowrap}
.xg{font-size:11px;font-weight:700;border-radius:20px;padding:2px 8px;white-space:nowrap}.xg.good{background:#e6f5ec;color:#16803c}.xg.close{background:#eaf3fb;color:#1675b3}.xg.check{background:#fff2e0;color:#a5600b}.xg.alt{background:#f1f3f6;color:#5b6576}
.xnone{margin:0;color:#7a5a20;font-size:14px}.xact{display:flex;gap:10px;flex-wrap:wrap;margin:16px 0 4px}.xerr{color:#b42318}
@media(max-width:640px){.xm{flex-wrap:wrap}.xp{flex-basis:100%;order:3}}
</style>
</head>
<body>
${header('catalog')}
<div class="pagehead railpad"><div class="ph">
  <nav class="crumb" aria-label="Breadcrumb"><a href="/">Home</a> / <b>Cross-reference</b></nav>
  <h1>Match your instrument list to Opix references</h1>
</div></div>
<main class="railpad" id="main"><div class="wrap">
  <section class="sect">
    <div class="seo-intro">
      <p>Paste the instrument list you buy today — from any supplier's catalogue, invoice or spreadsheet — and find the matching Opix references among ${TOTAL_ITEMS.toLocaleString('en-US')} German-pattern surgical, dental and orthopedic instruments. Matching uses the pattern name, size in cm or inches, and the features that separate one pattern from the next: curved or straight, tungsten-carbide inserts, teeth, prongs and jaw width.</p>
      <p>One instrument per line. Quantities in a separate column (pasted from Excel) or written as “x 20” are kept. Your list stays in your browser.</p>
    </div>
    <div class="xbox">
      <label for="xin"><b>Your list</b></label>
      <textarea id="xin" spellcheck="false" placeholder="Metzenbaum scissors curved 18 cm&#9;20&#10;Mayo-Hegar needle holder 16 cm TC&#9;10&#10;Adson forceps 1x2 teeth 12 cm&#9;25"></textarea>
      <div class="xbtns"><button type="button" class="pri" id="xgo">Find Opix matches</button><button type="button" class="sec" id="xex">Try an example</button></div>
    </div>
    <div id="xout" aria-live="polite"></div>

    <h2 style="margin-top:38px">Switching supplier, or building a private label?</h2>
    <p class="sub">Send the matched list as an inquiry and we quote it line by line, FOB Karachi or CIF your port, within one working day. Every matched reference can be supplied under your brand, laser-marked with your own catalogue numbers. See <a href="/distributors.html" style="color:var(--blue);font-weight:600">distribution partnerships</a> and our pages for <a href="/usa-canada.html" style="color:var(--blue);font-weight:600">the USA &amp; Canada</a>, <a href="/uk-ireland.html" style="color:var(--blue);font-weight:600">the UK &amp; Ireland</a> and <a href="/australia-new-zealand.html" style="color:var(--blue);font-weight:600">Australia &amp; New Zealand</a>.</p>
  </section>
</div></main>
<section class="sect" id="faq"><div class="wrap">
  <div class="eyebrow">Cross-reference</div>
  <h2>Questions about matching</h2>
  <div class="faq">
${FAQ.map(([q, a]) => `    <details><summary>${L.esc(q)}</summary><p>${L.esc(a)}</p></details>`).join('\n')}
  </div>
</div></section>
${overlays(false)}
${sectionIndex()}
${footer()}
<script src="/assets/js/site.js?v=11" defer></script>
<script src="/assets/js/xref.js?v=2" defer></script>
</body>
</html>
`);
  return url;
}

module.exports = { generate };
