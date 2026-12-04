// invite-followup: one follow-up email per address to people who made an invite preview but have not
// published it. Called daily by pg_cron (job invite-followup-daily) and by hand for the first send.
// Auth: header x-cron-secret must match Vault secret invite_followup_cron_secret (checked through the
// service-role-only RPC verify_invite_cron_secret). verify_jwt=false; the anon key is NOT enough.
// Body (all optional): { dry: true }                 -> list who would get it, send nothing
//                      { test_to: "a@b", slug: "x" } -> send one rendered email to test_to, mark nothing
//                      { min_age_hours: 20, limit: 100 }
// Each address is claimed (followup_sent_at on ALL its invites) before sending; released on failure.
// Secrets: RESEND_API_KEY. SUPABASE_URL / SUPABASE_SERVICE_ROLE_KEY injected.

import "jsr:@supabase/functions-js/edge-runtime.d.ts";

const SITE = "https://invites.picnicstories.com";
const FN = `${(Deno.env.get("SUPABASE_URL") ?? "").trim()}/functions/v1`;
const FROM = "The Picnic Stories Invites <team@picnicstories.com>";
const REPLY_TO = "team@picnicstories.com";
const WA = "919773703982";
const LAUNCH_END = Date.parse("2026-12-31T23:59:59+05:30");

const env = (k: string) => (Deno.env.get(k) ?? "").trim();
const esc = (s: unknown) => String(s ?? "").replace(/[&<>"']/g, (c) =>
  ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c] as string));
const json = (body: unknown, status = 200) =>
  new Response(JSON.stringify(body), { status, headers: { "Content-Type": "application/json" } });
const sleep = (ms: number) => new Promise((r) => setTimeout(r, ms));

async function db(path: string, init: RequestInit = {}): Promise<any> {
  const key = env("SUPABASE_SERVICE_ROLE_KEY");
  const r = await fetch(`${env("SUPABASE_URL")}/rest/v1/${path}`, {
    ...init,
    headers: { apikey: key, Authorization: `Bearer ${key}`, "Content-Type": "application/json", Prefer: "return=representation", ...(init.headers ?? {}) },
  });
  const t = await r.text();
  if (!r.ok) throw new Error(`db ${path} ${r.status}: ${t.slice(0, 300)}`);
  return t ? JSON.parse(t) : null;
}

const firstName = (s: string) => s.trim().split(/\s+/)[0] ?? "";

function render(i: any, designLabel: string) {
  const c = i.config ?? {};
  const bride = String(c.couple?.bride ?? "").trim(), groom = String(c.couple?.groom ?? "").trim();
  const couple = bride && groom ? `${bride} & ${groom}` : (bride || groom || "your wedding");
  const name = firstName(String(i.contact_name ?? ""));
  const quick = Boolean(c._quick);
  const preview = `${SITE}/${i.slug}?k=${i.edit_key}`;
  const edit = `${SITE}/start?edit=${encodeURIComponent(i.slug)}&k=${i.edit_key}`;
  const unsub = `${FN}/invite-unsubscribe?id=${i.id}&k=${i.edit_key}`;
  const launch = Date.now() <= LAUNCH_END;
  const wa = `https://wa.me/${WA}?text=${encodeURIComponent(`Hi, I made an invite preview for ${couple} and have a question.`)}`;

  const subject = `Your wedding invite for ${couple}`;
  const hi = name ? `Hi ${esc(name)},` : "Hi,";
  const step = quick
    ? `The families, functions and venue still show sample text. Fill in your details and the invite updates straight away.`
    : `If anything needs changing, you can edit it any time, even after it goes live.`;
  const price = launch
    ? `When it looks right, you can make it live from the preview page for <b>₹1,999</b>. That is the launch price until 31 December; from 1 January it is ₹3,999.`
    : `When it looks right, you can make it live from the preview page for <b>₹3,999</b>.`;
  const btn = (href: string, label: string, bg: string) =>
    `<a href="${esc(href)}" style="display:inline-block;background:${bg};color:#fff;text-decoration:none;font-weight:bold;padding:12px 20px;border-radius:999px;margin:0 8px 8px 0">${label}</a>`;

  const html = `<!DOCTYPE html><html><body style="margin:0;background:#f6efe4;font-family:Helvetica,Arial,sans-serif;color:#2a1b23">
<div style="max-width:560px;margin:0 auto;padding:28px 20px;font-size:16px;line-height:1.55">
<p style="margin:0 0 14px">${hi}</p>
<p style="margin:0 0 14px">You made a preview of your wedding invite for <b>${esc(couple)}</b> in the ${esc(designLabel)} design. Here it is again:</p>
<p style="margin:18px 0 10px">${btn(preview, "Open my invite", "#5b2140")}${btn(edit, quick ? "Add my details" : "Edit details", "#9a6b2f")}</p>
<p style="margin:0 0 14px">${step}</p>
<p style="margin:0 0 14px">${price}</p>
<p style="margin:0 0 14px">If something is holding you back, such as a detail you couldn't add, the price, or a date that isn't fixed yet, just reply to this email and tell us. You can also message us on <a href="${esc(wa)}" style="color:#5b2140">WhatsApp</a>.</p>
<p style="margin:22px 0 0">The Picnic Stories Invites</p>
<p style="font-size:12px;color:#7b6a70;margin-top:30px">You're getting this because you made an invite preview at invites.picnicstories.com. This is the only follow-up we send. <a href="${esc(unsub)}" style="color:#7b6a70">Unsubscribe</a></p>
</div></body></html>`;

  const text = `${name ? `Hi ${name},` : "Hi,"}\n\nYou made a preview of your wedding invite for ${couple} in the ${designLabel} design. Here it is again:\n${preview}\n\n` +
    `${quick ? "Add your details: " : "Edit details: "}${edit}\n\n${step}\n\n${price.replace(/<\/?b>/g, "")}\n\n` +
    `If something is holding you back, such as a detail you couldn't add, the price, or a date that isn't fixed yet, just reply to this email and tell us. WhatsApp: ${wa}\n\nThe Picnic Stories Invites\n\nUnsubscribe: ${unsub}\n`;

  return { subject, html, text, unsub };
}

