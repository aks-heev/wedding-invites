/* Chikan: muslin white, mint and thread-grey, after Lucknowi chikankari. An oval wreath of vine, leaves and
   five-petal flowers stitches itself in running stitch round the names, and French knots settle at each flower.
   Function cards carry a stitched border and a small buti. All artwork is drawn in SVG and CSS by this file (original). */
(function () {
  const leaf = "M0 0 C5 -7 15 -8 22 0 C15 8 5 7 0 0 M3 0 L19 0";
  const petal = "M0 0 C-7 -6 -7 -17 0 -21 C7 -17 7 -6 0 0";
  const f = (n) => n.toFixed(1);

  // Everything that gets stitched, as one list of <path>s, so the same shapes can drive the reveal mask.
  function motifs() {
    const C = [150, 200], RX = 126, RY = 172; let out = "";
    out += `<path d="M150 ${C[1] + RY} A${RX} ${RY} 0 0 1 150 ${C[1] - RY}"/><path d="M150 ${C[1] + RY} A${RX} ${RY} 0 0 0 150 ${C[1] - RY}"/>`;
    // Leaves along the vine, alternating out and in, skipping the four flower points.
    for (let k = 0; k < 28; k++) {
      const t = (k + 0.5) / 28 * Math.PI * 2; if (k % 7 === 3) continue;
      const x = C[0] + RX * Math.cos(t), y = C[1] + RY * Math.sin(t);
      const tan = Math.atan2(RY * Math.cos(t), -RX * Math.sin(t)) * 180 / Math.PI;
      const rot = tan + (k % 2 ? 40 : -40);
      out += `<path transform="translate(${f(x)} ${f(y)}) rotate(${f(rot)})" d="${leaf}"/>`;
    }
    // Five-petal flowers at top, bottom and both sides.
    [[150, C[1] - RY], [150, C[1] + RY], [C[0] - RX, 200], [C[0] + RX, 200]].forEach(([x, y]) => {
      for (let p = 0; p < 5; p++) out += `<path transform="translate(${f(x)} ${f(y)}) rotate(${p * 72})" d="${petal}"/>`;
    });
    return out;
  }
  function knots() {
    let out = "";
    [[150, 28], [150, 372], [24, 200], [276, 200]].forEach(([x, y]) => {
      out += `<circle cx="${x}" cy="${y}" r="3.4"/>`;
      for (let i = 0; i < 6; i++) { const a = i * 60 * Math.PI / 180; out += `<circle cx="${f(x + 6.5 * Math.cos(a))}" cy="${f(y + 6.5 * Math.sin(a))}" r="1.8"/>`; }
    });
    return out;
  }
  function frame() {
    const m = motifs();
    return `<svg class="ck-frame" viewBox="-8 0 316 400" aria-hidden="true">
      <defs><mask id="ck-mask" maskUnits="userSpaceOnUse" x="-20" y="-20" width="340" height="440"><g class="ck-reveal" fill="none" stroke="#fff" stroke-width="6" stroke-linecap="round">${m}</g></mask></defs>
      <g class="ck-shadow" mask="url(#ck-mask)" fill="none" stroke="#c7d6cc" stroke-width="2" stroke-dasharray="4 3" transform="translate(.8 1.2)">${m}</g>
      <g mask="url(#ck-mask)" fill="none" stroke="#6b8a77" stroke-width="1.6" stroke-dasharray="4 3" stroke-linecap="round">${m}</g>
      <g class="ck-knots" fill="#8aa795">${knots()}</g>
    </svg>`;
  }
  const buti = `<svg class="ck-buti" viewBox="-26 -26 52 52" aria-hidden="true"><g fill="none" stroke="#6b8a77" stroke-width="1.4" stroke-dasharray="3 2.4" stroke-linecap="round">${[0, 1, 2, 3, 4].map((p) => `<path transform="rotate(${p * 72})" d="${petal}"/>`).join("")}</g><circle r="3.2" fill="#8aa795"/></svg>`;

  (window.THEMES = window.THEMES || {}).chikan = {
    label: "Chikan",
    credit: "",
    fonts: "https://fonts.googleapis.com/css2?family=Gilda+Display&family=Alex+Brush&family=Karla:wght@400;500;700&family=Tiro+Devanagari+Hindi&display=swap",
    css: "themes/chikan/theme.css",

    opener({ cfg, esc, countdownHTML }) {
      return `
<section class="opener ck-opener" aria-label="Invitation cover">
  <div class="ck-scallop ck-scallop-t" aria-hidden="true"></div>
  <div class="ck-col">
  <div class="ck-wreath">
    ${frame()}
    <div class="ck-in">
      ${cfg.invocation && cfg.invocation.line ? `<p class="deva ck-inv">${esc(cfg.invocation.line)}</p>` : ""}
      <p class="ck-kicker">Together with their families</p>
      <h1 class="ck-names"><span>${esc(cfg.couple.bride)}</span><em>and</em><span>${esc(cfg.couple.groom)}</span></h1>
      <p class="ck-date">${esc(cfg.dateLabel)}</p>
    </div>
  </div>
  <div class="ck-foot">
    <p class="ck-city">${esc(cfg.city)}</p>
    ${countdownHTML()}
  </div>
  </div>
  <p class="ck-hint">Scroll gently</p>
  <div class="ck-scallop ck-scallop-b" aria-hidden="true"></div>
</section>`;
    },

    eventDecor() { return buti; },

    motion(gsap, ST, ctx) {
      const lines = gsap.utils.toArray(".ck-reveal path");
      lines.forEach((p) => { const L = p.getTotalLength(); gsap.set(p, { strokeDasharray: L + 1, strokeDashoffset: L + 1 }); });
      gsap.set(".ck-knots circle", { scale: 0, transformOrigin: "50% 50%" });
      // The stitching plays on open, vine first, then leaves and flowers, then the knots.
      const intro = gsap.timeline({ delay: 0.3 });
      intro.to(lines.slice(0, 2), { strokeDashoffset: 0, duration: 2.2, ease: "power1.inOut" }, 0)
        .to(lines.slice(2), { strokeDashoffset: 0, duration: 0.5, ease: "none", stagger: 0.035 }, 0.5)
        .to(".ck-knots circle", { scale: 1, duration: 0.3, ease: "back.out(3)", stagger: 0.02 }, 2.1)
        .from(".ck-in > *", { y: 14, opacity: 0, duration: 0.8, stagger: 0.12, ease: "power2.out" }, 0.2);
      const tl = gsap.timeline({ scrollTrigger: { trigger: ".ck-opener", start: "top top", end: "+=90%", scrub: 0.3, pin: true, anticipatePin: 1 } });
      tl.to(".ck-hint", { opacity: 0, duration: 0.1 }, 0)
        .to(".ck-wreath", { scale: 1.08, y: -18, duration: 1 }, 0)
        .to(".ck-scallop-t", { yPercent: -60, duration: 1 }, 0)
        .to(".ck-scallop-b", { yPercent: 60, duration: 1 }, 0)
        .to(".ck-foot", { y: -10, duration: 1 }, 0);
      ctx.reveal(".theme-chikan .ev", (el, i) => ({ y: 30, s: 0.96, d: 0.8, ease: "out3", stagger: 100 }));
    },
    still() {}
  };
})();
