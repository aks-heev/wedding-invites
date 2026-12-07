/* Charbagh: pistachio, rose and ivory. A four-part Mughal garden seen from above, inside a sandstone wall: as you
   scroll it tilts flat beneath you, the water channels fill outward from the central pool, and cypresses and rose
   beds rise in each quarter. Cards have cut corners like garden plots. All artwork is drawn in SVG and CSS by this file (original). */
(function () {
  const f = (n) => n.toFixed(1);
  const initial = (s) => (String(s || "").trim().match(/[A-Za-zÀ-ɏ]/) || [String(s || "").trim().charAt(0) || ""])[0].toUpperCase();

  function garden(b, g, esc) {
    const Q = [[30, 30], [190, 30], [30, 190], [190, 190]], S = 120;
    let plots = "", trees = "", roses = "";
    Q.forEach(([x, y], q) => {
      plots += `<g class="cb-plot"><rect x="${x}" y="${y}" width="${S}" height="${S}" rx="3" fill="url(#cb-lawn)" stroke="#86a66a" stroke-width="1.5"/>
        <path d="M${x + 14} ${y + S / 2} H${x + S - 14} M${x + S / 2} ${y + 14} V${y + S - 14}" stroke="#eae2cc" stroke-width="5" stroke-linecap="round"/></g>`;
      // A cypress at each outer corner of the plot, and a small tree in each sub-bed.
      [[x + 10, y + 10], [x + S - 10, y + 10], [x + 10, y + S - 10], [x + S - 10, y + S - 10]].forEach(([cx, cy]) =>
        trees += `<g class="cb-tree"><circle cx="${cx}" cy="${cy}" r="8.5" fill="#3e6a45"/><circle cx="${f(cx - 2)}" cy="${f(cy - 2)}" r="4.5" fill="#5d8c5c"/></g>`);
      [[0.27, 0.27], [0.73, 0.27], [0.27, 0.73], [0.73, 0.73]].forEach(([u, v], k) => {
        const cx = x + u * S, cy = y + v * S;
        trees += `<g class="cb-tree"><circle cx="${f(cx)}" cy="${f(cy)}" r="11" fill="#6e9a5e"/><circle cx="${f(cx - 3)}" cy="${f(cy - 3)}" r="5.5" fill="#8fb878"/></g>`;
        for (let r = 0; r < 6; r++) { const a = (r * 60 + q * 15 + k * 30) * Math.PI / 180; roses += `<circle class="cb-rose" cx="${f(cx + 17 * Math.cos(a))}" cy="${f(cy + 17 * Math.sin(a))}" r="2.6" fill="${r % 2 ? "#e39aa9" : "#c4566e"}"/>`; }
      });
    });
    // Octagonal pool at the centre.
    let oct = ""; for (let i = 0; i < 8; i++) { const a = (i * 45 + 22.5) * Math.PI / 180; oct += `${i ? "L" : "M"}${f(170 + 30 * Math.cos(a))} ${f(170 + 30 * Math.sin(a))}`; }
    return `<svg class="cb-garden" viewBox="0 0 340 340" aria-hidden="true">
      <defs>
        <linearGradient id="cb-lawn" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#c3d8a3"/><stop offset="1" stop-color="#a9c48a"/></linearGradient>
        <linearGradient id="cb-water" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#9fd0dc"/><stop offset="1" stop-color="#6fa9bb"/></linearGradient>
        <pattern id="cb-stone" width="12" height="6" patternUnits="userSpaceOnUse"><rect width="12" height="6" fill="#d39a78"/><path d="M0 6 H12 M6 0 V3 M0 3 H12 M0 0 V3" stroke="#b97d5d" stroke-width=".8"/></pattern>
      </defs>
      <rect x="6" y="6" width="328" height="328" rx="6" fill="#f3ecd9"/>
      <rect x="6" y="6" width="328" height="328" rx="6" fill="none" stroke="url(#cb-stone)" stroke-width="10"/>
      ${plots}
      <g class="cb-ch-bed" stroke="#d8cdb0" stroke-width="14" stroke-linecap="square"><path d="M170 30V310M30 170H310"/></g>
      <g class="cb-water" stroke="url(#cb-water)" stroke-width="9" fill="none"><path pathLength="1" d="M170 140V30"/><path pathLength="1" d="M170 200V310"/><path pathLength="1" d="M140 170H30"/><path pathLength="1" d="M200 170H310"/></g>
      ${trees}${roses}
      <path d="${oct}Z" fill="#e8dcc0" stroke="#c98a6b" stroke-width="3" transform="translate(170 170) scale(1.25) translate(-170 -170)"/>
      <path class="cb-pool" d="${oct}Z" fill="url(#cb-water)"/>
      <g class="cb-jets" fill="#fff">${[0, 1, 2, 3].map((i) => { const a = i * 90 * Math.PI / 180; return `<circle cx="${f(170 + 48 * Math.cos(a))}" cy="${f(170 + 48 * Math.sin(a))}" r="2.4"/>`; }).join("")}</g>
      <text class="cb-mono" x="170" y="178" text-anchor="middle">${esc(initial(b))}·${esc(initial(g))}</text>
      ${[[6, 6], [334, 6], [6, 334], [334, 334]].map(([x, y]) => `<g><circle cx="${x}" cy="${y}" r="13" fill="#d39a78" stroke="#b97d5d" stroke-width="2"/><circle cx="${x}" cy="${y}" r="6" fill="#f3ecd9"/></g>`).join("")}
    </svg>`;
  }
  const quatrefoil = `<svg class="cb-qf" viewBox="-20 -20 40 40" aria-hidden="true"><g fill="#c4566e">${[0, 90, 180, 270].map((r) => `<circle transform="rotate(${r})" cx="0" cy="-8" r="7"/>`).join("")}</g><circle r="6" fill="#f3ecd9"/><circle r="3" fill="#86a66a"/></svg>`;

  (window.THEMES = window.THEMES || {}).charbagh = {
    label: "Charbagh",
    credit: "",
    fonts: "https://fonts.googleapis.com/css2?family=Cormorant+Garamond:ital,wght@0,500;0,600;1,500&family=Italianno&family=Figtree:wght@400;500;700&family=Tiro+Devanagari+Hindi&display=swap",
    css: "themes/charbagh/theme.css",

    opener({ cfg, esc, countdownHTML }) {
      return `
<section class="opener cb-opener" aria-label="Invitation cover">
  <div class="cb-stage">${garden(cfg.couple.bride, cfg.couple.groom, esc)}</div>
  <div class="cb-text">
    <p class="cb-kicker">Together with their families</p>
    <h1 class="cb-names"><span>${esc(cfg.couple.bride)}</span><em>&amp;</em><span>${esc(cfg.couple.groom)}</span></h1>
    <p class="cb-date">${esc(cfg.dateLabel)} · ${esc(cfg.city)}</p>
    ${countdownHTML()}
  </div>
  <p class="cb-hint">Scroll into the garden</p>
</section>`;
    },

    eventDecor() { return quatrefoil; },

    motion(gsap, ST, ctx) {
      gsap.set(".cb-water path", { strokeDasharray: 1, strokeDashoffset: 1 });
      gsap.set(".cb-tree", { scale: 0, transformOrigin: "50% 50%", transformBox: "fill-box" });
      gsap.set(".cb-rose", { scale: 0, transformOrigin: "50% 50%", transformBox: "fill-box" });
      gsap.set(".cb-pool", { scale: 0.2, transformOrigin: "50% 50%", transformBox: "fill-box" });
      const tl = gsap.timeline({ scrollTrigger: { trigger: ".cb-opener", start: "top top", end: "+=110%", scrub: 0.3, pin: true, anticipatePin: 1 } });
      tl.to(".cb-hint", { opacity: 0, duration: 0.1 }, 0)
        .fromTo(".cb-stage", { rotationX: 52, scale: 0.86, y: 30 }, { rotationX: 0, scale: 1, y: 0, duration: 0.55, ease: "power2.out" }, 0)
        .to(".cb-pool", { scale: 1, duration: 0.2, ease: "back.out(2)" }, 0.2)
        .to(".cb-water path", { strokeDashoffset: 0, duration: 0.4, ease: "power1.out" }, 0.32)
        .to(".cb-tree", { scale: 1, duration: 0.14, ease: "back.out(3)", stagger: { each: 0.008, from: "center" } }, 0.45)
        .to(".cb-rose", { scale: 1, duration: 0.1, stagger: 0.002 }, 0.6)
        .fromTo(".cb-text", { y: 24 }, { y: 0, duration: 1 }, 0);
      ctx.reveal(".theme-charbagh .ev", (el, i) => ({ x: i % 2 ? 40 : -40, s: 0.96, d: 0.8, ease: "out3", stagger: 90 }));
    },
    still() {}
  };
})();
