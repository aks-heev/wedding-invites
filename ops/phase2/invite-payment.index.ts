// invite-payment: called by /start in the browser.
//   POST { action: "create", slug, key }  -> Razorpay order for this invite (or the open one, reused)
//   POST { action: "verify", razorpay_order_id, razorpay_payment_id, razorpay_signature }
//        -> checks the payment really happened, then marks it paid and makes the invite live.
// The price comes from the database (invite_price_paise), never from the page.
// The webhook (invite-razorpay-webhook) does the same "mark paid" as a backup; both are idempotent.
//
// Secrets: RAZORPAY_KEY_ID, RAZORPAY_KEY_SECRET, RESEND_API_KEY (sale emails, see notify.ts). Optional TEST_ALLOW_PHONES (comma list):
// with TEST keys, only invites whose contact phone ends in one of these can pay, so a real
// customer can never make an invite live with a test card. SUPABASE_URL / SERVICE_ROLE_KEY injected.
// Deployed with verify_jwt=true: the page sends the public anon key.

import "jsr:@supabase/functions-js/edge-runtime.d.ts";
import { sendSaleEmails } from "./notify.ts";

const SITE = "https://invites.picnicstories.com";
const ALLOWED_ORIGINS = [SITE];
const UUID = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;
const SLUG = /^[a-z0-9-]{3,60}$/;

function cors(req: Request): Record<string, string> {
  const o = req.headers.get("origin") ?? "";
  const ok = ALLOWED_ORIGINS.includes(o) || /^http:\/\/localhost(:\d+)?$/.test(o);
  return {
    "Access-Control-Allow-Origin": ok ? o : SITE,
    "Access-Control-Allow-Methods": "POST, OPTIONS",
    "Access-Control-Allow-Headers": "authorization, apikey, content-type, x-client-info",
    "Vary": "Origin",
  };
}

function json(req: Request, status: number, body: unknown): Response {
  return new Response(JSON.stringify(body), {
    status,
    headers: { ...cors(req), "Content-Type": "application/json", "Cache-Control": "no-store" },
  });
}

const env = (k: string) => (Deno.env.get(k) ?? "").trim();

async function rpc(fn: string, args: Record<string, unknown>): Promise<any> {
  const url = env("SUPABASE_URL"), key = env("SUPABASE_SERVICE_ROLE_KEY");
  const r = await fetch(`${url}/rest/v1/rpc/${fn}`, {
    method: "POST",
    headers: { apikey: key, Authorization: `Bearer ${key}`, "Content-Type": "application/json" },
    body: JSON.stringify(args),
  });
  const text = await r.text();
  if (!r.ok) throw new Error(`${fn} ${r.status}: ${text}`);
  return text ? JSON.parse(text) : null;
}

async function razorpay(path: string, method = "GET", body?: unknown): Promise<any> {
  const auth = btoa(`${env("RAZORPAY_KEY_ID")}:${env("RAZORPAY_KEY_SECRET")}`);
  const r = await fetch(`https://api.razorpay.com/v1${path}`, {
    method,
    headers: { Authorization: `Basic ${auth}`, "Content-Type": "application/json" },
    body: body ? JSON.stringify(body) : undefined,
    signal: AbortSignal.timeout(10000),
  });
  const data = await r.json().catch(() => ({}));
  if (r.status === 401) {
    // Shape of the saved keys only (never their values), to tell a wrong pair from a badly pasted one.
    const id = env("RAZORPAY_KEY_ID"), sec = env("RAZORPAY_KEY_SECRET");
    console.error("invite-payment: razorpay auth failed; key id", id.slice(0, 9) + "…", "len", id.length,
      "| secret len", sec.length, "| secret has non-alphanumeric chars:", /[^A-Za-z0-9]/.test(sec),
      "| id has non-id chars:", /[^A-Za-z0-9_]/.test(id));
  }
  if (!r.ok) throw new Error(`razorpay ${method} ${path} ${r.status}: ${JSON.stringify(data)}`);
  return data;
}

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

const digits = (s: string) => String(s ?? "").replace(/\D/g, "");

// Make sure a payment is captured (accounts set to manual capture leave it "authorized").
async function capturedPayment(paymentId: string, orderId: string): Promise<any> {
  let p = await razorpay(`/payments/${encodeURIComponent(paymentId)}`);
  if (p.order_id !== orderId) throw new Error(`payment ${paymentId} belongs to ${p.order_id}, not ${orderId}`);
  if (p.status === "authorized") {
    p = await razorpay(`/payments/${encodeURIComponent(paymentId)}/capture`, "POST",
      { amount: p.amount, currency: p.currency });
  }
  return p;
}

