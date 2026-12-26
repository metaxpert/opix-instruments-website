/* OEM & private-label landing page, one per language a European brand buyer
   reads: English, German, French and Polish.

   English, German and French use the site's own chrome in that language. Polish
   is not (yet) a site language — there is no /pl/ catalogue — so the Polish page
   carries Polish content inside the English header and footer, and is linked
   only from the other three versions and the sitemap.

   Same rules as markets.js: no invented commercial terms (no prices, no free
   samples, no exclusivity), and no claim beyond what the certificates in
   config.js and the About page already state. */
const L = require('./lib.js');
const C = require('./chrome.js');
const I = require('./i18n.js');
const { SITE } = require('./config.js');

const TOTAL = Object.values(C.SECTIONS).reduce((a, s) => a + s.items.length, 0);
const FILE = 'oem-private-label.html';
const VERSIONS = ['en', 'de', 'fr', 'pl'];
const NAMES = { en: 'English', de: 'Deutsch', fr: 'Français', pl: 'Polski' };
const url = lang => (lang === 'en' ? '' : '/' + lang) + '/' + FILE;
const CHROME = lang => (lang === 'pl' ? 'en' : lang);   // header/footer language

const PORTS = 'Hamburg, Bremerhaven, Rotterdam, Antwerp, Le Havre, Gdańsk';
const ISO = 'ISO 13485:2016 (InterCert, IC-MD-2610227)';

