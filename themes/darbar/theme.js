/* Darbar: royal plum and gold. Real 17th-century carved doors (Met 457020) swing open on scroll. */
(window.THEMES = window.THEMES || {}).darbar = {
  label: "Darbar",
  fonts: "https://fonts.googleapis.com/css2?family=Cinzel:wght@500;600&family=Marcellus&family=Pinyon+Script&family=Tiro+Devanagari+Hindi&display=swap",
  css: "themes/darbar/theme.css",
  opener({ cfg, esc, countdownHTML }) {
    const A = "themes/darbar/assets/";
    return `
<section class="opener d-opener" aria-label="Invitation cover">
  <div class="d-bg" style="background-image:url(${A}durbar-lit.webp)"></div>
  <div class="d-dim"></div>
  <div class="d-glow"></div>
  <div class="d-reveal">
    <p class="deva d-inv">${esc(cfg.invocation.line)}</p>
    <p class="d-kicker">The wedding of</p>
    <h1 class="d-names gold"><span>${esc(cfg.couple.bride)}</span><span class="d-amp">&amp;</span><span>${esc(cfg.couple.groom)}</span></h1>
    <div class="d-rule" aria-hidden="true"><i></i><b></b><i></i></div>
    <p class="d-date">${esc(cfg.dateLabel)}</p>
    <p class="d-city">${esc(cfg.city)}</p>
    ${countdownHTML()}
  </div>
  <div class="d-door d-left" aria-hidden="true"><img src="${A}door-left-toned.webp" alt=""><span class="d-plaque">${esc(cfg.couple.bride[0])}</span><i class="d-shade"></i></div>
  <div class="d-door d-right" aria-hidden="true"><img src="${A}door-right-toned.webp" alt=""><span class="d-plaque">${esc(cfg.couple.groom[0])}</span><i class="d-shade"></i></div>
  <p class="d-hint">Scroll to open the doors</p>
</section>
<section class="sec center d-mantra">
  <p class="deva" style="white-space:pre-line">${esc(cfg.invocation.mantra)}</p>
</section>`;
  },
  eventDecor(ev, { esc }) {
    return `<div class="d-day" aria-hidden="true"><b class="gold">${esc(ev.day)}</b><span>${esc(ev.dow)}</span></div>`;
  },
  motion(gsap, ST, ctx) {
    const tl = gsap.timeline({ scrollTrigger: { trigger: ".d-opener", start: "top top", end: "+=130%", scrub: 0.3, pin: true, anticipatePin: 1 } });
    tl.to(".d-left", { rotationY: -112, ease: "power2.inOut", duration: 1 }, 0)
      .to(".d-right", { rotationY: 112, ease: "power2.inOut", duration: 1 }, 0)
      .to(".d-shade", { opacity: 0.85, duration: 1 }, 0)
      .fromTo(".d-glow", { opacity: 0, scale: 0.6 }, { opacity: 1, scale: 1.25, duration: 1 }, 0.1)
      .fromTo(".d-bg", { scale: 1.25 }, { scale: 1, duration: 1 }, 0)
      .fromTo(".d-dim", { opacity: 0.6 }, { opacity: 0, duration: 1 }, 0)
      .fromTo(".d-reveal", { opacity: 0, y: 40, scale: 0.92 }, { opacity: 1, y: 0, scale: 1, duration: 0.7 }, 0.35)
      .to(".d-hint", { opacity: 0, duration: 0.15 }, 0);
    ctx.reveal(".ev", { rx: -45, y: 40, p: 900, d: 0.8, ease: "out3", stagger: 100 });
  },
  still() { document.querySelectorAll(".d-door,.d-hint").forEach((el) => (el.style.display = "none")); }
};
