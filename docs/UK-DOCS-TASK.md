# TASK: Add UK Market Documentation to opixinst.com

## 1. Background (read first)

Opix Instruments (Sialkot, Pakistan) manufactures reusable, non-active, non-sterile
surgical and dental instruments. A UK buyer, Kamran Khan, asked which products and
catalogue references we can support with certification and conformity documents for
the UK (Great Britain) market. He named three groups:

- Group A, individual surgical instruments: forceps, haemostatic forceps, scissors,
  needle holders, scalpel handles, selected retractors
- Group B, individual dental instruments: extraction forceps, root elevators, mouth
  mirrors, explorers, periodontal probes, selected dental surgical instruments
- Group C, procedure sets: minor surgery set, suture set, dressing set, dental
  extraction set

We need to:
1. Publish a "UK Product & Regulatory Matrix" page mapping his categories to real
   Opix catalogue numbers, with documentation status for each.
2. Add a "UK Market Documentation" section to the Downloads page that links to the
   matrix and to our existing certificates.
3. Produce a PDF version of the matrix.

### Current certificates (confirmed from the live home page)

| Certificate | Reference | Issuer | Validity | File already on server |
|---|---|---|---|---|
| ISO 13485:2016 | IC-MD-2610227 | InterCert (IAF accredited) | 21 Oct 2026 – 20 Oct 2027 | /assets/certificates/opix-iso-13485-intercert-2026-27.pdf |
| CE, EU MDR 2017/745 Class I | SCS/EC/2025050102 | Standard Certifications Services | check PDF | /assets/certificates/opix-ce-mdr-2026-27.pdf |

The old ISO reference SCS/QMS/2025050101 is outdated. It must not appear anywhere
on the site (see Task 6).

### Regulatory wording rules (must follow)

- NEVER claim "UK certified", "UKCA approved", "MHRA approved" or "UK approved".
- The CE certificate is NOT a UK approval. GB supply is always "subject to
  appointment of a UK Responsible Person and MHRA device registration".
- Northern Ireland is assessed separately.
- The complete technical file is released under NDA only.
- Scalpel blades (sterile, single-use) are EXCLUDED. Our CE scope covers reusable,
  non-sterile instruments only.
- Procedure sets are marked "Review", never "Within scope".

## 2. Project structure assumptions

- Static HTML site. Pages are in the web root (index.html, downloads.html,
  about.html, catalog-*.html, sets/).
- Catalogue PDFs are in /downloads/.
- Certificates are in /assets/certificates/.
- Brand colour: #1B8FD6.
- First inspect the repo and confirm these paths. If anything differs, adapt to
  the real structure and report what you changed.

## 3. Tasks

### Task 1: Fill the missing explorer and probe catalogue numbers

Two rows in the matrix contain the placeholder `[CATALOGUE NUMBERS]`.

1. Find the catalogue numbers in the local source files:
   - catalog-dn-explorers.html (Explorers, about 50 items)
   - catalog-dn-periodontal-pocket-probes.html (Periodontal pocket probes, about 17 items)
   If they are generated from a data file (JSON or CSV), read that file instead.
