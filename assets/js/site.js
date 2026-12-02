/* Opix Instruments — shared site JS.
   The catalogue grid is PRE-RENDERED into the HTML by tools/seo/build.js, so
   this file no longer builds it and no longer loads data/products.js (940 KB
   that every catalogue page used to pull down). It filters what is already in
   the document, which is both faster and means the products are in the served
   HTML where crawlers can read them. */
(function () {
  "use strict";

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
      if (!keys.length) return say("Add instruments from the catalogue first.", false);
      var f = form.elements, bad = null;
      [f.name, f.email].forEach(function (el) { el.removeAttribute("aria-invalid"); });
      if (f.name.value.trim().length < 2) bad = f.name;
      else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(f.email.value.trim())) bad = f.email;
      if (bad) { bad.setAttribute("aria-invalid", "true"); bad.focus(); return say(bad === f.name ? "Please enter your name." : "Please enter a valid email address.", false); }
      var body = {
        kind: "rfq", name: f.name.value, company: f.company.value, email: f.email.value, country: f.country.value,
        phone: f.phone.value, message: f.message.value, website: f.website.value, page: location.pathname,
        items: keys.map(function (s) { return { sku: s, name: cart[s].name || "", size: cart[s].size || "", qty: cart[s].qty }; })
      };
      if (!window.fetch) return say("Your browser cannot send this form. Please use Email or WhatsApp below.", false);
      btn.disabled = true; say("Sending…", true);
      window.fetch("/api/inquiry", { method: "POST", headers: { "content-type": "application/json" }, body: JSON.stringify(body) })
        .then(function (r) { return r.json().catch(function () { return { ok: false }; }).then(function (j) { return { status: r.status, j: j }; }); })
        .then(function (res) {
          btn.disabled = false;
          if (res.j && res.j.ok) {
            try { store.setItem("opixContact", JSON.stringify({ name: body.name, company: body.company, email: body.email, country: body.country, phone: body.phone })); } catch (e) {}
            cart = {}; saveCart(); renderDrawer(); f.message.value = "";
            say("Thank you — your RFQ has reached our sales team. Reference " + res.j.reference + ". We reply with a quotation within 24 hours.", true);
          } else {
            say(((res.j && res.j.error) || "Sending failed.") + " You can also send it by Email or WhatsApp below.", false);
          }
        })
        .catch(function () { btn.disabled = false; say("Could not connect. Please send it by Email or WhatsApp below.", false); });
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
      b.textContent = inCart ? "✓ In Inquiry" : "Add to Inquiry";
    }
  }

  function filter(q) {
    q = q.trim().toLowerCase();
    var shown = 0;
    for (var i = 0; i < cards.length; i++) {
      var hit = !q || cards[i].dataset.s.indexOf(q) !== -1;
      cards[i].hidden = !hit;
      if (hit) shown++;
    }
    if (metaEl) metaEl.textContent = shown + " ITEM" + (shown !== 1 ? "S" : "");
    if (titleEl) titleEl.textContent = q ? 'Results for “' + q + '”' : baseTitle;
    var empty = document.getElementById("noHits");
    if (!shown && !empty) {
      empty = document.createElement("div");
      empty.id = "noHits"; empty.className = "empty";
      empty.innerHTML = "<b>No matching instruments</b>Try a different spelling, or search by catalog number.";
      grid.appendChild(empty);
    }
    if (empty) empty.hidden = shown > 0;
  }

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
    }

    grid.addEventListener("click", function (e) {
      var btn = e.target.closest(".addbtn");
      if (btn) {
        var sku = btn.dataset.sku;
        if (cart[sku]) { delete cart[sku]; toast("Removed from inquiry"); }
        else { cart[sku] = { qty: 10, name: btn.dataset.name || sku, size: btn.dataset.size || "" }; toast("Added to inquiry"); }
        saveCart(); renderDrawer();
        return;
      }
      var bc = e.target.closest(".bcbtn");
      if (bc) { openBarcode(bc.closest(".card")); return; }
      var img = e.target.closest(".thumb img");
      if (img) {
        var card = img.closest(".card");
        var b = card.querySelector(".addbtn");
        $("zimg").src = img.src;
        $("zimg").alt = img.alt;
        $("zt").textContent = b ? b.dataset.name : "";
        $("zs").textContent = card.id + (b && b.dataset.size ? " · " + b.dataset.size : "");
        $("zoom").classList.add("open");
      }
    });

    var z = $("zoom");
    if (z) z.onclick = function () { z.classList.remove("open"); };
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

  document.addEventListener("DOMContentLoaded", function () {
    renderCount(); wireDrawer(); wireCatalog(); wireWhatsApp();
    var mm = $("mobmenu");
    if (mm) mm.onclick = function () {
      var nav = document.querySelector("nav.main");
      var open = nav.classList.toggle("open");
      mm.setAttribute("aria-expanded", open ? "true" : "false");
    };
  });
})();
