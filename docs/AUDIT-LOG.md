# Website audit log

## Summary (16 Oct 2026)
Ten-area audit of www.opixinst.com and the UDI pages, every round rebuilt,
checked and pushed. Final re-check: site checks all pass (audit, verify,
idempotency, render, 57/57 tests); **0 accessibility violations** (axe, 16
page types × desktop/mobile); no layout defects at 360–1440 px; 14/14
end-to-end tests; all 401 sitemap URLs live at 200.

**Fixed**
- Product data: 351 products corrected (misspellings, surgeon names,
  spacing, units); 25 dental trays given real names; 3 malformed catalogue
  numbers; typos, degree signs and wrong inch sizes.
- PDFs: foreign branding removed (Suture pp.55–57 → Opix header/footer;
  Dental p.107 surgicalsources.com footer → Opix).
- Photos: 31 more products photographed from the PDFs (9,880 / 9,936).
- Copy: stale "9,720" totals and frozen Specialties counts — now computed
  from the data on every build.
- Accessibility: contrast to WCAG AA, accessible names, landmarks,
  keyboard-scrollable tables, underlined in-text links on UDI pages.
- Performance: UDI pages 279 KB → 54 KB image (mobile LCP 3.1 s → <1 s);
  catalogue viewer layout shift removed.
- Security: /deploy/ (server config) and the internal audit CSV were
  publicly downloadable — moved out of the web root; UDI login/admin/API
  now frame-protected with a CSP.
- SEO: UDI titles within 60 characters.

**Your action**
- Purge in Cloudflare: /docs/catalog-pdf-verification.csv (cached copy of a
  file that is no longer public), plus the Suture and Dental PDFs.
- Decide the items below.


Full audit of www.opixinst.com, started 16 Oct 2026. Ten areas, one per
round; each round is fixed, rebuilt, checked (audit / verify / idempotency /
render / test) and pushed before the next starts.

## Needs your decision
_Items that are not clearly wrong, or that change what the business says.
Nothing here has been changed._

- ~~**Prices printed in the Dental PDF.**~~ Resolved 22 Oct 2026: on your instruction,
  all 16 prices (786-001 to 786-016, pp.106–107) were painted out of the page images
  and the OCR text layer rebuilt. Original kept as `data/ocr/DN/_source-before-price-removal.pdf`.
- **"Lerche Dissecting Forcep" (FR-245-1).** Could be a misspelling of
  "Lerch"; the PDF prints "Lerche". Left as printed.

- ~~**9 duplicate Scissors products.**~~ Resolved 22 Oct 2026: on your instruction the
  nine "-2" entries (SS-447, 493, 541, 547, 548, 554, 718, 734, 739) and their photos
  were removed; the "-1" entries the PDF prints remain. Catalogue total now 9,927.
