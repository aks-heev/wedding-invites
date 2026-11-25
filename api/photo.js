// Serves customer photos at /p/u/<uuid>.webp. Supabase's CDN adds a cookie to every
// response, which stops Vercel from caching a plain rewrite; this function returns the
// bytes without it, so Vercel's CDN keeps each photo for a year and Supabase sends it
// roughly once per region instead of once per guest.
const ORIGIN = "https://kfrizcbhlfqilkadxfem.supabase.co/storage/v1/object/public/photos/";
const OK = /^u\/[0-9a-f-]{36}\.(webp|jpg)$/;

module.exports = async (req, res) => {
  const path = String((req.query && req.query.path) || "");
  if (!OK.test(path)) { res.statusCode = 404; return res.end("not found"); }
  const r = await fetch(ORIGIN + path);
  if (!r.ok) { res.statusCode = r.status === 404 ? 404 : 502; res.setHeader("Cache-Control", "no-store"); return res.end("not found"); }
  res.statusCode = 200;
  res.setHeader("Content-Type", r.headers.get("content-type") || "image/webp");
  res.setHeader("Cache-Control", "public, max-age=31536000, s-maxage=31536000, immutable");
  res.end(Buffer.from(await r.arrayBuffer()));
};
