/* Loaded on the homepage, /start and the six sample designs only, never on a customer's invite.
   1. Vercel Web Analytics: cookieless page-view counts.
   2. Keeps the first campaign tag a visitor arrived with (utm_source / utm_medium / utm_campaign, e.g. from
      the launch email) for 30 days, so /start can save it with their invite even if they browsed a sample first.
   3. Meta pixel for the Invites ads (its own pixel, separate from the picnic site's). Events:
      PageView, ViewContent (a sample design), Lead (a preview made), InitiateCheckout (payment window
      opened), Purchase (paid; the payment server also reports it, with the same event ID so Meta counts it once).
      Custom, /start only: FormStart, FormSection (a section scrolled into view), FormBlocked (submit stopped by an empty field).
   Inside the homepage's sample preview (an iframe) nothing runs: the homepage reports that view itself. */
(function () {
  var PIXEL = "2096348497686678"; // Meta pixel ID for invites.picnicstories.com; empty = pixel off.
  window.tpsTrack = function (ev, params, id) {
    try { if (window.fbq) window.fbq("track", ev, params || {}, id ? { eventID: String(id) } : undefined); } catch (e) {}
  };
  // Custom events (Meta "trackCustom"): FormStart / FormSection / FormBlocked on /start, to see where the form loses people.
  window.tpsCustom = function (ev, params) {
    try { if (window.fbq) window.fbq("trackCustom", ev, params || {}); } catch (e) {}
  };
  if (window.top !== window) return;

  try {
    var q = new URLSearchParams(location.search), src = q.get("utm_source");
    if (src) {
      var old = JSON.parse(localStorage.getItem("tps_src") || "null");
      if (!old || Date.now() - old.at > 30 * 864e5) {
        localStorage.setItem("tps_src", JSON.stringify({
          source: src, medium: q.get("utm_medium") || "", campaign: q.get("utm_campaign") || "",
          landing: location.pathname, at: Date.now()
        }));
      }
    }
  } catch (e) {}

  window.va = window.va || function () { (window.vaq = window.vaq || []).push(arguments); };
  var s = document.createElement("script");
  s.defer = true; s.src = "/_vercel/insights/script.js";
  document.head.appendChild(s);

  /* /start only, new invites only (not ?edit= or ?pay=): where the form loses people. Runs after the page
     (this file is deferred), so the form and its own submit check already exist. Changes nothing the form saves. */
  (function () {
    var f = document.getElementById("f"), errEl = document.getElementById("err");
    if (!/^\/start\/?$/.test(location.pathname) || !f) return;
    var q = new URLSearchParams(location.search);
    if (q.get("edit") || q.get("pay")) return;
    var send = function (ev, p) { window.tpsCustom(ev, p); };
    var started = false;
    var onStart = function (e) {
      if (started || !e.target || e.target.name === "theme") return;
      started = true;
      var r = f.querySelector("input[name=theme]:checked");
      send("FormStart", { theme: r ? r.value : "" });
    };
    f.addEventListener("input", onStart); f.addEventListener("change", onStart);
    var sets = Array.prototype.slice.call(f.querySelectorAll("fieldset > legend h2"));
    if ("IntersectionObserver" in window) {
      var seen = {}, io = new IntersectionObserver(function (es) {
        es.forEach(function (en) {
          if (!en.isIntersecting) return;
          var h = en.target, i = sets.indexOf(h), name = (h.firstChild && h.firstChild.textContent || "").trim();
          if (seen[i]) return; seen[i] = 1; io.unobserve(h);
          send("FormSection", { section: name, step: i + 1, of: sets.length });
        });
      }, { threshold: 0.6 });
      sets.forEach(function (h) { io.observe(h); });
    }
    var blocked = {};
    f.addEventListener("submit", function () {
      var t = errEl ? errEl.textContent : "";
      if (t.indexOf("Please fill in:") !== 0) return;
      var field = t.replace("Please fill in:", "").trim().slice(0, 60);
      if (blocked[field]) return; blocked[field] = 1;
      send("FormBlocked", { field: field });
    });
  })();

  if (!PIXEL) return;
  /* Meta's standard loader, unchanged. */
  !function (f, b, e, v, n, t, s) { if (f.fbq) return; n = f.fbq = function () { n.callMethod ? n.callMethod.apply(n, arguments) : n.queue.push(arguments); };
    if (!f._fbq) f._fbq = n; n.push = n; n.loaded = !0; n.version = "2.0"; n.queue = []; t = b.createElement(e); t.async = !0;
    t.src = v; s = b.getElementsByTagName(e)[0]; s.parentNode.insertBefore(t, s); }(window, document, "script", "https://connect.facebook.net/en_US/fbevents.js");
  window.fbq("init", PIXEL);
  window.fbq("track", "PageView");
  var m = location.pathname.match(/^\/(darbar|phool|utsav|boho|punjabi|jharokha)\/?$/);
  if (m) window.tpsTrack("ViewContent", { content_name: m[1], content_category: "invite_design" });
})();
