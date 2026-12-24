/* Market landing pages — one page per target region, written for the buyer in
   that region: what we supply, how the regulatory route works there, how goods
   arrive, and the questions those buyers ask. Rolled out region by region
   (Australia & New Zealand first), each from one entry in MARKET_PAGES.

   The same two rules as distributors.js apply:
   1. No commercial terms are invented (prices, exclusivity, discounts).
   2. Regulatory lines say what the LOCAL partner holds and what Opix provides,
      and claim nothing about registrations Opix does not hold. They are a
      starting point for a buyer's conversation with their own adviser. */
const L = require('./lib.js');
const { header, footer, sectionIndex, overlays } = require('./chrome.js');
const { SITE } = require('./config.js');
const { SECTIONS: SECTIONS_ALL } = require('./chrome.js');
const TOTAL_ITEMS = Object.values(SECTIONS_ALL).reduce((a, s) => a + s.items.length, 0);

const MARKET_PAGES = [
  {
    file: 'australia-new-zealand.html',
    name: 'Australia & New Zealand',
    countries: ['Australia', 'New Zealand'],
    title: 'Surgical Instruments Supplier — Australia & New Zealand | Opix',
    desc: 'Surgical, dental, orthopedic and veterinary instruments for Australian and New Zealand distributors, TGA sponsors and private-label buyers. ISO 13485, CE.',
    h1: 'Surgical instrument supplier for Australia & New Zealand',
    intro: [
      `Opix Instruments manufactures ${TOTAL_ITEMS.toLocaleString('en-US')} German-pattern surgical, dental and orthopedic instruments in Sialkot, Pakistan, under an ISO 13485 quality system, CE marked and FDA establishment registered. We supply distributors, wholesalers, TGA sponsors and private-label brands across Australia and New Zealand.`,
      'Instruments ship by air courier for samples and urgent orders, and by sea freight for stock orders to Sydney, Melbourne, Brisbane, Fremantle, Adelaide, Auckland and Lyttelton. Quotations are FOB Karachi or CIF your port, with full shipping and product documentation.',
    ],
    buyers: [
      ['Medical distributors & wholesalers', 'The full catalogue for hospital, day-surgery and GP supply — general surgery, orthopedic, ENT, ob/gyn, ophthalmic and procedure sets.'],
      ['TGA & Medsafe sponsors', 'The Declaration of Conformity, ISO 13485 and CE certificates and technical documentation a sponsor needs to include the devices on the ARTG or notify them to WAND.'],
      ['Dental supply companies', 'Extraction forceps, elevators, scalers, periodontal, restorative and orthodontic instruments, sold under our name or yours.'],
      ['Veterinary suppliers', 'Surgical, orthopedic and dental patterns used in small-animal and equine practice, from the same stainless-steel production as the human range.'],
      ['Podiatry, beauty & dermatology', 'Nail nippers, cutters, curettes, comedone extractors and dermal instruments for clinic and retail supply.'],
      ['Private label & OEM', 'Your brand laser-marked on the instrument, your packaging and part numbers, across the range or for a single product line.'],
    ],
    links: [
      ['catalog-ss.html', 'Surgical scissors'], ['catalog-af.html', 'Haemostatic forceps'], ['catalog-or.html', 'Orthopedic instruments'],
      ['catalog-dn.html', 'Dental instruments'], ['catalog-pd.html', 'Podiatry & nail instruments'], ['sets/', 'Procedure sets'],
    ],
    route: [
      {
        market: 'Australia', law: 'TGA · Therapeutic Goods Act 1989',
        holder: 'An Australian sponsor — the local company that includes the devices on the Australian Register of Therapeutic Goods (ARTG) and is responsible for them in Australia. Many distributors act as their own sponsor; specialist sponsor services do it for others.',
        maker: 'The Declaration of Conformity, ISO 13485 and CE certificates, labelling and technical documentation the sponsor relies on. Most reusable hand instruments are Class I devices, which the sponsor includes on the ARTG by self-declaration.',
      },
      {
        market: 'New Zealand', law: 'Medsafe · Medicines Act 1981',
        holder: 'A New Zealand sponsor — usually the importer or distributor — who notifies each device to Medsafe’s WAND database within 30 days of first supply. There is no pre-market approval for medical devices in New Zealand today.',
        maker: 'The product information and certificates the sponsor needs for the WAND notification, and the same documentation used for Australia.',
      },
    ],
    routeNote: 'Confirm the route with a regulatory adviser before ordering — the summary above is where that conversation starts. Opix does not hold an ARTG inclusion in its own name; the sponsor does.',
    steps: [
      ['Tell us what you need', 'Your company, your market (Australia, New Zealand or both), the specialties and roughly the volume. A catalogue-number list is the fastest route to a quotation.'],
      ['Quotation and documents', 'A formal quotation within one working day, with the certificates and specifications you need to assess the range.'],
      ['Samples', 'A sample order by air courier against the catalogue numbers you care about — instruments are judged in the hand.'],
      ['Sponsor and registration', 'You, or the sponsor you use, include the devices on the ARTG or notify WAND, from the documentation we supply.'],
      ['First order', 'Confirmed lead time, production, inspection and dispatch by air or sea, with commercial invoice, packing list and certificate of origin.'],
    ],
    faq: [
      ['Do you ship surgical instruments to Australia and New Zealand?', 'Yes. Samples and urgent orders go by air courier; stock orders go by air freight or sea freight to the main Australian and New Zealand ports. Quotations are FOB Karachi or CIF your port.'],
      ['Are your instruments on the ARTG?', 'Inclusion on the ARTG is held by an Australian sponsor, not by an overseas manufacturer. We supply the Declaration of Conformity, ISO 13485 and CE certificates and technical documentation that your sponsor uses for the inclusion.'],
      ['What does a New Zealand importer need?', 'The New Zealand sponsor — normally the importer — notifies each medical device to Medsafe’s WAND database within 30 days of first supply. We provide the product information and certificates for the notification.'],
      ['What is the minimum order?', 'Most catalogue references start at 10 pieces. Stocked items ship in 2–4 weeks; procedure sets and private-label runs in 6–10 weeks.'],
      ['Can you make instruments under our own brand?', 'Yes. We laser-mark your brand and part numbers on the instrument and pack in your artwork, for a single line or across the range.'],
      ['Do you supply veterinary and dental instruments?', 'Yes. The dental range covers extraction, periodontal, restorative and orthodontic instruments, and the surgical and orthopedic ranges are used in veterinary practice as well.'],
      ['How do we get a quotation?', `Send your list of catalogue numbers and quantities through the contact page or to ${SITE.email}. We reply with a formal quotation within one working day.`],
    ],
  },
  {
    file: 'uk-ireland.html',
    name: 'UK & Ireland',
    countries: ['United Kingdom', 'Ireland'],
    title: 'Surgical Instruments Manufacturer — UK & Ireland Supply | Opix',
    desc: 'Surgical, dental, orthopedic and podiatry instruments for UK and Irish distributors, private-label brands and NHS / HSE suppliers. ISO 13485, CE.',
    h1: 'Surgical instrument manufacturer for the UK & Ireland',
    intro: [
      `Opix Instruments manufactures ${TOTAL_ITEMS.toLocaleString('en-US')} German-pattern surgical, dental and orthopedic instruments in Sialkot, Pakistan, under an ISO 13485 quality system, CE marked and FDA establishment registered. We supply UK and Irish distributors, wholesalers and private-label brands — directly from the factory, without a trading layer in between.`,
      'Samples travel by air courier; stock orders by air freight or sea freight to Felixstowe, Southampton, London Gateway, Liverpool and Dublin. Quotations are FOB Karachi or CIF your port, with the commercial invoice, packing list and certificate of origin your customs broker needs.',
    ],
    buyers: [
      ['Medical distributors & wholesalers', 'The full catalogue for hospitals, private surgical centres, GP and community supply, plus documentation packs for partners bidding NHS Supply Chain and HSE tenders.'],
      ['Private label & OEM brands', 'Your brand laser-marked on the instrument, your packaging and part numbers — for a single line or a complete instrument range.'],
      ['Dental supply companies', 'Extraction forceps, elevators, scalers, periodontal, restorative and orthodontic instruments, under our name or yours.'],
      ['Veterinary suppliers', 'Surgical, orthopedic and dental patterns used in small-animal, equine and farm practice.'],
      ['Podiatry & beauty', 'Nail nippers, cutters, files, curettes and dermal instruments for chiropody, podiatry and salon supply.'],
      ['Decontamination & repair', 'Replacement instruments and complete procedure sets for CSSD teams and instrument repair services.'],
    ],
    links: [
      ['uk-product-matrix.html', 'UK product & regulatory matrix'], ['catalog-ss.html', 'Surgical scissors'], ['catalog-af.html', 'Haemostatic forceps'],
      ['catalog-dn.html', 'Dental instruments'], ['catalog-pd.html', 'Podiatry & nail instruments'], ['sets/', 'Procedure sets'],
    ],
    route: [
      {
        market: 'Great Britain', law: 'UK MDR 2002 · MHRA',
        holder: 'A UK Responsible Person, who registers the devices with the MHRA, and an importer or distributor who verifies the CE marking and keeps traceability records. Great Britain continues to accept CE marked devices under the MHRA’s published transition arrangements.',
        maker: 'The EU Declaration of Conformity, technical documentation, IFU and labelling. The UK Responsible Person is appointed by Opix together with the UK partner, or the partner’s own UKRP is used.',
      },
      {
        market: 'Northern Ireland', law: 'EU MDR 2017/745 · MHRA',
        holder: 'EU MDR rules apply under the Windsor Framework: a CE marked device, MHRA registration through a UK Responsible Person, and the importer obligations of the MDR.',
        maker: 'The same CE documentation used for the EU, assessed with the partner product by product.',
      },
      {
        market: 'Ireland', law: 'EU MDR 2017/745 · HPRA',
        holder: 'The importer registers in EUDAMED and a distributor based in Ireland registers with the HPRA; both verify that each device is CE marked with a Declaration of Conformity and keep a complaints and traceability register (MDR Articles 13 and 14).',
        maker: 'The EU Declaration of Conformity and technical documentation, and an EU Authorised Representative named on the labelling. Reusable surgical instruments are Class Ir, where a notified body assesses the reprocessing aspects.',
      },
    ],
    routeNote: 'Confirm the route for your product list with a regulatory adviser before ordering. Our UK product & regulatory matrix shows, reference by reference, what is in CE scope for supply into Great Britain.',
    steps: [
      ['Send your list', 'Your company, the market (Great Britain, Northern Ireland or Ireland), the specialties and approximate volumes. Catalogue numbers or your current supplier’s codes both work.'],
      ['Quotation and documents', 'A formal quotation within one working day, with ISO 13485 and CE certificates, the UK product matrix and specifications.'],
      ['Samples', 'Samples by air courier against the references you care about, so your team and your customers can judge them in the hand.'],
      ['Regulatory set-up', 'UK Responsible Person and MHRA registration for Great Britain; for Ireland, EUDAMED importer registration and HPRA distributor registration — agreed with you before the first order.'],
      ['First order', 'Production, inspection and dispatch by air or sea, with full shipping documentation for your customs broker.'],
    ],
    faq: [
      ['Do you supply surgical instruments to UK distributors?', 'Yes. We manufacture in Sialkot and supply UK distributors, wholesalers and private-label brands directly, quoted FOB Karachi or CIF a UK port.'],
      ['Are your instruments accepted in Great Britain with a CE mark?', 'Great Britain continues to accept CE marked medical devices under the MHRA’s transition arrangements. Supply also needs a UK Responsible Person and MHRA device registration, which we arrange with our UK partner.'],
      ['Can you make instruments under our own brand?', 'Yes. Your brand and part numbers are laser-marked on the instrument and your artwork goes on the packaging, for a single product line or across the range.'],
      ['Can you help us bid NHS or HSE tenders?', 'We supply the documentation a distributor needs for a tender — certificates, specifications, material certificates and reprocessing instructions. The tender itself is bid by the UK or Irish distributor.'],
      ['What does an Irish importer need?', 'Ireland follows the EU MDR: the importer registers in EUDAMED, distributors based in Ireland register with the HPRA, and both check the CE marking and Declaration of Conformity and keep complaints and traceability records. The HPRA is the competent authority.'],
      ['What is the minimum order?', 'Most catalogue references start at 10 pieces. Stocked items ship in 2–4 weeks; procedure sets and private-label runs in 6–10 weeks.'],
      ['How do we get a quotation?', `Send your list of catalogue numbers and quantities through the contact page or to ${SITE.email}. We reply with a formal quotation within one working day.`],
    ],
  },
  {
    file: 'usa-canada.html',
    name: 'USA & Canada',
    countries: ['United States', 'Canada'],
    title: 'Surgical Instruments Manufacturer — USA & Canada Supply | Opix',
    desc: 'FDA-registered ISO 13485 maker of surgical, dental, veterinary and podiatry instruments for US and Canadian distributors and private-label brands.',
    h1: 'FDA-registered surgical instrument manufacturer for the USA & Canada',
    intro: [
      `Opix Instruments manufactures ${TOTAL_ITEMS.toLocaleString('en-US')} German-pattern surgical, dental and orthopedic instruments in Sialkot, Pakistan, under an ISO 13485 quality system — FDA establishment registered and CE marked. We supply US and Canadian distributors, private-label brands, kit assemblers and repair companies directly from the factory.`,
      'Every instrument can carry a GS1 UDI on its label for GUDID, and private-label buyers get their own brand and part numbers laser-marked. Samples travel by air courier; stock orders by air freight or by sea to New York / New Jersey, Savannah, Houston, Los Angeles / Long Beach, Vancouver and Montréal, quoted FOB Karachi or CIF your port.',
    ],
    buyers: [
      ['Private-label instrument brands', 'Your brand and catalogue numbers laser-marked on German-pattern instruments, packed in your artwork with a UDI on every label.'],
      ['Medical distributors & wholesalers', 'The full catalogue for hospitals, ambulatory surgery centers, physician offices and long-term care, with the documentation your GPO and VA submissions need.'],
      ['Dental supply companies', 'Extraction forceps, elevators, scalers, periodontal, restorative and orthodontic instruments, under our name or yours.'],
      ['Veterinary suppliers', 'Surgical, orthopedic and dental patterns used in small-animal, equine and large-animal practice.'],
      ['Podiatry, dermatology & aesthetics', 'Nail nippers, cutters, curettes, comedone extractors, dermal punches and aesthetic instruments.'],
      ['Repair, kits & CSSD supply', 'Replacement instruments for repair and reprocessing companies, and procedure sets built line by line for kit assemblers.'],
    ],
    links: [
      ['catalog-ss.html', 'Surgical scissors'], ['catalog-af.html', 'Haemostatic forceps'], ['catalog-or.html', 'Orthopedic instruments'],
      ['catalog-dn.html', 'Dental instruments'], ['catalog-pd.html', 'Podiatry & nail instruments'], ['sets/', 'Procedure sets'],
    ],
    route: [
      {
        market: 'United States', law: 'FDA · 21 CFR 807 · 21 CFR 820',
        holder: 'An importer of record with a customs broker able to file FDA entry lines; distributors and private labelers that relabel take on their own FDA obligations.',
        maker: 'FDA establishment registration and device listing, renewed every year, with a US Agent. Most hand-held reusable instruments are Class I and 510(k)-exempt. UDI labels and GUDID data from our GS1 system.',
      },
      {
        market: 'Canada', law: 'Health Canada · SOR/98-282',
        holder: 'A Medical Device Establishment Licence (MDEL) held by the importer or distributor.',
        maker: 'No device licence is needed for Class I devices. Labelling in English and French, complaint handling and recall support from our quality system.',
      },
    ],
    routeNote: 'Confirm the route for your product list with your regulatory adviser or customs broker before ordering. The summary above is where that conversation starts.',
    steps: [
      ['Send your list', 'Your company, market (USA, Canada or both), specialties and approximate volumes. Catalogue numbers or your current supplier’s codes both work.'],
      ['Quotation and documents', 'A formal quotation within one working day, with our FDA registration details, ISO 13485 and CE certificates and specifications.'],
      ['Samples', 'Samples by air courier against the references you care about, so your team can compare them with your current supplier.'],
      ['Labels and registration', 'Your brand, part numbers and UDI agreed; device listing updated with FDA, or MDEL import confirmed for Canada.'],
      ['First order', 'Production, inspection and dispatch by air or sea, with commercial invoice, packing list and certificate of origin for your customs broker.'],
    ],
    faq: [
      ['Is Opix FDA registered?', 'Yes. Opix Instruments is an FDA-registered establishment. Most hand-held reusable surgical, dental and orthopedic instruments are Class I devices exempt from 510(k).'],
      ['Can you make instruments under our own brand?', 'Yes. We laser-mark your brand and catalogue numbers on the instrument, pack in your artwork and print a UDI on every label, for a single line or a full catalogue.'],
      ['Do your labels carry a UDI?', 'Yes. Our labelling system prints GS1 UDI barcodes and keeps the device identifier data needed for GUDID.'],
      ['What does a Canadian importer need?', 'An MDEL from Health Canada. Class I instruments need no device licence. Labels must be in English or French, and in both for devices sold to the general public; we supply bilingual labels as standard for Canada.'],
      ['What is the minimum order?', 'Most catalogue references start at 10 pieces. Stocked items ship in 2–4 weeks; procedure sets and private-label runs in 6–10 weeks.'],
      ['Do you supply veterinary, podiatry and dental instruments?', 'Yes. Dental, podiatry and dermatology instruments have their own catalogue sections, and the surgical and orthopedic ranges are used in veterinary practice as well.'],
      ['How do we get a quotation?', `Send your list of catalogue numbers and quantities through the contact page or to ${SITE.email}. We reply with a formal quotation within one working day.`],
    ],
  },
];

