/* Diya: midnight indigo, marigold and brass, for evening weddings. Under a night sky, a row of clay diyas on indigo
   velvet (assets/diyas.webp, an original image generated for this project) burns brighter as you scroll and the
   sky warms with their glow. Each function card carries a small lit diya drawn in SVG. */
(function () {
  const mini = `<svg class="dy-mini" viewBox="-36 -40 72 60" aria-hidden="true"><defs><radialGradient id="dy-g2"><stop offset="0" stop-color="#ffcf6b" stop-opacity=".6"/><stop offset="1" stop-color="#ff9f2e" stop-opacity="0"/></radialGradient><linearGradient id="dy-f2" x1="0" y1="1" x2="0" y2="0"><stop offset="0" stop-color="#ff7a1a"/><stop offset="1" stop-color="#ffe08a"/></linearGradient></defs>
    <ellipse cx="0" cy="-14" rx="30" ry="26" fill="url(#dy-g2)"/><path d="M-24 0 C-22 12 -10 18 0 18 C10 18 22 12 24 0 C26 -2 30 -6 34 -6 C28 -2 26 2 24 2 L-24 2 Z" fill="#b25a2e"/><path d="M-24 0 C-12 -5 12 -5 24 0 C12 4 -12 4 -24 0Z" fill="#5a2410"/>
    <path class="dy-mflame" d="M5 -6 C-3 -14 1 -24 6 -34 C11 -24 15 -14 5 -6Z" fill="url(#dy-f2)"/></svg>`;

  (window.THEMES = window.THEMES || {}).diya = {
    label: "Diya",
    credit: "",
    fonts: "https://fonts.googleapis.com/css2?family=Marcellus&family=Tangerine:wght@700&family=Nunito+Sans:wght@400;600;700&family=Tiro+Devanagari+Hindi&display=swap",
    css: "themes/diya/theme.css",

    opener({ cfg, esc, countdownHTML }) {
      return `
<section class="opener dy-opener" aria-label="Invitation cover">
  <div class="dy-stars" aria-hidden="true"></div>
  <div class="dy-scene" aria-hidden="true"><div class="dy-photo" style="background-image:url(themes/diya/assets/diyas.webp)"></div></div>
  <div class="dy-warm" aria-hidden="true"></div>
  <div class="dy-head">
    <p class="deva dy-sv">शुभ विवाह</p>
    <h1 class="dy-names"><span>${esc(cfg.couple.bride)}</span><em>&amp;</em><span>${esc(cfg.couple.groom)}</span></h1>
    <div class="dy-rule" aria-hidden="true"><i></i><b></b><i></i></div>
    <p class="dy-date">${esc(cfg.dateLabel)}</p>
    <p class="dy-city">${esc(cfg.city)}</p>
    ${countdownHTML()}
  </div>
  <p class="dy-hint">Scroll to light the diyas</p>
</section>`;
    },

    eventDecor() { return mini; },

    motion(gsap, ST, ctx) {
      // The lamps start dim; scrolling brings them to full flame, the glow climbs the sky and the scene comes forward.
      const tl = gsap.timeline({ scrollTrigger: { trigger: ".dy-opener", start: "top top", end: "+=100%", scrub: 0.3, pin: true, anticipatePin: 1 } });
      tl.to(".dy-hint", { opacity: 0, duration: 0.1 }, 0)
        .fromTo(".dy-photo", { filter: "brightness(.55) saturate(.8)", scale: 1.0 }, { filter: "brightness(1.08) saturate(1.1)", scale: 1.1, duration: 1, ease: "power1.inOut" }, 0)
        .fromTo(".dy-warm", { opacity: 0 }, { opacity: 1, duration: 0.9, ease: "none" }, 0.05)
        .fromTo(".dy-head", { y: 0 }, { y: -14, duration: 1 }, 0);
      ctx.reveal(".theme-diya .ev", (el, i) => ({ y: 36, rx: -20, p: 900, o: "50% 100%", d: 0.8, ease: "out3", stagger: 90 }));
    },
    still() {}
  };
})();
