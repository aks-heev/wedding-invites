# Phase 2: quick preview (built 25 Nov 2026, NOT shipped)

Ship only if the 27 Nov drop-off data shows people leaving the form at Families / Functions / Venue.
If people never start typing (few FormStart events), the problem is the offer or audience; don't ship.

## What changes for a visitor
- /start shows 4 sections: design, names, wedding date/time/city, WhatsApp number (name and email optional).
- "See my invite, free" creates a draft with their details + neutral sample text ("Your venue name",
  "Your parents' names", Mehndi/Sangeet/Pheras on the 2 days before the wedding). No invented people.
- Lead fires here (same event ID lead-<slug>), so the ad learns from previews.
- Done screen: "Open my preview" / "Finish my invite". No pay button.
- The invite page's banner reads "Sample details shown · Tap to finish your invite" -> /start?edit=...
- Finishing = the full form with their 4 details kept and every sample field blank. Saving removes the
  draft flag; from then on it's the existing flow (preview banner -> pay).
- /start?full=1 still gives the whole form in one go (linked under the intro).

## Files here -> where they go
| here | goes to | change |
|---|---|---|
| start.html | /start.html | quick step, finish mode, ?pay= on a draft redirects to finish |
| api-invite.js | /api/invite.js | banner text for drafts with config._quick |
| invite-payment.index.ts | supabase/functions/invite-payment/index.ts | 'incomplete' -> 409 with a clear message |
| (already in place) | supabase/migrations/20261127_quick_preview_pay_gate.sql | prepare_order refuses config._quick |

## Ship order (backend first, so no draft can ever be paid for)
1. Apply the migration (prepare_order gate). Inert until quick drafts exist.
2. Deploy invite-payment v19 from invite-payment.index.ts (verify_jwt stays TRUE; notify.ts/meta.ts unchanged).
3. Copy start.html and api-invite.js into place, deploy the site.
4. Live check: make a quick preview with a test name -> preview shows sample banner -> ?pay= link
   redirects to finish -> finish -> pay window opens (dismiss, don't pay) -> delete the test row + order.

## Already tested (25 Nov)
- Gate, in a rolled-back transaction: quick draft refused ("incomplete"); after a full save the order
  prepares at 199900; published -> already_live; wrong key -> not found. 0 rows left behind.
- Page flows headless (jsdom, mocked network): quick step hides 6 sections; empty submit blocked on
  bride's name; submit sends a config with _quick + their phone; Lead fires once; finish mode keeps
  names/date/city/phone and blanks every sample field; finish blocked until filled; final save has
  no _quick; ?pay= on a draft redirects; ?full=1 shows everything.
- Both generated configs pass the server's _invite_errors (no errors).
- A real quick draft rendered on the live site (Phool, mobile width) with no layout problems; deleted after.
- invite-payment bundle check: OK.

## Known limits
- Contact name is now optional on the quick step: some drafts will have only a phone number.
- No alert when a quick preview is made; follow-ups need someone to check the invites table daily.
- The "Pay ₹1,999" banner text in api/invite.js is hardcoded and will be wrong from 1 Jan (pre-existing).