2. Replace each placeholder with the real range, e.g. "786-xxx to 786-yyy".
   If the numbers are not continuous, list them grouped (e.g. "786-640 to 786-660;
   786-665").
3. Do the same check for mouth mirror heads. Handles are 786-624 to 786-631. If
   separate mirror-head references exist in the Mouth Mirrors category, add them
   to that row.
4. Double-check every other reference range in the matrix against the source
   data. If a number in the matrix does not exist in the catalogue, correct it
   and list the correction in your final report.

### Task 2: Create /uk-product-matrix.html

Create the file in the web root with the content in Section 4, after making the
Task 1 replacements.

- Keep `<meta name="robots" content="noindex">`. This is a buyer document, not an
  SEO page.
- If the site has a shared header/footer include or template, you MAY wrap the
  page in it. The matrix content and wording must stay unchanged.
- Open the CE certificate PDF (/assets/certificates/opix-ce-mdr-2026-27.pdf),
  read its validity dates, and replace "See certificate" in the certification
  table with the real dates. If you cannot read the PDF, leave "See certificate"
  and say so in the report.

### Task 3: Generate the PDF

- Create the folder /downloads/uk/ if it does not exist.
- Render uk-product-matrix.html to /downloads/uk/opix-uk-product-regulatory-matrix.pdf
  using headless Chrome or Playwright, A4, print background ON, margins 12 mm.
  - Example: `npx playwright pdf` or
    `chrome --headless --print-to-pdf=... --no-pdf-header-footer file://...`
- Open the PDF afterwards and check that no table is cut off at the right edge.
  If tables overflow, switch the page to landscape for the PDF only.

### Task 4: Add the UK section to downloads.html

1. Open downloads.html and study the HTML structure and CSS classes used by the
   existing catalogue cards (e.g. the "Scalpels, Knives" card).
2. Insert a new section AFTER the catalogue grid and BEFORE the "Your Inquiry"
   block. Use the content below, but replace the class names with the site's
   real card classes so the new cards look identical to the existing ones.

```html
<section id="uk-documentation">
  <h2>UK Market Documentation</h2>
  <p>Initial product range and conformity documentation for Great Britain buyers.
  The complete technical file is released under NDA. <a href="/contact.html">Request access</a>.</p>
  <div class="downloads-grid">
    <a href="/uk-product-matrix.html" target="_blank" rel="noopener">
      <strong>UK Product &amp; Regulatory Matrix</strong> Groups A, B, C · View</a>
    <a href="/downloads/uk/opix-uk-product-regulatory-matrix.pdf" target="_blank" rel="noopener">
      <strong>UK Product &amp; Regulatory Matrix (PDF)</strong> Printable · View PDF</a>
    <a href="/assets/certificates/opix-iso-13485-intercert-2026-27.pdf" target="_blank" rel="noopener">
      <strong>ISO 13485:2016 Certificate</strong> IC-MD-2610227 · View PDF</a>
    <a href="/assets/certificates/opix-ce-mdr-2026-27.pdf" target="_blank" rel="noopener">
      <strong>CE Certificate, EU MDR Class I</strong> SCS/EC/2025050102 · View PDF</a>
  </div>
</section>
```

3. Near the top of downloads.html (by the "PDF Catalogs · 29 files" line), add a
   small jump link: `<a href="#uk-documentation">UK Market Documentation →</a>`
4. Do NOT change the existing file count text ("29 files") unless the site
   computes it automatically.

### Task 5: Optional links (only if low risk)

- On about.html, in the certificates/quality section, add one line:
  "UK buyers: see our <a href="/uk-product-matrix.html">UK Product & Regulatory Matrix</a>."
- Do NOT add the matrix to sitemap.xml (it is noindex).

### Task 6: Remove the outdated ISO reference

- Search the whole repo for "SCS/QMS/2025050101" and "2025050101".
- Report every file where it appears. Replace it with IC-MD-2610227 (InterCert,
  valid 21 Oct 2026 – 20 Oct 2027) ONLY in visible page text. Do not edit PDF
  files.

## 4. Content of /uk-product-matrix.html

```html
<!DOCTYPE html>
<html lang="en">
<head>
<meta charset="UTF-8">
<meta name="viewport" content="width=device-width, initial-scale=1.0">
<title>UK Product &amp; Regulatory Matrix | Opix Instruments</title>
<meta name="robots" content="noindex">
<style>
 body{font-family:Arial,Helvetica,sans-serif;color:#1d2733;max-width:1100px;margin:0 auto;padding:24px;line-height:1.5}
 h1{color:#1B8FD6;margin-bottom:4px} h2{color:#1B8FD6;border-bottom:2px solid #1B8FD6;padding-bottom:4px;margin-top:36px}
 table{width:100%;border-collapse:collapse;font-size:14px;margin:12px 0}
 th{background:#1B8FD6;color:#fff;text-align:left;padding:8px}
 td{border-bottom:1px solid #dde3ea;padding:8px;vertical-align:top}
 tr:nth-child(even) td{background:#f5f8fb}
 .note{background:#fff8e1;border-left:4px solid #f5a623;padding:12px 16px;margin:16px 0}
 .ok{color:#1a7f37;font-weight:bold}.rev{color:#b26a00;font-weight:bold}.no{color:#c62828;font-weight:bold}
 a{color:#1B8FD6}
 @media print{a{color:#000;text-decoration:none} body{padding:0} th{-webkit-print-color-adjust:exact;print-color-adjust:exact}}
</style>
</head>
<body>

<h1>UK Product &amp; Regulatory Matrix</h1>
<p><strong>Opix Instruments</strong>, 263-G Model Town, Ugoki, Sialkot 51310, Pakistan<br>
Revision 1, October 2026. Initial product range proposed for the Great Britain market.</p>

<h2>Certification basis</h2>
<table>
<tr><th>Document</th><th>Reference</th><th>Scope</th><th>Validity</th></tr>
<tr><td>ISO 13485:2016 (InterCert, IAF accredited)</td><td>IC-MD-2610227</td><td>Manufacturer of non-active surgical and dental instruments</td><td>21 Oct 2026 – 20 Oct 2027</td></tr>
<tr><td>CE compliance, EU MDR 2017/745 Class I</td><td>SCS/EC/2025050102</td><td>Reusable, non-active, non-sterile surgical and dental instruments</td><td>See certificate</td></tr>
<tr><td>EU Declaration of Conformity</td><td>Issued by Opix</td><td>Product families listed below</td><td>Current</td></tr>
<tr><td>Technical documentation (MDR Annex II &amp; III)</td><td>Available</td><td>Per product family</td><td>Released under NDA</td></tr>
<tr><td>EN 10204 3.1 material certificates</td><td>Per steel batch</td><td>AISI 410 / 420 / 440; 304 / 316</td><td>Supplied with shipment</td></tr>
<tr><td>Reprocessing IFU</td><td>Available</td><td>All reusable instruments</td><td>Current</td></tr>
</table>

<div class="note"><strong>Status key.</strong>
<span class="ok">Within scope</span>: the product falls within the stated CE scope and is supported by Opix documentation.
<span class="rev">Review</span>: needs additional confirmation before supply.
<span class="no">Excluded</span>: outside the current CE scope.<br>
All Great Britain supply is subject to appointment of a UK Responsible Person and MHRA device registration.
Northern Ireland supply is assessed separately.</div>

<h2>Group A: Individual surgical instruments</h2>
<table>
<tr><th>Category</th><th>Opix references</th><th>Products</th><th>Status</th><th>Notes</th></tr>
<tr><td>Dressing &amp; dissecting forceps</td><td>FR-200-1 to FR-200-10; FR-204-1 to -9; FR-208-1/2; FR-232-1 to -10; FR-239-1 to -9; FR-248-1/2; FR-262-1 to -3</td><td>Standard, US pattern, Adson and Cushing; plain and 1×2 teeth</td><td class="ok">Within scope</td><td><a href="https://www.opixinst.com/catalog-fr.html">Catalogue FR</a></td></tr>
<tr><td>Haemostatic forceps</td><td>AF-0188 to AF-0197; AF-0215 to AF-0218; AF-0245/0246; AF-0249/0250; AF-0255 to AF-0270; AF-0271 to AF-0286</td><td>Spencer-Wells, Halsted-Mosquito, Kelly, Crile, Rochester-Pean, Ochsner-Kocher</td><td class="ok">Within scope</td><td><a href="https://www.opixinst.com/catalog-af.html">Catalogue AF</a></td></tr>
<tr><td>Scissors</td><td>SS-400 to SS-402, SS-406, SS-407 (sizes -1 to -6); SS-418, SS-420; SS-464, SS-466, SS-468, SS-470; SS-480, SS-482; SS-629, SS-630; SS-686; SS-703</td><td>Operating, Mayo, Metzenbaum, Metzenbaum-Nelson, Iris, Spencer stitch, bandage</td><td class="ok">Within scope</td><td>SuperCut / tungsten-carbide variants (e.g. SS-419, SS-421) need an insert material declaration. <a href="https://www.opixinst.com/catalog-ss.html">Catalogue SS</a></td></tr>
<tr><td>Needle holders</td><td>SU-06-104/105; SU-06-106; SU-06-114/115; SU-06-119 to SU-06-125; SU-06-140/141; SU-06-310 to SU-06-316 (TC)</td><td>Halsey, Kilner, Crile-Wood, Mayo-Hegar, Olsen-Hegar, TC Mayo-Hegar</td><td class="ok">Within scope</td><td>TC lines need an insert material declaration. <a href="https://www.opixinst.com/catalog-su.html">Catalogue SU</a></td></tr>
<tr><td>Scalpel handles</td><td>SL-6010 to SL-6015; SL-6018; SL-6019</td><td>Handles #3, #4, #3/4 double-ended, #3L, #4L, #7, #7K</td><td class="ok">Within scope</td><td><a href="https://www.opixinst.com/catalog-sl.html">Catalogue SL</a></td></tr>
<tr><td>Scalpel blades</td><td>SL-6026 to SL-6043; SL-6051 to SL-6059</td><td>Standard and micro blades</td><td class="no">Excluded</td><td>Sterile single-use items, outside the reusable non-sterile CE scope</td></tr>
<tr><td>Selected retractors</td><td>RT-02-001/002; RT-02-003; RT-02-077 to -082; RT-02-101/102; RT-02-132 to -151; RT-02-160 to -177; RT-02-191 to -195; RT-02-289 onward</td><td>Gillies and Kilner hooks, Langenbeck, Langenbeck-Green, Senn-Miller, Volkmann, Kocher rake, Richardson</td><td class="ok">Within scope</td><td><a href="https://www.opixinst.com/catalog-rt.html">Catalogue RT</a></td></tr>
</table>

<h2>Group B: Individual dental instruments</h2>
<table>
<tr><th>Category</th><th>Opix references</th><th>Products</th><th>Status</th><th>Notes</th></tr>
<tr><td>Extraction forceps</td><td>786-101 to 786-223</td><td>English and American patterns, adult and paediatric; wisdom-tooth forceps</td><td class="ok">Within scope</td><td><a href="https://www.opixinst.com/catalog-dn-extracting-forceps.html">Extracting forceps</a></td></tr>
<tr><td>Root elevators</td><td>786-239 to 786-340</td><td>Bein, Cryer, Coupland, Warwick-James, Winter, Seldin, Heidbrink and others</td><td class="ok">Within scope</td><td><a href="https://www.opixinst.com/catalog-dn-root-elevators.html">Root elevators</a></td></tr>
<tr><td>Mouth mirrors</td><td>786-624 to 786-631 (handles)</td><td>Plane and magnifying, sizes 4 and 5</td><td class="rev">Review</td><td>Mirror heads contain glass, which needs its own material/supplier documentation</td></tr>
<tr><td>Explorers</td><td>[CATALOGUE NUMBERS]</td><td>Explorer range (50 items)</td><td class="ok">Within scope</td><td><a href="https://www.opixinst.com/catalog-dn-explorers.html">Explorers</a></td></tr>
<tr><td>Periodontal probes</td><td>[CATALOGUE NUMBERS]</td><td>Periodontal pocket probes (17 items)</td><td class="ok">Within scope</td><td>Confirm graduation accuracy is covered in the technical file. <a href="https://www.opixinst.com/catalog-dn-periodontal-pocket-probes.html">Probes</a></td></tr>
<tr><td>Selected dental surgical instruments</td><td>786-230 to 786-238; 786-413 to 786-420; 786-429 to 786-434; 786-459 to 786-471; 786-538 to 786-551; 786-552 to 786-585; 786-602 to 786-611</td><td>Bone rongeurs, gum scissors, dental needle holders, cheek retractors, periosteal elevators, raspatories, tissue pliers</td><td class="ok">Within scope</td><td><a href="https://www.opixinst.com/catalog-dn.html">Catalogue DN</a></td></tr>
</table>

<h2>Group C: Procedure sets</h2>
<table>
<tr><th>Set</th><th>Opix reference</th><th>Contents</th><th>Status</th><th>Notes</th></tr>
<tr><td>Minor surgery set</td><td>SET-GS-010</td><td>32 instruments, 5 groups</td><td class="rev">Review</td><td rowspan="4">Each instrument is covered individually. To supply as a set, confirm the set-level regulatory route (MDR Art. 22 statement or individual supply in one container). Exclude any scalpel blades. The container and silicone mat need classification. <a href="https://www.opixinst.com/sets/">Procedure sets</a></td></tr>
<tr><td>Suture set</td><td>SET-SU-001</td><td>13 instruments</td><td class="rev">Review</td></tr>
<tr><td>Dressing set</td><td>SET-DR-001</td><td>13 instruments</td><td class="rev">Review</td></tr>
<tr><td>Dental extraction set</td><td>SET-DN-001</td><td>44 instruments, 5 groups</td><td class="rev">Review</td></tr>
</table>

<h2>UK responsibilities</h2>
<table>
<tr><th>Requirement</th><th>Responsible party</th></tr>
<tr><td>Conformity assessment, EU DoC, technical file, IFU, labelling</td><td>Opix Instruments (manufacturer)</td></tr>
<tr><td>UK Responsible Person appointment</td><td>Opix, with the UK partner or an appointed UKRP</td></tr>
<tr><td>MHRA device registration</td><td>UK Responsible Person</td></tr>
<tr><td>Importer verification, storage, traceability</td><td>UK importer / distributor</td></tr>
</table>

<p style="font-size:13px;color:#5a6673;margin-top:32px">This matrix is a product-scoping document. It is not a UKCA certificate or MHRA approval.
The complete technical documentation is released under NDA. Contact: +92-331-6189184 · <a href="https://www.opixinst.com/contact.html">opixinst.com/contact</a></p>
</body>
</html>
```

## 5. Extra check for procedure sets

Open the four set pages in /sets/:
- set-gs-010-minor-surgery-set.html
- set-su-001-suture-set.html
- set-dr-001-dressing-set.html
- set-dn-001-dental-extraction-set.html

If any set contains scalpel blades (SL-6026 to SL-6043) or other sterile
single-use items, add a sentence to that set's row in the matrix, e.g.
"Contains scalpel blades: supply without blades for UK." Do NOT modify the set
pages themselves.

## 6. Do NOT do

- Do not change prices, product data or catalogue PDFs.
- Do not use any of the wording forbidden in Section 1.
- Do not delete or rename existing files.
- Do not deploy or push to production. Leave the changes for review.

## 7. Acceptance checklist (verify, then report)

- [ ] /uk-product-matrix.html exists, has no `[CATALOGUE NUMBERS]` left, and
      renders correctly.
- [ ] The CE validity cell has real dates, or a note explaining why not.
- [ ] /downloads/uk/opix-uk-product-regulatory-matrix.pdf exists and its tables
      are not cut off.
- [ ] downloads.html has the UK section styled like the existing cards, plus the
      jump link.
- [ ] All 4 links in the UK section work. Check that each file path exists
      locally.
- [ ] Every catalogue reference in the matrix has been checked against the
      source data.
- [ ] A repo search for "SCS/QMS/2025050101" returns no visible page text.
- [ ] A search for "UK certified", "UKCA approved" and "MHRA approved" returns
      nothing in the new or edited files.

Finish with a short report listing: the files created, the files modified, any
reference numbers you corrected, the explorer and probe ranges you filled in, and
anything you could not complete.