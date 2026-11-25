// invite-razorpay-webhook: Razorpay calls this on payment.captured, so an invite goes live even
// if the customer closes the tab before the page confirms payment.
// The Razorpay account is shared with Picnic Stories, so this receives picnic payments too:
// anything without notes.product === "invite" is acknowledged and ignored.
// Auth is Razorpay's signature over the RAW body (secret: RAZORPAY_WEBHOOK_SECRET), not a JWT,
// so this MUST be deployed with verify_jwt=false. Also RESEND_API_KEY for the sale emails (notify.ts).

import "jsr:@supabase/functions-js/edge-runtime.d.ts";
import { sendSaleEmails } from "./notify.ts";

const env = (k: string) => (Deno.env.get(k) ?? "").trim();
const ok = (body: unknown = { ok: true }, status = 200) =>
  new Response(JSON.stringify(body), { status, headers: { "Content-Type": "application/json" } });

async function hmacHex(secret: string, msg: string): Promise<string> {
  const k = await crypto.subtle.importKey("raw", new TextEncoder().encode(secret),
    { name: "HMAC", hash: "SHA-256" }, false, ["sign"]);
  const s = await crypto.subtle.sign("HMAC", k, new TextEncoder().encode(msg));
  return Array.from(new Uint8Array(s)).map((b) => b.toString(16).padStart(2, "0")).join("");
}

function safeEqual(a: string, b: string): boolean {
  if (a.length !== b.length) return false;
  let x = 0;
  for (let i = 0; i < a.length; i++) x |= a.charCodeAt(i) ^ b.charCodeAt(i);
  return x === 0;
}

Deno.serve(async (req) => {
  if (req.method !== "POST") return ok({ ok: false, error: "method_not_allowed" }, 405);
  const secret = env("RAZORPAY_WEBHOOK_SECRET");
  if (!secret) {
    console.error("invite-razorpay-webhook: RAZORPAY_WEBHOOK_SECRET not set");
    return ok({ ok: false, error: "not_configured" }, 500);
  }
  const raw = await req.text();
  const sig = req.headers.get("x-razorpay-signature") ?? "";
  if (!sig || !safeEqual(await hmacHex(secret, raw), sig)) {
    console.warn("invite-razorpay-webhook: bad signature");
    return ok({ ok: false, error: "bad_signature" }, 400);
  }

  let evt: any;
  try { evt = JSON.parse(raw); } catch { return ok({ ok: false, error: "bad_json" }, 400); }
  const p = evt?.payload?.payment?.entity ?? {};
  if (evt?.event !== "payment.captured" || p?.notes?.product !== "invite") {
    return ok({ ok: true, ignored: true });
  }

  const url = env("SUPABASE_URL"), key = env("SUPABASE_SERVICE_ROLE_KEY");
  const r = await fetch(`${url}/rest/v1/rpc/mark_order_paid`, {
    method: "POST",
    headers: { apikey: key, Authorization: `Bearer ${key}`, "Content-Type": "application/json" },
    body: JSON.stringify({ p_order_id: p.order_id, p_payment_id: p.id, p_amount: p.amount, p_via: "webhook" }),
  });
  const text = await r.text();
  if (!r.ok) {
    // A wrong amount will never fix itself: log it loudly and stop Razorpay retrying.
    if (/amount mismatch/.test(text)) {
      console.error("invite-razorpay-webhook: AMOUNT MISMATCH, needs a human", p.order_id, p.id, text);
      return ok({ ok: true, error: "amount_mismatch" });
    }
    // Anything else (database briefly down) -> 500 so Razorpay retries later.
    console.error("invite-razorpay-webhook: mark_order_paid failed", r.status, text);
    return ok({ ok: false }, 500);
  }
  try {
    const m = JSON.parse(text);
    // Log only the outcome: the reply also carries the private edit key and contact details.
    console.log("invite-razorpay-webhook:", p.order_id, p.id, m?.known ? (m.already ? "already paid" : "paid") : "unknown order", m?.slug ?? "");
    if (m?.known && !m.already && m.notify) await sendSaleEmails(m.notify, m.slug);
  } catch (e) { console.error("invite-razorpay-webhook: notify step failed", String(e)); }
  return ok();
});
