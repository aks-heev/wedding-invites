// notify.ts: the two emails sent once per sale, by whichever of invite-payment / invite-razorpay-webhook
// marks the order paid first (mark_order_paid returns `notify` only on that first call).
//   1. team@picnicstories.com: sale alert with the customer's contact details and both links, so the
//      team can forward the links on WhatsApp when the customer gave no email.
//   2. the customer (only if they gave an email): their guest link and private edit link.
// Never throws: a mail failure must not fail the payment confirmation. Secret: RESEND_API_KEY.
// Also reports the sale to Meta (meta.ts). Kept identical in both function folders.

import { reportPurchase } from "./meta.ts";

const SITE = "https://invites.picnicstories.com";
const FROM = "The Picnic Stories Invites <team@picnicstories.com>";
const TEAM = "team@picnicstories.com";
const WA = "https://wa.me/919773703982";

const esc = (s: unknown) => String(s ?? "").replace(/[&<>"']/g, (c) =>
  ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c] as string));

async function send(key: string, idem: string, mail: Record<string, unknown>): Promise<string> {
  const r = await fetch("https://api.resend.com/emails", {
    method: "POST",
    headers: { Authorization: `Bearer ${key}`, "Content-Type": "application/json", "Idempotency-Key": idem },
    body: JSON.stringify(mail),
    signal: AbortSignal.timeout(4000),
  });
  const t = await r.text();
  if (!r.ok) throw new Error(`resend ${r.status}: ${t}`);
  return t;
}

const shell = (body: string) => `<!DOCTYPE html><html><body style="margin:0;background:#f6efe4;font-family:Helvetica,Arial,sans-serif;color:#2a1b23">
<div style="max-width:560px;margin:0 auto;padding:28px 20px">
<p style="font-size:13px;letter-spacing:.15em;text-transform:uppercase;color:#9a7a34;margin:0 0 18px">The Picnic Stories Invites</p>
${body}
<p style="font-size:12px;color:#7b6a70;margin-top:32px;border-top:1px solid #e3d6c3;padding-top:14px">The Picnic Stories, K-19/20, DLF Phase 2, Sector 25, Gurugram 122002</p>
</div></body></html>`;

const btn = (href: string, label: string) =>
  `<a href="${esc(href)}" style="display:inline-block;background:#d9b25f;color:#1d1219;text-decoration:none;font-weight:bold;padding:12px 22px;border-radius:999px">${esc(label)}</a>`;

export async function sendSaleEmails(n: any, slug: string): Promise<void> {
  const meta = reportPurchase(n, slug); // never throws
  const key = (Deno.env.get("RESEND_API_KEY") ?? "").trim();
  if (!key) { console.warn("notify: RESEND_API_KEY not set; sale emails skipped for", slug); await meta; return; }

  const live = `${SITE}/${slug}`;
  const edit = `${SITE}/start?edit=${encodeURIComponent(slug)}&k=${encodeURIComponent(n.edit_key)}`;
  const couple = `${n.bride} & ${n.groom}`;
  const rupees = (Number(n.amount_paise) / 100).toLocaleString("en-IN");
  const tag = n.mode === "test" ? "[TEST] " : "";

  const row = (k: string, v: string) =>
    `<tr><td style="padding:6px 12px 6px 0;color:#7b6a70;vertical-align:top">${esc(k)}</td><td style="padding:6px 0">${v}</td></tr>`;
  const team = {
    from: FROM, to: [TEAM],
    subject: `${tag}New invite sale: ${couple} · ₹${rupees}`,
    html: shell(`<h1 style="font-size:22px;margin:0 0 14px">New invite sale${n.mode === "test" ? " (test payment)" : ""}</h1>
<table style="font-size:15px;border-collapse:collapse">
${row("Couple", esc(couple))}
${row("Wedding", esc(`${n.date_label ?? ""}${n.city ? ", " + n.city : ""}`))}
${row("Paid", `₹${esc(rupees)} · ${esc(n.payment_id)} (${esc(n.via)})`)}
${row("Customer", esc(n.contact_name || "-"))}
${row("WhatsApp", n.contact_phone ? `<a href="https://wa.me/${esc(String(n.contact_phone).replace(/\D/g, "").replace(/^(\d{10})$/, "91$1"))}">${esc(n.contact_phone)}</a>` : "-")}
${row("Email", n.contact_email ? esc(n.contact_email) + " (links emailed)" : "none given: send them the links on WhatsApp")}
${row("Live invite", `<a href="${esc(live)}">${esc(live)}</a>`)}
${row("Edit link", `<a href="${esc(edit)}">${esc(edit)}</a> (private, for the customer only)`)}
</table>`),
    text: `New invite sale${n.mode === "test" ? " (TEST)" : ""}: ${couple}\nPaid ₹${rupees}, ${n.payment_id} (${n.via})\n` +
      `Customer: ${n.contact_name || "-"}, ${n.contact_phone || "-"}, ${n.contact_email || "no email: send links on WhatsApp"}\n` +
      `Live: ${live}\nEdit (private): ${edit}\n`,
  };

  const jobs: Promise<string>[] = [send(key, `${n.payment_id}-team`, team)];

  if (n.contact_email) {
    jobs.push(send(key, `${n.payment_id}-customer`, {
      from: FROM, to: [n.contact_email], reply_to: TEAM,
      subject: `${tag}Your wedding invite is live: ${couple}`,
      html: shell(`<h1 style="font-size:24px;margin:0 0 10px">Your invite is live</h1>
<p style="font-size:16px;line-height:1.6;margin:0 0 18px">We received your payment of ₹${esc(rupees)}. Share this link with your guests:</p>
<p style="margin:0 0 8px">${btn(live, "Open your invite")}</p>
<p style="font-size:15px;margin:0 0 26px"><a href="${esc(live)}" style="color:#9a6b12">${esc(live)}</a></p>
<h2 style="font-size:17px;margin:0 0 6px">Change details later</h2>
<p style="font-size:15px;line-height:1.6;margin:0 0 6px">Use this private link to change names, dates, venue or photos. Don't share it: anyone with it can edit your invite.</p>
<p style="font-size:14px;margin:0 0 26px;word-break:break-all"><a href="${esc(edit)}" style="color:#9a6b12">${esc(edit)}</a></p>
<p style="font-size:14px;line-height:1.6;color:#5a4a50;margin:0">Payment ID: ${esc(n.payment_id)}<br>Your invite stays online until three months after the wedding.<br>
Questions? Reply to this email or <a href="${WA}" style="color:#9a6b12">message us on WhatsApp</a>.</p>`),
      text: `Your invite is live. We received your payment of ₹${rupees}.\n\nShare this link with your guests:\n${live}\n\n` +
        `Private link to change details later (don't share it):\n${edit}\n\nPayment ID: ${n.payment_id}\n` +
        `Your invite stays online until three months after the wedding.\nQuestions? Reply to this email or WhatsApp +91 97737 03982.\n`,
    }));
  }

  const res = await Promise.allSettled(jobs);
  await meta;
  res.forEach((r, i) => {
    const who = i === 0 ? "team" : "customer";
    if (r.status === "fulfilled") console.log(`notify: ${who} email sent for ${slug}`);
    else console.error(`notify: ${who} email FAILED for ${slug}`, String(r.reason));
  });
}
