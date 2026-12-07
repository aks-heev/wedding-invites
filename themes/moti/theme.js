/* Moti: pearl ivory, blush and burgundy. The cover is an ivory silk panel embroidered with mother-of-pearl lotuses
   and a pearl strand (assets/silk.webp, an original image generated for this project), with the names inside its
   beaded circle. As you scroll the panel settles flat and light passes across the pearl. Function cards sit on the
   same silk and hang from a short pearl string (drawn in SVG). */
(function () {
  const A = "themes/moti/assets/";

  const strand = `<svg class="mo-strand" viewBox="0 0 120 22" aria-hidden="true">${[0, 1, 2, 3, 4].map((i) => `<circle cx="${20 + i * 20}" cy="${6 + (2 - Math.abs(i - 2)) * 2.5}" r="${i === 2 ? 7 : 5.2}" fill="url(#mo-pearl-s)"/>`).join("")}<defs><radialGradient id="mo-pearl-s" cx="35%" cy="30%" r="75%"><stop offset="0" stop-color="#fff"/><stop offset=".4" stop-color="#f4e9e4"/><stop offset="1" stop-color="#bfa3a0"/></radialGradient></defs></svg>`;

  (window.THEMES = window.THEMES || {}).moti = {
    label: "Moti",
    credit: "",
    fonts: "https://fonts.googleapis.com/css2?family=Playfair+Display:ital,wght@0,400;0,500;1,400&family=Pinyon+Script&family=Mulish:wght@400;600;700&family=Tiro+Devanagari+Hindi&display=swap",
    css: "themes/moti/theme.css",

    opener({ cfg, esc, countdownHTML }) {
      const b = cfg.couple.bride, g = cfg.couple.groom;
      return `
<section class="opener mo-opener" aria-label="Invitation cover">
  <div class="mo-bg" style="background-image:url(${A}silk.webp)" aria-hidden="true"></div>
  <div class="mo-light" aria-hidden="true"></div>
  <div class="mo-ring">
    ${cfg.invocation && cfg.invocation.line ? `<p class="deva mo-inv">${esc(cfg.invocation.line)}</p>` : ""}
    <p class="mo-kicker">Together with their families</p>
    <h1 class="mo-names"><span>${esc(b)}</span><em>&amp;</em><span>${esc(g)}</span></h1>
    <p class="mo-date">${esc(cfg.dateLabel)}</p>
    <p class="mo-city">${esc(cfg.city)}</p>
  </div>
  <div class="mo-foot">${countdownHTML()}</div>
  <p class="mo-hint">Scroll gently</p>
</section>`;
    },

    eventDecor() { return strand; },

    motion(gsap, ST, ctx) {
      // The embroidered silk starts tilted and close, as if the card is being lifted to the eye, and settles flat;
      // a band of light passes across the mother-of-pearl as it does.
      const tl = gsap.timeline({ scrollTrigger: { trigger: ".mo-opener", start: "top top", end: "+=100%", scrub: 0.3, pin: true, anticipatePin: 1 } });
      tl.to(".mo-hint", { opacity: 0, duration: 0.1 }, 0)
        .fromTo(".mo-bg", { rotationX: 14, scale: 1.16, y: 30 }, { rotationX: 0, scale: 1.02, y: 0, duration: 1, ease: "power2.out" }, 0)
        .fromTo(".mo-light", { xPercent: -120 }, { xPercent: 120, duration: 1, ease: "none" }, 0)
        .fromTo(".mo-ring", { xPercent: -50, yPercent: -50, scale: 0.94 }, { xPercent: -50, yPercent: -50, scale: 1, duration: 1 }, 0)
        .fromTo(".mo-foot", { y: 30, opacity: 0.6 }, { y: 0, opacity: 1, duration: 0.6 }, 0);
      ctx.reveal(".theme-moti .ev", (el, i) => ({ y: 40, rx: 24, p: 900, o: "50% 0%", d: 0.8, ease: "out3", stagger: 90 }));
    },
    still() {}
  };
})();
