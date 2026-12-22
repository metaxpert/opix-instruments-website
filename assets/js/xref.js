/* Cross-reference: a buyer pastes their current supplier's list (names, sizes,
   quantities, in any column order) and gets the closest Opix references, ready
   to add to the inquiry. Matching runs in the browser on the same product index
   the site search uses (/assets/search/index.json); nothing is uploaded.

   Scoring: words weighted by rarity (an eponym such as "Metzenbaum" outweighs
   "forceps"), then corrected for size, curved/straight, sharp/blunt, teeth and
   tungsten-carbide inserts, which are what separate two otherwise identical
   patterns. A supplier code on its own cannot be matched — the line needs the
   instrument name. */
(function (root) {
  "use strict";

  var SYN = [
    [/\bhemostat(s|ic)?\b/g, "haemostatic forceps"], [/\bhaemostat(s)?\b/g, "haemostatic forceps"], [/\bhemostatic\b/g, "haemostatic"],
    [/\bartery forceps\b/g, "haemostatic forceps"], [/\bforcep\b/g, "forceps"], [/\bscissor\b/g, "scissors"], [/\bscissor?s?s\b/g, "scissors"],
    [/\bneedle ?holders?\b/g, "needle holder"], [/\bneedle ?drivers?\b/g, "needle holder"], [/\bn\/h\b/g, "needle holder"],
    [/\bretractors\b/g, "retractor"], [/\bcurettes?\b/g, "curette"], [/\bcurets?\b/g, "curette"], [/\brongeurs\b/g, "rongeur"],
    [/\belevators\b/g, "elevator"], [/\bclamps\b/g, "clamp"], [/\bspecula\b/g, "speculum"], [/\bosteotomes\b/g, "osteotome"],
    [/\b(cvd|crvd?|curv)\b/g, "curved"], [/\b(str|strt|st)\b/g, "straight"], [/\bang\b/g, "angled"],
    [/\bt\.?\s?c\.?\b/g, "tc"], [/\btungsten[ -]?carbide\b/g, "tc"], [/\bgold\b/g, "tc"],
    [/\bs\/s\b/g, "sharp sharp"], [/\bb\/b\b/g, "blunt blunt"], [/\bs\/b\b/g, "sharp blunt"], [/\bsh\/bl\b/g, "sharp blunt"],
    [/\b1\s?[x×:]\s?2\b/g, "1x2 teeth"], [/\b(\d)\s?[x×]\s?(\d)\s?teeth\b/g, "$1x$2 teeth"], [/\btoothed\b/g, "teeth"], [/\btooth\b/g, "teeth"],
    [/\bserr\b/g, "serrated"], [/\bdelic\b/g, "delicate"], [/\bdebakey\b/g, "debakey"], [/\bde bakey\b/g, "debakey"],
    [/\bmayo[- ]hegar\b/g, "mayo hegar"], [/\bmetz\b/g, "metzenbaum"], [/\bmosq\b/g, "mosquito"],
    [/\batraumatic\b/g, "atrauma"], [/\batraum\b/g, "atrauma"], [/\bprong\b/g, "prongs"], [/\bdegrees?\b|\bdeg\b|°/g, "deg"],
  ];
  /* Numbers that identify a pattern become one token on both sides:
     "3 x 4" -> 3x4, "4 prongs" -> 4prongs, "Fig. 18" -> fig18, "Molt 9" -> molt9,
     "3 mm" jaw -> 3mm, "40 deg" -> 40deg. Lengths (cm, inch, mm >= 40) stay out. */
  function tags(s) {
    var out = [];
    s.replace(/\b(\d)\s*x\s*(\d)\b/g, function (m, a, b) { out.push(a + "x" + b); return m; });
    s.replace(/\b(\d{1,2})\s*(?:(?:sharp|blunt|semi[- ]?sharp)\s+)?prongs\b/g, function (m, a) { out.push(a + "prongs"); return m; });
    s.replace(/\bfig\.?\s*(\d{1,3})\b/g, function (m, a) { out.push("fig" + a); return m; });
    s.replace(/\b(\d{1,3})\s*deg\b/g, function (m, a) { out.push(a + "deg"); return m; });
    s.replace(/(?:^|[^\d.])(\d(?:\.\d)?)\s*mm\b/g, function (m, a) { out.push(String(+a).replace(".", "p") + "mm"); return m; });
    s.replace(/\b([a-z]{3,})\s+(\d{1,2})(?![\d.]|\s*(?:cm|mm|in|inch|"|”|prongs|teeth|deg|[a-z]+\s+prongs)|\s*x\s*\d)/g, function (m, w, a) { if (!STOP[w] && w !== "prongs" && w !== "fig") out.push(w + a); return m; });
    return out;
  }
  var STOP = { with: 1, and: 1, for: 1, of: 1, the: 1, a: 1, to: 1, in: 1, pattern: 1, fig: 1, type: 1, mm: 1, cm: 1, x: 1, pcs: 1, pc: 1, each: 1, qty: 1, n: 1 };

  /* Sizes: "18 cm", "180mm", '7"', '7 1/4"', "7¼ in", "7-1/4 inch" -> centimetres. */
  var FR = { "¼": 0.25, "½": 0.5, "¾": 0.75, "⅛": 0.125, "⅜": 0.375, "⅝": 0.625, "⅞": 0.875 };
  function sizeCm(t) {
    var s = String(t || "").replace(/,/g, ".");
    var m = s.match(/(\d+(?:\.\d+)?)\s*cm\b/i);
    if (m) return +m[1];
    m = s.match(/(\d+(?:\.\d+)?)\s*mm\b/i);
    if (m && +m[1] >= 40) return +m[1] / 10;
    m = s.match(/(\d+)(?:\s*[- ]\s*(\d)\s*\/\s*(\d+)|\s*([¼½¾⅛⅜⅝⅞]))?\s*(?:"|”|″|''|in\b|inch(?:es)?\b)/i);
    if (m) return Math.round((+m[1] + (m[2] ? +m[2] / +m[3] : m[4] ? FR[m[4]] : 0)) * 2.54 * 10) / 10;
    return null;
  }
  function norm(t) {
    var s = " " + String(t || "").toLowerCase().replace(/[’']/g, "") + " ";
    for (var i = 0; i < SYN.length; i++) s = s.replace(SYN[i][0], SYN[i][1]);
    return s;
  }
  function words(t) {
    var s = norm(t);
    return s.replace(/\d+(\.\d+)?\s*(cm|mm|in|inch|inches)\b/g, " ").split(/[^a-z]+/)
      .filter(function (w) { return w && w.length > 1 && !STOP[w]; }).concat(tags(s));
  }
  function feats(t) {
    var s = norm(t);
    return {
      curved: /\bcurved\b/.test(s), straight: /\bstraight\b/.test(s), angled: /\bangled\b/.test(s),
      tc: /\btc\b/.test(s), teeth: /\bteeth\b|\b\dx\d\b/.test(s), sharp: /\bsharp\b/.test(s), blunt: /\bblunt\b/.test(s),
    };
  }

  /* Index built once from the search index items [sku, name, desc, size, sec, cat]. */
  function build(d) {
    var df = {}, docs = d.items.map(function (p, i) {
      var text = p[1] + " " + p[2], ws = words(text).concat(tags(norm(p[3]))), set = {};
      ws.forEach(function (w) { set[w] = 1; });
      Object.keys(set).forEach(function (w) { df[w] = (df[w] || 0) + 1; });
      return { i: i, sku: p[0], set: set, n: Object.keys(set).length, f: feats(text + " " + p[3]), cm: sizeCm(p[3]) };
    });
    var N = docs.length, idf = {};
    Object.keys(df).forEach(function (w) { idf[w] = Math.log(1 + N / df[w]); });
    var post = {};
    docs.forEach(function (doc) { Object.keys(doc.set).forEach(function (w) { (post[w] = post[w] || []).push(doc.i); }); });
    var bySku = {};
    docs.forEach(function (doc) { bySku[doc.sku.toUpperCase()] = doc.i; });
    return { d: d, docs: docs, idf: idf, post: post, bySku: bySku };
  }

  /* One pasted line -> {text, qty, cm}. Excel columns arrive tab-separated. */
  function parseLine(line) {
    var raw = String(line || "").trim();
    if (!raw) return null;
    var cols = raw.split(/\t|;|\s{3,}/).map(function (c) { return c.trim(); }).filter(Boolean), qty = null, text = [];
    cols.forEach(function (c, k) {
      if (k > 0 && /^\d{1,6}$/.test(c) && qty == null) { qty = +c; return; }
      text.push(c);
    });
    var t = text.join(" ");
    var m = t.match(/(?:^|\s)(?:x|qty[:\s]*|×)\s*(\d{1,6})\s*(?:pcs?|pieces|units)?\s*$/i) || t.match(/(?:^|\s)(\d{1,6})\s*(?:pcs?|pieces|units|nos?)\.?\s*$/i);
    if (m && qty == null) { qty = +m[1]; t = t.slice(0, m.index).trim(); }
    return { raw: raw, text: t, qty: qty, cm: sizeCm(t) };
  }

  function match(ix, q, k) {
    k = k || 3;
    var direct = q.text.match(/\b([A-Z]{2,3}-?\d{2,4}(?:-\d{1,3})?|\d{3}-\d{3})\b/i);
    if (direct && ix.bySku[direct[1].toUpperCase()] != null && words(q.text).length <= 1)
      return [{ i: ix.bySku[direct[1].toUpperCase()], score: 1, exact: true }];
    // A supplier's own code ("22-1450", "BH-110") says nothing about the pattern: drop it.
    var txt = q.text.replace(/\b[a-z]{0,4}[-\/.]?\d[\d\-\/.]*[a-z]?\b/gi, function (c) { return /^\d+(\.\d+)?$/.test(c) ? c : " "; });
    if (!/[a-z]{3,}/i.test(txt.replace(/\b(cm|mm|inch|in|pcs?|qty)\b/gi, ""))) return [];
    var ws = words(q.text), uniq = {}, f = feats(q.text);
    ws.forEach(function (w) { if (ix.idf[w]) uniq[w] = 1; });
    var qw = Object.keys(uniq);
    if (!qw.length) return [];
    var total = qw.reduce(function (a, w) { return a + ix.idf[w]; }, 0), acc = {};
    qw.forEach(function (w) { (ix.post[w] || []).forEach(function (i) { acc[i] = (acc[i] || 0) + ix.idf[w]; }); });
    var res = Object.keys(acc).map(function (i) {
      var doc = ix.docs[i], s = acc[i] / total;
      s -= 0.02 * Math.max(0, doc.n - qw.length);            // extra words in the product = less specific match
      if (f.curved && doc.f.straight || f.straight && doc.f.curved) s -= 0.25;
      if (f.curved && !doc.f.curved && !doc.f.angled) s -= 0.08;
      if (f.tc !== doc.f.tc) s -= f.tc ? 0.2 : 0.06;
      if (f.teeth !== doc.f.teeth) s -= 0.1;
      if (f.sharp && doc.f.blunt && !doc.f.sharp || f.blunt && doc.f.sharp && !doc.f.blunt) s -= 0.08;
      if (q.cm && doc.cm) { var dd = Math.abs(q.cm - doc.cm); s -= dd <= 0.6 ? 0 : dd <= 1.6 ? 0.08 : Math.min(0.4, 0.06 * dd); }
      else if (q.cm && !doc.cm) s -= 0.05;
      return { i: +i, score: s };
    });
    res.sort(function (a, b) { return b.score - a.score; });
    return res.slice(0, k);
  }
  function grade(s) { return s >= 0.8 ? "good" : s >= 0.55 ? "close" : "check"; }

  var API = { build: build, parseLine: parseLine, match: match, grade: grade, sizeCm: sizeCm, words: words };
  if (typeof module !== "undefined" && module.exports) { module.exports = API; return; }
  root.OpixXref = API;

  /* ---------- page UI ---------- */
  var $ = function (id) { return document.getElementById(id); };
  function esc(s) { return String(s == null ? "" : s).replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;"); }
  var IX = null, ROWS = [];
  function load() {
    if (IX) return Promise.resolve(IX);
    return fetch("/assets/search/index.json").then(function (r) { return r.json(); }).then(function (d) { IX = build(d); return IX; });
  }
  function urlOf(p) { var s = IX.d.secs[p[4]] || { u: "/catalog.html", c: {} }, c = s.c[p[5]]; return (c ? c[1] : s.u) + "#" + encodeURIComponent(p[0]); }
  var LBL = { good: "Best match", close: "Close match", check: "Please check" };
  function run() {
    var lines = $("xin").value.split(/\r?\n/).map(parseLine).filter(Boolean).slice(0, 300);
    if (!lines.length) { $("xout").innerHTML = ""; return; }
    $("xgo").disabled = true; $("xgo").textContent = "Matching…";
    load().then(function () {
      ROWS = lines.map(function (q) { return { q: q, m: match(IX, q, 3), pick: 0 }; });
      draw();
    }).catch(function () { $("xout").innerHTML = '<p class="xerr">The product list could not be loaded. Please try again, or e-mail your list to us.</p>'; })
      .then(function () { $("xgo").disabled = false; $("xgo").textContent = "Find Opix matches"; });
  }
  function draw() {
    var ok = ROWS.filter(function (r) { return r.m.length; }).length;
    var html = '<div class="xsum"><b>' + ok + ' of ' + ROWS.length + '</b> lines matched. Pick the right pattern where there is a choice, then add them to your inquiry.</div>';
    html += ROWS.map(function (r, n) {
      var head = '<div class="xq"><span class="xn">' + (n + 1) + '</span><span class="xt">' + esc(r.q.text || r.q.raw) + '</span>' + (r.q.qty ? '<span class="xqty">× ' + r.q.qty + '</span>' : '') + '</div>';
      if (!r.m.length) return '<div class="xrow none">' + head + '<p class="xnone">No match. Add the instrument name (a supplier code on its own cannot be matched), or ask us — we make many patterns that are not in the online catalogue.</p></div>';
      return '<div class="xrow">' + head + r.m.map(function (h, j) {
        var p = IX.d.items[h.i], g = h.exact ? "good" : grade(h.score);
        return '<label class="xm' + (j === r.pick ? " on" : "") + '"><input type="radio" name="x' + n + '" value="' + j + '"' + (j === r.pick ? " checked" : "") + '>'
          + (j ? '<span class="xg alt">Alternative</span>' : '<span class="xg ' + g + '">' + (h.exact ? "Opix REF" : LBL[g]) + '</span>')
          + '<span class="xp"><b>' + esc(p[1]) + '</b>' + (p[2] ? ' · ' + esc(p[2]) : '') + (p[3] && p[3] !== "N/A" ? ' · ' + esc(p[3]) : '') + '</span>'
          + '<a class="xsku" href="' + esc(urlOf(p)) + '" target="_blank" rel="noopener">' + esc(p[0]) + '</a></label>';
      }).join("") + '</div>';
    }).join("");
    html += '<div class="xact"><button type="button" class="pri" id="xadd">Add ' + ok + ' item' + (ok === 1 ? '' : 's') + ' to my inquiry</button><button type="button" class="sec" id="xcsv">Download as CSV</button></div>';
    $("xout").innerHTML = html;
    $("xout").querySelectorAll("input[type=radio]").forEach(function (el) {
      el.addEventListener("change", function () {
        var n = +el.name.slice(1); ROWS[n].pick = +el.value;
        el.closest(".xrow").querySelectorAll(".xm").forEach(function (l, j) { l.classList.toggle("on", j === ROWS[n].pick); });
      });
    });
    $("xadd").addEventListener("click", function () {
      var items = ROWS.filter(function (r) { return r.m.length; }).map(function (r) {
        var p = IX.d.items[r.m[r.pick].i];
        return { sku: p[0], name: p[1] + (p[2] ? ", " + p[2] : ""), size: p[3] && p[3] !== "N/A" ? p[3] : "", qty: r.q.qty || 10 };
      });
      if (window.OpixCart) { window.OpixCart.add(items); window.OpixCart.open(); }
    });
    $("xcsv").addEventListener("click", function () {
      var q = function (v) { return '"' + String(v == null ? "" : v).replace(/"/g, '""') + '"'; };
      var out = [["Your line", "Qty", "Opix REF", "Opix description", "Size", "Match"].map(q).join(",")].concat(ROWS.map(function (r) {
        var h = r.m[r.pick], p = h ? IX.d.items[h.i] : null;
        return [r.q.text || r.q.raw, r.q.qty || "", p ? p[0] : "", p ? p[1] + (p[2] ? ", " + p[2] : "") : "No match", p ? p[3] : "", h ? (h.exact ? "Opix REF" : LBL[grade(h.score)]) : ""].map(q).join(",");
      }));
      var a = document.createElement("a");
      a.href = URL.createObjectURL(new Blob(["﻿" + out.join("\r\n")], { type: "text/csv" }));
      a.download = "opix-cross-reference.csv"; document.body.appendChild(a); a.click(); a.remove();
    });
  }
  document.addEventListener("DOMContentLoaded", function () {
    if (!$("xin")) return;
    $("xgo").addEventListener("click", run);
    $("xex").addEventListener("click", function () {
      $("xin").value = "Metzenbaum scissors curved 18 cm\t20\nMayo-Hegar needle holder 16cm TC\t10\nAdson forceps 1x2 teeth 12 cm\t25\nKelly hemostat curved 5 1/2\"\t30\nDeBakey atraumatic forceps 20cm\t10\nVolkmann retractor 4 prongs sharp\t5";
      run();
    });
    load();
  });
})(this);
