/* Jharokha: cream, navy and gold. You scroll through a real 16th-century carved sandstone jali (Met 453344)
   to reach a cream arch with the names; Shah Jahan Album flower borders (Met 451265) frame the page; each
   function card carries a museum object: a dholak (Met 500711), the Golden Temple in 1858 (Met 287671), a glass (Met 9921). */
(function () {
  const A = "themes/jharokha/assets/";
  const PA = {
    "roka": "ਰੋਕਾ", "chunni": "ਚੁੰਨੀ", "shagun": "ਸ਼ਗਨ", "engagement": "ਮੰਗਣੀ", "akhand path": "ਅਖੰਡ ਪਾਠ", "path": "ਪਾਠ", "kirtan": "ਕੀਰਤਨ", "ardaas": "ਅਰਦਾਸ",
    "mehndi": "ਮਹਿੰਦੀ", "mehendi": "ਮਹਿੰਦੀ", "maiyan": "ਮਾਈਆਂ", "vatna": "ਵਟਣਾ", "haldi": "ਹਲਦੀ", "jaago": "ਜਾਗੋ", "jaggo": "ਜਾਗੋ",
    "chooda": "ਚੂੜਾ", "chooda & maiyan": "ਚੂੜਾ ਤੇ ਮਾਈਆਂ", "sangeet": "ਸੰਗੀਤ", "cocktail": "ਕਾਕਟੇਲ", "cocktail party": "ਕਾਕਟੇਲ ਪਾਰਟੀ",
    "baraat": "ਬਰਾਤ", "milni": "ਮਿਲਣੀ", "anand karaj": "ਅਨੰਦ ਕਾਰਜ", "laavan": "ਲਾਵਾਂ", "pheras": "ਫੇਰੇ", "doli": "ਡੋਲੀ", "vidaai": "ਵਿਦਾਈ",
    "reception": "ਰਿਸੈਪਸ਼ਨ", "langar": "ਲੰਗਰ"
  };
  // Which museum object sits on each function card.
  const objectFor = (name) => {
    const n = String(name || "").toLowerCase();
    if (/anand|laav|ardaas|path|kirtan|gurdwara|pheras|wedding|shaadi/.test(n)) return ["temple", "The Golden Temple, Amritsar, photographed 1858"];
    if (/jaag|jagg|sangeet|dhol|maiyan|mehndi|mehendi|haldi|vatna|chooda/.test(n)) return ["dhol", "A 19th-century dholak"];
    if (/cocktail|party|reception|dinner|after/.test(n)) return ["glass", "A 19th-century wine glass"];
    return ["flowers", "Flowers from a Shah Jahan Album border"];
  };

  (window.THEMES = window.THEMES || {}).jharokha = {
    label: "Jharokha",
    groomFirst: true,   // "Yash weds Sohini", as Punjabi cards usually read
    fonts: "https://fonts.googleapis.com/css2?family=Cormorant+Garamond:wght@500;600;700&family=Great+Vibes&family=Mukta+Mahee:wght@500;700&display=swap",
    css: "themes/jharokha/theme.css",
    labels: { events: "ਸਮਾਗਮ", story: "ਸਾਡੀ ਕਹਾਣੀ", venue: "ਵਿਆਹ ਸਥਾਨ", rsvp: "ਕਿਰਪਾ ਕਰਕੇ ਜਵਾਬ ਦਿਓ", footer: "ਤੁਹਾਡੀ ਉਡੀਕ ਰਹੇਗੀ" },
    localName(ev) { return PA[String(ev.name || "").trim().toLowerCase()] || ""; },

    opener({ cfg, esc, countdownHTML }) {
      return `
<section class="opener j-opener" aria-label="Invitation cover" style="background-image:url(${A}navy.webp)">
  <div class="j-flora j-flora-l" style="background-image:url(${A}florals.webp)" aria-hidden="true"></div>
  <div class="j-flora j-flora-r" style="background-image:url(${A}florals.webp)" aria-hidden="true"></div>
  <div class="j-arch">
    ${cfg.invocation && cfg.invocation.line ? `<p class="j-inv">${esc(cfg.invocation.line)}</p>` : ""}
    <h1 class="j-names"><span>${esc(cfg.couple.groom)}</span><em>weds</em><span>${esc(cfg.couple.bride)}</span></h1>
    ${cfg.tagline ? `<p class="j-tag">${esc(cfg.tagline)}</p>` : ""}
    <div class="j-rule" aria-hidden="true"><i></i><b></b><i></i></div>
    <p class="j-date">${esc(cfg.dateLabel)}</p>
    <p class="j-city">${esc(cfg.city)}</p>
    ${countdownHTML()}
  </div>
  <img class="j-jali" src="${A}jali.webp" alt="" aria-hidden="true">
  <p class="j-hint">Scroll to step through the jali</p>
</section>`;
    },

    eventDecor(ev) {
      const [k, alt] = objectFor(ev.name);
      return `<div class="j-medal"><img src="${A}${k}.webp" alt="${alt}" loading="lazy"></div>`;
    },

    motion(gsap, ST, ctx) {
      // Step through the carved window: the jali swells past the camera and the arch comes forward.
      const tl = gsap.timeline({ scrollTrigger: { trigger: ".j-opener", start: "top top", end: "+=110%", scrub: 0.3, pin: true, anticipatePin: 1 } });
      tl.to(".j-hint", { opacity: 0, duration: 0.1 }, 0)
        .to(".j-jali", { scale: 3.4, ease: "power2.in", duration: 1 }, 0)
        .to(".j-jali", { opacity: 0, duration: 0.3 }, 0.62)
        .fromTo(".j-arch", { scale: 0.9, y: 30 }, { scale: 1, y: 0, duration: 1 }, 0)
        .fromTo(".j-flora-l", { xPercent: -70 }, { xPercent: 0, duration: 1 }, 0)
        .fromTo(".j-flora-r", { xPercent: 70 }, { xPercent: 0, duration: 1 }, 0);
      // Cards swing open on a side hinge, like windows along a haveli wall.
      ctx.reveal(".theme-jharokha .ev", { ry: -50, p: 1000, o: "0% 50%", d: 0.75, stagger: 100 });
    },

    still() { document.querySelectorAll(".j-jali,.j-hint").forEach((el) => (el.style.display = "none")); }
  };
})();
