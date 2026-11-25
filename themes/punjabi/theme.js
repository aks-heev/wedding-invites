/* Phulkari: Punjabi wedding in madder red, phulkari gold and marigold. The cover is a real 19th-century
   phulkari bagh (Cleveland Museum of Art 1956.594, CC0) that lifts away on scroll like a chunni,
   revealing the names; function cards swing in like phulkaris hung on a line. Labels in Gurmukhi. */
(function () {
  // Function names in Gurmukhi, matched on the English name the form stores.
  const PA = {
    "roka": "ਰੋਕਾ", "chunni": "ਚੁੰਨੀ", "chunni chadana": "ਚੁੰਨੀ ਚੜ੍ਹਾਉਣਾ", "shagun": "ਸ਼ਗਨ", "engagement": "ਮੰਗਣੀ", "sagai": "ਮੰਗਣੀ",
    "akhand path": "ਅਖੰਡ ਪਾਠ", "path": "ਪਾਠ", "kirtan": "ਕੀਰਤਨ", "ardaas": "ਅਰਦਾਸ",
    "mehndi": "ਮਹਿੰਦੀ", "mehendi": "ਮਹਿੰਦੀ", "maiyan": "ਮਾਈਆਂ", "vatna": "ਵਟਣਾ", "haldi": "ਹਲਦੀ", "jaago": "ਜਾਗੋ",
    "chooda": "ਚੂੜਾ", "chooda & maiyan": "ਚੂੜਾ ਤੇ ਮਾਈਆਂ", "chooda and maiyan": "ਚੂੜਾ ਤੇ ਮਾਈਆਂ", "sangeet": "ਸੰਗੀਤ", "cocktail": "ਕਾਕਟੇਲ",
    "baraat": "ਬਰਾਤ", "milni": "ਮਿਲਣੀ", "anand karaj": "ਅਨੰਦ ਕਾਰਜ", "laavan": "ਲਾਵਾਂ", "pheras": "ਫੇਰੇ",
    "doli": "ਡੋਲੀ", "vidaai": "ਵਿਦਾਈ", "reception": "ਰਿਸੈਪਸ਼ਨ", "langar": "ਲੰਗਰ"
  };
  const A = "themes/punjabi/assets/";

  (window.THEMES = window.THEMES || {}).punjabi = {
    label: "Phulkari",
    fonts: "https://fonts.googleapis.com/css2?family=Rozha+One&family=Mukta+Mahee:wght@400;500;700&display=swap",
    css: "themes/punjabi/theme.css",
    credit: "Artwork: 19th-century phulkari from The Cleveland Museum of Art, Open Access (CC0).",
    labels: { events: "ਸਮਾਗਮ", story: "ਸਾਡੀ ਕਹਾਣੀ", venue: "ਵਿਆਹ ਸਥਾਨ", rsvp: "ਕਿਰਪਾ ਕਰਕੇ ਜਵਾਬ ਦਿਓ", footer: "ਤੁਹਾਡੀ ਉਡੀਕ ਰਹੇਗੀ" },
    localName(ev) { return PA[String(ev.name || "").trim().toLowerCase()] || ""; },

    opener({ cfg, esc, countdownHTML }) {
      const ini = (s) => esc(String(s || "").trim().charAt(0));
      return `
<section class="opener k-opener" aria-label="Invitation cover">
  <div class="k-ground" style="background-image:url(${A}ground.webp)"></div>
  <div class="k-reveal">
    ${cfg.invocation && cfg.invocation.line ? `<p class="k-inv">${esc(cfg.invocation.line)}</p>` : ""}
    <p class="k-kicker">Shaadi of</p>
    <h1 class="k-names"><span>${esc(cfg.couple.bride)}</span><span class="k-amp">&amp;</span><span>${esc(cfg.couple.groom)}</span></h1>
    <div class="k-band k-band-sm" style="background-image:url(${A}chevron.webp)" aria-hidden="true"></div>
    <p class="k-date">${esc(cfg.dateLabel)}</p>
    <p class="k-city">${esc(cfg.city)}</p>
    ${countdownHTML()}
  </div>
  <div class="k-veil" aria-hidden="true">
    <div class="k-cloth" style="background-image:url(${A}bagh.webp)"></div>
    <i class="k-fold"></i>
    <div class="k-medal"><span>${ini(cfg.couple.bride)}</span><b>&amp;</b><span>${ini(cfg.couple.groom)}</span></div>
    <div class="k-tassels">${"<i></i>".repeat(9)}</div>
  </div>
  <p class="k-hint">Scroll to lift the phulkari</p>
</section>`;
    },

    afterOpener() {
      return `<div class="k-divider" aria-hidden="true"><i style="background-image:url(${A}chevron.webp)"></i></div>`;
    },

    eventDecor(ev, { esc }) {
      return `<div class="k-ev-top" style="background-image:url(${A}chevron.webp)" aria-hidden="true"></div>
<div class="k-day" aria-hidden="true"><b>${esc(ev.day)}</b><span>${esc(ev.dow)}</span></div>`;
    },

    motion(gsap, ST, ctx) {
      // The phulkari lifts from its bottom edge and folds up out of frame, like a chunni being raised.
      const tl = gsap.timeline({ scrollTrigger: { trigger: ".k-opener", start: "top top", end: "+=120%", scrub: 0.3, pin: true, anticipatePin: 1 } });
      tl.to(".k-hint", { opacity: 0, duration: 0.1 }, 0)
        .to(".k-medal", { scale: 0.6, opacity: 0, duration: 0.35, ease: "power2.in" }, 0)
        .to(".k-veil", { rotationX: -78, yPercent: -62, ease: "power2.inOut", duration: 1 }, 0)
        .to(".k-fold", { opacity: 1, duration: 0.6 }, 0.05)
        .fromTo(".k-ground", { scale: 1.18 }, { scale: 1, duration: 1 }, 0)
        .fromTo(".k-reveal > *", { opacity: 0, y: 34 }, { opacity: 1, y: 0, stagger: 0.06, duration: 0.45, ease: "power2.out" }, 0.4);
      // Divider bands drift sideways with scroll (transform only).
      // Divider drift is a CSS scroll-driven animation where supported (runs in step with the scroll); GSAP otherwise.
      if (!(window.CSS && CSS.supports("animation-timeline: view()"))) gsap.utils.toArray(".k-divider i").forEach((el) => gsap.fromTo(el, { x: 0 }, { x: -140, ease: "none", scrollTrigger: { trigger: el.parentNode, scrub: true } }));
      // Function cards swing in from a peg, like phulkaris hung on a line.
      ctx.reveal(".theme-punjabi .ev", { r: -5, rx: -40, p: 900, o: "50% 0", d: 0.8, ease: "back", stagger: 100 });
    },

    still() { document.querySelectorAll(".k-veil,.k-hint").forEach((el) => (el.style.display = "none")); }
  };
})();
