/* Boho: earthy Indian palampore (tree of life) and Japanese autumn-grass art, public-domain from The Met. Opens with a wax-sealed envelope the guest taps. */
(window.THEMES = window.THEMES || {}).boho = {
  label: "Boho", gate: false,
  fonts: "https://fonts.googleapis.com/css2?family=Cormorant+Garamond:ital,wght@0,500;0,600;1,500&family=Jost:wght@400;500;600&family=Tiro+Devanagari+Hindi&display=swap",
  css: "themes/boho/theme.css",
  opener({ cfg, esc, countdownHTML }) {
    const A = "themes/boho/assets/";
    const ini = `${esc(cfg.couple.bride[0])}<i>&amp;</i>${esc(cfg.couple.groom[0])}`;
    return `
<div class="b-env-wrap" aria-hidden="false">
  <div class="b-env-inner">
    <p class="b-env-kicker">You are invited</p>
    <p class="b-env-to">to the wedding of<br><b>${esc(cfg.couple.bride)} &amp; ${esc(cfg.couple.groom)}</b></p>
    <div class="b-env">
      <div class="b-env-back"></div>
      <div class="b-card"><p class="deva">${esc(cfg.invocation.line)}</p><p class="b-card-names">${esc(cfg.couple.bride)}<br><span>&amp;</span><br>${esc(cfg.couple.groom)}</p></div>
      <div class="b-env-front"></div>
      <div class="b-env-flap"></div>
      <button class="b-seal" type="button" aria-label="Open the invitation"><img src="${A}seal.webp" alt=""><span>${ini}</span></button>
    </div>
    <p class="b-env-hint">Tap the seal to open</p>
  </div>
</div>
<section class="opener b-opener" aria-label="Invitation cover">
  <div class="b-photo" style="background-image:url(${A}tree.webp)"></div>
  <div class="b-shade"></div>
  <div class="b-hero">
    <p class="deva b-inv">${esc(cfg.invocation.line)}</p>
    <p class="b-kicker">Together with their families</p>
    <h1 class="b-names"><span>${esc(cfg.couple.bride)}</span><span class="b-amp">&amp;</span><span>${esc(cfg.couple.groom)}</span></h1>
    <p class="b-date">${esc(cfg.dateLabel)}</p>
    <p class="b-city">${esc(cfg.city)}</p>
    ${countdownHTML()}
  </div>
</section>
<section class="sec center b-mantra">
  <img class="b-mantra-photo" src="${A}grasses.webp" alt="" loading="lazy">
  <p class="deva" style="white-space:pre-line">${esc(cfg.invocation.mantra)}</p>
</section>`;
  },
  eventDecor(ev, { esc }) {
    return `<div class="b-day" aria-hidden="true"><b>${esc(ev.day)}</b><span>${esc(ev.dow)}</span></div>`;
  },
  motion(gsap, ST, ctx) {
    const wrap = document.querySelector(".b-env-wrap");
    const seal = document.querySelector(".b-seal");
    document.documentElement.classList.add("b-locked");
    gsap.from(".b-env", { y: 60, rotationX: 18, opacity: 0, duration: 1.1, ease: "power3.out", delay: 0.2 });
    gsap.to(".b-seal", { scale: 1.06, duration: 0.9, repeat: -1, yoyo: true, ease: "sine.inOut", delay: 1.4 });
    let opened = false;
    const open = () => {
      if (opened) return; opened = true;
      gsap.killTweensOf(".b-seal");
      gsap.timeline({ onComplete: () => { wrap.remove(); document.documentElement.classList.remove("b-locked"); ST.refresh(); } })
        .to(".b-seal", { scale: 1.25, rotation: -12, opacity: 0, duration: 0.45, ease: "back.in(2)" })
        .to(".b-env-hint, .b-env-kicker, .b-env-to", { opacity: 0, duration: 0.3 }, 0)
        .to(".b-env-flap", { rotationX: 180, duration: 0.7, ease: "power2.inOut" }, 0.3)
        .set(".b-env-flap", { zIndex: 0 }, 0.65)
        .to(".b-card", { yPercent: -72, duration: 0.8, ease: "power3.out" }, 0.85)
        .to(".b-env", { y: 140, duration: 0.8, ease: "power2.in" }, 1.5)
        .to(".b-card", { scale: 3.2, opacity: 0, duration: 0.8, ease: "power2.in" }, 1.55)
        .to(wrap, { opacity: 0, duration: 0.6 }, 1.9)
        .fromTo(".b-photo", { scale: 1.35 }, { scale: 1.08, duration: 1.6, ease: "power2.out" }, 1.9)
        .from(".b-hero > *", { y: 30, opacity: 0, stagger: 0.08, duration: 0.8, ease: "power3.out" }, 2.1);
    };
    seal.addEventListener("click", open);
    wrap.addEventListener("wheel", open, { passive: true });
    wrap.addEventListener("touchmove", open, { passive: true });
    gsap.to(".b-photo", { yPercent: 18, ease: "none", scrollTrigger: { trigger: ".b-opener", start: "top top", end: "bottom top", scrub: true } });
    // Mantra photo reveal is a CSS scroll-driven animation where supported (runs in step with the scroll); GSAP otherwise.
    if (!(window.CSS && CSS.supports("animation-timeline: view()"))) gsap.fromTo(".b-mantra-photo", { clipPath: "inset(18% 18% 18% 18% round 200px)" }, { clipPath: "inset(0% 0% 0% 0% round 200px 200px 14px 14px)", ease: "none", scrollTrigger: { trigger: ".b-mantra", start: "top 85%", end: "top 25%", scrub: true } });
    ctx.reveal(".theme-boho .ev", (el, i) => ({ y: 60, r: i % 2 ? 3 : -3, rx: 25, p: 900, o: "50% 100%", d: 0.8 }));
  },
  still() { const w = document.querySelector(".b-env-wrap"); if (w) w.remove(); }
};