async function create(req: Request, b: any): Promise<Response> {
  const slug = String(b.slug ?? ""), key = String(b.key ?? "");
  if (!SLUG.test(slug) || !UUID.test(key)) return json(req, 400, { error: "bad_request" });
  const keyId = env("RAZORPAY_KEY_ID");
  if (!keyId || !env("RAZORPAY_KEY_SECRET")) return json(req, 503, { error: "not_configured" });
  const mode = keyId.startsWith("rzp_test_") ? "test" : "live";

  let prep: any;
  try {
    prep = await rpc("prepare_order", { p_slug: slug, p_key: key, p_mode: mode });
  } catch (e) {
    if (/not found/.test(String(e))) return json(req, 404, { error: "not_found" });
    // Quick-preview drafts (config._quick) still show sample details: finish the full form before paying.
    if (/incomplete/.test(String(e))) return json(req, 409, { error: "incomplete" });
    throw e;
  }
  if (prep.already_live) return json(req, 200, { already_live: true, url: `${SITE}/${prep.slug}` });

  if (mode === "test") {
    const allow = (env("TEST_ALLOW_PHONES") || "7742363777,7425055501").split(",").map(digits).filter(Boolean);
    const phone = digits(prep.contact_phone);
    if (!allow.some((a) => phone.endsWith(a))) return json(req, 403, { error: "not_open" });
  }

  let orderId: string | null = prep.open_order_id ?? null;
  if (orderId) {
    // The open order may already be paid if both the page and the webhook missed it.
    const o = await razorpay(`/orders/${encodeURIComponent(orderId)}`);
    if (o.status === "paid") {
      const pays = await razorpay(`/orders/${encodeURIComponent(orderId)}/payments`);
      const p = (pays.items ?? []).find((x: any) => x.status === "captured");
      if (p) {
        const m = await rpc("mark_order_paid", { p_order_id: orderId, p_payment_id: p.id, p_amount: p.amount, p_via: "checkout" });
        if (m?.known && !m.already && m.notify) await sendSaleEmails(m.notify, m.slug);
        return json(req, 200, { already_live: true, url: `${SITE}/${prep.slug}` });
      }
    }
    if (o.amount !== prep.amount) orderId = null;
  }
  if (!orderId) {
    const o = await razorpay("/orders", "POST", {
      amount: prep.amount,
      currency: "INR",
      receipt: `inv_${prep.slug}`.slice(0, 40),
      // product=invite and NO booking_id: the Picnic Stories webhook on the same account ignores these.
      notes: { product: "invite", invite_slug: prep.slug },
    });
    orderId = o.id as string;
    await rpc("record_order", { p_invite_id: prep.invite_id, p_order_id: orderId, p_amount: prep.amount, p_mode: mode });
  }

  return json(req, 200, {
    order_id: orderId,
    key_id: keyId,
    amount: prep.amount,
    currency: "INR",
    mode,
    description: `Wedding invite: ${prep.bride} & ${prep.groom}`,
    prefill: { name: prep.contact_name ?? "", contact: digits(prep.contact_phone) },
  });
}

async function verify(req: Request, b: any): Promise<Response> {
  const orderId = String(b.razorpay_order_id ?? ""), paymentId = String(b.razorpay_payment_id ?? "");
  const sig = String(b.razorpay_signature ?? "");
  if (!/^order_\w+$/.test(orderId) || !/^pay_\w+$/.test(paymentId) || !/^[0-9a-f]{64}$/.test(sig)) {
    return json(req, 400, { error: "bad_request" });
  }
  if (!env("RAZORPAY_KEY_ID") || !env("RAZORPAY_KEY_SECRET")) return json(req, 503, { error: "not_configured" });
  const expected = await hmacHex(env("RAZORPAY_KEY_SECRET"), `${orderId}|${paymentId}`);
  if (!safeEqual(expected, sig)) return json(req, 400, { error: "bad_signature" });

  const p = await capturedPayment(paymentId, orderId);
  if (p.status !== "captured") return json(req, 409, { error: "not_captured", status: p.status });

  const r = await rpc("mark_order_paid", { p_order_id: orderId, p_payment_id: paymentId, p_amount: p.amount, p_via: "checkout" });
  if (!r?.known) return json(req, 404, { error: "unknown_order" });
  if (!r.already && r.notify) await sendSaleEmails(r.notify, r.slug);
  console.log(`invite-payment: ${r.already ? "already paid" : "paid"} ${orderId} ${paymentId} -> ${r.slug}`);
  return json(req, 200, { ok: true, url: `${SITE}/${r.slug}` });
}

Deno.serve(async (req) => {
  if (req.method === "OPTIONS") return new Response(null, { status: 204, headers: cors(req) });
  if (req.method !== "POST") return json(req, 405, { error: "method_not_allowed" });
  let b: any;
  try { b = await req.json(); } catch { return json(req, 400, { error: "bad_json" }); }
  try {
    if (b?.action === "create") return await create(req, b);
    if (b?.action === "verify") return await verify(req, b);
    return json(req, 400, { error: "unknown_action" });
  } catch (e) {
    console.error("invite-payment error", String(e));
    return json(req, 502, { error: "server_error" });
  }
});
