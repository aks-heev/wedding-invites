/* Invite engine: renders shared sections from window.INVITE, lets the theme
   supply its opener and motion. Theme picked by #hash, else config.theme. */
(function () {
  const cfg = window.INVITE;
  const THEMES = window.THEMES || {};
  const names = Object.keys(THEMES);
  const pick = (location.hash || "").slice(1);
  const themeName = (cfg.demoSwitcher && THEMES[pick]) ? pick : (THEMES[cfg.theme] ? cfg.theme : names[0]);
  const T = THEMES[themeName];
  const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  const esc = (s) => String(s == null ? "" : s).replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
  const nl = (s) => esc(s).replace(/\n/g, "<br>");
  const waIcon = '<svg viewBox="0 0 24 24" aria-hidden="true" fill="currentColor"><path d="M12 2a10 10 0 0 0-8.6 15.1L2 22l5-1.3A10 10 0 1 0 12 2zm0 18.2a8.2 8.2 0 0 1-4.2-1.2l-.3-.2-3 .8.8-2.9-.2-.3A8.2 8.2 0 1 1 12 20.2zm4.5-6.1c-.2-.1-1.5-.7-1.7-.8-.2-.1-.4-.1-.6.1l-.8 1c-.1.2-.3.2-.5.1a6.7 6.7 0 0 1-3.3-2.9c-.3-.4.2-.4.7-1.3.1-.2 0-.3 0-.4l-.8-1.8c-.2-.5-.4-.4-.6-.4h-.5a1 1 0 0 0-.7.3 3 3 0 0 0-.9 2.2 5.2 5.2 0 0 0 1.1 2.8c.1.2 1.9 2.9 4.6 4 1.7.7 2.4.8 3.2.7.5-.1 1.5-.6 1.8-1.2.2-.6.2-1.1.1-1.2l-.5-.3z"/></svg>';

  const ctx = { cfg, esc, nl, reduce, themeName };
  const ICON = {
    stay: '<path d="M3 18v-6a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2v6M3 14h18M7 10V7h4v3"/>',
    car: '<path d="M5 16l1.5-5h11L19 16M4 16h16v3H4zM7 19v1M17 19v1"/>',
    food: '<path d="M7 3v8M5 3v5a2 2 0 0 0 4 0V3M7 11v10M16 3c-2 2-2 7 0 8v10"/>',
    other: '<path d="M5 12l4 4 10-10"/>'
  };
  const facilityIcon = (t) => { const s = String(t).toLowerCase();
    const k = /stay|room|accommodation|hotel/.test(s) ? "stay" : /park|valet|car|cab|transport/.test(s) ? "car" : /food|lunch|dinner|meal|langar|drink|bar/.test(s) ? "food" : "other";
    return `<svg viewBox="0 0 24 24" width="26" height="26" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${ICON[k]}</svg>`; };
  const dressText = (d) => !d ? "" : typeof d === "string" ? d : [d.men && `Men: ${d.men}`, d.women && `Women: ${d.women}`].filter(Boolean).join(" · ");

  // Section labels and function names in the design's own script. Designs may override (Phulkari uses Gurmukhi).
  const L = Object.assign({ events: "कार्यक्रम", story: "हमारी कहानी", venue: "विवाह स्थल", rsvp: "कृपया उत्तर दें", footer: "आपका इंतज़ार रहेगा" }, T.labels || {});
  const localName = (ev) => (T.localName && T.localName(ev)) || ev.hi;

  function shared() {
    const c = cfg, e = c.events || [];
    const photos = (c.story && c.story.photos) || [];
    const ph = (i, cls, label) => `<div class="photo ${cls}">${photos[i] ? `<img src="${esc(photos[i])}" alt="" loading="lazy">` : esc(label)}</div>`;
    const waText = encodeURIComponent(`Hi! RSVP for ${c.couple.bride} & ${c.couple.groom}'s wedding:\nName:\nGuests:\nFunctions:`);
    return `
<section class="sec center t-blessings">
  ${c.blessings ? `<p class="label">With the blessings of</p>
  <p class="muted">${esc(c.blessings)}</p>` : ""}
  ${(c.hostSides || []).length ? `<div class="hosts2">${c.hostSides.map((h) => `<div><h2 class="h2 t-host">${esc(h.names)}</h2><p>${esc(h.line)}</p></div>`).join("")}</div>`
    : `<h2 class="h2" style="margin-top:14px">${esc(c.hosts)}</h2>
  <p>${esc(c.invitation)}</p>`}
  <p class="script t-names-inline">${esc(T.groomFirst ? c.couple.groom : c.couple.bride)} <span class="t-amp">${T.groomFirst ? "weds" : "&amp;"}</span> ${esc(T.groomFirst ? c.couple.bride : c.couple.groom)}</p>
  ${c.tagline ? `<p class="label t-tagline">${esc(c.tagline)}</p>` : ""}
  ${c.message ? `<p class="t-message">${esc(c.message)}</p>` : ""}
  ${(c.hostSides || []).length ? "" : `<p class="muted">${esc(c.groomParents)}</p>`}
</section>
<section class="sec t-events">
  <div class="center" style="display:flex;flex-direction:column;gap:4px;margin-bottom:12px">
    <p class="deva t-deva-label">${esc(L.events)}</p>
    <h2 class="h2">The celebrations</h2>
  </div>
  <div class="events">
  ${e.map((ev) => `
    <article class="ev">
      ${T.eventDecor ? T.eventDecor(ev, ctx) : ""}
      <div class="ev-body">
        <p class="label t-ev-date">${esc(ev.date)}</p>
        <h3 class="t-ev-name">${esc(ev.name)} <span class="deva t-ev-hi">${esc(localName(ev))}</span></h3>
        <p class="when">${esc(ev.time)} · ${esc(ev.place)}</p>
        <p class="note">${esc(ev.note)}</p>
        ${dressText(ev.dress) ? `<p class="dress"><b>Dress code</b> ${esc(dressText(ev.dress))}</p>` : ""}
      </div>
    </article>`).join("")}
  </div>
</section>
${c.story ? `
<section class="sec t-story">
  <p class="deva t-deva-label">${esc(L.story)}</p>
  <h2 class="h2">${esc(c.story.title)}</h2>
  <p>${esc(c.story.text)}</p>
  ${photos.length ? `<div class="photos" style="margin-top:18px">${photos.slice(0, 3).map((u, i) => ph(i, i ? "sm" : "big", "")).join("")}</div>` : ""}
</section>` : ""}
<section class="sec center t-venue">
  <p class="deva t-deva-label">${esc(L.venue)}</p>
  <h2 class="h2">${esc(c.venue.name)}</h2>
  <p>${esc(c.venue.address)}</p>
  <p class="muted" style="font-size:16px">${esc(c.venue.notes)}</p>
  ${(c.venue.facilities || []).length ? `<ul class="facilities">${c.venue.facilities.map((f) => `<li>${facilityIcon(f)}<span>${esc(f)}</span></li>`).join("")}</ul>` : ""}
  <div class="btns" style="margin-top:12px"><a class="btn" href="${esc(c.venue.mapUrl)}">Open in Google Maps</a></div>
</section>
${(c.rsvp && (c.rsvp.whatsapp || c.rsvp.formUrl)) ? `<section class="sec center t-rsvp">
  <p class="deva t-deva-label">${esc(L.rsvp)}</p>
  <h2 class="h2">Will you join us?</h2>
  ${c.rsvp.by ? `<p class="muted">Please reply by ${esc(c.rsvp.by)}.</p>` : ""}
  <div class="btns" style="margin-top:12px">
    ${c.rsvp.whatsapp ? `<a class="btn" href="https://wa.me/${esc(c.rsvp.whatsapp)}?text=${waText}">${waIcon} Reply on WhatsApp</a>` : ""}
    ${c.rsvp.formUrl ? `<a class="btn ghost" href="${esc(c.rsvp.formUrl)}">Reply with the form</a>` : ""}
  </div>
</section>` : ""}
<footer class="sec center t-footer">
  <p class="deva t-footer-hi">${esc(L.footer)}</p>
  <p class="h2" style="font-size:30px">${esc(c.families)}</p>
  <p class="muted">${(c.contacts || []).map((p) => `${esc(p.name)} ${esc(p.phone)}`).join("<br>")}</p>
  ${c.couple.hashtag ? `<p class="label" style="margin-top:8px">${esc(c.couple.hashtag)}</p>` : ""}
</footer>
${T.credit === "" ? "" : `<p class="credit t-credit">${esc(T.credit || "Artwork: public-domain works from The Metropolitan Museum of Art, Open Access.")}</p>`}
  ${cfg.music && cfg.music.credit ? `<p class="credit t-credit">Music: ${esc(cfg.music.credit)}</p>` : ""}`;
  }

  function countdownHTML() {
    return `<div class="countdown" aria-label="Time until the wedding">
      <div><b data-cd="d">0</b><span>Days</span></div><div><b data-cd="h">00</b><span>Hours</span></div>
      <div><b data-cd="m">00</b><span>Min</span></div><div><b data-cd="s">00</b><span>Sec</span></div></div>`;
  }
  ctx.countdownHTML = countdownHTML;

  function tick() {
    const left = Math.max(0, Math.floor((new Date(cfg.date).getTime() - Date.now()) / 1000));
    const v = { d: Math.floor(left / 86400), h: Math.floor(left % 86400 / 3600), m: Math.floor(left % 3600 / 60), s: left % 60 };
    document.querySelectorAll("[data-cd]").forEach((el) => {
      const k = el.dataset.cd; el.textContent = k === "d" ? v.d : String(v[k]).padStart(2, "0");
    });
  }

  function render() {
    document.documentElement.dataset.theme = themeName;
    const app = document.getElementById("app");
    app.className = "inv theme-" + themeName;
    app.innerHTML = T.opener(ctx) + (T.afterOpener ? T.afterOpener(ctx) : "") + shared();
    if (cfg.demoSwitcher && names.length > 1) {
      const sw = document.createElement("nav"); sw.className = "switcher"; sw.setAttribute("aria-label", "Choose a design");
      sw.innerHTML = names.map((n) => `<a href="#${n}" aria-current="${n === themeName}">${esc(THEMES[n].label)}</a>`).join("");
      document.body.appendChild(sw);
    }
    // The Khanda (☬) is missing from most fonts: load a one-glyph font and use it for that character only.
    if (JSON.stringify(cfg).indexOf("\u262C") >= 0) {
      const l = document.createElement("link"); l.rel = "stylesheet";
      l.href = "https://fonts.googleapis.com/css2?family=Noto+Sans+Symbols&text=%E2%98%AC&display=block"; document.head.appendChild(l);
      const w = document.createTreeWalker(app, NodeFilter.SHOW_TEXT); const hits = [];
      while (w.nextNode()) if (w.currentNode.nodeValue.indexOf("\u262C") >= 0) hits.push(w.currentNode);
      hits.forEach((n) => { const parts = n.nodeValue.split("\u262C"); const frag = document.createDocumentFragment();
        parts.forEach((t, i) => { if (i) { const k = document.createElement("span"); k.className = "khanda"; k.textContent = "\u262C"; frag.appendChild(k); } frag.appendChild(document.createTextNode(t)); });
        n.parentNode.replaceChild(frag, n); });
    }
    const inFrame = /[?&]frame=1/.test(location.search);
    if (inFrame) document.documentElement.classList.add("in-frame");
    if (cfg.demoBanner && !inFrame) {
      const d = document.createElement("a"); d.className = "demo-banner"; d.href = cfg.demoBanner.href || "/";
      d.textContent = cfg.demoBanner.text || "Sample invite · Get yours made";
      document.body.appendChild(d);
    }
    // Music: cfg.music = { src, credit }. It tries to start on load (allowed on some desktop browsers);
    // phones only allow sound after a tap, so there it starts on the guest's first tap anywhere
    // (the Boho seal counts) and fades in. Off inside the home page's preview frames.
    const music = typeof cfg.music === "string" ? (cfg.music ? { src: cfg.music } : null) : cfg.music;
    if (music && music.src && !inFrame) {
      const a = new Audio(); a.loop = true; a.preload = "none"; a.volume = 0;
      const b = document.createElement("button"); b.className = "music"; b.type = "button";
      b.innerHTML = '<svg class="m-note" viewBox="0 0 24 24" width="22" height="22" fill="none" stroke="currentColor" stroke-width="1.8" aria-hidden="true"><path d="M9 18V5l11-2v13"/><circle cx="6.5" cy="18" r="2.5"/><circle cx="17.5" cy="16" r="2.5"/></svg><span class="m-bars" aria-hidden="true"><i></i><i></i><i></i></span>';
      const hint = document.createElement("span"); hint.className = "music-hint"; hint.textContent = "Tap anywhere for music";
      let userPaused = false, fadeT;
      const fade = (to, ms, done) => { clearInterval(fadeT); const from = a.volume, t0 = performance.now();
        fadeT = setInterval(() => { const k = Math.min(1, (performance.now() - t0) / ms); a.volume = from + (to - from) * k; if (k === 1) { clearInterval(fadeT); done && done(); } }, 40); };
      const show = (on) => { b.classList.toggle("on", on); b.setAttribute("aria-label", on ? "Pause music" : "Play music"); if (on) hint.remove(); };
      const EV = ["pointerup", "touchend", "keydown"];
      const stopWaiting = () => EV.forEach((t) => document.removeEventListener(t, first, true));
      // Tap-to-open screen: phones only allow sound after a tap, so the invite opens on one tap and that tap
      // starts the music. Skipped where the theme has its own opening tap (Boho's seal) or autoplay works.
      let gate = null;
      const closeGate = () => { if (!gate) return; const g = gate; gate = null; document.documentElement.classList.remove("gated"); g.classList.add("gone"); setTimeout(() => g.remove(), 600); if (window.ScrollTrigger) ScrollTrigger.refresh(); };
      if (T.gate !== false) {
        gate = document.createElement("div"); gate.className = "gate"; gate.setAttribute("role", "button"); gate.tabIndex = 0; gate.setAttribute("aria-label", "Open invite");
        gate.innerHTML = '<div class="gate-in"><p class="gate-k">You\u2019re invited</p><span class="gate-b"><svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" stroke-width="1.8" aria-hidden="true"><path d="M9 18V5l11-2v13"/><circle cx="6.5" cy="18" r="2.5"/><circle cx="17.5" cy="16" r="2.5"/></svg>Open invite</span></div>';
        document.documentElement.classList.add("gated");
        const openGate = () => { play(); closeGate(); };
        gate.addEventListener("click", openGate);
        gate.addEventListener("keydown", (e) => { if (e.key === "Enter" || e.key === " ") { e.preventDefault(); openGate(); } });
        // The page behind must not scroll while the screen is up (iOS ignores overflow:hidden for touch).
        gate.addEventListener("touchmove", (e) => e.preventDefault(), { passive: false });
        gate.addEventListener("wheel", (e) => e.preventDefault(), { passive: false });
      }
      const play = () => { if (!a.src) a.src = music.src; a.play().then(() => { stopWaiting(); show(true); fade(0.6, 1800); closeGate(); }).catch(() => {}); };
      const pause = () => { fade(0, 400, () => a.pause()); show(false); };
      b.onclick = (e) => { e.stopPropagation(); if (b.classList.contains("on")) { userPaused = true; pause(); } else { userPaused = false; play(); } };
      // Keep listening until a tap actually starts playback: a scroll's touchend does not count as a tap.
      function first(e) { if (userPaused || b.contains(e.target)) return; play(); }
      EV.forEach((t) => document.addEventListener(t, first, true));
      // Try right away: browsers that allow autoplay (mostly desktop, for frequent visitors) start the music now.
      // Others reject the call silently and the first tap starts it instead.
      play();
      document.addEventListener("visibilitychange", () => { if (document.hidden) { if (!a.paused) a.pause(); } else if (b.classList.contains("on") && !userPaused) a.play().catch(() => {}); });
      document.body.append(b, hint); if (gate) document.body.append(gate);
      setTimeout(() => hint.classList.add("gone"), 7000);
    }
    tick(); setInterval(tick, 1000);
    const go = () => {
      if (window.gsap && window.ScrollTrigger && !reduce) { gsap.registerPlugin(ScrollTrigger); ScrollTrigger.config({ ignoreMobileResize: true }); T.motion(gsap, ScrollTrigger, ctx); if (T.depth !== false) depth(); ScrollTrigger.refresh();
        // One re-measure if web fonts were still loading; the themes' card triggers depend on page height.
        if (document.fonts && document.fonts.status !== "loaded") document.fonts.ready.then(() => ScrollTrigger.refresh()); }
      else if (T.still) T.still(ctx);
    };
    // Wait only for images loaded up front; lazy ones (story photos) load on scroll and would stall the opener.
    const imgs = [...document.images].filter((i) => i.loading !== "lazy"); let n = imgs.filter((i) => !i.complete).length;
    if (!n) go(); else imgs.forEach((i) => { if (!i.complete) i.addEventListener("load", () => { if (--n === 0) go(); }, { once: true }); i.addEventListener("error", () => { if (--n === 0) go(); }, { once: true }); });
    setTimeout(() => { if (n > 0) { n = 0; go(); } }, 4000);
  }


  /* Entrances below the opener run as Web Animations (el.animate) on transform + opacity, which Chrome and Safari
     hand to the compositor: they keep moving at full frame rate even while the main thread is busy with the scroll.
     IntersectionObserver starts them, so nothing is measured on scroll and nothing goes stale when the page height
     changes. Every inline style is removed when an entrance lands, so no element keeps a 3D layer afterwards.
     Spec: x/y/z px, rx/ry/r deg, s scale, p perspective, o transform-origin, d seconds, ease, stagger ms. */
  const EASE = { out: "cubic-bezier(.33,1,.68,1)", out3: "cubic-bezier(.22,1,.36,1)", back: "cubic-bezier(.34,1.56,.64,1)", soft: "cubic-bezier(.34,1.3,.64,1)" };
  const tf = (v, k) => `perspective(${v.p || 800}px) translate3d(${(v.x || 0) * k}px,${(v.y || 0) * k}px,${(v.z || 0) * k}px) rotateX(${(v.rx || 0) * k}deg) rotateY(${(v.ry || 0) * k}deg) rotate(${(v.r || 0) * k}deg) scale(${1 - (1 - (v.s == null ? 1 : v.s)) * k})`;
  const waiting = new Map(); let io = null;
  function reveal(sel, spec) {
    if (!window.IntersectionObserver || !document.body.animate) return;
    if (!io) {
      io = new IntersectionObserver((es) => play(es.filter((e) => e.isIntersecting).map((e) => e.target)), { rootMargin: "0px 0px -10% 0px" });
      // At the very bottom the last lines can sit inside the 10% margin forever: play whatever is left.
      const atEnd = () => { if (!waiting.size) return removeEventListener("scroll", atEnd); if (innerHeight + scrollY >= document.documentElement.scrollHeight - 4) play([...waiting.keys()]); };
      addEventListener("scroll", atEnd, { passive: true });
    }
    (typeof sel === "string" ? [...document.querySelectorAll(sel)] : sel).forEach((el, i) => {
      if (waiting.has(el) || el.dataset.rv) return; el.dataset.rv = 1;
      const v = typeof spec === "function" ? spec(el, i) : spec;
      el.style.opacity = "0"; el.style.transform = tf(v, 1); if (v.o) el.style.transformOrigin = v.o;
      waiting.set(el, v); io.observe(el);
    });
  }
  function play(els) {
    els.forEach((el, k) => {
      const v = waiting.get(el); if (!v) return; waiting.delete(el); io.unobserve(el);
      const a = el.animate([{ transform: tf(v, 1), opacity: 0 }, { transform: tf(v, 0), opacity: 1 }],
        { duration: (v.d || 0.7) * 1000, delay: k * (v.stagger == null ? 60 : v.stagger), easing: EASE[v.ease || "out"], fill: "both" });
      a.onfinish = () => { el.style.opacity = ""; el.style.transform = ""; el.style.transformOrigin = ""; a.cancel(); };
    });
  }
  ctx.reveal = reveal;

  /* Shared 3D layer for everything below the opener that the theme leaves alone. Short, shallow turns:
     steep angles blur text mid-turn. Function cards (.ev) and the opener belong to the theme. */
  function depth() {
    const skip = (el) => !!el.closest('.ev,[class*="-opener"],.u-deck-sec,[data-rv]');
    const turn = (sel, spec) => reveal([...document.querySelectorAll(sel)].filter((el) => !skip(el)), spec);
    turn(".hosts2 > *", (el, i) => ({ ry: i ? -35 : 35, o: i ? "100% 50%" : "0% 50%", x: i ? 16 : -16, d: 0.8 }));
    turn(".sec .t-deva-label, .sec > .label, .t-footer-hi", { rx: -60, y: 8, o: "50% 100%", d: 0.6 });
    turn(".sec .h2", { rx: 40, y: 16, o: "50% 0%" });
    turn(".t-names-inline", { rx: 35, z: -80, s: 0.96, d: 0.9 });
    turn(".t-tagline, .t-message, .t-blessings .muted, .t-venue .when, .t-venue .muted, .t-rsvp .muted, .t-rsvp .note", { rx: 18, y: 18, o: "50% 0%", d: 0.6 });
    turn(".t-story .photo", (el, i) => ({ ry: i % 2 ? -25 : 25, z: -120, o: i % 2 ? "100% 50%" : "0% 50%", d: 0.8 }));
    turn(".facilities li", { rx: -60, o: "50% 0%", d: 0.55 });
    turn(".t-venue .btns, .t-rsvp .btns, .t-footer > :not(.t-footer-hi)", { rx: 30, y: 14, o: "50% 100%", d: 0.6 });
  }

  if (cfg.demoSwitcher) window.addEventListener("hashchange", () => location.reload());
  if (T.fonts) { const l = document.createElement("link"); l.rel = "stylesheet"; l.href = T.fonts; document.head.appendChild(l); }
  if (T.css) { const l = document.createElement("link"); l.rel = "stylesheet"; l.href = T.css; document.head.appendChild(l); }
  render();
})();
