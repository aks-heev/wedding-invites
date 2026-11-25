# Making a new invite (about 30–60 minutes)

1. **Pick a slug.** Couple names plus 4 random characters, so pages can't be guessed: `riya-arjun-7k2f`.
2. **Copy the sample.** Copy `invites/_sample.js` to `invites/<slug>.js`. In the copy:
   - change `window.SAMPLE =` to `window.INVITE =`
   - set `theme` to `darbar`, `phool` or `utsav`
   - remove the `demoBanner` line
   - fill in every field from the customer's intake message
   - `date` must look like `2027-02-07T20:30:00+05:30` (the countdown runs to this)
3. **Photos.** Resize to at most 1200 px on the longest side and save as WebP (or ask Claude to). Put them in `invites/photos/<slug>/` and list them in `story.photos`, e.g. `"invites/photos/riya-arjun-7k2f/1.webp"`. No photos? Leave the list empty and the frames show placeholders, so ask for photos or remove the `story` block.
4. **Build.** Run `node scripts/build.mjs <slug>`. It refuses to build if a field is missing or placeholder text like "[phone number]" is left in.
5. **Check it.** Run `npx serve .` (or `python -m http.server`), open `http://localhost:3000/<slug>` on your phone's screen size, scroll all the way down, tap the WhatsApp RSVP button.
6. **Deploy.** `npx vercel --prod` from this folder.
7. **Send the preview** (message 4 in `messages.md`). Track the order as a Todoist task due 48 hours after the advance.

## Changes after delivery
Edit `invites/<slug>.js`, run the build for that slug, deploy again. Guests always see the latest version at the same link.

## After the wedding
Three months after the wedding date, delete `invites/<slug>.js`, the `<slug>/` folder and its photos, then deploy.
