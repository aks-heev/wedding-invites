/* Chikan: muslin white, mint and thread-grey, after Lucknowi chikankari. The cover is white muslin with a raised
   chikankari wreath (assets/muslin.webp, an original image generated for this project); the names sit inside the
   wreath, and on scroll the cloth drifts closer under moving light. Function cards carry a stitched border and a
   small buti drawn in SVG. */
(function () {
  const petal = "M0 0 C-7 -6 -7 -17 0 -21 C7 -17 7 -6 0 0";
  const f = (n) => n.toFixed(1);

  const buti = `<svg class="ck-buti" viewBox="-26 -26 52 52" aria-hidden="true"><g fill="none" stroke="#6b8a77" stroke-width="1.4" stroke-dasharray="3 2.4" stroke-linecap="round">${[0, 1, 2, 3, 4].map((p) => `<path transform="rotate(${p * 72})" d="${petal}"/>`).join("")}</g><circle r="3.2" fill="#8aa795"/></svg>`;

  (window.THEMES = window.THEMES || {}).chikan = {
    label: "Chikan",
    credit: "",
    fonts: "https://fonts.googleapis.com/css2?family=Gilda+Display&family=Alex+Brush&family=Karla:wght@400;500;700&family=Tiro+Devanagari+Hindi&display=swap",
    css: "themes/chikan/theme.css",

    opener({ cfg, esc, countdownHTML }) {
      return `
<section class="opener ck-opener" aria-label="Invitation cover">
  <div class="ck-bg" style="background-image:url(themes/chikan/assets/muslin.webp)" aria-hidden="true"></div>
  <div class="ck-light" aria-hidden="true"></div>
  <div class="ck-in">
    ${cfg.invocation && cfg.invocation.line ? `<p class="deva ck-inv">${esc(cfg.invocation.line)}</p>` : ""}
    <p class="ck-kicker">Together with their families</p>
    <h1 class="ck-names"><span>${esc(cfg.couple.bride)}</span><em>and</em><span>${esc(cfg.couple.groom)}</span></h1>
    <p class="ck-date">${esc(cfg.dateLabel)}</p>
    <p class="ck-city">${esc(cfg.city)}</p>
    ${countdownHTML()}
  </div>
  <p class="ck-hint">Scroll gently</p>
</section>`;
    },

    eventDecor() { return buti; },

    motion(gsap, ST, ctx) {
      // On open the words settle onto the cloth; on scroll the muslin drifts closer, as if lifted, and morning light moves across it.
      gsap.from(".ck-in > *", { y: 14, opacity: 0, duration: 0.9, stagger: 0.12, ease: "power2.out", delay: 0.2 });
      const tl = gsap.timeline({ scrollTrigger: { trigger: ".ck-opener", start: "top top", end: "+=90%", scrub: 0.3, pin: true, anticipatePin: 1 } });
      tl.to(".ck-hint", { opacity: 0, duration: 0.1 }, 0)
        .fromTo(".ck-bg", { scale: 1.02, rotation: -1.5 }, { scale: 1.14, rotation: 0, duration: 1, ease: "none" }, 0)
        .fromTo(".ck-light", { opacity: 0.2, xPercent: -30 }, { opacity: 0.7, xPercent: 30, duration: 1, ease: "none" }, 0)
        .fromTo(".ck-in", { xPercent: -50, yPercent: -50, y: 0 }, { xPercent: -50, yPercent: -50, y: -12, duration: 1 }, 0);
      ctx.reveal(".theme-chikan .ev", (el, i) => ({ y: 30, s: 0.96, d: 0.8, ease: "out3", stagger: 100 }));
    },
    still() {}
  };
})();
