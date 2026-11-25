// Local stand-in for Vercel: static files + the two rewrites in vercel.json.
// node _tools/dev-server.cjs  ->  http://localhost:8787
const http = require("http"), fs = require("fs"), path = require("path");
const ROOT = path.resolve(__dirname, ".."), handler = require("../api/invite.js");
const TYPES = { ".html": "text/html; charset=utf-8", ".js": "text/javascript", ".css": "text/css", ".webp": "image/webp", ".png": "image/png", ".jpg": "image/jpeg", ".ico": "image/x-icon", ".json": "application/json" };
http.createServer(async (req, res) => {
  const u = new URL(req.url, "http://x");
  if (u.pathname.startsWith("/p/")) {
    const r = await fetch("https://kfrizcbhlfqilkadxfem.supabase.co/storage/v1/object/public/photos/" + u.pathname.slice(3));
    res.writeHead(r.status, { "Content-Type": r.headers.get("content-type") || "application/octet-stream" });
    return res.end(Buffer.from(await r.arrayBuffer()));
  }
  let f = path.join(ROOT, decodeURIComponent(u.pathname));
  if (fs.existsSync(f) && fs.statSync(f).isDirectory()) f = path.join(f, "index.html");
  else if (!path.extname(f) && fs.existsSync(f + ".html")) f = f + ".html";
  if (fs.existsSync(f)) { res.writeHead(200, { "Content-Type": TYPES[path.extname(f)] || "application/octet-stream" }); return res.end(fs.readFileSync(f)); }
  const m = /^\/([a-z0-9-]{3,60})$/.exec(u.pathname);
  if (m) { req.query = { slug: m[1], k: u.searchParams.get("k") }; return handler(req, res); }
  res.writeHead(404); res.end("not found");
}).listen(8787, () => console.log("http://localhost:8787"));
