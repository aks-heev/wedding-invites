/* Utsav: festive rani, marigold, emerald. Mughal tent-lining medallion (Met 455064) tilts up; a deck of canopy-backed cards (Met 457711) flips and fans out. */
(window.THEMES = window.THEMES || {}).utsav = {
  label: "Utsav",
  fonts: "https://fonts.googleapis.com/css2?family=Outfit:wght@400;500;700&family=Yatra+One&family=Yeseva+One&display=swap",
  css: "themes/utsav/theme.css",
  opener({ cfg, esc, countdownHTML }) {
    const A = "themes/utsav/assets/";
    return `
<section class="opener u-opener" aria-label="Invitation cover">
  <div class="u-toran" aria-hidden="true"><div class="u-toran-band" style="background-image:url(${A}boteh-band.webp)"></div></div>
  <div class="u-med-wrap"><img class="u-med" src="${A}medallion.webp" alt=""></div>
  <div class="u-plaque">
    <p class="deva u-sv">शुभ विवाह</p>
    <h1 class="u-names"><span>${esc(cfg.couple.bride)}</span><span class="u-weds">weds</span><span>${esc(cfg.couple.groom)}</span></h1>
  </div>
  <div class="u-foot">
    <p class="u-date">${esc(cfg.dateLabel)}</p>
    <p class="u-city">${esc(cfg.city)}</p>
    ${countdownHTML()}
  </div>
  <p class="u-hint">Scroll for the celebrations</p>
</section>`;
  },
  afterOpener({ cfg, esc }) {
    const A = "themes/utsav/assets/";
    const cards = (cfg.events || []).map((ev, i) => `
      <div class="u-card" data-i="${i}">
        <div class="u-face u-front"><div class="u-band"><b>${esc(ev.day)}</b><span>${esc(ev.dow)}</span></div><div class="u-cbody"><h3>${esc(ev.name)}</h3><p class="deva">${esc(ev.hi)}</p><p class="u-ct">${esc(ev.time)}</p></div></div>
        <div class="u-face u-back" style="background-image:url(${A}canopy.webp)"></div>
      </div>`).join("");
    return `
<section class="u-deck-sec" aria-label="The functions at a glance">
  <div class="u-deck-head"><p class="deva">कार्यक्रम</p><h2>${(cfg.events || []).length} functions,<br>one big celebration</h2></div>
  <div class="u-deck">${cards}</div>
</section>
<div class="u-divider" style="background-image:url(${A}pink-band.webp)" aria-hidden="true"></div>`;
  },
  motion(gsap, ST, ctx) {
    gsap.from(".u-toran", { yPercent: -110, duration: 1.4, ease: "bounce.out", delay: 0.2 });
    const tl = gsap.timeline({ scrollTrigger: { trigger: ".u-opener", start: "top top", end: "+=90%", scrub: 0.3, pin: true, anticipatePin: 1 } });
    tl.fromTo(".u-med-wrap", { rotationX: 58, scale: 0.78, y: 40 }, { rotationX: 0, scale: 1.12, y: 0, duration: 1 }, 0)
      .fromTo(".u-plaque", { scale: 0.9 }, { scale: 1, duration: 1 }, 0)
      .to(".u-hint", { opacity: 0, duration: 0.15 }, 0);
    const cards = gsap.utils.toArray(".u-card"); const n = cards.length, mid = (n - 1) / 2;
    cards.forEach((c, i) => gsap.set(c, { transformPerspective: 900, rotationY: 180, rotation: (i - mid) * 2, y: -i * 3, zIndex: 10 - Math.abs(i - mid) }));
    const dt = gsap.timeline({ scrollTrigger: { trigger: ".u-deck-sec", start: "top top", end: "+=140%", scrub: 0.3, pin: true, anticipatePin: 1 } });
    cards.forEach((c, i) => {
      const k = i - mid;
      dt.to(c, { rotationY: 0, duration: 0.5, ease: "power2.inOut" }, i * 0.12)
        .to(c, { rotation: k * 7, x: k * 36, y: Math.abs(k) * 14, duration: 0.6, ease: "power2.out" }, 0.75 + i * 0.05);
    });
    ctx.reveal(".theme-utsav .ev", (el, i) => ({ x: i % 2 ? 60 : -60, ry: i % 2 ? -22 : 22, p: 900, d: 0.8, ease: "out3" }));
  },
  still() { document.querySelectorAll(".u-card").forEach((c, i, all) => { const k = i - (all.length - 1) / 2; c.style.transform = `translate(${k * 36}px, ${Math.abs(k) * 14}px) rotate(${k * 7}deg)`; }); }
};
