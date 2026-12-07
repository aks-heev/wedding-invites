# Invites database

Supabase project **Picnic Stories Invites** (`kfrizcbhlfqilkadxfem`, Mumbai). It is deliberately separate from the Picnic Stories booking project, so invite traffic can never use up that project's quota.

- `designs`: the designs customers can pick in /start. Adding a design = add its theme files to the site, then `insert into designs (key,label,sort) values ('newkey','Name',5);`
- `invites`: one row per invite. `config` is the object the theme engine renders. Reachable only through functions:
  - `submit_invite` (form), `update_invite` (form, with the private edit key), `get_invite` (page renderer: published to everyone, drafts only with the key).
  - `publish_invite('slug')`: owner only, from the SQL editor (manual override; payment now publishes automatically).
- `orders`: one row per Razorpay order (`mode` test/live, `status` created/paid, `paid_via` checkout/webhook). Price lives only in `invite_price_paise()` (99900 until 31 Dec 2026, then 399900).
  Functions for the edge fns only (service role): `prepare_order`, `record_order`, `mark_order_paid`.
- Edge functions (`functions/`): `invite-payment` (verify_jwt=true, called from /start) and `invite-razorpay-webhook` (verify_jwt=false, Razorpay signs it).
  Secrets: `RAZORPAY_KEY_ID`, `RAZORPAY_KEY_SECRET`, `RAZORPAY_WEBHOOK_SECRET`, `RESEND_API_KEY`; optional `TEST_ALLOW_PHONES`.
- Sale emails (`notify.ts`, identical copy in both fn folders): sent once per sale by whichever fn marks the order paid first.
  team@picnicstories.com always gets an alert with the customer's contact + live link + private edit link; the customer gets their links
  only if they gave an email. `invites.contact_email` is set by `set_invite_email(slug, key, email)` from /start; it is kept out of
  `config` because config is rendered into the public page. With TEST keys only invites whose contact phone is on that list (default the two team phones) can pay.
- Storage bucket `photos`: public, webp/jpeg up to 500 KB, uploads only under `u/`. Served to guests through `/p/...` on Vercel (cached a year), so Supabase sends each photo roughly once per region.

Migrations in `migrations/` are the exact SQL that was applied.

## Lives in the Picnic Stories Supabase project, kept here
- `picnic-project/razorpay-key-check/`: deployed to the Picnic Stories project (`evmftrogyzoudiccqkya`) on 2026-11-23, after the
  shared Razorpay live key was rotated for the invites go-live. Read-only health check: lists one Razorpay order with picnic's saved
  keys and returns only ok/live/key-id prefix. Call with picnic's anon key. Both projects must hold the same live key pair.
