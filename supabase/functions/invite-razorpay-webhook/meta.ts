// meta.ts: tells Meta (Conversions API) that an invite was paid for, so Invites ads can learn from real sales
// even when the browser blocks the pixel. Called once per sale from notify.ts (sendSaleEmails).
// The browser pixel sends the same Purchase with eventID = Razorpay payment ID; Meta keeps one of the two.
// Only scrambled (SHA-256) email and phone are sent, never the invite's contents.
// Secrets: META_PIXEL_ID + META_CAPI_TOKEN (both unset = off). Optional META_TEST_EVENT_CODE sends to
// Events Manager's Test events tab instead. Test-mode payments are never reported.
// Never throws: a reporting failure must not affect the payment. Kept identical in both function folders.

const SITE = "https://invites.picnicstories.com";

async function sha256(s: string): Promise<string> {
  const d = await crypto.subtle.digest("SHA-256", new TextEncoder().encode(s));
  return Array.from(new Uint8Array(d)).map((b) => b.toString(16).padStart(2, "0")).join("");
}

export async function reportPurchase(n: any, slug: string): Promise<void> {
  try {
    const pixel = (Deno.env.get("META_PIXEL_ID") ?? "").trim();
    const token = (Deno.env.get("META_CAPI_TOKEN") ?? "").trim();
    const testCode = (Deno.env.get("META_TEST_EVENT_CODE") ?? "").trim();
    if (!pixel || !token) return;
    if (n.mode === "test" && !testCode) return;

    const user: Record<string, string[]> = { country: [await sha256("in")], external_id: [await sha256(slug)] };
    const email = String(n.contact_email ?? "").trim().toLowerCase();
    if (email) user.em = [await sha256(email)];
    let phone = String(n.contact_phone ?? "").replace(/\D/g, "");
    if (phone.length === 10) phone = "91" + phone;
    if (phone) user.ph = [await sha256(phone)];

    const body: Record<string, unknown> = {
      data: [{
        event_name: "Purchase",
        event_time: Math.floor(Date.now() / 1000),
        event_id: String(n.payment_id),
        action_source: "website",
        event_source_url: `${SITE}/start`,
        user_data: user,
        custom_data: { value: Number(n.amount_paise) / 100, currency: "INR", content_type: "product", content_ids: ["wedding_invite"] },
      }],
    };
    if (testCode) body.test_event_code = testCode;

    const r = await fetch(`https://graph.facebook.com/v21.0/${encodeURIComponent(pixel)}/events?access_token=${encodeURIComponent(token)}`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(body),
      signal: AbortSignal.timeout(4000),
    });
    const t = await r.text();
    if (!r.ok) console.error("meta: purchase report FAILED for", slug, r.status, t.slice(0, 300));
    else console.log("meta: purchase reported for", slug, testCode ? "(test events)" : "");
  } catch (e) {
    console.error("meta: purchase report error for", slug, String(e));
  }
}
