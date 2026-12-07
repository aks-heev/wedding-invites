// Builds one page per invite: invites/<slug>.js  ->  <slug>/index.html
// Usage: node scripts/build.mjs            (all invites)
//        node scripts/build.mjs <slug>     (one invite)
// Files starting with "_" (like _sample.js) are shared data, not pages.
import fs from "node:fs";
import path from "node:path";
import vm from "node:vm";

const ROOT = path.resolve(path.dirname(new URL(import.meta.url).pathname.replace(/^\/([A-Za-z]:)/, "$1")), "..");
const SITE = (process.env.SITE_URL || "https://invites.picnicstories.com").replace(/\/$/, "");
const THEMES = ["darbar", "phool", "utsav", "boho", "punjabi", "jharokha", "moti", "chikan", "diya", "charbagh"];
const SAMPLE_SLUGS = new Set(THEMES); // the three public sample pages

const esc = (s) => String(s ?? "").replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));

function loadConfig(slug) {
  const win = {};
  const ctx = vm.createContext({ window: win });
  const usesSample = fs.readFileSync(path.join(ROOT, "invites", `${slug}.js`), "utf8").includes("window.SAMPLE");
  if (usesSample) vm.runInContext(fs.readFileSync(path.join(ROOT, "invites", "_sample.js"), "utf8"), ctx);
  vm.runInContext(fs.readFileSync(path.join(ROOT, "invites", `${slug}.js`), "utf8"), ctx);
  if (!win.INVITE) throw new Error(`invites/${slug}.js does not set window.INVITE`);
  return { cfg: win.INVITE, usesSample };
}

function check(slug, cfg) {
  const errs = [];
  if (!/^[a-z0-9-]+$/.test(slug)) errs.push("slug may only use a-z, 0-9 and hyphens");
  if (!THEMES.includes(cfg.theme)) errs.push(`theme must be one of ${THEMES.join(", ")}`);
  for (const k of ["dateLabel", "city", "families"]) if (!cfg[k]) errs.push(`missing ${k}`);
  if (!cfg.hosts && !(Array.isArray(cfg.hostSides) && cfg.hostSides.length)) errs.push("missing hosts (or hostSides)");
  if (!cfg.couple?.bride || !cfg.couple?.groom) errs.push("missing couple.bride / couple.groom");
  if (Number.isNaN(new Date(cfg.date).getTime())) errs.push("date is not a valid date-time, e.g. 2027-02-07T20:30:00+05:30");
  if (!Array.isArray(cfg.events) || !cfg.events.length) errs.push("events is empty");
  const left = JSON.stringify(cfg).match(/\[[^\]"]*(your|phone|street|pin)[^\]"]*\]/gi);
  if (left && !SAMPLE_SLUGS.has(slug)) errs.push(`placeholder text still present: ${[...new Set(left)].join(", ")}`);
  return errs;
}

function page(slug, cfg, usesSample) {
  const { bride, groom } = cfg.couple;
  const title = `${bride} & ${groom} · ${cfg.dateLabel}`;
  const desc = `You are invited to the wedding of ${bride} and ${groom} on ${cfg.dateLabel} in ${cfg.city}.`;
  const sample = SAMPLE_SLUGS.has(slug);
  return `<!DOCTYPE html>
<html lang="en">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<base href="/">
<title>${esc(title)}</title>
<meta name="description" content="${esc(desc)}">
${sample ? "" : '<meta name="robots" content="noindex, nofollow">\n'}<meta property="og:type" content="website">
<meta property="og:site_name" content="The Picnic Stories Invites">
<meta property="og:title" content="${esc(title)}">
<meta property="og:description" content="${esc(desc)}">
<meta property="og:url" content="${SITE}/${slug}">
<meta property="og:image" content="${SITE}/og/${cfg.theme}.jpg">
<meta property="og:image:width" content="1200">
<meta property="og:image:height" content="630">
<meta name="twitter:card" content="summary_large_image">
<link rel="icon" href="/favicon.ico">
<link rel="apple-touch-icon" href="/apple-touch-icon.png">
<link rel="stylesheet" href="engine/base.css">
<script src="engine/vendor/gsap.min.js"></script>
<script src="engine/vendor/ScrollTrigger.min.js"></script>
${usesSample ? '<script src="/track.js" defer></script>\n' : ""}</head>
<body>
<main id="app" class="inv"></main>
${usesSample ? '<script src="invites/_sample.js"></script>\n' : ""}<script src="invites/${slug}.js"></script>
<script src="themes/${cfg.theme}/theme.js"></script>
<script src="engine/invite.js"></script>
</body>
</html>
`;
}

const only = process.argv[2];
const slugs = fs.readdirSync(path.join(ROOT, "invites"))
  .filter((f) => f.endsWith(".js") && !f.startsWith("_"))
  .map((f) => f.slice(0, -3))
  .filter((s) => !only || s === only);
if (only && !slugs.length) { console.error(`No invites/${only}.js found`); process.exit(1); }

let failed = 0;
for (const slug of slugs) {
  const { cfg, usesSample } = loadConfig(slug);
  const errs = check(slug, cfg);
  if (errs.length) { failed++; console.error(`✗ ${slug}\n  - ${errs.join("\n  - ")}`); continue; }
  fs.mkdirSync(path.join(ROOT, slug), { recursive: true });
  fs.writeFileSync(path.join(ROOT, slug, "index.html"), page(slug, cfg, usesSample));
  console.log(`✓ ${slug}  ->  ${SITE}/${slug}  (${cfg.theme})`);
}
process.exit(failed ? 1 : 0);
