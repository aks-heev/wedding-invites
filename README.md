# The Picnic Stories Invites

Done-for-you wedding invite websites at invites.picnicstories.com. ₹1,999 per wedding, paid online on the preview screen; payment makes the invite live.

## What's here

- `index.html`: the offer page (designs, price, how it works, WhatsApp button).
- `darbar/`, `phool/`, `utsav/`: the three public sample invites (generated).
- `invites/_sample.js`: the sample couple's details. `invites/<slug>.js`: one file per real invite.
- `engine/`: shared sections, countdown, RSVP; GSAP for motion. `themes/<name>/`: each design's look, opening scene and scroll motion.
- `scripts/build.mjs`: turns `invites/<slug>.js` into `<slug>/index.html` with the WhatsApp preview card. Refuses missing fields and leftover placeholders.
- `og/`: WhatsApp/Instagram link-preview images. Re-render from `_tools/og.html` if a design changes.
- `ops/`: customer messages, intake checklist, and how to make a new invite (`ops/new-invite.md`).
- `LICENCES.md`: where every image comes from (all Met Open Access, public domain).

## Payments (Razorpay)

`/start` shows a "Pay ₹1,999" button once the preview is made (also reachable from the preview banner: `/start?pay=<slug>&k=<key>`).
Flow: edge fn `invite-payment` (create order, amount from the database) -> Razorpay checkout -> `invite-payment` verify -> `mark_order_paid` publishes the invite.
`invite-razorpay-webhook` (payment.captured) does the same if the customer closes the tab. Both are safe to run twice.
Policy pages Razorpay needs: `/terms`, `/privacy`, `/refunds`, `/delivery`, `/contact`.

## Deploy

`npx vercel --prod` from this folder (project: wedding-invites). `_tools`, `scripts`, `ops` and the markdown files are not uploaded (`.vercelignore`).

Real invite pages are hidden from search engines. Anyone with "reduce motion" on gets a still version.

## Not done yet

- Not yet checked on a real Android or iPhone.
- RSVP is a WhatsApp link (plus an optional Google Form). Replies are not stored by us.
- Couple photos must be resized to WebP by hand (or by Claude) before adding.
- No music in the samples (`music` takes a URL).