- **Size contradictions printed in the PDFs** (the website copies them
  faithfully; which number is right needs the instrument measured):
  SL-6117 32 cm (13"), FR-238-1 13 cm (5 ¾"), FR-281-1 12 cm (3 ¾"),
  FR-291-1 15 cm (5"), AF-0201 25 cm (10 ¼"), AF-0216 14.5 cm (4 ¾"),
  AF-0368 18 cm (9 ¾"), ~~TR-05-183/184 31 cm (21 ¼")~~ (fixed 14 Nov: 12 ¼"), TR-05-194 22 cm (8"),
  TR-05-195 36 cm (8 ¼"), TR-05-198 36 cm (12 ¼"), OR-07-809 2.5 cm (8 ½"),
  CV-09-277 25 cm (10 ¾"), ~~CV-09-304/305 12.5 cm (15")~~ (fixed: 5"), ~~NS-10-123..126
  40–70 cm all (11 ¾")~~ (fixed: 15 ¾–27 ½"), SI-14-174 23 cm (8"), SI-14-175 14 cm (5"),
  GY-16-218 26 cm (9 ½"), RH-19-280/281 9 cm (7 ½"), OM-20-157 10 cm (4 ¾"),
  and OR 11-01-0377, 0446, 0603–0605, 0609, 0850.
- **786-16741 "Key Rings / Nasal Specula".** The PDF prints this number; it
  breaks the 786-NNNN pattern (probably 786-1675). Left as printed.
- **82 products not printed in any PDF** (outside Orthopedic) — e.g. the 26
  "T" variants AF-0150T..0184T, DN trays 786-1125S/1131A/1132S/1137S/1139S,
  786-1531..1533, 786-1605..1654. They may come from another source list;
  full list in data/catalog-pdf-verification.csv (status NOT IN PDF).

- **Orthopedic 11-01-0742, 11-01-0743A, 11-01-0743B.** Photos exist for
  these catalogue numbers but the products are missing from the website
  (0740, 0741, 0744… are there). Probably dropped by the original import;
  needs the orthopedic source catalogue to add them.

- **SIMAP membership certificate shown as "valid to 31 March 2026"** on
  the About page — that date has passed. Upload the renewed certificate
  (or say if the membership lapsed and the card should go).
- **"more than 40 countries"** (home page). Not verifiable from anything
  on the server; confirm the figure is current.

- **UDI product images.** 24 of the 25 GTIN products in UDI Master have no
  photo, so the product register and their scan pages show "No image".
  Upload them in UDI Master → Product images (they then also feed GS1).

## Rounds

### 1 · Product data quality — done
Scanned all 9,936 products (name, description, size) for OCR junk, spacing,
repeated letters, stray symbols, and near-duplicate spellings of the same word.

Fixed (351 products):
- Misspellings: Striaght, Forcesps, Dellicate, Prostheties, Spcula, Ratcht,
  Uretheral, Anastomsis, Sperical, Cheeck, Catrilage, Covex, Apporximator,
  Tightner, Peeriodontal, Modifed, Sterum, Suppot, Seperator, Downards,
  Chargin, Facsciotomy, "Leaf Pring" → "Leaf Spring", "Sharpe/Blunt".
- Surgeon names standardised to the correct spelling: Smith-Petersen,
  Goligher, Middeldorpf, Schmieden, Denis-Browne, Charrière (Charriere),
  Halsey, Weingart, Volkmann, Hohmann, Dingman, Jaffe, Tydings, Crile-Wood,
  Crile-Murray, Verbrugge, Aufricht, Sedillot, Kevorkian, Kramer-Nevins,
  Mayo-Noble, Iwanson, Crane-Kaplan, Baumgartner, Zaufal-Jansen, Elschnig,
  Hepp-Scheidel, Blumenthal; Anusope/Anuscope → Anoscope; Biopod → Bipod;
  Vertibra → Vertebra; Ferrozill → Ferrozell.
- Formatting: stray space before commas (" ," → ",") across AF, RT, TS, SU,
  CV, OG, RH; "22 cm I 8 ¾"" → "22 cm / 8 ¾""; "20 .5cm" → "20.5 cm".
- Wrong size: 11-01-0747 "19 cm / 17 ½"" → "19 cm / 7 ½"".

Checked and deliberately left: Blount, Wies, Wagener, Hess, Le Cron,
Hirschman/Hirschmann (different instruments), "Moveable up to h" (musical
note H on tuning forks), Metzenbaum-Fino / -Fine (both used by the catalogue).

### 2 · Product data vs PDF — done
Fixed:
- Catalogue numbers the PDF prints malformed, corrected to the series
  format (photos renamed too): FR342-2 → FR-342-2, GY16-274 → GY-16-274,
  NS-10--472 → NS-10-472.
- 25 dental trays named "Made of 18/8 Stainless Steel" (a caption, not a
  name) → "Stainless Steel Impression Tray" / "Stainless Steel Instrument
  Tray" / "Impression Tray For Crown & Bridge Work", as headed in the PDF;
  "dimensions mm,288x187x29" → "dimensions 288x187x29 mm"; "16 instrument"
  → "16 instruments".
- Typos: DeBakey-Mosqutio → Mosquito, Noenatal → Neonatal; missing ° on
  "Angled 25/45/60" (SS-552, 554, 556, 558); "21. 5 cm", "11 .5cm".
- Two inch sizes entered wrongly last session: SS-734-1 → 10.5 cm (4 ¼"),
  SS-739-1 → 11 cm (4 ¼").

Reviewed and fine: all 19 "name differs" flags are the OCR reading a
sub-heading ("Single Ended", "Standard Blade") or a misread title
("Mini-Lambatesteotome"); the website names are correct.

### 3 · Product photos — done
- 9,936 products; every recorded image size matches its file; no broken or
  missing files referenced by any page (verify.js).
- 87 products had no photo (55 dental, 32 orthopedic). Cropped the dental
  ones from their PDF pages and kept the **31 that show the complete
  instrument and match the product** (scissors, skin hooks, retractors,
  elevators, carvers, tissue punches, extraction forceps, sterilisation
  trays). 22 dental crops were rejected as partial or ambiguous (zoomed
  retractor tips, blade fragments) — those products still show the
  placeholder. The 32 orthopedic ones have no source PDF on the server.
- ~960 photos are long thin strips (e.g. 612 x 35 px). These are long
  instruments at the PDF's own resolution — expected, not broken; higher
  resolution needs original photography.

### 4 · Facts and copy consistency — done
Extracted every count, certificate number, date, phone and email from all
344 pages and compared them with the data and the certificates.
- Consistent everywhere: the three phone numbers, info@opixinst.com, ISO
  SCS/QMS/2025050101 (to 9 May 2027), CE SCS/EC/2025050102, SCCI A-82677,
  "28 sections", "29 PDF catalogues · 1,245 pages", per-section counts.
- Fixed: stale "9,720 instruments" on the 404 page, the Distributors page
  and the Specialties page; Specialties section/specialty totals were frozen
  at an old build (e.g. Dental 1,559 → 1,566). The build now rewrites these
  counts from the product data every time (liveCounts in tools/seo/build.js,
  distributors.js), so they cannot drift again. tools/gen_specialties.js is a
  legacy generator (Windows path, would overwrite the SEO head) — not used.

### 5 · Links, sitemaps, robots, canonicals, structured data — done
- Live crawl of every sitemap URL (374 site + 27 UDI): all 200, no redirects,
  no duplicates, every canonical self-referencing, nothing noindexed listed.
- robots.txt lists both sitemaps and blocks /tools/ /data/ /deploy/ /docs/.
- External links: one (WhatsApp, 200). All 9,092 product links inside the
  PDFs land on an existing product card.
- JSON-LD parses on every page (verify.js: 998 blocks) and on the UDI pages;
  sitemap lastmod range 2026-09-10 … 2026-10-16, none in the future.
- Fixed: UDI product page titles ran to ~78 characters; now kept within 60
  (drops the REF, then the long brand form). udi-master b8979f8.

### 6 · Accessibility — done
axe-core (WCAG 2.0/2.1 A + AA + best practice) on 16 page types × desktop
and mobile, plus WCAG 2.2 target size on mobile. Before: 5 issue types,
~2,900 nodes. After: **0 violations**.
- Contrast: grey text 4.37:1 and blue links/buttons 3.7–3.94:1 → raised to
  ≥ 4.6:1 by a shade-deeper grey (#637281) and blue (#1675B3); same hues,
  the home banner keeps its pinned colours.
- Accessible names: the logo link and the "View in catalogue" button now
  expose their visible text (2,100+ nodes).
- Landmarks: page headings and the home banner are labelled regions; the
  WhatsApp button sits in its own labelled aside (site.js v4).
- Keyboard: scrollable instrument tables (sets, distributors) are focusable
  regions, each named after its own heading.
- UDI pages: in-text links underlined (they relied on colour alone).
- Tap targets: none below the WCAG 2.2 minimum on mobile.

### 7 · Layout at 360 / 390 / 768 / 1024 / 1280 / 1440 — done
16 page types × 6 widths (96 renders), automated + visual review.
- No sideways scroll, nothing off-screen, header single-row at every width,
  no clipped text (the only flags were screen-reader-only labels, hidden on
  purpose). Grids reflow 4 → 3 → 2 → 1 cleanly; category strip scrolls on
  phones; forms stack; drawer and viewer fit.
- No changes needed. Noted, not changed: on tablets (768 px) the original
  home banner's four buttons wrap 3 + 1 — kept as the approved design.

### 8 · Performance — done
Measured live through Cloudflare, cache disabled, desktop and throttled
mobile 4G, 11 page types.
- Main content (LCP): 0.28–0.44 s desktop, 0.62–0.81 s mobile 4G.
  Layout shift ≈ 0 everywhere. HTML and text assets served brotli/gzip.
- Caching correct per type: HTML no-cache (edits go live at once); photos
  and fonts 1 year immutable; CSS/JS 7 days, versioned (?v=); PDFs 30 days.
- Fixed: UDI product pages loaded the 2,000 px GS1 master image to show it
  at ~600 px (mobile LCP 3.1 s). They now use display copies
  (/udi/img/<GTIN>-800.jpg, -400 for the register): 279 KB → 54 KB / 13 KB.
  The GS1 image URL is unchanged. (udi-master)
- Fixed: catalogue viewer layout shift 0.15 → 0.00 desktop / 0.097 mobile
  by reserving the PDF page's space before it draws (site.css v23).
- Left: /assets/catalog-index/*.json has no Cache-Control header (served
  fresh each time); adding one needs an nginx change, which this audit
  does not touch. Impact is small (gzip, ~1 MB only on the viewer).

### 9 · UDI pages, scanner, catalogue viewer, search — done
End-to-end tests (live site, headless Chromium), all passing:
- id.opixinst.com: /01/<GTIN> and /01/…/10/<lot>/21/<serial>?17= → 307 to
  the product page with path and query intact; /gtin/ alias; / → scanner.
- All 25 UDI product pages 200; unknown GTIN and bad check digit → friendly
  404; ?linkType=all → GS1 linkset JSON; register, scanner, sitemap 200;
  admin requires login (303 → login; API 401).
- Scanner: a photo of a GS1 DataMatrix (generated with the label
  generator's own encoder) opens /udi/01/05065028735001/10/L42/21/SN7?11=…;
  typed GTIN opens its page; wrong check digit rejected with a message.
- Viewer: SKU search across all catalogues highlights the product;
  next/previous page; name search within a catalogue; empty-result message;
  Downloads search box opens the viewer with the highlight.
- Catalogue pages: live search filters cards; Add to Inquiry updates the
  counter and the drawer; "View in catalogue" buttons on every located
  product (1,546 on the dental page).
No defects found.

### 10 · Security — done
- Probed for exposed files: .git, .github, source data, tools, Markdown docs,
  UDI data and path-traversal attempts (/udi/../data/users.json etc.) — all
  404; UDI API 401 without a session; bad login 401 (rate-limited).
- Fixed: **/deploy/ was public** (nginx.conf with the country-block setup,
  install.sh, systemd units) → moved to tools/deploy/ (tools/ is 404 at the
  origin); README, DEPLOY.md, OPERATIONS.md, SEO.md and install.sh updated.
- Fixed: **/docs/catalog-pdf-verification.csv was public** (internal audit
  data) → moved to data/ (404). Cloudflare still holds a cached copy for up
  to 4 h — purge https://www.opixinst.com/docs/catalog-pdf-verification.csv.
- Website headers on every type of page/asset: CSP (script-src 'self'),
  HSTS, X-Frame-Options, nosniff, Referrer-Policy, COOP, Permissions-Policy.
- Fixed: the UDI login/admin/API responses had no CSP or frame protection
  (clickjacking risk on the login form) → X-Frame-Options DENY and a strict
  default CSP on every private response (udi-master 20d8cf5). Session cookie
  is HttpOnly, Secure, SameSite=Strict.

## 29 Oct 2026 — Procedure-set catalogue numbers

The 20 procedure sets (695 lines) used an internal numbering scheme that did not
exist in the catalogue. Each line was matched to the real catalogue by
instrument, pattern and size, and the Procedure Sets PDF's Cat. No. column was
rewritten in place (original kept as `data/ocr/ST/_source-before-set-numbers.pdf`);
`data/sets.json` is re-read from the PDF, so the website and the PDF agree.

- 130 lines: exact catalogue number.
- 171 lines: nearest catalogue pattern, marked `*` (size or a detail differs).
- 57 lines: `—`, no stand-alone catalogue item (gallipots, trays, mats, suture
  scissors, and instruments not in the catalogue, or where the only candidate is
  a different pattern, e.g. curved for angled, straight for bayonet).
- Set pages link every number to its product card; a footnote explains `*` and `—`.
- Fixed: 21 lines whose instrument name sat in the Size column (parse_sets.py).

### Follow-up, 29 Oct 2026 — missing products added
On your instruction the 57 `—` lines were added to the catalogue as 64 new
products (multi-piece lines become one product per piece), numbered after each
section's highest number: SS-922-1; DR-07-124–132 (new category "Hollowware &
Sterilization Trays"); UR-15-211–214; SI-14-304/305; GY-16-383–387;
TL-21-251–255; TR-05-293; RH-19-437–440; OT-18-447/448; SU-06-483; TM-12-145/146
(new category "Tracheal Punches"); 11-01-1009/1010; OR-08-424/425; RT-02-658;
CV-09-469–473; FR-400-1, FR-401-1; NS-10-528–531; OP-11-534–541; 786-1677–1680.
Every set line now carries a catalogue number. Catalogue total 9,991.

### Needs your decision
- The 64 new products have no photos and no page in their section PDFs yet; they
  are printed only in the Procedure Sets catalogue.
- OR-08-425 assumes the spare blades (pack of 3) are for the Satterlee saw.
- The 171 `*` lines: confirm against the instruments actually packed.

## 14 Nov 2026 — Full-site discrepancy audit (branch audit/2026-11-full)

Audited the live working tree as served (snapshot commit first), every
product, page, PDF index, certificate, set and the UK matrix. Every round
rebuilt with `node tools/regen.js`; audit, verify, idempotency, render and
57/57 tests pass; all 4,156 sitemap page and image URLs return 200 locally.

**Fixed**
- Spelling, 375 products / 103 words: surgeon names (Langebeck,
  Lengenbeck → Langenbeck; Setterlee → Satterlee; Keonig/Koing → Koenig;
  Cottie → Cottle; Teonnis → Toennis; Holsher → Holscher; Tranier →
  Tarnier; Greefe → Graefe; Yasargin → Yasargil; Wyile → Wylie; Partcsh →
  Partsch; Smilile → Smillie; DeBekay → DeBakey; Vollamr → Vollmar;
  Zeollner → Zoellner; Kartz → Kratz; Carfoord → Crafoord; Carmlt →
  Carmalt; Gergory → Gregory; Bozemann → Bozeman; O'Shaugnessy;
  Adlerkreutz; Heygroves → Hey-Groves; MeGiamry → McGlamry; Darraeh →
  Darrach; Babinsky → Babinski; Heger-Olson → Olsen-Hegar; Garret →
  Garrett …) and words (Eelvator ×36, Respatory ×98 → Raspatory,
  Leminectomy ×66, Bone Temper ×15 → Tamper, Sraight, Lcok, Leur, eeth,
  Lenght, Circlage, Virectomy, Entropian, Edentolous, Saftey, Completer …).
  Category label Anuscope → Anoscope (URL kept).
- Categories, 327 products re-filed. The import gave each item its page
  header, so the first items of a new category stayed in the previous one
  (Pinard stethoscopes under Percussion Hammers, four obstetrical forceps
  under Pelvimeter, nine bone tampers under Bone Rasps, ten Flieringa rings
  under Eye Speculum, twelve Simon curettes under Suction Curettes …).
  New category pages: af-approximators, bs-tendon-strippers,
  dg-stethoscopes, ob-obstetrical-forceps, og-scleral-fixation-ring,
  ot-tympanum-needles, rh-rhinoplastic-knives. Dropped below 6 items and
  became anchors on their section page (URLs now 404): af-tangential-forceps,
  af-vessel-clips, bs-bone-rasps, ga-rectal-spreaders, gy-uterine-sounds,
  ns-clips-and-applying-forceps, ob-pelvimeter, og-depressors,
  om-finger-protectors, om-tongue-holding-forceps, ot-ear-hooklet.
- Names: 93 scissors carried the page sub-heading ("Micro Scissors") with the
  pattern name in the description; dental 786-624..627 are mirror heads,
  not handles; 786-639..652 explorers and 786-660..668 perio probes were
  "Endodontic Instruments" (matches the UK matrix now).
- Sizes: 8 physically impossible inch figures (Gigli saws NS-10-123..126,
  CV-09-304/305, TR-05-183/184 — the cm figure fits the instrument and
  its siblings; the PDFs still print the old inch value); 95 ASCII
  fractions ("6 1/4\"", "6-1/4\"") → "6 ¼\"".
- Copy vs data: section meta descriptions carried frozen counts (TS 187 vs
  194, SS 782 vs 785, DN 1,559 vs 1,570 …) — now the live count. DG copy
  sold laryngeal mirrors, tongue depressors and spatulas (none in DG); TN
  copy sold Boyle-Davis gags and adenoid curettes (those are in OM and RH);
  patterns absent from their section removed from copy (Finochietto in RT,
  Andrews in TS, Kerrison and Gigli in BS, Colibri in OG, Kerrison in OR,
  "seekers" in PB).
- Small: titles cut to "| Opix Instrument" / "| Opi"; home cards "1119";
  "1 groups"; "OPIX" → "Opix" in sales copy; inquiry/enquiry on Contact;
  README counts.
- Checked and consistent: emails, the three phones and WhatsApp
  (site.js, config, footer, JSON-LD), the address (matches all certificates),
  ISO IC-MD-2610227 (InterCert, 21 Oct 2026–20 Oct 2027), CE
  SCS/EC/2025050102 (SCS, 10 May 2026–9 May 2027), SCCI A-82677 (to 31 Mar
  2027), no trace of the old SCS/QMS number; downloads index pages/MB match
  all 30 PDFs; every set catalogue number (695 lines, ranges expanded)
  exists; UK matrix ranges all exist; copyright 2026.

### Needs your decision
- **"FDA registered / FDA establishment registration"** appears on every page
  (footer badge, tools/seo/chrome.js; hero and Organization description,
  tools/seo/build.js:232 and :537; FAQ). No FDA document is on the server.
  Keep only if you hold a current registration (and consider showing the
  number); otherwise it must come out.
- **Electrosurgical catalogue** (downloads/opix-electrosurgical-catalogue-es.pdf,
  `ES` in downloads/_index.json): electrosurgical generators (ESU-300-T,
  ESU-200-P, a 400 W vessel-sealing unit) are active devices, outside both the
  CE scope (Class I, non-active) and the ISO scope (non-active instruments),
  and are not in the product data; the page around them says "ISO 13485 ·
  CE". Also the "portable" 200 W unit is listed larger and heavier (5 kg)
  than the standard 300 W unit (4 kg).
- **667 product photos are crops of the PDF's grey section tab**, not the
  instrument (e.g. NS-10-466, FR-346-2, TL-21-177; 30/30 of a random sample
  confirmed). List: data/photo-section-tab-crops.txt. Re-crop from the
  source PDFs, or show the placeholder instead.
- **SIMAP** certificate (B 1870961) expired 31 Mar 2026; the "SIMAP member"
  badge is still on 345 pages. (The certificate also prints "263-9" for
  263-G.)
- **"EST." with no year** in the home hero ("SIALKOT · PAKISTAN · EST.
  MANUFACTURER & EXPORTER"); the schema says founded 2009
  (tools/seo/config.js `founded`). Confirm the year, or drop "EST.".
- **Quote turnaround**: "within 24 hours" (inquiry drawer, home "Why buyers")
  vs "within one working day" (FAQ, catalogue hub).
- **SU copy** promises "diamond-dust" jaw faces; no diamond-jaw needle holder
  is in SU.
- **404 groups of identical name/description/size under different numbers**
  (DN 246, BS 140, NS 117, CV 69 …; e.g. SL-6070..6079 Dieffenbach knife,
  SS-401-3 = SS-409-1). Probably variants told apart only by the photo;
  needs the PDF to add the distinguishing detail or remove a duplicate.
- **Spellings not certain**: Loure (OR-07-349) vs Loute (11-01-0426) wire
  tightener; Hartmann-Hoffmar (OT-18-217); Drof cannula (OP-11-319); Lowa
  (Iowa?) tenaculum (GY-16-226); Heiming (UR-15-110/111); Mac millan
  (786-305..307).
- **More small inch mismatches** (0.3–0.5"), as printed: AF-0545, SF-1-107,
  OR-08-203, OR-08-276, 11-01-0417, 0419, 0571, 0879 (12 cm "4 1/3\"");
  OR-07-809 mallet 2.5 cm (8 ½\").
- **Category questions left alone**: BS "Osteotomes" holds ~40 bone gouges
  (OR-07-732..771); OM "Disimpaction Forceps" holds zygoma elevators and a
  bone hook; OM-20-172..174 Henahan retractors sit under Tongue Holding
  Forceps; in DN, item names and categories disagree in blocks (Plastic
  Filling Instruments holds "Amalgam Carvers", Amalgam Carvers holds
  "Operative Instruments", Bone Curettes holds "Periodontia Instruments").
- **Terminology**: "catalog" (nav, headings, URLs) and "catalogue" (body)
  are mixed on nearly every page; pick one. The procedure sets (and their
  PDF) say "Gynaecological"; product names say "Haemostatic", sections say
  "Hemostatic".
- **The 11 removed category URLs** now 404. If they matter, redirect each to
  its section page (nginx or Cloudflare); not done here.

## 24 Dec 2026 — Product photo audit (every photo)

Every product photo (9,936 products) was checked. Many were wrong: 744
were crops of the grey side tab, not the instrument (e.g. TR-05-114 Suction
Tube). Others were cut off at both ends or zoomed into one detail. About
2,600 still had the grey OPIX watermark, and some carried catalogue text,
size tables or pieces of the next instrument. Some showed a different item.

Cause: the old cropper assumed every page had the side tab on the right.
The catalogues alternate like a book: odd pages have the tab on the right,
even pages a millimetre ruler on the left. It also mistook long straight
instruments for the lines between tables.

Fix (tools/photo_fix.py, tools/wm_template.py):
- The page layout is read from the separator lines, so each page side is
  handled correctly. Long instruments are no longer cut.
- The watermark is removed exactly. All catalogues print it in the same
  place, so the median of ~330 pages is a "bare page" (data/wm/). Any pixel
  that matches it is whitened; steel lying over the watermark is kept.
- Dental pages (grid layout) find every picture on the page and give each
  catalogue number the picture next to its caption.

Every new crop was checked by eye against the product name, on contact
sheets. So was every old photo that would otherwise stay. Outcome per
product: data/photo-audit-2026-12.csv.
- 7,883 clean re-crops from the PDF; 49 re-crops the reviewer wasn't sure
  were complete.
- 580 existing photos kept (checked good); 73 kept though possibly
  incomplete.
- 65 use the photo of the same instrument (same name and description) in
  another size.
- 923 are the right instrument with watermark letters or catalogue text
  still over it (228 re-crops, 695 old photos). Re-photograph when
  convenient.
- 429 have no usable picture in the catalogue or on the site. They now show
  the "no photo" tile instead of a wrong or partial picture (DN 147, the
  11-xx orthopaedic range 187, others 95).

Changed photos get ?v=2 on their URL (imgdims.json third value, via
L.imgUrl). Photos are cached for a year (immutable), so without this,
browsers and Google would keep the old picture. site.js v12 adds the same
to search thumbnails.

data/photo-section-tab-crops.txt (Nov audit list) is superseded and removed.

### Needs your decision
- 429 products without a photo, and 923 with marks over the photo: they
  need new photographs (white background, whole instrument). The CSV lists
  them, filterable by section. No AI-generated pictures were used: a
  product photo must show the real instrument.
