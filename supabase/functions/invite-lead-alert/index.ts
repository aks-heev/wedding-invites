// invite-lead-alert: emails team@picnicstories.com when someone makes an invite preview, so they can be
// followed up on WhatsApp the same day. Called by the database trigger on_invite_insert_alert (pg_net)
// with { id }; it never trusts the body beyond that id: it reads the row itself, alerts only for rows
// created in the last 15 minutes, and only once per invite (lead_alert_at is claimed before sending).
// Waits a few seconds first so the campaign source (/start saves it right after creating the invite)
// is in the email. Deployed with verify_jwt=true; the trigger sends the public anon key.
// Secrets: RESEND_API_KEY. SUPABASE_URL / SUPABASE_SERVICE_ROLE_KEY injected.

import "jsr:@supabase/functions-js/edge-runtime.d.ts";

const SITE = "https://invites.picnicstories.com";
const FROM = "The Picnic Stories Invites <team@picnicstories.com>";
const TEAM = "team@picnicstories.com";
const TEAM_PHONES = ["7742363777", "7425055501"];
const UUID = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

const env = (k: string) => (Deno.env.get(k) ?? "").trim();
const esc = (s: unknown) => String(s ?? "").replace(/[&<>"']/g, (c) =>
  ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c] as string));
const ok = (body: unknown, status = 200) =>
  new Response(JSON.stringify(body), { status, headers: { "Content-Type": "application/json" } });

async function db(path: string, init: RequestInit = {}): Promise<any> {
  const key = env("SUPABASE_SERVICE_ROLE_KEY");
  const r = await fetch(`${env("SUPABASE_URL")}/rest/v1/${path}`, {
    ...init,
    headers: { apikey: key, Authorization: `Bearer ${key}`, "Content-Type": "application/json", Prefer: "return=representation", ...(init.headers ?? {}) },
  });
  const t = await r.text();
  if (!r.ok) throw new Error(`db ${path} ${r.status}: ${t}`);
  return t ? JSON.parse(t) : null;
}

function waNumber(p: string): string {
  let d = String(p ?? "").replace(/\D/g, "");
  if (d.length === 10) d = "91" + d;
  return d;
}

Deno.serve(async (req) => {
  if (req.method !== "POST") return ok({ error: "method_not_allowed" }, 405);
  let id = "";
  try { id = String((await req.json())?.id ?? ""); } catch { return ok({ error: "bad_json" }, 400); }
  if (!UUID.test(id)) return ok({ error: "bad_request" }, 400);

  try {
    await new Promise((r) => setTimeout(r, 4000));
    // Claim the alert: only a fresh row with no alert yet. Two calls for one row can't both win.
    const since = new Date(Date.now() - 15 * 60 * 1000).toISOString();
    const rows = await db(`invites?id=eq.${id}&lead_alert_at=is.null&created_at=gte.${encodeURIComponent(since)}`,
      { method: "PATCH", body: JSON.stringify({ lead_alert_at: new Date().toISOString() }) });
    const i = rows?.[0];
    if (!i) return ok({ skipped: true });

    const c = i.config ?? {}, couple = `${c.couple?.bride ?? "?"} & ${c.couple?.groom ?? "?"}`;
    const quick = Boolean(c._quick);
    const phone = String(i.contact_phone ?? "");
    const team = TEAM_PHONES.some((p) => phone.replace(/\D/g, "").endsWith(p));
    const preview = `${SITE}/${i.slug}?k=${i.edit_key}`;
    const edit = `${SITE}/start?edit=${encodeURIComponent(i.slug)}&k=${i.edit_key}`;
    const source = i.utm_source ? `${i.utm_source} / ${i.utm_medium ?? ""} / ${i.utm_campaign ?? ""}` : "direct or unknown";
    const name = String(i.contact_name ?? "").trim();
    const waText = `Hi${name ? " " + name : ""}, this is The Picnic Stories Invites. You made a preview for ${couple}: ${preview}\n` +
      (quick ? "Want help filling in the families, functions and venue?" : "Anything you'd like changed before it goes live?");
    const wa = phone ? `https://wa.me/${waNumber(phone)}?text=${encodeURIComponent(waText)}` : "";

    const key = env("RESEND_API_KEY");
    if (!key) { console.warn("lead-alert: RESEND_API_KEY not set", i.slug); return ok({ sent: false }); }
    const row = (k: string, v: string) =>
      `<tr><td style="padding:6px 12px 6px 0;color:#7b6a70;vertical-align:top">${esc(k)}</td><td style="padding:6px 0">${v}</td></tr>`;
    const subject = `${team ? "[TEAM TEST] " : ""}New invite preview: ${couple} (${i.theme})${quick ? " · quick" : ""}`;
    const html = `<!DOCTYPE html><html><body style="margin:0;background:#f6efe4;font-family:Helvetica,Arial,sans-serif;color:#2a1b23">
<div style="max-width:560px;margin:0 auto;padding:28px 20px">
<h1 style="font-size:21px;margin:0 0 6px">New invite preview</h1>
<p style="margin:0 0 16px;color:#5a4a50">${quick ? "Made with the quick step: families, functions and venue are still sample text." : "Made with the full form. Not paid yet."}</p>
<table style="font-size:15px;border-collapse:collapse">
${row("Couple", esc(couple))}
${row("Wedding", esc(`${c.dateLabel ?? ""}${c.city ? ", " + c.city : ""}`))}
${row("Design", esc(i.theme))}
${row("Contact", esc(name || "(no name given)") + (phone ? ` · ${esc(phone)}` : ""))}
${row("Email", esc(i.contact_email || "-"))}
${row("Came from", esc(source))}
${row("Preview", `<a href="${esc(preview)}">open preview</a> (private link, includes their key)`)}
</table>
${wa ? `<p style="margin:22px 0 0"><a href="${esc(wa)}" style="display:inline-block;background:#25d366;color:#fff;text-decoration:none;font-weight:bold;padding:12px 20px;border-radius:999px">Message them on WhatsApp</a></p>
<p style="font-size:13px;color:#7b6a70;margin:8px 0 0">Opens WhatsApp with a message ready to edit and send.</p>` : ""}
<p style="font-size:12px;color:#7b6a70;margin-top:28px">Edit link (theirs, don't share): ${esc(edit)}</p>
</div></body></html>`;
    const text = `New invite preview${quick ? " (quick step, sample details)" : ""}: ${couple}\n${c.dateLabel ?? ""}, ${c.city ?? ""} · ${i.theme}\n` +
      `Contact: ${name || "-"} ${phone}\nCame from: ${source}\nPreview: ${preview}\n${wa ? "WhatsApp: " + wa + "\n" : ""}`;

    const r = await fetch("https://api.resend.com/emails", {
      method: "POST",
      headers: { Authorization: `Bearer ${key}`, "Content-Type": "application/json", "Idempotency-Key": `lead-${i.id}` },
      body: JSON.stringify({ from: FROM, to: [TEAM], subject, html, text }),
      signal: AbortSignal.timeout(5000),
    });
    const t = await r.text();
    if (!r.ok) {
      console.error("lead-alert: email FAILED", i.slug, r.status, t.slice(0, 300));
      // Release the claim so a retry can still send it.
      await db(`invites?id=eq.${id}`, { method: "PATCH", body: JSON.stringify({ lead_alert_at: null }) }).catch(() => {});
      return ok({ sent: false }, 502);
    }
    console.log("lead-alert: sent for", i.slug);
    return ok({ sent: true });
  } catch (e) {
    console.error("lead-alert error", String(e));
    return ok({ error: "server_error" }, 502);
  }
});
