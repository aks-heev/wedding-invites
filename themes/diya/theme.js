/* Diya: midnight indigo, marigold and brass, for evening weddings. Under a night sky, two rising rows of clay
   diyas light up one by one as you scroll, from the centre outwards, and the sky warms with their glow.
   Each function card carries a small lit diya. All artwork is drawn in SVG and CSS by this file (original). */
(function () {
  // One clay lamp: a bowl with a pinched spout, a wick and a flame with its glow.
  const lamp = (x, y, s, i) => `
    <g class="dy-lamp" data-i="${i}" transform="translate(${x} ${y}) scale(${s})">
      <ellipse class="dy-glow" cx="0" cy="-16" rx="34" ry="34" fill="url(#dy-glow)"/>
      <path d="M-24 0 C-22 12 -10 18 0 18 C10 18 22 12 24 0 C26 -2 30 -6 34 -6 C28 -2 26 2 24 2 L-24 2 Z" fill="url(#dy-clay)"/>
      <path d="M-24 0 C-12 -5 12 -5 24 0 C12 4 -12 4 -24 0Z" fill="#5a2410"/>
      <path d="M-18 9 H18" stroke="#e8b15a" stroke-width="1.2" stroke-dasharray="2 3" opacity=".8"/>
      <path d="M2 -2 L5 -7" stroke="#2a1408" stroke-width="1.6" stroke-linecap="round"/>
      <g class="dy-flame"><path d="M5 -6 C-3 -14 1 -24 6 -34 C11 -24 15 -14 5 -6Z" fill="url(#dy-fire)"/><path d="M5 -8 C2 -12 3 -17 5.5 -22 C8 -17 9 -12 5 -8Z" fill="#fff6d8"/></g>
    </g>`;
  function lamps() {
    let out = "", i = 0;
    // Back row (smaller, higher) and front row, each a gentle arc; lit from the middle outwards.
    const rows = [{ n: 7, y: 70, span: 300, s: 0.72, lift: 16 }, { n: 5, y: 120, span: 290, s: 1, lift: 22 }];
    rows.forEach((r) => {
      for (let k = 0; k < r.n; k++) {
        const u = k / (r.n - 1) - 0.5, x = 180 + u * r.span, y = r.y - r.lift * (1 - 4 * u * u);
        out += lamp(x.toFixed(1), y.toFixed(1), r.s, i++);
      }
    });
    return `<svg class="dy-lamps" viewBox="0 0 360 150" aria-hidden="true"><defs>
      <radialGradient id="dy-glow"><stop offset="0" stop-color="#ffcf6b" stop-opacity=".75"/><stop offset=".45" stop-color="#ff9f2e" stop-opacity=".22"/><stop offset="1" stop-color="#ff9f2e" stop-opacity="0"/></radialGradient>
      <linearGradient id="dy-clay" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#c8693a"/><stop offset="1" stop-color="#7a3216"/></linearGradient>
      <linearGradient id="dy-fire" x1="0" y1="1" x2="0" y2="0"><stop offset="0" stop-color="#ff7a1a"/><stop offset=".55" stop-color="#ffb43a"/><stop offset="1" stop-color="#ffe08a"/></linearGradient>
    </defs>${out}</svg>`;
  }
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
  <div class="dy-warm" aria-hidden="true"></div>
  <div class="dy-head">
    <p class="deva dy-sv">शुभ विवाह</p>
    <h1 class="dy-names"><span>${esc(cfg.couple.bride)}</span><em>&amp;</em><span>${esc(cfg.couple.groom)}</span></h1>
    <div class="dy-rule" aria-hidden="true"><i></i><b></b><i></i></div>
    <p class="dy-date">${esc(cfg.dateLabel)}</p>
    <p class="dy-city">${esc(cfg.city)}</p>
    ${countdownHTML()}
  </div>
  <div class="dy-row">${lamps()}</div>
  <p class="dy-hint">Scroll to light the diyas</p>
</section>`;
    },

    eventDecor() { return mini; },

    motion(gsap, ST, ctx) {
      const all = gsap.utils.toArray(".dy-lamp");
      // Light order: middle of the front row first, then outwards, then the back row the same way.
      const order = all.slice().sort((a, b) => {
        const rank = (el) => { const i = +el.dataset.i, back = i < 7, k = back ? i - 3 : i - 9; return (back ? 10 : 0) + Math.abs(k); };
        return rank(a) - rank(b);
      });
      const flames = order.map((l) => l.querySelector(".dy-flame")), glows = order.map((l) => l.querySelector(".dy-glow"));
      gsap.set(flames, { scale: 0, transformOrigin: "50% 100%", transformBox: "fill-box" });
      gsap.set(glows, { opacity: 0, scale: 0.4, transformOrigin: "50% 50%", transformBox: "fill-box" });
      // The first lamp is lit on arrival, so the cover never opens dark.
      gsap.set([flames[0]], { scale: 1 }); gsap.set([glows[0]], { opacity: 1, scale: 1 });
      const tl = gsap.timeline({ scrollTrigger: { trigger: ".dy-opener", start: "top top", end: "+=110%", scrub: 0.3, pin: true, anticipatePin: 1 } });
      tl.to(".dy-hint", { opacity: 0, duration: 0.1 }, 0);
      flames.slice(1).forEach((fl, k) => {
        const at = 0.05 + k * 0.07;
        tl.to(fl, { scale: 1, duration: 0.12, ease: "back.out(3)" }, at).to(glows[k + 1], { opacity: 1, scale: 1, duration: 0.18 }, at);
      });
      tl.to(".dy-warm", { opacity: 1, duration: 0.9, ease: "none" }, 0.05)
        .fromTo(".dy-head", { y: 0 }, { y: -14, duration: 1 }, 0)
        .fromTo(".dy-row", { y: 20, scale: 0.96 }, { y: 0, scale: 1, duration: 1 }, 0);
      ctx.reveal(".theme-diya .ev", (el, i) => ({ y: 36, rx: -20, p: 900, o: "50% 100%", d: 0.8, ease: "out3", stagger: 90 }));
    },
    still() {}
  };
})();
