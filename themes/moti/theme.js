/* Moti: pearl ivory, blush and burgundy. A single lustrous pearl holds the couple's initials; as you scroll,
   a mala of pearls threads itself round it, bead by bead, and a drop pearl settles at the foot of the strand.
   Function cards hang from a short pearl string. All artwork is drawn in SVG and CSS by this file (original). */
(function () {
  const initial = (s) => (String(s || "").trim().match(/[A-Za-zÀ-ɏ]/) || [String(s || "").trim().charAt(0) || ""])[0].toUpperCase();

  // A ring of pearls round the centre pearl, opening at the bottom for the drop.
  function mala() {
    const C = 160, R = 132, n = 34; let beads = "";
    for (let i = 0; i < n; i++) {
      const deg = 90 + 14 + i * ((360 - 28) / (n - 1)), a = deg * Math.PI / 180;
      const x = C + R * Math.cos(a), y = C + R * Math.sin(a), r = i % 5 === 2 ? 7.2 : 5.6;
      beads += `<circle class="mo-bead" cx="${x.toFixed(1)}" cy="${y.toFixed(1)}" r="${r}" fill="url(#mo-pearl)"/>`;
    }
    return `<svg class="mo-mala" viewBox="0 0 320 360" aria-hidden="true">
      <defs>
        <radialGradient id="mo-pearl" cx="35%" cy="30%" r="75%"><stop offset="0" stop-color="#fff"/><stop offset=".35" stop-color="#f6ece6"/><stop offset=".75" stop-color="#dcc6c0"/><stop offset="1" stop-color="#b79c98"/></radialGradient>
        <radialGradient id="mo-drop" cx="38%" cy="32%" r="80%"><stop offset="0" stop-color="#fff"/><stop offset=".4" stop-color="#f3e4e0"/><stop offset="1" stop-color="#c2a1a0"/></radialGradient>
      </defs>
      <circle class="mo-thread" cx="${C}" cy="${C}" r="${R}" fill="none" stroke="#c9a96e" stroke-width=".8" pathLength="1"/>
      ${beads}
      <g class="mo-drop-g">
        <path d="M160 292 v10" stroke="#c9a96e" stroke-width="1.2"/>
        <circle cx="160" cy="300" r="4" fill="#c9a96e"/>
        <path class="mo-drop" d="M160 304 C172 318 176 330 176 338 A16 16 0 0 1 144 338 C144 330 148 318 160 304Z" fill="url(#mo-drop)"/>
      </g>
    </svg>`;
  }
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
  <div class="mo-sheen" aria-hidden="true"></div>
  <div class="mo-col">
  <div class="mo-stage">
    ${mala()}
    <div class="mo-pearl" aria-hidden="true"><span>${esc(initial(b))}</span><i></i><span>${esc(initial(g))}</span></div>
  </div>
  <div class="mo-text">
    ${cfg.invocation && cfg.invocation.line ? `<p class="deva mo-inv">${esc(cfg.invocation.line)}</p>` : ""}
    <h1 class="mo-names"><span>${esc(b)}</span><em>&amp;</em><span>${esc(g)}</span></h1>
    <p class="mo-date">${esc(cfg.dateLabel)}</p>
    <p class="mo-city">${esc(cfg.city)}</p>
    ${countdownHTML()}
  </div>
  </div>
  <p class="mo-hint">Scroll to thread the pearls</p>
</section>`;
    },

    eventDecor() { return strand; },

    motion(gsap, ST, ctx) {
      const beads = gsap.utils.toArray(".mo-bead");
      gsap.set(beads, { scale: 0.35, opacity: 0.5, transformOrigin: "50% 50%" });
      gsap.set(".mo-drop-g", { y: -24, opacity: 0 });
      gsap.set(".mo-thread", { strokeDasharray: 1, strokeDashoffset: 1 });
      const tl = gsap.timeline({ scrollTrigger: { trigger: ".mo-opener", start: "top top", end: "+=110%", scrub: 0.3, pin: true, anticipatePin: 1 } });
      tl.to(".mo-hint", { opacity: 0, duration: 0.1 }, 0)
        .to(".mo-thread", { strokeDashoffset: 0, duration: 0.7, ease: "none" }, 0)
        .to(beads, { scale: 1, opacity: 1, duration: 0.18, ease: "back.out(2.5)", stagger: { each: 0.7 / beads.length, from: "end" } }, 0.04)
        .to(".mo-drop-g", { y: 0, opacity: 1, duration: 0.25, ease: "bounce.out" }, 0.72)
        .fromTo(".mo-pearl", { scale: 0.86 }, { scale: 1, duration: 1 }, 0)
        .to(".mo-sheen", { rotation: 120, duration: 1, ease: "none" }, 0)
        .fromTo(".mo-text", { y: 26 }, { y: 0, duration: 1 }, 0);
      ctx.reveal(".theme-moti .ev", (el, i) => ({ y: 40, rx: 24, p: 900, o: "50% 0%", d: 0.8, ease: "out3", stagger: 90 }));
    },
    still() {}
  };
})();