const T = {
  en: {
    links: ['Cross-reference your list', 'Catalogue', 'Procedure sets', 'ISO 13485 & CE certificates'],
    title: 'OEM & Private Label Surgical Instruments Manufacturer | Opix',
    desc: 'OEM and private-label surgical, dental and micro instruments for European brands: your logo laser-marked, your packaging, MDR documentation. ISO 13485, CE.',
    crumb: ['Home', 'Distributors', 'OEM & private label'],
    h1: 'OEM & private-label surgical instruments for European brands',
    intro: [
      `Opix Instruments manufactures ${TOTAL.toLocaleString('en-US')} German-pattern surgical, dental, ENT, micro and orthopedic instruments in Sialkot, Pakistan, under an ${ISO} quality system. Instrument brands, distributors and kit makers in Germany, France, Poland and across Europe use us as their production partner — your brand on the instrument, your packaging, and the documentation your MDR file needs.`,
      `Work from our catalogue references, from your own catalogue numbers, or from a sample or drawing of a pattern we do not make yet. Samples travel by air courier; stock orders by air freight or by sea to ${PORTS}, quoted FOB Karachi or CIF your port.`,
    ],
    h_offer: 'What we make for your brand',
    offer: [
      ['Your brand on the instrument', 'Brand name, logo and your own catalogue numbers laser-marked, matched to the marking of your existing range.'],
      ['Your packaging and labels', 'Your artwork on pouches, boxes and labels, with your instructions for use and a GS1 UDI barcode on every label.'],
      ['Patterns from a sample or drawing', 'Development of instruments outside our catalogue from your sample or drawing. Tooling is quoted separately.'],
      ['Documentation for your MDR file', 'ISO 13485 and CE certificates, the Declaration of Conformity, technical documentation to MDR Annex II and III, EN 10204 3.1 material certificates and reprocessing instructions.'],
      ['Mixed orders, one shipment', 'Many references consolidated into one shipment; most catalogue references start at 10 pieces.'],
      ['A single line or a full range', 'General surgery, micro and ENT, dental, orthopedic, veterinary, podiatry and beauty instruments.'],
    ],
    h_route: 'Two ways to put your brand on it',
    routeNote: 'Under MDR 2017/745, a company that places a device on the market under its own name takes on the manufacturer’s obligations, unless the manufacturer is identified on the label under an agreement (Article 16(1)). Confirm the right route for your quality system with your regulatory adviser.',
    th: ['Route', 'What your company does', 'What Opix provides'],
    route: [
      ['Your brand, you as manufacturer', 'MDR Article 16(1)', 'You place the instruments on the market under your name and hold the manufacturer’s obligations in your own quality system.', 'Technical documentation, material certificates, labelling and IFU data, and change notification under a quality agreement. The full technical file is released under NDA.'],
      ['Your brand, Opix named as manufacturer', 'MDR Article 16(1), agreement', 'You distribute under your brand; Opix is identified as manufacturer on the label and stays responsible for meeting the manufacturer’s requirements.', 'CE documentation in Opix’s name and labels carrying both companies, with the EU authorised representative named on the labelling.'],
    ],
    h_steps: 'From first enquiry to your branded range',
    steps: [
      ['Send your range', 'Catalogue numbers, your current codes or samples, approximate volumes and your brand artwork.'],
      ['Quotation and document summary', 'A formal quotation within one working day, with the summary documentation pack.'],
      ['Branded samples', 'Samples marked with your brand, by air courier, so you can compare them with your current supplier.'],
      ['Quality agreement and labels', 'The regulatory route, labels, IFU and UDI agreed in writing; the full technical file released under NDA.'],
      ['Production and dispatch', 'Private-label runs generally take 6–10 weeks, with final inspection and full shipping documents.'],
    ],
    cta: ['Request a private-label quotation', 'Download the catalogues'],
    write: 'Write to {email} or message us on {wa}.',
    wa: 'WhatsApp',
    also: 'This page in:',
    faqEyebrow: 'Private-label buyers',
    h_faq: 'Questions from brand owners',
    faq: [
      ['Do you manufacture surgical instruments under private label for European brands?', 'Yes. We laser-mark your brand, logo and catalogue numbers on the instrument and pack it in your artwork — for a single product line or across the range — for brands and distributors in Germany, France, Poland and the rest of Europe.'],
      ['Who is the legal manufacturer when the instruments carry our brand?', 'Under MDR Article 16(1), a company that places a device on the market under its own name takes on the manufacturer’s obligations, unless it agrees with the manufacturer that the manufacturer is identified on the label and remains responsible. We support both routes.'],
      ['Which documents do you supply?', 'The ISO 13485:2016 certificate, CE certificate and Declaration of Conformity, technical documentation compiled to MDR Annex II and III, EN 10204 3.1 material certificates, reprocessing instructions for use, and certificates of origin. A summary pack goes out with the quotation; the full technical file is released under NDA once a supply agreement is in place.'],
      ['Can you match our existing catalogue numbers and patterns?', 'Yes. Send your list or your current supplier’s codes and we match each line to an Opix reference, or develop the pattern from your sample or drawing.'],
      ['What is the minimum order for private label?', 'Most catalogue references start at 10 pieces; private-label runs are quoted individually, depending on marking and packaging. Private-label runs generally take 6–10 weeks.'],
      ['Can your labels carry a UDI?', 'Yes. Our labelling system prints GS1 UDI barcodes and keeps the device identifier data you need for your own registration.'],
      ['How do we start?', `Send your list of references, volumes and brand artwork through the contact page or to ${SITE.email}. We reply with a formal quotation within one working day.`],
    ],
  },

  de: {
    links: ['Ihre Liste abgleichen', 'Katalog', 'OP-Sets', 'ISO-13485- & CE-Zertifikate'],
    title: 'Chirurgische Instrumente OEM & Private Label | Opix',
    desc: 'Chirurgische und dentale Instrumente als OEM und Private Label für europäische Marken: Ihr Logo gelasert, Ihre Verpackung, MDR-Dokumentation.',
    crumb: ['Startseite', 'Händler', 'OEM & Private Label'],
    h1: 'OEM- und Private-Label-Fertigung chirurgischer Instrumente für europäische Marken',
    intro: [
      `Opix Instruments fertigt ${TOTAL.toLocaleString('de-DE')} chirurgische, dentale, HNO-, Mikro- und orthopädische Instrumente nach deutschem Muster in Sialkot, Pakistan, unter einem Qualitätsmanagementsystem nach ${ISO}. Instrumentenmarken, Händler und Sethersteller in Deutschland, Frankreich, Polen und ganz Europa nutzen uns als Fertigungspartner — Ihre Marke auf dem Instrument, Ihre Verpackung und die Dokumentation, die Ihre MDR-Akte braucht.`,
      `Grundlage sind unsere Katalognummern, Ihre eigenen Artikelnummern oder ein Muster bzw. eine Zeichnung eines Instruments, das wir noch nicht fertigen. Muster versenden wir per Luftkurier, Lageraufträge per Luft- oder Seefracht nach ${PORTS} — angeboten FOB Karachi oder CIF Ihr Hafen.`,
    ],
    h_offer: 'Was wir für Ihre Marke fertigen',
    offer: [
      ['Ihre Marke auf dem Instrument', 'Markenname, Logo und Ihre eigenen Artikelnummern per Laser markiert, passend zur Kennzeichnung Ihres bestehenden Sortiments.'],
      ['Ihre Verpackung und Etiketten', 'Ihr Design auf Beuteln, Faltschachteln und Etiketten, mit Ihrer Gebrauchsanweisung und einem GS1-UDI-Barcode auf jedem Etikett.'],
      ['Muster nach Vorlage oder Zeichnung', 'Entwicklung von Instrumenten außerhalb unseres Katalogs nach Ihrem Muster oder Ihrer Zeichnung. Werkzeugkosten werden separat angeboten.'],
      ['Dokumentation für Ihre MDR-Akte', 'ISO-13485- und CE-Zertifikate, Konformitätserklärung, technische Dokumentation nach MDR Anhang II und III, Werkstoffzeugnisse nach EN 10204 3.1 und Aufbereitungsanweisungen.'],
      ['Gemischte Aufträge, eine Sendung', 'Viele Artikel in einer Sendung konsolidiert; die meisten Katalogartikel ab 10 Stück.'],
      ['Eine Linie oder das ganze Sortiment', 'Allgemeinchirurgie, Mikro- und HNO-, Dental-, Orthopädie-, Veterinär-, Podologie- und Kosmetikinstrumente.'],
    ],
    h_route: 'Zwei Wege zu Ihrer Marke',
    routeNote: 'Nach MDR 2017/745 übernimmt ein Unternehmen, das ein Produkt unter eigenem Namen in Verkehr bringt, die Pflichten des Herstellers — es sei denn, der Hersteller wird aufgrund einer Vereinbarung auf dem Etikett angegeben (Artikel 16 Absatz 1). Klären Sie den passenden Weg für Ihr Qualitätssystem mit Ihrem Regulatory-Berater.',
    th: ['Weg', 'Was Ihr Unternehmen übernimmt', 'Was Opix liefert'],
    route: [
      ['Ihre Marke, Sie als Hersteller', 'MDR Artikel 16 Abs. 1', 'Sie bringen die Instrumente unter Ihrem Namen in Verkehr und tragen die Herstellerpflichten in Ihrem eigenen Qualitätssystem.', 'Technische Dokumentation, Werkstoffzeugnisse, Kennzeichnungs- und IFU-Daten sowie Änderungsmitteilungen im Rahmen einer Qualitätssicherungsvereinbarung. Die vollständige technische Akte erhalten Sie unter NDA.'],
      ['Ihre Marke, Opix als Hersteller', 'MDR Artikel 16 Abs. 1, Vereinbarung', 'Sie vertreiben unter Ihrer Marke; Opix ist auf dem Etikett als Hersteller angegeben und bleibt für die Herstelleranforderungen verantwortlich.', 'CE-Dokumentation im Namen von Opix und Etiketten mit beiden Unternehmen, mit dem auf der Kennzeichnung genannten EU-Bevollmächtigten.'],
    ],
    h_steps: 'Von der Anfrage zu Ihrem Markensortiment',
    steps: [
      ['Sortiment senden', 'Katalognummern, Ihre bisherigen Artikelnummern oder Muster, ungefähre Mengen und Ihr Markendesign.'],
      ['Angebot und Dokumentenübersicht', 'Ein verbindliches Angebot innerhalb eines Werktags, mit dem zusammenfassenden Dokumentationspaket.'],
      ['Muster mit Ihrer Marke', 'Muster mit Ihrer Markierung per Luftkurier, zum Vergleich mit Ihrem bisherigen Lieferanten.'],
      ['QSV und Kennzeichnung', 'Regulatorischer Weg, Etiketten, Gebrauchsanweisung und UDI schriftlich vereinbart; vollständige technische Akte unter NDA.'],
      ['Fertigung und Versand', 'Private-Label-Aufträge dauern in der Regel 6–10 Wochen, mit Endkontrolle und vollständigen Versanddokumenten.'],
    ],
    cta: ['Private-Label-Angebot anfordern', 'Kataloge herunterladen'],
    write: 'Schreiben Sie an {email} oder per {wa}.',
    wa: 'WhatsApp',
    also: 'Diese Seite auf:',
    faqEyebrow: 'Private-Label-Kunden',
    h_faq: 'Fragen von Markeninhabern',
    faq: [
      ['Fertigen Sie chirurgische Instrumente als Private Label für europäische Marken?', 'Ja. Wir lasern Ihre Marke, Ihr Logo und Ihre Artikelnummern auf das Instrument und verpacken es in Ihrem Design — für eine einzelne Produktlinie oder das ganze Sortiment — für Marken und Händler in Deutschland, Frankreich, Polen und im übrigen Europa.'],
      ['Wer ist rechtlicher Hersteller, wenn die Instrumente unsere Marke tragen?', 'Nach MDR Artikel 16 Absatz 1 übernimmt ein Unternehmen, das ein Produkt unter eigenem Namen in Verkehr bringt, die Herstellerpflichten — es sei denn, es vereinbart mit dem Hersteller, dass dieser auf dem Etikett angegeben wird und verantwortlich bleibt. Wir unterstützen beide Wege.'],
      ['Welche Dokumente liefern Sie?', 'ISO-13485:2016-Zertifikat, CE-Zertifikat und Konformitätserklärung, technische Dokumentation nach MDR Anhang II und III, Werkstoffzeugnisse nach EN 10204 3.1, Aufbereitungsanweisungen und Ursprungszeugnisse. Ein zusammenfassendes Paket kommt mit dem Angebot; die vollständige technische Akte erhalten Sie unter NDA nach Abschluss eines Liefervertrags.'],
      ['Können Sie unsere bestehenden Artikelnummern und Muster übernehmen?', 'Ja. Senden Sie Ihre Liste oder die Artikelnummern Ihres bisherigen Lieferanten; wir ordnen jede Position einer Opix-Referenz zu oder entwickeln das Instrument nach Ihrem Muster oder Ihrer Zeichnung.'],
      ['Was ist die Mindestmenge für Private Label?', 'Die meisten Katalogartikel beginnen bei 10 Stück; Private-Label-Aufträge werden je nach Markierung und Verpackung einzeln angeboten. Die Lieferzeit beträgt in der Regel 6–10 Wochen.'],
      ['Können Ihre Etiketten eine UDI tragen?', 'Ja. Unser Kennzeichnungssystem druckt GS1-UDI-Barcodes und hält die Produktidentifizierungsdaten bereit, die Sie für Ihre eigene Registrierung brauchen.'],
      ['Wie fangen wir an?', `Senden Sie Ihre Artikelliste, Mengen und Ihr Markendesign über die Kontaktseite oder an ${SITE.email}. Sie erhalten innerhalb eines Werktags ein verbindliches Angebot.`],
    ],
  },

  fr: {
    links: ['Comparer votre liste', 'Catalogue', 'Sets opératoires', 'Certificats ISO 13485 & CE'],
    title: 'Instruments chirurgicaux OEM & marque blanche | Opix',
    desc: 'Instruments chirurgicaux et dentaires en OEM et marque blanche pour les marques européennes : votre logo gravé, votre emballage, documentation MDR.',
    crumb: ['Accueil', 'Distributeurs', 'OEM & marque blanche'],
    h1: 'Instruments chirurgicaux en OEM et marque blanche pour les marques européennes',
    intro: [
      `Opix Instruments fabrique ${TOTAL.toLocaleString('fr-FR')} instruments chirurgicaux, dentaires, ORL, de microchirurgie et d’orthopédie de modèle allemand à Sialkot, au Pakistan, sous un système qualité ${ISO}. Des marques d’instruments, des distributeurs et des fabricants de kits en France, en Allemagne, en Pologne et dans toute l’Europe nous confient leur production : votre marque sur l’instrument, votre emballage et la documentation dont votre dossier MDR a besoin.`,
      `Nous partons de nos références catalogue, de vos propres références ou d’un échantillon ou d’un plan pour un modèle que nous ne fabriquons pas encore. Les échantillons partent par coursier aérien ; les commandes de stock par fret aérien ou maritime vers ${PORTS}, en FOB Karachi ou CIF votre port.`,
    ],
    h_offer: 'Ce que nous fabriquons pour votre marque',
    offer: [
      ['Votre marque sur l’instrument', 'Nom de marque, logo et vos propres références gravés au laser, alignés sur le marquage de votre gamme actuelle.'],
      ['Votre emballage et vos étiquettes', 'Votre charte graphique sur sachets, boîtes et étiquettes, avec votre notice d’utilisation et un code-barres UDI GS1 sur chaque étiquette.'],
      ['Modèles sur échantillon ou plan', 'Développement d’instruments hors catalogue à partir de votre échantillon ou de votre plan. L’outillage est chiffré séparément.'],
      ['Documentation pour votre dossier MDR', 'Certificats ISO 13485 et CE, déclaration de conformité, documentation technique selon les annexes II et III du MDR, certificats matière EN 10204 3.1 et instructions de retraitement.'],
      ['Commandes mixtes, un seul envoi', 'De nombreuses références regroupées dans un même envoi ; la plupart des références catalogue à partir de 10 pièces.'],
      ['Une ligne ou toute la gamme', 'Chirurgie générale, microchirurgie et ORL, dentaire, orthopédie, vétérinaire, podologie et esthétique.'],
    ],
    h_route: 'Deux façons de mettre votre marque',
    routeNote: 'Selon le règlement (UE) 2017/745, une entreprise qui met un dispositif sur le marché sous son propre nom assume les obligations du fabricant, sauf si le fabricant est identifié sur l’étiquette en vertu d’un accord (article 16, paragraphe 1). Validez la voie adaptée à votre système qualité avec votre conseiller réglementaire.',
    th: ['Voie', 'Ce que fait votre entreprise', 'Ce que fournit Opix'],
    route: [
      ['Votre marque, vous êtes fabricant', 'MDR article 16 §1', 'Vous mettez les instruments sur le marché sous votre nom et portez les obligations du fabricant dans votre propre système qualité.', 'Documentation technique, certificats matière, données d’étiquetage et de notice, et notification des modifications dans le cadre d’un accord qualité. Le dossier technique complet est communiqué sous NDA.'],
      ['Votre marque, Opix désigné fabricant', 'MDR article 16 §1, accord', 'Vous distribuez sous votre marque ; Opix est identifié comme fabricant sur l’étiquette et reste responsable des exigences applicables au fabricant.', 'Documentation CE au nom d’Opix et étiquettes portant les deux sociétés, avec le mandataire européen indiqué sur l’étiquetage.'],
    ],
    h_steps: 'De la première demande à votre gamme de marque',
    steps: [
      ['Envoyez votre gamme', 'Références catalogue, vos codes actuels ou des échantillons, volumes approximatifs et votre charte graphique.'],
      ['Devis et synthèse documentaire', 'Un devis formel sous un jour ouvré, avec le dossier documentaire de synthèse.'],
      ['Échantillons à votre marque', 'Des échantillons marqués à votre nom, par coursier aérien, à comparer avec votre fournisseur actuel.'],
      ['Accord qualité et étiquetage', 'Voie réglementaire, étiquettes, notice et UDI convenues par écrit ; dossier technique complet sous NDA.'],
      ['Production et expédition', 'Les séries en marque blanche demandent en général 6 à 10 semaines, avec contrôle final et documents d’expédition complets.'],
    ],
    cta: ['Demander un devis marque blanche', 'Télécharger les catalogues'],
    write: 'Écrivez à {email} ou sur {wa}.',
    wa: 'WhatsApp',
    also: 'Cette page en :',
    faqEyebrow: 'Clients marque blanche',
    h_faq: 'Questions des propriétaires de marque',
    faq: [
      ['Fabriquez-vous des instruments chirurgicaux en marque blanche pour des marques européennes ?', 'Oui. Nous gravons au laser votre marque, votre logo et vos références sur l’instrument et l’emballons à votre charte — pour une seule ligne ou toute la gamme — pour des marques et distributeurs en France, en Allemagne, en Pologne et dans le reste de l’Europe.'],
      ['Qui est le fabricant légal lorsque les instruments portent notre marque ?', 'Selon l’article 16, paragraphe 1, du MDR, une entreprise qui met un dispositif sur le marché sous son propre nom assume les obligations du fabricant, sauf accord avec le fabricant pour que celui-ci soit identifié sur l’étiquette et reste responsable. Nous accompagnons les deux voies.'],
      ['Quels documents fournissez-vous ?', 'Le certificat ISO 13485:2016, le certificat CE et la déclaration de conformité, la documentation technique selon les annexes II et III du MDR, les certificats matière EN 10204 3.1, les instructions de retraitement et les certificats d’origine. Une synthèse accompagne le devis ; le dossier technique complet est communiqué sous NDA après signature d’un contrat d’approvisionnement.'],
      ['Pouvez-vous reprendre nos références et nos modèles existants ?', 'Oui. Envoyez votre liste ou les références de votre fournisseur actuel ; nous associons chaque ligne à une référence Opix ou développons le modèle à partir de votre échantillon ou de votre plan.'],
      ['Quelle est la quantité minimale en marque blanche ?', 'La plupart des références catalogue commencent à 10 pièces ; les séries en marque blanche sont chiffrées au cas par cas selon le marquage et l’emballage. Le délai est en général de 6 à 10 semaines.'],
      ['Vos étiquettes peuvent-elles porter un UDI ?', 'Oui. Notre système d’étiquetage imprime des codes-barres UDI GS1 et conserve les données d’identification des dispositifs dont vous avez besoin pour votre propre enregistrement.'],
      ['Comment commencer ?', `Envoyez votre liste de références, vos volumes et votre charte graphique via la page contact ou à ${SITE.email}. Nous répondons par un devis formel sous un jour ouvré.`],
    ],
  },

  pl: {
    links: ['Porównaj swoją listę', 'Katalog', 'Zestawy zabiegowe', 'Certyfikaty ISO 13485 i CE'],
    title: 'Producent narzędzi chirurgicznych OEM i private label | Opix',
    desc: 'Narzędzia chirurgiczne i stomatologiczne OEM i private label dla europejskich marek: Twoje logo grawerowane laserem, opakowanie, dokumentacja MDR.',
    crumb: ['Strona główna', 'Dystrybutorzy', 'OEM i private label'],
    h1: 'Narzędzia chirurgiczne OEM i private label dla europejskich marek',
    intro: [
      `Opix Instruments produkuje ${TOTAL.toLocaleString('pl-PL')} narzędzi chirurgicznych, stomatologicznych, laryngologicznych, mikrochirurgicznych i ortopedycznych według wzorów niemieckich w Sialkot w Pakistanie, w systemie zarządzania jakością ${ISO}. Marki narzędziowe, dystrybutorzy i producenci zestawów w Polsce, Niemczech, Francji i całej Europie powierzają nam produkcję — Twoja marka na narzędziu, Twoje opakowanie i dokumentacja potrzebna do Twojej dokumentacji MDR.`,
      `Pracujemy na podstawie naszych numerów katalogowych, Twoich własnych numerów lub próbki albo rysunku narzędzia, którego jeszcze nie produkujemy. Próbki wysyłamy kurierem lotniczym, zamówienia magazynowe frachtem lotniczym lub morskim do portów ${PORTS} — w ofercie FOB Karachi lub CIF Twój port.`,
    ],
    h_offer: 'Co produkujemy dla Twojej marki',
    offer: [
      ['Twoja marka na narzędziu', 'Nazwa marki, logo i Twoje numery katalogowe znakowane laserem, zgodnie z oznakowaniem Twojego obecnego asortymentu.'],
      ['Twoje opakowania i etykiety', 'Twoja szata graficzna na torebkach, pudełkach i etykietach, z Twoją instrukcją używania i kodem kreskowym GS1 UDI na każdej etykiecie.'],
      ['Wzory według próbki lub rysunku', 'Opracowanie narzędzi spoza naszego katalogu na podstawie Twojej próbki lub rysunku. Oprzyrządowanie wyceniamy osobno.'],
      ['Dokumentacja do Twojej dokumentacji MDR', 'Certyfikaty ISO 13485 i CE, deklaracja zgodności, dokumentacja techniczna zgodna z załącznikami II i III MDR, świadectwa materiałowe EN 10204 3.1 oraz instrukcje reprocesowania.'],
      ['Zamówienia mieszane, jedna wysyłka', 'Wiele pozycji skonsolidowanych w jednej wysyłce; większość pozycji katalogowych od 10 sztuk.'],
      ['Jedna linia lub cały asortyment', 'Chirurgia ogólna, mikrochirurgia i laryngologia, stomatologia, ortopedia, weterynaria, podologia i kosmetyka.'],
    ],
    h_route: 'Dwa sposoby na Twoją markę',
    routeNote: 'Zgodnie z rozporządzeniem (UE) 2017/745 firma, która wprowadza wyrób do obrotu pod własną nazwą, przejmuje obowiązki producenta, chyba że na podstawie umowy na etykiecie wskazany jest producent (art. 16 ust. 1). Właściwą ścieżkę dla Twojego systemu jakości potwierdź ze swoim doradcą regulacyjnym.',
    th: ['Ścieżka', 'Co robi Twoja firma', 'Co zapewnia Opix'],
    route: [
      ['Twoja marka, Ty jako producent', 'MDR art. 16 ust. 1', 'Wprowadzasz narzędzia do obrotu pod własną nazwą i realizujesz obowiązki producenta we własnym systemie jakości.', 'Dokumentacja techniczna, świadectwa materiałowe, dane do etykiet i instrukcji oraz powiadamianie o zmianach w ramach umowy jakościowej. Pełna dokumentacja techniczna udostępniana na podstawie NDA.'],
      ['Twoja marka, Opix jako producent', 'MDR art. 16 ust. 1, umowa', 'Sprzedajesz pod własną marką; Opix jest wskazany na etykiecie jako producent i pozostaje odpowiedzialny za spełnienie wymagań producenta.', 'Dokumentacja CE w imieniu Opix i etykiety z danymi obu firm, z upoważnionym przedstawicielem w UE wskazanym w oznakowaniu.'],
    ],
    h_steps: 'Od zapytania do asortymentu pod Twoją marką',
    steps: [
      ['Prześlij asortyment', 'Numery katalogowe, Twoje obecne kody lub próbki, przybliżone ilości i szatę graficzną marki.'],
      ['Oferta i podsumowanie dokumentacji', 'Formalna oferta w ciągu jednego dnia roboczego, z pakietem podsumowującym dokumentację.'],
      ['Próbki z Twoją marką', 'Próbki oznakowane Twoją marką, kurierem lotniczym, do porównania z obecnym dostawcą.'],
      ['Umowa jakościowa i oznakowanie', 'Ścieżka regulacyjna, etykiety, instrukcja i UDI uzgodnione na piśmie; pełna dokumentacja techniczna na podstawie NDA.'],
      ['Produkcja i wysyłka', 'Serie private label trwają zwykle 6–10 tygodni, z kontrolą końcową i kompletem dokumentów wysyłkowych.'],
    ],
    cta: ['Poproś o ofertę private label', 'Pobierz katalogi'],
    write: 'Napisz na {email} lub przez {wa}.',
    wa: 'WhatsApp',
    also: 'Ta strona w języku:',
    faqEyebrow: 'Klienci private label',
    h_faq: 'Pytania właścicieli marek',
    faq: [
      ['Czy produkujecie narzędzia chirurgiczne w modelu private label dla europejskich marek?', 'Tak. Znakujemy laserem Twoją markę, logo i numery katalogowe na narzędziu i pakujemy je zgodnie z Twoją szatą graficzną — dla jednej linii produktów lub całego asortymentu — dla marek i dystrybutorów w Polsce, Niemczech, Francji i reszcie Europy.'],
      ['Kto jest producentem w rozumieniu prawa, gdy narzędzia noszą naszą markę?', 'Zgodnie z art. 16 ust. 1 MDR firma, która wprowadza wyrób do obrotu pod własną nazwą, przejmuje obowiązki producenta, chyba że uzgodni z producentem, że to on jest wskazany na etykiecie i pozostaje odpowiedzialny. Wspieramy obie ścieżki.'],
      ['Jakie dokumenty dostarczacie?', 'Certyfikat ISO 13485:2016, certyfikat CE i deklarację zgodności, dokumentację techniczną zgodną z załącznikami II i III MDR, świadectwa materiałowe EN 10204 3.1, instrukcje reprocesowania i świadectwa pochodzenia. Pakiet podsumowujący dołączamy do oferty; pełną dokumentację techniczną udostępniamy na podstawie NDA po zawarciu umowy dostaw.'],
      ['Czy możecie odwzorować nasze obecne numery katalogowe i wzory?', 'Tak. Prześlij swoją listę lub kody obecnego dostawcy — przypiszemy każdej pozycji odpowiednik Opix albo opracujemy wzór na podstawie Twojej próbki lub rysunku.'],
      ['Jakie jest minimalne zamówienie w modelu private label?', 'Większość pozycji katalogowych zaczyna się od 10 sztuk; serie private label wyceniamy indywidualnie, zależnie od znakowania i opakowania. Czas realizacji to zwykle 6–10 tygodni.'],
      ['Czy etykiety mogą zawierać UDI?', 'Tak. Nasz system etykietowania drukuje kody kreskowe GS1 UDI i przechowuje dane identyfikacyjne wyrobów potrzebne do Twojej własnej rejestracji.'],
      ['Jak zacząć?', `Prześlij listę pozycji, ilości i szatę graficzną marki przez stronę kontaktową lub na adres ${SITE.email}. Formalną ofertę otrzymasz w ciągu jednego dnia roboczego.`],
    ],
  },
};