async function send(to: string, m: ReturnType<typeof render>, idem: string) {
  const r = await fetch("https://api.resend.com/emails", {
    method: "POST",
    headers: { Authorization: `Bearer ${env("RESEND_API_KEY")}`, "Content-Type": "application/json", "Idempotency-Key": idem },
    body: JSON.stringify({
      from: FROM, to: [to], reply_to: REPLY_TO, subject: m.subject, html: m.html, text: m.text,
      headers: { "List-Unsubscribe": `<${m.unsub}>`, "List-Unsubscribe-Post": "List-Unsubscribe=One-Click" },
      tags: [{ name: "kind", value: "invite_followup" }],
    }),
    signal: AbortSignal.timeout(8000),
  });
  return { ok: r.ok, status: r.status, body: (await r.text()).slice(0, 300) };
}

Deno.serve(async (req) => {
  if (req.method !== "POST") return json({ error: "method_not_allowed" }, 405);
  const secret = req.headers.get("x-cron-secret") ?? "";
  try {
    if (!secret || !(await db("rpc/verify_invite_cron_secret", { method: "POST", body: JSON.stringify({ p: secret }) })))
      return json({ error: "forbidden" }, 403);
  } catch (e) { console.error("followup auth", String(e)); return json({ error: "server_error" }, 500); }

  let b: any = {};
  try { b = await req.json(); } catch { b = {}; }
  if (!env("RESEND_API_KEY")) return json({ error: "no_resend_key" }, 500);

  const designs: Record<string, string> = Object.fromEntries(
    ((await db("designs?select=key,label")) ?? []).map((d: any) => [d.key, d.label]));
  const fetchInvite = async (q: string) =>
    (await db(`invites?${q}&select=id,slug,theme,config,contact_name,contact_email,edit_key,status`))?.[0];

  // Test: render a real invite, send to test_to only, mark nothing.
  if (b.test_to) {
    const i = await fetchInvite(`slug=eq.${encodeURIComponent(String(b.slug ?? ""))}`);
    if (!i) return json({ error: "slug_not_found" }, 404);
    const m = render(i, designs[i.theme] ?? i.theme);
    const r = await send(String(b.test_to), { ...m, subject: `[TEST] ${m.subject}` }, `followup-test-${i.id}-${Date.now()}`);
    return json({ test: true, ...r });
  }

  const minAge = Math.max(0, Number(b.min_age_hours ?? 20));
  const limit = Math.min(200, Math.max(1, Number(b.limit ?? 100)));
  const cands: any[] = await db("rpc/invite_followup_candidates",
    { method: "POST", body: JSON.stringify({ p_min_age: `${minAge} hours`, p_limit: limit }) }) ?? [];
  if (b.dry) return json({ dry: true, count: cands.length, slugs: cands.map((c) => c.slug) });

  let sent = 0, failed = 0, skipped = 0;
  for (const c of cands) {
    const now = new Date().toISOString();
    // Claim every invite for this address that hasn't been claimed. If another run got there first, skip.
    const claimed = await db("rpc/claim_invite_followup",
      { method: "POST", body: JSON.stringify({ p_email: c.email, p_at: now }) });
    if (!claimed?.some((r: any) => r.id === c.id)) { skipped++; continue; }
    const i = claimed.find((r: any) => r.id === c.id);
    const r = await send(c.email, render(i, designs[i.theme] ?? i.theme), `followup-${c.id}`);
    if (r.ok) { sent++; console.log("followup sent", c.slug); }
    else {
      failed++;
      console.error("followup FAILED", c.slug, r.status, r.body);
      await db("rpc/release_invite_followup",
        { method: "POST", body: JSON.stringify({ p_email: c.email, p_at: now }) }).catch(() => {});
    }
    await sleep(600); // Resend default limit is 2 req/s
  }
  return json({ candidates: cands.length, sent, failed, skipped });
});
