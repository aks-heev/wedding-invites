/* Phool: soft florals. Kalamkari niche (Met 448147) with Mughal botanical flowers (Met 838376, 838375, 825610) that part as you scroll in. */
(window.THEMES = window.THEMES || {}).phool = {
  label: "Phool",
  fonts: "https://fonts.googleapis.com/css2?family=Italiana&family=Jost:wght@400;500;600&family=Parisienne&family=Tiro+Devanagari+Hindi&display=swap",
  css: "themes/phool/theme.css",
  opener({ cfg, esc, countdownHTML }) {
    const A = "themes/phool/assets/";
    const petals = [8, 22, 37, 52, 66, 80, 91].map((x, i) => `<img class="p-petal" src="${A}petal.webp" alt="" style="left:${x}%;animation-delay:${(i * 1.7) % 9}s;animation-duration:${9 + (i % 3) * 2}s;width:${22 + (i % 3) * 8}px">`).join("");
    return `
<section class="opener p-opener" aria-label="Invitation cover">
  <div class="p-niche" style="background-image:url(${A}niche.webp)"></div>
  <div class="p-center">
    <p class="deva p-inv">${esc(cfg.invocation.line)}</p>
    <p class="p-kicker">Together with their families</p>
    <h1 class="p-names"><span>${esc(cfg.couple.bride)}</span><span class="p-and">and</span><span>${esc(cfg.couple.groom)}</span></h1>
    <p class="p-date">${esc(cfg.dateLabel)}</p>
    <p class="p-city">${esc(cfg.city)}</p>
    ${countdownHTML()}
  </div>
  <img class="p-fl p-fl1" src="${A}flower-pink.webp" alt="">
  <img class="p-fl p-fl2" src="${A}flower-dianthus.webp" alt="">
  <img class="p-fl p-fl3" src="${A}flower-geranium.webp" alt="">
  <img class="p-fl p-fl4" src="${A}flower-pink.webp" alt="">
  <div class="p-petals" aria-hidden="true">${petals}</div>
  <p class="p-hint">Scroll gently</p>
</section>`;
  },
  eventDecor() { return `<img class="p-finial" src="themes/phool/assets/petal.webp" alt="" aria-hidden="true">`; },
  motion(gsap, ST, ctx) {
    gsap.set(".p-fl1", { rotation: -12 }); gsap.set(".p-fl2", { rotation: 10 });
    gsap.set(".p-fl3", { rotation: 158 }); gsap.set(".p-fl4", { rotation: -160, scaleX: -1 });
    const tl = gsap.timeline({ scrollTrigger: { trigger: ".p-opener", start: "top top", end: "+=110%", scrub: 0.3, pin: true, anticipatePin: 1 } });
    tl.to(".p-niche", { scale: 1.18, ease: "none", duration: 1 }, 0)
      .to(".p-fl1", { x: -170, y: 130, scale: 1.9, opacity: 0.35, duration: 1 }, 0)
      .to(".p-fl2", { x: 180, y: 140, scale: 2, opacity: 0.35, duration: 1 }, 0)
      .to(".p-fl3", { x: -170, y: -150, scale: 1.8, opacity: 0.35, duration: 1 }, 0)
      .to(".p-fl4", { x: 170, y: -150, scale: 1.8, opacity: 0.35, duration: 1 }, 0)
      .fromTo(".p-center", { scale: 0.94 }, { scale: 1.04, duration: 1 }, 0)
      .to(".p-hint", { opacity: 0, duration: 0.15 }, 0);
    ctx.reveal(".ev", { rx: 50, p: 900, o: "50% 100%", d: 0.8, ease: "soft", stagger: 110 });
  },
  still() {}
};
