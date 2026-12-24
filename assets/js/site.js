/* Opix Instruments — shared site JS.
   The catalogue grid is PRE-RENDERED into the HTML by tools/seo/build.js, so
   this file no longer builds it and no longer loads data/products.js (940 KB
   that every catalogue page used to pull down). It filters what is already in
   the document, which is both faster and means the products are in the served
   HTML where crawlers can read them. */
(function () {
  "use strict";

  /* Interface text. Translated pages (/ru/, /ar/ …) set window.OPIX_T before
     this script; English is the fallback. LP is the language URL prefix. */
  var TX = window.OPIX_T || {};
  var EN = { add: "Add to Inquiry", in_inquiry: "✓ In Inquiry", added: "Added to inquiry", removed: "Removed from inquiry",
    items: "{n} ITEMS", item: "1 ITEM", results_for: "Results for “{q}”", no_match: "No matching instruments",
    no_match_hint: "Try a different spelling, or search by catalog number.", search_all_for: "Search all products for “{q}” →",
    gs_placeholder: "Search all instruments — name, catalogue number or size", gs_all_sections: "All sections",
    gs_count: "{n} instruments", gs_results: "{n} results", gs_result: "1 result",
    gs_hint: "Type a name (e.g. <b>mayo scissors</b>), a catalogue number (e.g. <b>FR-401</b>) or a size (e.g. <b>14 cm</b>), or pick a section.",
    gs_none: "<b>No matching instruments.</b> Try fewer words, another spelling or a catalogue number.",
    gs_more: "Show more ({n} more)", gs_loading: "Loading the catalogue…", gs_error: "Search could not load. Please check your connection and try again.",
    gs_add: "Add to inquiry", gs_in: "✓ In inquiry", close: "Close", photos_n: "{n} photos",
    empty_cart: "Add instruments from the catalogue first.", need_name: "Please enter your name.",
    need_email: "Please enter a valid email address.", sending: "Sending…",
    sent: "Thank you — your RFQ has reached our sales team. Reference {ref}. We reply with a quotation within 24 hours.",
    send_failed: "Sending failed. You can also send it by Email or WhatsApp below.",
    no_connect: "Could not connect. Please send it by Email or WhatsApp below.", search: "Search" };
  function T(k, v) {
    var t = TX[k] || EN[k] || k;
    return t.replace(/\{(\w+)\}/g, function (m, x) { return v && v[x] != null ? v[x] : m; });
  }
  var LANG = document.documentElement.lang || "en";
  var LP = (location.pathname.match(/^\/(ru|ar|es|pt|de|fr|tr)\//) || [])[1];
  LP = LP ? "/" + LP : "";
  var NF = function (n) { try { return n.toLocaleString(LANG === "en" ? "en-US" : LANG); } catch (e) { return String(n); } };

  var OPIX = {
    email: "info@opixinst.com",
    wa: "923316189184",            // WhatsApp Business number, country code, no +
  };

  var $ = function (id) { return document.getElementById(id); };
  var store = window.localStorage;

  /* ---------- inquiry cart ----------
     Stores name and size alongside the quantity. Previously the drawer looked
     each SKU up in the global product data; with the data file gone, the cart
     has to carry enough to render itself and to write the RFQ. */
  var cart = {};
  try { cart = JSON.parse(store.getItem("opixCart") || "{}") || {}; } catch (e) { cart = {}; }
  // Migrate carts saved by the old build ({sku:{qty}} with no name).
  Object.keys(cart).forEach(function (k) {
    if (!cart[k] || typeof cart[k] !== "object") delete cart[k];
    else if (!cart[k].name) cart[k].name = k;
  });

  function saveCart() {
    try { store.setItem("opixCart", JSON.stringify(cart)); } catch (e) {}
    renderCount(); syncButtons();
  }
  function renderCount() {
    var el = $("cartCount");
    if (el) el.textContent = Object.keys(cart).length;
  }

  var toastTimer;
  function toast(m) {
    var t = $("toast"); if (!t) return;
    t.textContent = m; t.classList.add("show");
    clearTimeout(toastTimer);
    toastTimer = setTimeout(function () { t.classList.remove("show"); }, 1800);
  }

  /* ---------- drawer ---------- */
  function renderDrawer() {
    var box = $("ditems"); if (!box) return;
    var keys = Object.keys(cart);
    if (!keys.length) {
      box.innerHTML = '<div class="empty"><b>Your inquiry is empty</b>Add instruments from the catalog to request a quotation.</div>';
      return;
    }
    box.innerHTML = keys.map(function (s) {
      var c = cart[s];
      return '<div class="ditem"><div class="nm">' + esc(c.name || s) + '</div>' +
        '<div class="sk">' + esc(s) + (c.size ? ' · ' + esc(c.size) : '') + '</div>' +
        '<div class="qty">' +
          '<button type="button" data-a="-" data-s="' + esc(s) + '" aria-label="Decrease quantity">\u2212</button>' +
          '<input data-s="' + esc(s) + '" value="' + c.qty + '" inputmode="numeric" aria-label="Quantity for ' + esc(s) + '">' +
          '<button type="button" data-a="+" data-s="' + esc(s) + '" aria-label="Increase quantity">+</button>' +
        '</div>' +
        '<button type="button" class="rm" data-s="' + esc(s) + '">Remove</button></div>';
    }).join("");
  }

  function esc(s) {
    return String(s == null ? "" : s)
      .replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;");
  }

  function rfqText() {
    var lines = Object.keys(cart).map(function (s) {
      var c = cart[s];
      return "• " + s + " — " + (c.name || "") + (c.size ? ", " + c.size : "") + " — Qty: " + c.qty;
    });
    return "Request for Quotation — Opix Instruments\n\nDear Opix team,\n\n" +
      "Please quote the following items (CIF/FOB, lead time and MOQ):\n\n" +
      lines.join("\n") + "\n\nCompany:\nCountry:\nContact:\n\nThank you.";
  }

  function wireDrawer() {
    var dr = $("drawer"); if (!dr) return;
    var open = $("cartOpen"), close = $("cartClose"), ovl = $("ovl");
    function shut() { dr.classList.remove("open"); ovl.classList.remove("open"); }
    if (open) open.onclick = function () { dr.classList.add("open"); ovl.classList.add("open"); renderDrawer(); };
    if (close) close.onclick = shut;
    if (ovl) ovl.onclick = shut;
    document.addEventListener("keydown", function (e) {
      if (e.key === "Escape") { shut(); var z = $("zoom"); if (z) z.classList.remove("open"); }
    });

    // Quantity / remove — delegated, so re-rendering the list keeps working.
    $("ditems").addEventListener("click", function (e) {
      var b = e.target.closest("button"); if (!b) return;
      var s = b.dataset.s; if (!s || !cart[s]) return;
      if (b.classList.contains("rm")) { delete cart[s]; }
      else if (b.dataset.a === "+") { cart[s].qty += 10; }
      else if (b.dataset.a === "-") { cart[s].qty = Math.max(1, cart[s].qty - 10); }
      else return;
      saveCart(); renderDrawer();
    });
    $("ditems").addEventListener("change", function (e) {
      var i = e.target; if (i.tagName !== "INPUT") return;
      var s = i.dataset.s; if (!cart[s]) return;
      cart[s].qty = Math.max(1, parseInt(i.value, 10) || 1);
      saveCart(); renderDrawer();
    });

    $("sendEmail").onclick = function () {
      if (!Object.keys(cart).length) return toast("Add items first");
      location.href = "mailto:" + OPIX.email +
        "?subject=" + encodeURIComponent("RFQ — Surgical Instruments (" + Object.keys(cart).length + " items)") +
        "&body=" + encodeURIComponent(rfqText());
    };
    $("sendWa").onclick = function () {
      if (!Object.keys(cart).length) return toast("Add items first");
      window.open("https://wa.me/" + OPIX.wa + "?text=" + encodeURIComponent(rfqText()), "_blank", "noopener");
    };
    wireRfqForm();
  }

  /* ---------- RFQ form: straight into Opix's order system ----------
     Posts to /api/inquiry on this site; nginx forwards it to FactoryFlow with
     the server-side key. Email and WhatsApp stay as the fallback. */
  function wireRfqForm() {
    var form = $("rfqForm"); if (!form) return;
    var msg = $("rfqMsg"), btn = $("sendRfq");
    try {
      var saved = JSON.parse(store.getItem("opixContact") || "{}") || {};
      ["name", "company", "email", "country", "phone"].forEach(function (k) { if (saved[k] && form.elements[k]) form.elements[k].value = saved[k]; });
    } catch (e) {}
    function say(text, ok) { msg.textContent = text; msg.className = "rfqmsg " + (ok ? "ok" : "err"); }
    form.addEventListener("submit", function (e) {
      e.preventDefault();
      var keys = Object.keys(cart);
      if (!keys.length) return say(T("empty_cart"), false);
      var f = form.elements, bad = null;
      [f.name, f.email].forEach(function (el) { el.removeAttribute("aria-invalid"); });
      if (f.name.value.trim().length < 2) bad = f.name;
      else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(f.email.value.trim())) bad = f.email;
      if (bad) { bad.setAttribute("aria-invalid", "true"); bad.focus(); return say(bad === f.name ? T("need_name") : T("need_email"), false); }
      var body = {
        kind: "rfq", name: f.name.value, company: f.company.value, email: f.email.value, country: f.country.value,
        phone: f.phone.value, message: f.message.value, website: f.website.value, page: location.pathname,
        items: keys.map(function (s) { return { sku: s, name: cart[s].name || "", size: cart[s].size || "", qty: cart[s].qty }; })
      };
      if (!window.fetch) return say("Your browser cannot send this form. Please use Email or WhatsApp below.", false);
      btn.disabled = true; say(T("sending"), true);
      window.fetch("/api/inquiry", { method: "POST", headers: { "content-type": "application/json" }, body: JSON.stringify(body) })
        .then(function (r) { return r.json().catch(function () { return { ok: false }; }).then(function (j) { return { status: r.status, j: j }; }); })
        .then(function (res) {
          btn.disabled = false;
          if (res.j && res.j.ok) {
            try { store.setItem("opixContact", JSON.stringify({ name: body.name, company: body.company, email: body.email, country: body.country, phone: body.phone })); } catch (e) {}
            cart = {}; saveCart(); renderDrawer(); f.message.value = "";
            say(T("sent", { ref: res.j.reference }), true);
          } else {
            say((res.j && res.j.error ? res.j.error + " " : "") + T("send_failed"), false);
          }
        })
        .catch(function () { btn.disabled = false; say(T("no_connect"), false); });
    });
  }

  /* ---------- catalogue grid: filter the pre-rendered cards ---------- */
  var grid, cards, metaEl, titleEl, baseTitle;

  function syncButtons() {
    if (!cards) return;
    for (var i = 0; i < cards.length; i++) {
      var b = cards[i].querySelector(".addbtn"); if (!b) continue;
      var inCart = !!cart[b.dataset.sku];
      b.classList.toggle("in", inCart);
      b.textContent = inCart ? T("in_inquiry") : T("add");
    }
  }

  function filter(q) {
    q = q.trim().toLowerCase();
    var words = q.split(/\s+/).filter(Boolean);
    var shown = 0;
    for (var i = 0; i < cards.length; i++) {
      var hay = cards[i].dataset.s, hit = true;
      for (var w = 0; w < words.length && hit; w++) hit = hay.indexOf(words[w]) !== -1;
      cards[i].hidden = !hit;
      if (hit) shown++;
    }
    if (metaEl) metaEl.textContent = shown === 1 ? T("item") : T("items", { n: shown });
    if (titleEl) titleEl.textContent = q ? T("results_for", { q: q }) : baseTitle;
    var empty = document.getElementById("noHits");
    if (!shown && !empty) {
      empty = document.createElement("div");
      empty.id = "noHits"; empty.className = "empty";
      empty.innerHTML = "<b>" + esc(T("no_match")) + "</b>" + esc(T("no_match_hint"));
      grid.appendChild(empty);
    }
    if (empty) empty.hidden = shown > 0;
    var more = document.getElementById("allHits");
    if (!more) {
      more = document.createElement("button");
      more.id = "allHits"; more.type = "button"; more.className = "allhits";
      more.onclick = function () { var qi = $("q"); openSearch(qi ? qi.value : ""); };
      grid.parentNode.insertBefore(more, grid.nextSibling);
    }
    more.hidden = !q;
    if (q) more.textContent = T("search_all_for", { q: q });
  }

  /* photo viewer: main photo plus the product's extra photos */
  var Z = { urls: [], i: 0, alt: "" };
  function zshow() {
    var im = $("zimg"), many = Z.urls.length > 1;
    im.src = Z.urls[Z.i]; im.alt = Z.alt + (many ? " (photo " + (Z.i + 1) + " of " + Z.urls.length + ")" : "");
    $("zprev").hidden = $("znext").hidden = !many;
    var ts = $("zthumbs").querySelectorAll("button");
    for (var k = 0; k < ts.length; k++) ts[k].classList.toggle("on", k === Z.i);
  }
  function zstep(d) { if (Z.urls.length < 2) return; Z.i = (Z.i + d + Z.urls.length) % Z.urls.length; zshow(); }

  function wireCatalog() {
    grid = $("grid"); if (!grid) return;
    cards = grid.querySelectorAll(".card");
    metaEl = $("meta"); titleEl = $("catTitle");
    baseTitle = titleEl ? titleEl.textContent : "";
    syncButtons();

    var q = $("q"), t;
    if (q) {
      q.addEventListener("input", function () {
        clearTimeout(t);
        t = setTimeout(function () { filter(q.value); }, 120);
      });
      q.addEventListener("keydown", function (e) {
        if (e.key === "Enter" && !grid.querySelector(".card:not([hidden])")) { e.preventDefault(); openSearch(q.value); }
      });
    }

    grid.addEventListener("click", function (e) {
      var btn = e.target.closest(".addbtn");
      if (btn) {
        var sku = btn.dataset.sku;
        if (cart[sku]) { delete cart[sku]; toast(T("removed")); }
        else { cart[sku] = { qty: 10, name: btn.dataset.name || sku, size: btn.dataset.size || "" }; toast(T("added")); }
        saveCart(); renderDrawer();
        return;
      }
      var bc = e.target.closest(".bcbtn");
      if (bc) { openBarcode(bc.closest(".card")); return; }
      var img = e.target.closest(".thumb img") || (e.target.closest(".gcount") && e.target.closest(".thumb").querySelector("img"));
      if (img) {
        var card = img.closest(".card");
        var b = card.querySelector(".addbtn");
        var n = +(img.dataset.g || 0), urls = [img.src];
        for (var k = 2; k <= n + 1; k++) urls.push("/assets/img/products/more/" + encodeURIComponent(card.id) + "-" + k + ".jpg");
        Z.urls = urls; Z.alt = img.alt; Z.i = 0;
        $("zthumbs").innerHTML = urls.length > 1 ? urls.map(function (u, j) { return '<button type="button" data-zi="' + j + '" aria-label="Photo ' + (j + 1) + '"><img src="' + u + '" alt="" loading="lazy"></button>'; }).join("") : "";
        zshow();
        $("zt").textContent = b ? b.dataset.name : "";
        $("zs").textContent = card.id + (b && b.dataset.size ? " · " + b.dataset.size : "") + (urls.length > 1 ? " · " + urls.length + " photos" : "");
        $("zoom").classList.add("open");
      }
    });

    var z = $("zoom");
    if (z) z.onclick = function (e) {
      if (e.target.closest("#zprev")) return zstep(-1);
      if (e.target.closest("#znext")) return zstep(1);
      var t = e.target.closest("[data-zi]");
      if (t) { Z.i = +t.dataset.zi; return zshow(); }
      if (e.target.closest(".zstage img") && Z.urls.length > 1) return zstep(1);
      z.classList.remove("open");
    };
    document.addEventListener("keydown", function (e) {
      if (!z || !z.classList.contains("open")) return;
      if (e.key === "ArrowRight") zstep(1); else if (e.key === "ArrowLeft") zstep(-1); else if (e.key === "Escape") z.classList.remove("open");
    });
  }

  /* ---------- barcode & QR code per product ----------
     Code 128 of the catalogue number (REF) and a QR to /udi/c/<REF>, which
     always forwards to the product's current page. The barcode library (~1 MB)
     loads only when someone opens this, and only once. */
  var bwipLoad = null;
  function loadBwip() {
    if (window.bwipjs) return Promise.resolve();
    if (!bwipLoad) bwipLoad = new Promise(function (ok, bad) {
      var s = document.createElement("script");
      s.src = "/assets/vendor/bwip-js/bwip-js.min.js?v=1";
      s.onload = ok; s.onerror = function () { bwipLoad = null; bad(new Error("load")); };
      document.head.appendChild(s);
    });
    return bwipLoad;
  }
  function bcDialog() {
    var d = $("bcdlg");
    if (d) return d;
    d = document.createElement("div");
    d.className = "bcdlg"; d.id = "bcdlg";
    d.setAttribute("role", "dialog"); d.setAttribute("aria-modal", "true"); d.setAttribute("aria-labelledby", "bct");
    d.innerHTML = '<div class="bcin"><button class="bcx" type="button" aria-label="Close">&times;</button>' +
      '<div class="bct" id="bct"></div><div class="bcs" id="bcs"></div>' +
      '<div class="bcrow"><figure><div class="bcimg" id="bc1"></div><figcaption>Barcode · Code 128 (REF)</figcaption>' +
      '<div class="bcdl"><button type="button" data-dl="1" data-f="png">PNG</button><button type="button" data-dl="1" data-f="svg">SVG</button></div></figure>' +
      '<figure><div class="bcimg qr" id="bc2"></div><figcaption>QR code · product page</figcaption>' +
      '<div class="bcdl"><button type="button" data-dl="2" data-f="png">PNG</button><button type="button" data-dl="2" data-f="svg">SVG</button></div></figure></div>' +
      '<p class="bcn" id="bcn"></p></div>';
    document.body.appendChild(d);
    d.addEventListener("click", function (e) {
      if (e.target === d || e.target.closest(".bcx")) return closeBarcode();
      var b = e.target.closest("[data-dl]");
      if (b) downloadCode(+b.dataset.dl, b.dataset.f);
    });
    return d;
  }
  var bcCur = null, bcLast = null;
  function bcOpts(n, sku) {
    return n === 1
      ? { bcid: "code128", text: sku, includetext: true, textsize: 9, height: 12, paddingwidth: 10, paddingheight: 2 }
      : { bcid: "qrcode", text: "https://www.opixinst.com/udi/c/" + encodeURIComponent(sku), eclevel: "M", padding: 4 };
  }
  function openBarcode(card) {
    if (!card) return;
    var sku = card.id, b = card.querySelector(".addbtn"), d = bcDialog();
    bcCur = sku; bcLast = document.activeElement;
    $("bct").textContent = b ? b.dataset.name : sku;
    $("bcs").textContent = "REF " + sku + (b && b.dataset.size ? " · " + b.dataset.size : "");
    $("bcn").textContent = "Free to use on your own labels, shelf tags and price lists. The QR code opens this product on opixinst.com.";
    $("bc1").innerHTML = $("bc2").innerHTML = '<span class="bcload">Loading…</span>';
    d.classList.add("open");
    d.querySelector(".bcx").focus();
    loadBwip().then(function () {
      if (bcCur !== sku) return;
      try {
        $("bc1").innerHTML = window.bwipjs.toSVG(bcOpts(1, sku));
        $("bc2").innerHTML = window.bwipjs.toSVG(bcOpts(2, sku));
      } catch (err) { $("bc1").textContent = "Could not draw the barcode."; }
    }, function () { $("bc1").textContent = $("bc2").textContent = "Could not load the barcode tool. Please try again."; });
  }
  function closeBarcode() {
    var d = $("bcdlg"); if (!d) return;
    d.classList.remove("open"); bcCur = null;
    if (bcLast && bcLast.focus) bcLast.focus();
  }
  function saveBlob(blob, name) {
    var a = document.createElement("a");
    a.href = URL.createObjectURL(blob); a.download = name;
    document.body.appendChild(a); a.click(); a.remove();
    setTimeout(function () { URL.revokeObjectURL(a.href); }, 4000);
  }
  function downloadCode(n, fmt) {
    if (!bcCur || !window.bwipjs) return;
    var sku = bcCur, name = "OPIX_" + sku.replace(/[^A-Za-z0-9._-]/g, "_") + (n === 1 ? "_barcode." : "_qr.") + fmt;
    if (fmt === "svg") return saveBlob(new Blob([window.bwipjs.toSVG(bcOpts(n, sku))], { type: "image/svg+xml" }), name);
    var c = document.createElement("canvas"), o = bcOpts(n, sku);
    o.scale = n === 1 ? 4 : 10; // ~300 dpi-ready PNGs
    o.backgroundcolor = "FFFFFF";
    try { window.bwipjs.toCanvas(c, o); } catch (e) { return; }
    c.toBlob(function (bl) { if (bl) saveBlob(bl, name); }, "image/png");
  }
  document.addEventListener("keydown", function (e) { if (e.key === "Escape") closeBarcode(); });

  /* ---------- floating WhatsApp button ---------- */
  function wireWhatsApp() {
    if (!OPIX.wa) return;
    var a = document.createElement("a");
    a.className = "wafab";
    a.href = "https://wa.me/" + OPIX.wa + "?text=" +
      encodeURIComponent("Hello Opix Instruments, I'd like to enquire about your surgical instruments.");
    a.target = "_blank"; a.rel = "noopener";
    a.setAttribute("aria-label", "Chat with Opix Instruments on WhatsApp");
    a.innerHTML = '<svg viewBox="0 0 32 32" aria-hidden="true"><path fill="currentColor" d="M16 3C9 3 3.5 8.5 3.5 15.5c0 2.4.7 4.7 1.9 6.7L3 29l7-1.8c1.9 1 4 1.6 6 1.6 7 0 12.5-5.5 12.5-12.5S23 3 16 3zm0 22.8c-1.8 0-3.6-.5-5.2-1.4l-.4-.2-4.1 1.1 1.1-4-.3-.4a10 10 0 0 1-1.6-5.4C5.5 9.9 10.2 5.3 16 5.3S26.5 9.9 26.5 15.5 21.8 25.8 16 25.8zm5.7-7.6c-.3-.2-1.8-.9-2.1-1s-.5-.2-.7.2c-.2.3-.8 1-1 1.2-.2.2-.4.2-.7.1-.3-.2-1.3-.5-2.5-1.5-.9-.8-1.5-1.8-1.7-2.1-.2-.3 0-.5.1-.7l.5-.6c.2-.2.2-.3.3-.5.1-.2.1-.4 0-.6l-1-2.4c-.3-.6-.5-.5-.7-.5h-.6c-.2 0-.5.1-.8.4-.3.3-1.1 1-1.1 2.5s1.1 2.9 1.3 3.1c.2.2 2.2 3.4 5.3 4.7.7.3 1.3.5 1.7.6.7.2 1.4.2 1.9.1.6-.1 1.8-.7 2-1.5.3-.7.3-1.4.2-1.5-.1-.2-.3-.2-.6-.4z"/></svg><span class="walabel">Chat on WhatsApp</span>';
    // Inside its own labelled landmark, so no page content sits outside one.
    var wrap = document.createElement("aside");
    wrap.setAttribute("aria-label", "WhatsApp chat");
    wrap.appendChild(a);
    document.body.appendChild(wrap);
  }


  /* ---------- site-wide product search ----------
     Every product (≈10,000) from /assets/search/index.json, loaded the first
     time the search opens. Words match anywhere in REF, name, pattern, size,
     section and category; an exact or leading REF match ranks first. */
  var SX = { data: null, loading: null, q: "", sec: "", shown: 60, hits: [] };
  function loadIndex() {
    if (SX.data) return Promise.resolve(SX.data);
    if (!SX.loading) {
      var b = $("srchOpen"), url = (b && b.dataset.index) || "/assets/search/index.json";
      SX.loading = window.fetch(url).then(function (r) { if (!r.ok) throw new Error(r.status); return r.json(); }).then(function (d) {
        d.hay = d.items.map(function (p) {
          var s = d.secs[p[4]] || { t: "", c: {} }, c = s.c[p[5]];
          return (p[0] + " " + p[1] + " " + p[2] + " " + p[3] + " " + p[4] + " " + s.t + " " + (c ? c[0] : "")).toLowerCase();
        });
        SX.data = d; return d;
      }).catch(function (e) { SX.loading = null; throw e; });
    }
    return SX.loading;
  }
  function searchUI() {
    var o = $("gsrch");
    if (o) return o;
    o = document.createElement("div");
    o.id = "gsrch"; o.className = "gsrch"; o.setAttribute("role", "dialog"); o.setAttribute("aria-modal", "true"); o.setAttribute("aria-label", T("gs_placeholder"));
    o.innerHTML = '<div class="gsbox"><div class="gshead">'
      + '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" aria-hidden="true"><circle cx="11" cy="11" r="7"/><path d="m20 20-3.5-3.5"/></svg>'
      + '<input id="gsq" type="search" autocomplete="off" placeholder="' + esc(T("gs_placeholder")) + '" aria-label="' + esc(T("gs_placeholder")) + '">'
      + '<button type="button" class="gsx" id="gsx" aria-label="' + esc(T("close")) + '">Esc</button></div>'
      + '<div class="gsbar"><select id="gssec" aria-label="Section"><option value="">' + esc(T("gs_all_sections")) + '</option></select><span id="gsn" class="gsn"></span></div>'
      + '<div class="gsres" id="gsres"></div></div>';
    document.body.appendChild(o);
    o.addEventListener("click", function (e) {
      if (e.target === o) return closeSearch();
      var add = e.target.closest(".gsadd");
      if (add) {
        var sku = add.dataset.sku;
        if (cart[sku]) { delete cart[sku]; toast(T("removed")); }
        else { cart[sku] = { qty: 10, name: add.dataset.name || sku, size: add.dataset.size || "" }; toast(T("added")); }
        saveCart(); renderDrawer(); syncButtons(); paint(); return;
      }
      if (e.target.closest("#gsmore")) { SX.shown += 60; paint(); }
    });
    $("gsx").onclick = closeSearch;
    var t;
    $("gsq").addEventListener("input", function () { clearTimeout(t); t = setTimeout(function () { SX.q = $("gsq").value; run(); }, 90); });
    $("gssec").onchange = function () { SX.sec = this.value; run(); };
    return o;
  }
  function run() {
    var d = SX.data; if (!d) return;
    var q = SX.q.trim().toLowerCase(), words = q.split(/\s+/).filter(Boolean), hits = [];
    if (words.length || SX.sec) {
      for (var i = 0; i < d.items.length; i++) {
        var p = d.items[i];
        if (SX.sec && p[4] !== SX.sec) continue;
        var h = d.hay[i], ok = true;
        for (var w = 0; w < words.length && ok; w++) ok = h.indexOf(words[w]) !== -1;
        if (!ok) continue;
        var ref = p[0].toLowerCase(), nm = p[1].toLowerCase(), score = 3;
        if (q && ref === q) score = 0; else if (q && ref.indexOf(q) === 0) score = 1; else if (words[0] && nm.indexOf(words[0]) === 0) score = 2;
        hits.push([score, i]);
      }
      hits.sort(function (a, b) { return a[0] - b[0] || a[1] - b[1]; });
    }
    SX.hits = hits; SX.shown = 60; paint();
  }
  function paint() {
    var d = SX.data, box = $("gsres"), n = $("gsn");
    if (!d) { box.innerHTML = '<div class="gsempty">' + esc(T("gs_loading")) + '</div>'; return; }
    if (!SX.q.trim() && !SX.sec) {
      n.textContent = T("gs_count", { n: NF(d.items.length) });
      box.innerHTML = '<div class="gsempty">' + T("gs_hint") + '</div>';
      return;
    }
    n.textContent = SX.hits.length === 1 ? T("gs_result") : T("gs_results", { n: NF(SX.hits.length) });
    if (!SX.hits.length) { box.innerHTML = '<div class="gsempty">' + T("gs_none") + '</div>'; return; }
    var html = SX.hits.slice(0, SX.shown).map(function (h) {
      var p = d.items[h[1]], s = d.secs[p[4]], c = s.c[p[5]], url = LP + (c ? c[1] : s.u) + "#" + encodeURIComponent(p[0]), inC = !!cart[p[0]];
      return '<div class="gsrow">'
        + '<a class="gsimg" href="' + url + '">' + (p[6] ? '<img src="/assets/img/products/' + esc(p[0]) + '.jpg' + (p[6] > 1 ? '?v=' + p[6] : '') + '" alt="" loading="lazy" decoding="async">' : '') + '</a>'
        + '<a class="gsmain" href="' + url + '"><span class="gsl1"><span class="seccode sm">' + esc(p[4]) + '</span><b>' + esc(p[1]) + '</b></span>'
        + '<span class="gsl2">' + esc([p[2], p[3]].filter(function (x) { return x && x !== "N/A"; }).join(" · ")) + '</span>'
        + '<span class="gsl3"><span class="gsref">' + esc(p[0]) + '</span> · ' + esc(s.t) + (c ? ' › ' + esc(c[0]) : '') + '</span></a>'
        + '<button type="button" class="gsadd' + (inC ? ' in' : '') + '" data-sku="' + esc(p[0]) + '" data-name="' + esc(p[1] + (p[2] ? ", " + p[2] : "")) + '" data-size="' + esc(p[3]) + '">' + (inC ? esc(T("gs_in")) : esc(T("gs_add"))) + '</button></div>';
    }).join("");
    if (SX.hits.length > SX.shown) html += '<button type="button" class="gsmore" id="gsmore">' + esc(T("gs_more", { n: NF(SX.hits.length - SX.shown) })) + '</button>';
    box.innerHTML = html;
  }
  function openSearch(q, sec) {
    var o = searchUI();
    o.classList.add("open"); document.documentElement.classList.add("gsopen");
    var inp = $("gsq");
    if (typeof q === "string") inp.value = q;
    SX.q = inp.value; if (typeof sec === "string") SX.sec = sec;
    paint();
    setTimeout(function () { inp.focus(); inp.select(); }, 30);
    loadIndex().then(function (d) {
      var sel = $("gssec");
      if (sel.options.length < 2) Object.keys(d.secs).forEach(function (k) { var op = document.createElement("option"); op.value = k; op.textContent = k + " · " + d.secs[k].t; sel.appendChild(op); });
      sel.value = SX.sec; run();
    }).catch(function () { $("gsres").innerHTML = '<div class="gsempty">' + esc(T("gs_error")) + '</div>'; });
  }
  function closeSearch() {
    var o = $("gsrch"); if (!o) return;
    o.classList.remove("open"); document.documentElement.classList.remove("gsopen");
  }
  function wireSearch() {
    var b = $("srchOpen");
    if (b) b.onclick = function () { openSearch(); };
    document.addEventListener("keydown", function (e) {
      var tag = (e.target.tagName || "").toLowerCase();
      if (e.key === "/" && !e.ctrlKey && !e.metaKey && tag !== "input" && tag !== "textarea" && tag !== "select") { e.preventDefault(); openSearch(); }
      else if (e.key === "Escape" && $("gsrch") && $("gsrch").classList.contains("open")) closeSearch();
    });
    var m = /[?&]search=([^&]*)/.exec(location.search);
    if (m) openSearch(decodeURIComponent(m[1].replace(/\+/g, " ")));
  }

  /* For other page scripts (the cross-reference tool): add several lines to
     the inquiry at once and open the drawer. */
  window.OpixCart = {
    add: function (items) {
      (items || []).forEach(function (it) {
        if (!it || !it.sku) return;
        var q = Math.max(1, parseInt(it.qty, 10) || 10);
        if (cart[it.sku]) cart[it.sku].qty += q;
        else cart[it.sku] = { qty: q, name: it.name || it.sku, size: it.size || "" };
      });
      saveCart(); renderDrawer(); toast(T("added"));
    },
    open: function () { var o = $("cartOpen"); if (o) o.click(); },
  };

  document.addEventListener("DOMContentLoaded", function () {
    renderCount(); wireDrawer(); wireCatalog(); wireWhatsApp(); wireSearch();
    var mm = $("mobmenu");
    if (mm) mm.onclick = function () {
      var nav = document.querySelector("nav.main");
      var open = nav.classList.toggle("open");
      mm.setAttribute("aria-expanded", open ? "true" : "false");
    };
  });
})();

/* ---- Language picker + browser-language suggestion ----------------------
   The picker is a <details>; this only closes it on an outside click or Esc.
   A visitor whose browser prefers another language we publish sees a one-line
   offer in that language (never an automatic redirect: crawlers and people who
   chose a language must land where the link says). Any choice is remembered. */
(function () {
  var lsw = document.getElementById('lsw'), bar = document.getElementById('topbar');
  if (!lsw || !bar) return;
  document.addEventListener('click', function (e) { if (lsw.open && !lsw.contains(e.target)) lsw.open = false; });
  document.addEventListener('keydown', function (e) {
    if (e.key === 'Escape' && lsw.open) { lsw.open = false; lsw.querySelector('summary').focus(); }
  });
  var KEY = 'opix_lang';
  function get() { try { return localStorage.getItem(KEY); } catch (e) { return null; } }
  function set(v) { try { localStorage.setItem(KEY, v); } catch (e) {} }
  var links = [].slice.call(lsw.querySelectorAll('a[hreflang]'));
  links.forEach(function (a) { a.addEventListener('click', function () { set(a.getAttribute('hreflang')); }); });
  var cur = (document.documentElement.lang || 'en').slice(0, 2).toLowerCase();
  if (get()) return;
  var prefs = navigator.languages && navigator.languages.length ? navigator.languages : [navigator.language || ''];
  var want = null;
  for (var i = 0; i < prefs.length && !want; i++) {
    var c = String(prefs[i]).slice(0, 2).toLowerCase();
    if (c === cur) return;
    want = links.filter(function (a) { return a.getAttribute('hreflang') === c; })[0] || null;
  }
  if (!want) return;
  var code = want.getAttribute('hreflang'), rtl = want.getAttribute('dir') === 'rtl';
  var s = document.createElement('div');
  s.className = 'tbsug'; s.setAttribute('lang', code); s.dir = rtl ? 'rtl' : 'ltr';
  s.innerHTML = '<span></span><a></a><button type="button">&times;</button>';
  s.children[0].textContent = want.getAttribute('data-sug');
  s.children[1].href = want.getAttribute('href');
  s.children[1].textContent = want.getAttribute('data-go') + (rtl ? ' ←' : ' →');
  s.children[2].setAttribute('aria-label', (window.OPIX_T || {}).close || 'Close');
  s.children[1].addEventListener('click', function () { set(code); });
  s.children[2].addEventListener('click', function () { set(cur); s.remove(); bar.classList.remove('sug'); });
  bar.querySelector('.tbwrap').insertBefore(s, lsw);
  bar.classList.add('sug');
})();