function page(m) {
  const url = '/' + m.file;
  const head = L.buildHead({
    url, title: m.title, desc: m.desc, ogType: 'website',
    schema: [
      L.breadcrumbSchema([{ name: 'Home', url: '/' }, { name: 'Distributors', url: '/distributors.html' }, { name: m.name }]),
      {
        "@context": "https://schema.org", "@type": "WebPage",
        "@id": L.abs(url) + "#page", "url": L.abs(url), "name": m.h1, "description": m.desc,
        "isPartOf": L.siteRef(), "about": L.orgRef(), "inLanguage": "en",
        "audience": { "@type": "BusinessAudience", "audienceType": "Medical device distributors, importers and sponsors",
          "geographicArea": m.countries.map(c => ({ "@type": "Country", "name": c })) },
      },
      {
        "@context": "https://schema.org", "@type": "Service",
        "name": `Surgical, dental and orthopedic instrument supply — ${m.name}`,
        "provider": L.orgRef(), "serviceType": "Wholesale and private-label manufacture of reusable surgical instruments",
        "areaServed": m.countries.map(c => ({ "@type": "Country", "name": c })), "url": L.abs(url),
      },
      L.faqSchema(m.faq),
    ],
  });
  const rows = m.route.map(r => `<tr>
        <td class="mkt"><b>${L.esc(r.market)}</b><span>${L.esc(r.law)}</span></td>
        <td>${L.esc(r.holder)}</td>
        <td>${L.esc(r.maker)}</td>
      </tr>`).join('\n');
  const steps = m.steps.map(([h, p], i) => `      <li>
        <span class="stepn">${String(i + 1).padStart(2, '0')}</span>
        <span class="stept"><b>${L.esc(h)}</b><span>${L.esc(p)}</span></span>
      </li>`).join('\n');
  return `<!DOCTYPE html>
<html lang="en">
<head>
${head}
</head>
<body>
${header('distributors')}
<div class="pagehead railpad"><div class="ph">
  <nav class="crumb" aria-label="Breadcrumb"><a href="/">Home</a> / <a href="/distributors.html">Distributors</a> / <b>${L.esc(m.name)}</b></nav>
  <h1>${L.esc(m.h1)}</h1>
</div></div>
<main class="railpad" id="main"><div class="wrap">
  <section class="sect">
    <div class="seo-intro">
${m.intro.map(p => `      <p>${L.esc(p)}</p>`).join('\n')}
    </div>

    <h2>Who we supply in ${L.esc(m.name)}</h2>
    <div class="trust" style="margin-top:16px">
      ${m.buyers.map(([h, p]) => `<div class="t"><b>${L.esc(h)}</b><span>${L.esc(p)}</span></div>`).join('\n      ')}
    </div>
    <p class="sub" style="margin-top:14px">Buying from another maker today? <a href="/cross-reference.html" style="color:var(--blue);font-weight:600">Match your current list to Opix references</a>. Start with the range: ${m.links.map(([f, t]) => `<a href="/${f}" style="color:var(--blue);font-weight:600">${L.esc(t)}</a>`).join(' · ')}.</p>

    <h2 style="margin-top:38px">The regulatory route</h2>
    <p class="sub">${L.esc(m.routeNote)}</p>
    <div class="settable"><table>
      <thead><tr><th>Country</th><th>What the local partner holds</th><th>What Opix provides</th></tr></thead>
      <tbody>
${rows}
      </tbody>
    </table></div>

    <h2 style="margin-top:38px">From enquiry to first shipment</h2>
    <ol class="steps">
${steps}
    </ol>

    <div class="setcta" style="margin-top:32px">
      <a class="pri" href="/contact.html">Request a quotation</a>
      <a class="sec" href="/downloads.html">Download the catalogues</a>
    </div>
    <p class="sub" style="margin-top:14px">Write to <a href="mailto:${L.esc(SITE.email)}" style="color:var(--blue);font-weight:600">${L.esc(SITE.email)}</a> or message us on <a href="https://wa.me/${SITE.whatsapp}" rel="noopener" style="color:var(--blue);font-weight:600">WhatsApp</a>. Distribution enquiries: <a href="/distributors.html" style="color:var(--blue);font-weight:600">become a distributor</a>.</p>
  </section>
</div></main>
<section class="sect" id="faq"><div class="wrap">
  <div class="eyebrow">${L.esc(m.name)} buyers</div>
  <h2>Questions from ${L.esc(m.name)} buyers</h2>
  <div class="faq">
${m.faq.map(([q, a]) => `    <details><summary>${L.esc(q)}</summary><p>${L.esc(a)}</p></details>`).join('\n')}
  </div>
</div></section>
${overlays(false)}
${sectionIndex()}
${footer()}
<script src="/assets/js/site.js?v=12" defer></script>
</body>
</html>
`;
}

function generate(write) {
  return MARKET_PAGES.map(m => { write(m.file, page(m)); return '/' + m.file; });
}

module.exports = { generate, MARKET_PAGES };
