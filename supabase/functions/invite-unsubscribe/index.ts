// invite-unsubscribe: opt an address out of invite follow-up emails.
// Link: /functions/v1/invite-unsubscribe?id=<invite id>&k=<edit_key>. GET shows a confirm button (so mail
// scanners that prefetch links don't unsubscribe people); POST (the button, or the one-click
// List-Unsubscribe-Post from the mail client) records the opt-out in email_optouts. verify_jwt=false:
// the invite id + edit_key pair is the proof. Secrets: SUPABASE_URL / SUPABASE_SERVICE_ROLE_KEY injected.

import "jsr:@supabase/functions-js/edge-runtime.d.ts";

const UUID = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;
const env = (k: string) => (Deno.env.get(k) ?? "").trim();

async function db(path: string, init: RequestInit = {}): Promise<any> {
  const key = env("SUPABASE_SERVICE_ROLE_KEY");
  const r = await fetch(`${env("SUPABASE_URL")}/rest/v1/${path}`, {
    ...init,
    headers: { apikey: key, Authorization: `Bearer ${key}`, "Content-Type": "application/json", ...(init.headers ?? {}) },
  });
  const t = await r.text();
  if (!r.ok) throw new Error(`db ${path} ${r.status}: ${t.slice(0, 300)}`);
  return t ? JSON.parse(t) : null;
}

const page = (body: string, status = 200) => new Response(`<!DOCTYPE html><html><head><meta charset="utf-8">
<meta name="viewport" content="width=device-width,initial-scale=1"><title>The Picnic Stories Invites</title></head>
<body style="margin:0;background:#f6efe4;font-family:Helvetica,Arial,sans-serif;color:#2a1b23">
<div style="max-width:480px;margin:0 auto;padding:48px 20px;font-size:17px;line-height:1.5">${body}</div></body></html>`,
  { status, headers: { "Content-Type": "text/html; charset=utf-8" } });

Deno.serve(async (req) => {
  const u = new URL(req.url);
  const id = u.searchParams.get("id") ?? "", k = u.searchParams.get("k") ?? "";
  if (!UUID.test(id) || !UUID.test(k)) return page("<p>This link isn't valid.</p>", 400);
  try {
    const i = (await db(`invites?id=eq.${id}&edit_key=eq.${k}&select=contact_email`))?.[0];
    if (!i?.contact_email) return page("<p>This link isn't valid.</p>", 404);
    if (req.method === "GET") {
      return page(`<p>Stop follow-up emails from The Picnic Stories Invites?</p>
<form method="POST"><button type="submit" style="background:#5b2140;color:#fff;border:0;font-size:16px;font-weight:bold;padding:12px 22px;border-radius:999px;cursor:pointer">Unsubscribe</button></form>`);
    }
    if (req.method !== "POST") return page("<p>Not allowed.</p>", 405);
    const email = String(i.contact_email).trim().toLowerCase();
    await db("email_optouts?on_conflict=email", {
      method: "POST", headers: { Prefer: "resolution=ignore-duplicates" },
      body: JSON.stringify({ email, source: "followup_link" }),
    });
    console.log("unsubscribed", id);
    return page("<p>Done. You won't get any more follow-up emails from us.</p>");
  } catch (e) {
    console.error("unsubscribe error", String(e));
    return page("<p>Something went wrong. Reply to our email and we'll remove you by hand.</p>", 500);
  }
});
