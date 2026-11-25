// razorpay-key-check: health check for the saved Razorpay keys. Read-only: asks Razorpay to list
// at most one order with RAZORPAY_KEY_ID/SECRET and reports only whether the keys were accepted.
// Returns no order data and never the keys. Added 2026-11-23 after the live key was rotated.
// Call with any valid JWT (anon key is fine): POST/GET /functions/v1/razorpay-key-check
import "jsr:@supabase/functions-js/edge-runtime.d.ts";

Deno.serve(async () => {
  const id = (Deno.env.get("RAZORPAY_KEY_ID") ?? "").trim();
  const secret = (Deno.env.get("RAZORPAY_KEY_SECRET") ?? "").trim();
  if (!id || !secret) return Response.json({ ok: false, reason: "not_configured" }, { status: 503 });
  const r = await fetch("https://api.razorpay.com/v1/orders?count=1", {
    headers: { Authorization: `Basic ${btoa(`${id}:${secret}`)}` },
    signal: AbortSignal.timeout(10000),
  });
  await r.body?.cancel();
  return Response.json({
    ok: r.ok,
    razorpay_status: r.status,
    mode: id.startsWith("rzp_live_") ? "live" : id.startsWith("rzp_test_") ? "test" : "unknown",
    key_id_prefix: id.slice(0, 13) + "…",
  }, { status: r.ok ? 200 : 502 });
});
