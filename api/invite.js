// Renders one customer invite at /<slug> straight from the database, so an invite is live
// the moment the form is submitted: no build, no deploy. The HTML matches scripts/build.mjs.
// Drafts are visible only with the private key: /<slug>?k=<edit key>.
const SUPABASE_URL = "https://kfrizcbhlfqilkadxfem.supabase.co";
// Public (anon) key: it can only call get_invite / submit_invite / update_invite.
const ANON = "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6Imtmcml6Y2JobGZxaWxrYWR4ZmVtIiwicm9sZSI6ImFub24iLCJpYXQiOjE3OTQ4MTcyMjAsImV4cCI6MjExMDM5MzIyMH0.TEnyFBQEAt6MagQuCFUFzQXqrAR329jpR4cRI1W4OL0";
const SITE = "https://invites.picnicstories.com";
const UUID = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;
// Default track (first in music/tracks.json) for quick-preview drafts saved before they carried music.
const DEFAULT_MUSIC = { src: "music/sacred-india.mp3", credit: "\"Sacred India\" by Geoff Harvey (Purple Planet Music), CC BY 4.0" };

const esc = (s) => String(s == null ? "" : s).replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
// JSON safe to drop inside <script>: no "</script>" or HTML comment openers can escape it.
const jsonForScript = (o) => JSON.stringify(o).replace(/</g, "\\u003c").replace(/[\u2028\u2029]/g, (c) => "\\u" + c.charCodeAt(0).toString(16));

async function getInvite(slug, key) {
  const r = await fetch(`${SUPABASE_URL}/rest/v1/rpc/get_invite`, {
    method: "POST",
    headers: { apikey: ANON, Authorization: `Bearer ${ANON}`, "Content-Type": "application/json" },
    body: JSON.stringify({ p_slug: slug, p_key: key || null }),
  });
  if (!r.ok) throw new Error(`get_invite ${r.status}`);
  return r.json(); // null when not found / not visible
}

function notFound(res) {
  res.statusCode = 404;
  res.setHeader("Content-Type", "text/html; charset=utf-8");
  res.setHeader("Cache-Control", "public, s-maxage=30");
  res.end(`<!DOCTYPE html><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1"><title>Invite not found</title>
<body style="font-family:system-ui,sans-serif;display:grid;place-items:center;min-height:100vh;margin:0;background:#1d1219;color:#f6ead6;text-align:center;padding:24px">
<div><h1 style="font-weight:600">This invite isn't available</h1><p>Check the link you were sent, or ask the family to send it again.</p>
<p><a style="color:#d9b25f" href="/">The Picnic Stories Invites</a></p></div></body>`);
}

module.exports = async (req, res) => {
  const slug = String((req.query && req.query.slug) || "").toLowerCase();
  const key = String((req.query && req.query.k) || "");
  if (!/^[a-z0-9-]{3,60}$/.test(slug)) return notFound(res);
  const hasKey = UUID.test(key);

  let row;
  try { row = await getInvite(slug, hasKey ? key : null); }
  catch (e) {
    res.statusCode = 503; res.setHeader("Cache-Control", "no-store");
    return res.end("Temporarily unavailable, please try again in a minute.");
  }
  if (!row || !row.config) return notFound(res);

  const cfg = row.config;
  const draft = row.status !== "published";
  // Only quick drafts get the fallback: in a full invite, no music means the customer chose "No music".
  if (cfg._quick && !cfg.music) cfg.music = DEFAULT_MUSIC;
  if (row.editable) {
    const q = `${encodeURIComponent(slug)}&k=${encodeURIComponent(key)}`;
    // A quick-preview draft (config._quick) shows sample details until the full form is filled in.
    cfg.demoBanner = draft && cfg._quick
      ? { text: "Sample details shown · Tap to finish your invite", href: `/start?edit=${q}` }
      : draft
      ? { text: "Preview · not live yet · Pay ₹999 to make it live", href: `/start?pay=${q}` }
      : { text: "Edit your invite details", href: `/start?edit=${q}` };
  }
  const { bride, groom } = cfg.couple;
  const title = `${bride} & ${groom} · ${cfg.dateLabel}`;
  const desc = `You are invited to the wedding of ${bride} and ${groom} on ${cfg.dateLabel} in ${cfg.city}.`;
  const theme = row.theme;

  res.statusCode = 200;
  res.setHeader("Content-Type", "text/html; charset=utf-8");
  res.setHeader("X-Robots-Tag", "noindex, nofollow");
  // Published pages: CDN keeps them 60 s, so an edit shows up within a minute.
  res.setHeader("Cache-Control", hasKey ? "private, no-store" : "public, max-age=0, s-maxage=60, stale-while-revalidate=86400");
  res.end(`<!DOCTYPE html>
<html lang="en">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<base href="/">
<title>${esc(title)}</title>
<meta name="description" content="${esc(desc)}">
<meta name="robots" content="noindex, nofollow">
<meta property="og:type" content="website">
<meta property="og:site_name" content="The Picnic Stories Invites">
<meta property="og:title" content="${esc(title)}">
<meta property="og:description" content="${esc(desc)}">
<meta property="og:url" content="${SITE}/${slug}">
<meta property="og:image" content="${SITE}/og/${esc(theme)}.jpg">
<meta property="og:image:width" content="1200">
<meta property="og:image:height" content="630">
<meta name="twitter:card" content="summary_large_image">
<link rel="icon" href="/favicon.ico">
<link rel="apple-touch-icon" href="/apple-touch-icon.png">
<link rel="stylesheet" href="engine/base.css">
<script src="engine/vendor/gsap.min.js"></script>
<script src="engine/vendor/ScrollTrigger.min.js"></script>
</head>
<body>
<main id="app" class="inv"></main>
<script>window.INVITE = ${jsonForScript(cfg)};</script>
${row.editable ? `<script>window.INVITE_SAVE = ${jsonForScript({ url: SUPABASE_URL, anon: ANON, slug, key })};</script>` : ""}
<script src="themes/${esc(theme)}/theme.js"></script>
<script src="engine/invite.js"></script>
</body>
</html>
`);
};