const alternates = VERSIONS.map(l => ({ lang: l, href: url(l) }));

function page(lang) {
  const t = T[lang], ch = CHROME(lang), P = I.prefix(ch), u = url(lang);
  const head = L.buildHead({
    url: u, lang, alternates, title: t.title, desc: t.desc, ogType: 'website',
    schema: [
      L.breadcrumbSchema([{ name: t.crumb[0], url: P + '/' }, { name: t.crumb[1], url: '/distributors.html' }, { name: t.crumb[2] }]),
      { "@context": "https://schema.org", "@type": "WebPage", "@id": L.abs(u) + "#page", "url": L.abs(u),
        "name": t.h1, "description": t.desc, "isPartOf": L.siteRef(), "about": L.orgRef(), "inLanguage": lang,
        "audience": { "@type": "BusinessAudience", "audienceType": "Medical instrument brands, distributors and kit makers",
          "geographicArea": { "@type": "Place", "name": "Europe" } } },
      { "@context": "https://schema.org", "@type": "Service", "name": t.h1, "provider": L.orgRef(),
        "serviceType": "OEM and private-label manufacture of reusable surgical instruments",
        "areaServed": [{ "@type": "Place", "name": "Europe" }], "url": L.abs(u), "inLanguage": lang },
      L.faqSchema(t.faq),
    ],
  });
  const a = (href, text) => `<a href="${href}" style="color:var(--blue);font-weight:600">${L.esc(text)}</a>`;
  const other = VERSIONS.map(l => l === lang
    ? `<b lang="${l}">${NAMES[l]}</b>`
    : `<a href="${url(l)}" hreflang="${l}" lang="${l}" style="color:var(--blue);font-weight:600">${NAMES[l]}</a>`).join(' · ');
  const rows = t.route.map(([h, law, you, us]) => `<tr>
        <td class="mkt"><b>${L.esc(h)}</b><span>${L.esc(law)}</span></td>
        <td>${L.esc(you)}</td>
        <td>${L.esc(us)}</td>
      </tr>`).join('\n');
  const steps = t.steps.map(([h, p], i) => `      <li>
        <span class="stepn">${String(i + 1).padStart(2, '0')}</span>
        <span class="stept"><b>${L.esc(h)}</b><span>${L.esc(p)}</span></span>
      </li>`).join('\n');
  const write = L.esc(t.write)
    .replace('{email}', `<a href="mailto:${L.esc(SITE.email)}" style="color:var(--blue);font-weight:600">${L.esc(SITE.email)}</a>`)
    .replace('{wa}', `<a href="https://wa.me/${SITE.whatsapp}" rel="noopener" style="color:var(--blue);font-weight:600">${L.esc(t.wa)}</a>`);
  const m = I.meta(lang);
  return `<!DOCTYPE html>
<html lang="${m.hreflang}">
<head>
${head}
</head>
<body>
${C.header('distributors', ch, null)}
<div class="pagehead railpad"><div class="ph">
  <nav class="crumb" aria-label="Breadcrumb"><a href="${P}/">${L.esc(t.crumb[0])}</a> / <a href="/distributors.html">${L.esc(t.crumb[1])}</a> / <b>${L.esc(t.crumb[2])}</b></nav>
  <h1>${L.esc(t.h1)}</h1>
</div></div>
<main class="railpad" id="main"><div class="wrap">
  <section class="sect">
    <p class="sub">${L.esc(t.also)} ${other}</p>
    <div class="seo-intro">
${t.intro.map(p => `      <p>${L.esc(p)}</p>`).join('\n')}
    </div>

    <h2>${L.esc(t.h_offer)}</h2>
    <div class="trust" style="margin-top:16px;grid-template-columns:repeat(auto-fit,minmax(min(100%,300px),1fr))">
      ${t.offer.map(([h, p]) => `<div class="t"><b>${L.esc(h)}</b><span>${L.esc(p)}</span></div>`).join('\n      ')}
    </div>
    <p class="sub" style="margin-top:14px">${a('/cross-reference.html', t.links[0])} · ${a(P + '/catalog.html', t.links[1])} · ${a('/sets/', t.links[2])} · ${a('/#quality', t.links[3])}</p>

    <h2 style="margin-top:38px">${L.esc(t.h_route)}</h2>
    <p class="sub">${L.esc(t.routeNote)}</p>
    <div class="settable"><table>
      <thead><tr>${t.th.map(h => `<th>${L.esc(h)}</th>`).join('')}</tr></thead>
      <tbody>
${rows}
      </tbody>
    </table></div>

    <h2 style="margin-top:38px">${L.esc(t.h_steps)}</h2>
    <ol class="steps">
${steps}
    </ol>

    <div class="setcta" style="margin-top:32px">
      <a class="pri" href="/contact.html">${L.esc(t.cta[0])}</a>
      <a class="sec" href="/downloads.html">${L.esc(t.cta[1])}</a>
    </div>
    <p class="sub" style="margin-top:14px">${write}</p>
  </section>
</div></main>
<section class="sect" id="faq"><div class="wrap">
  <div class="eyebrow">${L.esc(t.faqEyebrow)}</div>
  <h2>${L.esc(t.h_faq)}</h2>
  <div class="faq">
${t.faq.map(([q, ans]) => `    <details><summary>${L.esc(q)}</summary><p>${L.esc(ans)}</p></details>`).join('\n')}
  </div>
</div></section>
${C.overlays(false, ch)}
${C.sectionIndex(ch)}
${C.footer(ch)}
${ch === 'en' ? '' : I.jsStrings(ch)}<script src="/assets/js/site.js?v=12" defer></script>
</body>
</html>
`;
}

function generate(write) {
  const fs = require('fs'), path = require('path');
  for (const l of VERSIONS) {
    if (l !== 'en') fs.mkdirSync(path.join(L.ROOT, l), { recursive: true });
    write(url(l).slice(1), page(l));
  }
  return VERSIONS.map(url);
}

/* The OEM page for a site language, for the footer link. */
const footerHref = lang => (VERSIONS.includes(lang) ? url(lang) : url('en'));

module.exports = { generate, footerHref, FILE, VERSIONS };
