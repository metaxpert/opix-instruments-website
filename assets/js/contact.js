/* Contact form → Opix's order system (FactoryFlow) via /api/inquiry on this
   site, with the old mailto handoff as the fallback. Lifted out of an inline
   <script> so the Content-Security-Policy can drop 'unsafe-inline'. */
document.addEventListener("DOMContentLoaded", function () {
  var btn = document.getElementById("sendForm");
  if (!btn) return;
  var g = function (id) { var e = document.getElementById(id); return e ? e.value.trim() : ""; };
  var msg = document.createElement("div");
  msg.className = "rfqmsg"; msg.setAttribute("role", "status"); msg.setAttribute("aria-live", "polite");
  btn.insertAdjacentElement("afterend", msg);
  function say(t, ok) { msg.textContent = t; msg.className = "rfqmsg " + (ok ? "ok" : "err"); }

  function mailto() {
    var body = "Name: " + g("fn") + "\nCompany: " + g("fc") + "\nEmail: " + g("fe") + "\n\n" + g("fm");
    location.href = "mailto:info@opixinst.com?subject=" +
      encodeURIComponent("Website Enquiry — " + (g("fc") || g("fn"))) + "&body=" + encodeURIComponent(body);
  }

  btn.addEventListener("click", function (e) {
    e.preventDefault();
    if (g("fn").length < 2) return say("Please enter your name.", false);
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(g("fe"))) return say("Please enter a valid email address.", false);
    if (!g("fm")) return say("Please write a message.", false);
    if (!window.fetch) return mailto();
    btn.disabled = true; say("Sending…", true);
    window.fetch("/api/inquiry", {
      method: "POST", headers: { "content-type": "application/json" },
      body: JSON.stringify({ kind: "contact", name: g("fn"), company: g("fc"), email: g("fe"), message: g("fm"), page: location.pathname }),
    })
      .then(function (r) { return r.json().catch(function () { return { ok: false }; }); })
      .then(function (j) {
        btn.disabled = false;
        if (j && j.ok) {
          document.getElementById("fm").value = "";
          say("Thank you — your message has reached our sales team (reference " + j.reference + "). We reply within one working day.", true);
        } else {
          say(((j && j.error) || "Sending failed.") + " Opening your email app instead…", false);
          setTimeout(mailto, 1200);
        }
      })
      .catch(function () { btn.disabled = false; say("Could not connect. Opening your email app instead…", false); setTimeout(mailto, 1200); });
  });
});
