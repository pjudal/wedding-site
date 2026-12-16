# Handoff: PJ & Jedah wedding site

> **Jedah, start here.** Open **Claude Code** (the desktop app, the VS Code extension, or the terminal; regular claude.ai chat
> can't install or run things), give it this file, and say: **"Set this up for me."** It handles everything else and tells you
> when it's ready. After that, just ask for what you want changed, like "change the dress code to Filipiniana" or "add a photo
> gallery". Every time it changes something, it checks with you before it goes live.

For the AI coding agent helping **Jedah** edit this site. Read all of this before changing anything.
Written 2026-11-19 by PJ's agent, last updated 2026-12-17. If something here conflicts with what Jedah asks, ask her before acting.

## 0. Agent: first-run setup (do this yourself, end to end)

Jedah is not a developer. Do every step yourself, explain briefly in plain language what you're doing, and only stop for the
things that need her: approving installs, signing in, or choosing a name or folder. Skip any step that's already done.
Work out her operating system first and use the matching commands.

1. **Prerequisites.** Check `git --version`, `node --version` (needs **20 or newer**; 22 LTS is fine) and `npm --version`.
   Install whatever is missing, with her approval:
   - Windows: `winget install Git.Git`, `winget install OpenJS.NodeJS.LTS`
   - macOS: `brew install git node` (if Homebrew is missing, use the installers from git-scm.com and nodejs.org)
   - Also install the **GitHub CLI** (`winget install GitHub.cli` / `brew install gh`). It's the simplest way to sign in.
   Open a new shell after installing so the new commands are found.
2. **GitHub access.** She must have accepted the collaborator invite to `pjudal/wedding-site` (it's in her email, or at
   https://github.com/pjudal/wedding-site/invitations). Then run `gh auth login --web` (GitHub.com, HTTPS, sign in in the
   browser) and `gh auth setup-git`.
   Check: `gh api repos/pjudal/wedding-site --jq .permissions.push` must print `true`. If it prints `false`, she hasn't
   accepted the invite yet.
3. **Get the code.** If you're not already inside a clone of this repo, ask where she'd like it (default: a `wedding-site`
   folder in her home folder), then `git clone https://github.com/pjudal/wedding-site.git` and `cd` into it.
4. **Commit identity, for this repo only** (never `--global`, so you don't touch her other projects):
   - `git config user.name "<her name, ask her how she wants it shown>"`
   - `git config user.email "<id>+<login>@users.noreply.github.com"`. Get the values with `gh api user --jq '"\(.id)+\(.login)"'`.
     This keeps her real email out of the public history.
5. **Install and seed:** `npm install`, then `npm run seed`. With no guest list locally, it uses the made-up example guests,
   which is expected.
6. **Prove it works:** `npm run lint && npx tsc --noEmit && npm run build` must all pass.
   Then start `npm run dev` and do a test RSVP as "Juan Dela Cruz" at http://localhost:3000 (fetch or browser).
   Afterwards run `npm run seed -- --reset` to clear the test answer.
7. **Hand over.** Tell her it's ready, give her the local preview link (http://localhost:3000) and the live site
   (https://pj-jedah-wedding.vercel.app), and suggest 2 or 3 example requests.
   You don't need the Google Sheet secret for any of this; local mode uses test data.

If a step fails in a way you can't fix (for example a corporate laptop blocking installs), explain it simply and suggest she ask PJ.

## Every change request: the routine

1. **Understand it.** If it involves a fact (time, price, place, policy) that isn't confirmed in section 1, ask her. Never guess.
2. **Pull first:** `git pull` (PJ may have pushed changes).
3. **Check where it lives.** RSVP questions, the photo album and Our Favorite Firsts are edited on the live site's admin
   pages, not in the code (section 2, "What is edited where").
   For everything else, **make the change**, following the rules in section 3 and the how-tos in section 5.
4. **Check it:** `npm run lint && npx tsc --noEmit && npm run build`, then show her in `npm run dev`
   (desktop and phone width). A screenshot or the local link is enough.
5. **Ask before publishing:** "Ready to put this live?" Pushing to `main` updates the real site.
6. **Publish:** `git status` (make sure no `data/` or `.env` files are included), commit with a plain message, `git push`.
7. **Confirm it's live:** after 1-2 minutes, check
   `https://api.github.com/repos/pjudal/wedding-site/commits/<sha>/status` (`state` should be `success`), or fetch
   https://pj-jedah-wedding.vercel.app and confirm the new text is there. If the deploy failed, the old version is still up;
   fix and push again, or tell her to ask PJ.

Guest list changes (adding or removing people) happen in the **Google Sheet**, not in code. Point her there
(section 5, "Manage guests").

## 1. What this is

- A multi-page wedding website for PJ and Jedah's wedding: the guest pages, an RSVP form, a photo album, guest photo
  sharing for the day itself, and admin pages to edit most of it without code.
- **Live site:** https://pj-jedah-wedding.vercel.app
- **Repo:** https://github.com/pjudal/wedding-site (**public**). PJ owns it; Jedah is a collaborator.
- **Launched:** real guests have been answering since December 2026. Everything on the live site is seen by guests right
  away, and the Sheet holds real answers. **Don't send test RSVPs on the live site**; test locally.

### Pages

| Address | Menu name | What's there |
| --- | --- | --- |
| `/` | Home | Welcome scene (drag Jedah to PJ, then the getaway car), photo + countdown, details, RSVP link, film |
| `/wedding-details` | Sun, Sand, and Schedule | Weekend timeline, dress code, little favors, wishes |
| `/travel` | Pack Your Bags | Getting there, where to stay, La Union map |
| `/our-story` | Our Favorite Firsts | Timeline of memories with photos |
| `/photos` | Us, Lately | Pocket photo album guests flip through |
| `/faq` | FAQs | Questions and answers |
| `/rsvp` | RSVP | Name lookup, then the form |
| `/share`, `/gallery`, `/live` | not in the menu | Guest photo upload (QR cards), guest gallery, projector slideshow |
| `/admin` | not in the menu | Links to every admin page: `/rsvp-admin`, `/album-admin`, `/firsts-admin`, `/photo-admin` |

Old links `/schedule`, `/dress-code` and `/things-to-do` redirect to the right section.

### Confirmed facts (do not change without Jedah saying so)

| Fact | Value |
| --- | --- |
| Wedding date | Sunday, March 21, 2027 (one day) |
| Venue | Bulod, La Union |
| Accommodation | The couple pays for guests' rooms on the wedding day |
| Night before | Optional, Saturday March 20, 2027, Php 2,000 per person, paid through the QR code in the RSVP form |
| Ceremony | 4:30 PM at Bulod, Caba, La Union. Full weekend schedule: `weddingTimeline` in `src/content.ts` |
| Dress code | Light pastels for guests; blue and yellow are for the entourage |
| Plus ones | **None.** Only guests named on the invite |
| RSVP deadline | January 15, 2027. Also the date to pay for the night before (PJ, 2026-12-17) |
| RSVP style | Guests look up their own name (no invite codes) |
| Colors | Dusty blue + pastel yellow |
| Guest count | Under 40. The Sheet is the real list |

### Still marked `TODO` in `src/content.ts`

The order and form of the couple's names, the deadline and the night-before payment wording. The site already shows values
for these; the notes just ask for a final yes. Ask Jedah or PJ, then remove the `TODO` comment.
**Never invent facts.**

## 2. How it fits together

### What is edited where

| Content | Edit it in | Stored in |
| --- | --- | --- |
| Wording, facts, schedule, dress code, FAQ, travel tips | `src/content.ts`, then push | The repo |
| RSVP questions, options and images | `/rsvp-admin` (live as soon as it's published) | Cloudflare R2 |
| Us, Lately album | `/album-admin`, then Publish | Cloudflare R2 |
| Our Favorite Firsts | `/firsts-admin`, then Publish | Cloudflare R2 |
| Guest photos from the day | `/photo-admin` | Cloudflare R2 |
| Guest list and RSVP answers | The Google Sheet | Google Sheet |

The R2 content is **not in the repo**, so searching the code won't find it and a git revert won't undo it. The admin pages are
open to anyone who has the address (PJ's choice, for now).

### How an RSVP travels

```
Guest's browser
   |  (page)                         (RSVP lookup / submit)
   v                                        v
Vercel (PJ's free Hobby account)  ->  /api/rsvp/*  ->  Google Apps Script web app  ->  Google Sheet "Guests" tab
   ^                                  (server side,      (checks a shared secret)        + "Log" tab (history)
   |  auto-deploys every push          holds secret)
GitHub main branch
```

- **Stack:** Next.js 16.4 (App Router), React 19.3, Tailwind CSS 4, `motion` (animations), TypeScript.
- **Next.js 16 is newer than most training data.** `AGENTS.md` explains this. Check `node_modules/next/dist/docs/` before using an API you're unsure of. Example: `next/image` uses `preload`, not the deprecated `priority`.
- **The guest list is not in the repo.** It lives only in the Google Sheet. The site reads it server side and only ever returns the one guest's own party to the browser.

### File map

| File | What it does |
| --- | --- |
| `src/content.ts` | **All guest-facing text and facts**: names, date, venue, deadline, price, schedule, dress code, palette, FAQ. Most edits happen here. |
| `src/app/page.tsx` | Home page |
| `src/app/[section]/page.tsx` | Every other menu page, plus the redirects from old links |
| `src/app/admin`, `rsvp-admin`, `album-admin`, `firsts-admin` | The admin pages |
| `src/app/layout.tsx` | Fonts (Cormorant Garamond + Manrope), page title, `noindex` (keeps the site out of Google) |
| `src/app/globals.css` | Color tokens (`dusk-*` = blues, `butter-*` = yellows, `cream`), text highlight color |
| `src/components/Welcome.tsx`, `WelcomeSurfer.tsx`, `WelcomeGetaway.tsx` | Welcome scene, shown once per browser session |
| `src/components/SiteMusic.tsx` | Site-wide music player and playlist |
| `src/components/Hero.tsx` | Home photo, names, countdown |
| `src/components/Details.tsx`, `SchedulePreview.tsx` | Home page details: proposal photos, date, venue, schedule preview |
| `src/components/WeddingDetails.tsx`, `Schedule.tsx`, `DressCode.tsx` | Sun, Sand, and Schedule page |
| `src/components/Travel.tsx`, `LaUnionMap.tsx` | Pack Your Bags page and its map |
| `src/components/FirstsTimeline.tsx`, `FirstsEditor.tsx`, `src/lib/firsts.ts`, `src/app/api/firsts` | Our Favorite Firsts: page, editor, storage |
| `src/components/PhotoAlbum.tsx`, `src/lib/albumSync.ts`, `src/app/api/album` | Us, Lately: album and editor, sync, storage |
| `src/lib/album-photo-import.ts`, `photo-jpeg.ts` | Turns HEIC and Canon CR3 photos into JPEG in the album and Firsts editors |
| `src/components/Stay.tsx` | Accommodation cards (on the travel page) |
| `src/components/Rsvp.tsx`, `RsvpQuestionField.tsx` | RSVP form (name search, then the questions page by page, then thank-you) |
| `src/components/RsvpQuestionEditor.tsx` | The question editor at `/rsvp-admin` |
| `src/lib/rsvp-questions.ts`, `rsvp-question-store.ts` | Question types, checks, and where questions are stored |
| `src/components/Faq.tsx` | Expandable questions |
| `src/components/Nav.tsx` | Sticky top menu (links come from `weddingTabs` in `src/content.ts`) |
| `src/components/Reveal.tsx`, `SectionHeading.tsx`, `Wave.tsx`, `Countdown.tsx` | Small shared pieces |
| `src/app/api/rsvp/lookup/route.ts` | Finds a guest by name and returns only their party |
| `src/app/api/rsvp/submit/route.ts` | Validates and saves answers, refuses after the deadline |
| `src/lib/match.ts` | Name matching rules |
| `src/lib/store.ts` | Reads and writes RSVPs: Google Sheet in production, local JSON file in dev |
| `src/app/calendar.ics/route.ts` | "Add to calendar" file (all-day event) |
| `src/assets/*` | Photos and fonts. Home photo: `balloons-hero.webp` (desktop), `balloons-hero-mobile.webp` (phones) |
| `google/Code.gs`, `google/appsscript.json` | The Sheet's Apps Script. Edit here, then `npm run sheet:deploy` (section 5, "Update the Sheet script") |
| `.clasp.json`, `scripts/deploy-sheet-script.mjs` | Links the repo to the Sheet's script (Script ID) and deploys it |
| `scripts/seed-local.mjs` | Builds local test data (`npm run seed`) |
| `src/app/share`, `src/components/ShareUploader.tsx` | Guest photo upload page (the QR code on the tables opens this) |
| `src/app/live`, `src/components/Slideshow.tsx` | Projector slideshow, auto-refreshing |
| `src/app/photo-admin`, `src/components/PhotoAdmin.tsx` | PJ and Jedah only: all photos, hide from the slideshow |
| `src/app/photo-cards`, `src/components/PrintCards.tsx` | Printable QR table cards |
| `src/app/gallery`, `src/components/Gallery.tsx` | Guest gallery: every non-hidden photo, tap to view and download (linked from `/share`) |
| `src/app/api/photos/*` | Sign an upload, list, image, hide, links for the cards |
| `src/lib/photos.ts` | Photo storage: Cloudflare R2 in production, `data/photos` locally |
| `scripts/download-photos.mjs` | `npm run photos:download`: saves every photo to `data/photos-export` |

## 3. Safety rules (non-negotiable)

1. **The repo is public.** Never commit guest names, emails, RSVP answers, the Apps Script URL, or the secret.
   `data/` and `.env*` are git-ignored on purpose. Don't weaken `.gitignore`. Before every commit, run `git status` and read the list.
2. **Don't make the repo private.** On Vercel's free plan, collaborators' commits to a private repo don't deploy, so Jedah's edits would stop going live.
3. **Every push to `main` goes live in about a minute.** If the build fails, Vercel keeps the previous version up. A build that passes but says something wrong does go live; **only PJ can roll back** (Vercel > Deployments > Instant Rollback).
4. **Keep the Google Sheet structure as it is.** The tab must be named `Guests`, and these headers must exist:
   `ID | Name | Attending | Night Before | Dietary | Message` (`Nickname`, `Updated At` and `Additional RSVP Answers` are optional).
   The script finds columns by header name (case and extra spaces don't matter), so column order doesn't matter and extra
   columns (Side, Role, Room, ...) are fine. **Deleting or renaming a required header breaks every RSVP lookup** until it's back.
   Never edit or reuse an `ID`. There is no `Party` grouping any more (dropped 2026-12-03): everyone RSVPs for themselves.
5. **Don't loosen the privacy of the RSVP lookup.** Don't add autocomplete, guest-list endpoints, or "did you mean" suggestions that reveal other guests' names. A surname alone matching nobody is intentional.
6. **Keep `robots: noindex`** in `layout.tsx`. It's a private event.
7. **No trackers or analytics** that collect guest data unless Jedah and PJ both agree.
8. **No force-pushes to `main`**, and never rewrite published history.
9. **Facts:** never make up dates, times, prices, addresses or policies. Ask Jedah.

## 4. Workflow

### Setup (once)

```bash
git clone https://github.com/pjudal/wedding-site.git
cd wedding-site
npm install
npm run seed        # no guest list locally -> uses data/guest-list.example.csv (Juan Dela Cruz, etc.)
npm run dev         # http://localhost:3000
```

Locally, RSVPs go to `data/guests.local.json` (git-ignored). Test with the example names, for example "Juan Dela Cruz".
`npm run seed -- --reset` clears local test answers.

**Testing against the real Sheet locally** (rarely needed): create `.env.local` from `.env.example`.
Jedah is an editor of the Sheet, so she can find both values herself in Extensions > Apps Script:
the URL is under Deploy > Manage deployments (ends in `/exec`), and the secret is under Project Settings > Script properties > `SECRET`.
Any test RSVP you send this way lands in the real Sheet, so clear the test row afterwards and tell Jedah.

### Before every push

```bash
npm run lint && npx tsc --noEmit && npm run build
```

`npm run build` needs the four `R2_*` values in `.env.local`. Without them it stops on `/photos` with "Photo storage is not
configured". That one error is expected and Vercel builds fine; any other build error is real.

Then look at the change in `npm run dev`, at both desktop width and a phone width (about 390px).
Vercel preview links for branches may need PJ's Vercel login, so **local testing is the review step**.
Small text edits can go straight to `main`. For bigger changes, work on a branch, test locally, then merge.

### Git

- Commit as Jedah, with her own name and email. To keep her email out of the public history, use her GitHub no-reply address and turn on "Keep my email addresses private" in GitHub settings.
- Write clear, plain commit messages.

## 5. Common tasks

### Change wording, schedule, dress code, FAQ, deadline or price
Edit `src/content.ts` only.
- `weddingTimeline`: the three days, each with `{ label, time }` events. Icons are matched by label in `Schedule.tsx`
  (`eventIcons`), so when you rename an event, rename it there too.
- `site.dressCode`, `attireToAvoid`, `outfitIdeas`, palettes: the dress code.
- `faqs`: add or edit `{ q, a }` entries.
- **Deadline:** change **both** `rsvpDeadline` (ISO, keep `+08:00` for Philippine time; both the form and the server check it) and `rsvpDeadlineLabel` (the text shown). Then check
  the RSVP questions in `/rsvp-admin`: they mention dates too (the payment option) and don't update by themselves.
- **Exact venue:** paste the Google Maps share link into `mapsUrl`.
- The ceremony time is set (4:30 PM), so consider updating `src/app/calendar.ics/route.ts` from an all-day event to a timed one (`DTSTART:20270321T083000Z`, for example).

### Manage guests (no code, no deploy)
In the Google Sheet `Guests` tab:
- **Add:** type the name in a new row. The `ID` fills in automatically the first time anyone searches the site.
- Everyone RSVPs for themselves (no grouping).
- **Remove:** delete the row. Their past answers stay in the `Log` tab.
- Changes take effect on the site immediately.

### Replace the home photo
Swap `src/assets/balloons-hero.webp` (desktop, landscape) and `src/assets/balloons-hero-mobile.webp` (phones, portrait),
keeping the filenames. The phone crop is tuned in `Hero.tsx` (the `max-md:` classes), so check it at about 390px wide.
The names sit over the top of the photo, so a light, plain top area works best.

### Music
The playlist is at the top of `src/components/SiteMusic.tsx`; the files are in `public/`. It starts after the welcome scene and
keeps playing between pages. Pages in the `QUIET` list there (admin and guest photo pages) have no music.
Phones only allow sound after a tap, which is why the welcome drag calls `unlockSiteMusic()`. Keep that call.

### Our Favorite Firsts (`/firsts-admin`)
Save keeps an online draft; Publish shows it to guests. Every memory needs a photo, title, date and story before publishing.
Unlike the album it doesn't merge: if another device saved a newer draft, saving is refused and you need to reload.
It uses the same optional `ALBUM_DRAFT_KEY` as the album.

### Add a new section or page
1. Create `src/components/MySection.tsx`. Copy the structure of `Stay.tsx` or `Faq.tsx`: `<section id="...">`, then `SectionHeading`, then content wrapped in `Reveal`.
2. Add it to the page it belongs on (`src/app/page.tsx`, `WeddingDetails.tsx`, `Travel.tsx`, ...).
3. For a whole new page: add it to `weddingPages` and `weddingTabs` in `src/content.ts`, and render it in
   `src/app/[section]/page.tsx`.
4. Put the text in `src/content.ts`, not in the component.
5. Gallery images go in `src/assets/`. Use `next/image` with a static import so you get automatic resizing and blur placeholders.

### Guest photos (QR cards, upload page, guest gallery, projector slideshow)

How it works:

```
QR card on table -> /share (no login) -> phone shrinks each photo to 2560px JPEG (drops GPS/EXIF)
   -> /api/photos/sign gives a 15-minute signed URL -> phone uploads straight to Cloudflare R2 (bucket in PJ's account)
Laptop on projector -> /live -> checks for new photos every 10s, new ones show next, then shuffles through all
Guests -> /gallery (button on /share) -> every non-hidden photo, newest first, tap to view big + Download
PJ / Jedah -> /photo-admin -> Hide (off the big screen + gallery, file kept) or Delete (gone for good), print cards, links
```

- **Passwords are OFF (PJ's choice, 2026-11-25).** `/share`, `/live`, `/photo-admin` and `/photo-cards` open for anyone with the address.
  They can be turned back on with two optional Vercel env vars (never in the repo), then a redeploy:
  `PHOTO_KEY` (guests: added to the QR link as `?k=`, needed for `/share` and `/live`) and `PHOTO_ADMIN_KEY`
  (PJ and Jedah: `/photo-admin` asks for it once per device). Each one is independent; unset = open.
  **Decide before printing the QR cards.** The card holds the link as it was at print time: adding or changing
  `PHOTO_KEY` afterwards breaks every printed card.
- Locally, nothing needs setting up: photos go to `data/photos` (git-ignored) and the pages open at
  http://localhost:3000/share, /live, /photo-admin, /photo-cards. Set `PHOTO_KEY`/`PHOTO_ADMIN_KEY` in `.env.local` to test with passwords.
- Wording on the upload page, cards and slideshow lives in `photos` in `src/content.ts`.
- These pages (`/share`, `/gallery`, `/live`, `/photo-admin`, `/photo-cards`) deliberately have **no site menu or footer**: `src/components/SiteChrome.tsx` hides them there. If you add a page that also should stand alone, add it to the list in that file. They are also not linked from the menu on purpose: guests get in through the QR code.
- Bucket layout: `photos/<timestamp>-<random>--<name, base64url>.jpg`, `thumbs/<id>.jpg` (480px preview made on the phone,
  used by the gallery and admin grid; older uploads have none and fall back to the full photo), plus empty `hidden/<id>` markers.
- **While `PHOTO_ADMIN_KEY` is unset, anyone who finds `/photo-admin` can hide or delete photos.** Setting it only protects the
  admin page and does not affect the printed QR cards, so it can be turned on at any time.
- Photos only, no videos, on purpose. Guests can pick JPEG, PNG, WebP or **HEIC/HEIF** (iPhone, some Samsungs); everything is
  converted to JPEG on the phone before upload. HEIC is converted with `heic-to` (~3 MB), loaded only when someone picks a HEIC
  photo the browser can't read itself, so other guests never download it.

**One-time setup (PJ, needs a Cloudflare login):**
1. Cloudflare dashboard > R2 > create bucket `pj-jedah-wedding-photos` (location: Automatic). Keep public access **off**.
2. Bucket > Settings > CORS policy:
   `[{"AllowedOrigins":["https://pj-jedah-wedding.vercel.app","http://localhost:3000"],"AllowedMethods":["PUT","GET"],"AllowedHeaders":["content-type"],"MaxAgeSeconds":3600}]`
   (add the custom domain here too if you add one later).
3. R2 > Manage API tokens > Create API token: **Object Read & Write**, applied to that one bucket only. Copy the Access Key ID and Secret.
4. Vercel > Project > Settings > Environment Variables (Production): `R2_ACCOUNT_ID`, `R2_ACCESS_KEY_ID`, `R2_SECRET_ACCESS_KEY`,
   `R2_BUCKET`. Optional passwords: `PHOTO_KEY` (short random, keeps the QR simple), `PHOTO_ADMIN_KEY` (long random). Redeploy.
5. Open `/photo-admin` > Print table cards. Test-scan one card, upload a photo, check it on `/live`, hide it, then print.

**On the day:** open the slideshow link on the laptop, double-click (or press F) for full screen, plug in the projector, leave it.
Keep the laptop on power and turn off its sleep timer as a backup (the page also asks the browser to keep the screen awake).
A small yellow dot in the top-right corner means the laptop has lost internet; it keeps showing the photos it already has.

**After:** put the four `R2_*` values in `.env.local`, run `npm run photos:download`. Photos land in `data/photos-export/`
named by time and uploader (hidden ones in `hidden/`). Copy them to Google Photos or Drive by hand if you want them there.

### Photo album editor (`/album-admin`): syncing between devices

The editor syncs by itself, git style, so working on a phone and a laptop never overwrites the other device's work.
No key to type and no "save online" button.

- Each device keeps its own copy (IndexedDB) plus the last online version it saw (its "base").
- A moment after each edit, every 20 seconds, and whenever the tab comes back into focus or online, it **pulls** the online
  draft (`album/draft.json` in R2). If another device saved, it **merges**: page by page (pages have a stable `id`), field by
  field, photo slot by photo slot. Whatever only one device changed is kept. If both changed the very same thing, the device
  doing the merge wins. Then it **pushes**. The server refuses a push that isn't based on the latest version (409), and the
  device just pulls, merges and tries again.
- New photos are uploaded as soon as they're added and the draft points at the uploaded copy, so other devices see them.
- **Leaving the page** (switching apps, locking the phone, closing the tab) sends the latest edits straight away in a
  `keepalive` request, so work typed a second before leaving still reaches the other devices. (Not when new photos are
  still uploading or there's no signal: then they sync the next time that device opens the editor.)
- **Publish syncs first:** it pulls, merges and pushes, then publishes the merged album. If it can't reach the online draft
  it publishes nothing and says so, so a device can't publish a version missing work from the other devices.
- The status line under the buttons says "All changes saved and synced", "Saving and syncing…" or "Can't reach the online
  draft" (offline: edits stay on the device and sync later).
- The first time a device syncs, if it had its own older draft that differs from the online one, the online one wins and the
  device's copy is kept as "Download this device's older copy" (open it later with **Open draft** to bring it back).
- `ALBUM_DRAFT_KEY` (Vercel env, optional): unset = open, like `PHOTO_ADMIN_KEY`. Set = each device asks once and remembers it.
- **Publish album** is separate: guests only see what was last published.
- Code: merge logic in `src/lib/albumSync.ts`, sync loop in `src/components/PhotoAlbum.tsx`, storage in `src/lib/photos.ts`.

### Update the Sheet script (Apps Script)

The live RSVP lookup runs the script **deployed** in the Google Sheet, not the copy in this repo. Pushing to GitHub
does NOT update it. After changing `google/Code.gs`:

```bash
npm run sheet:deploy -- "what changed"
```

It pushes `google/` to the Sheet's script (Script ID in `.clasp.json`) and updates the **existing** web app deployment,
so the URL stays the same and no Vercel redeploy is needed. Check right after with a lookup on the live site.

- Needs `GOOGLE_SCRIPT_URL` in `.env.local`: the deployment ID is read from that URL. It is deliberately **not** in the
  repo (the repo is public and that ID is the script's address).
- Needs clasp signed in to a Google account that can edit the Sheet: `npx -y @google/clasp@2.4.2 login` (browser sign-in,
  once per computer). The first time, also turn on "Google Apps Script API" at https://script.google.com/home/usersettings.
- `clasp push` overwrites the code in the Apps Script editor. Make code changes in the repo, never only in the editor.
  If someone did edit it there, `npx -y @google/clasp@2.4.2 pull` first (it writes into `google/`) and review the diff.
- Never use "New deployment": that makes a new URL and the site keeps calling the old one.
- Manual fallback (no clasp): Extensions > Apps Script, paste `google/Code.gs`, save, then **Deploy > Manage deployments >
  edit (pencil) > Version: New version > Deploy**.

### Change colors or fonts
Colors are tokens in `globals.css` (`@theme`). Change a value there and it updates everywhere.
Fonts are set in `layout.tsx` through `next/font/google`.
Keep text readable: dark text (`dusk-900`/`dusk-950`) on light backgrounds, `cream` on the blue section.

### Change the RSVP questions (`/rsvp-admin`, no code)
Publishing is live immediately. Questions can depend on earlier answers, start a new page, and be text, email, Philippine
mobile number, choices, instructions, an image or a QR code. The limit is 20 fields, and the form is at 20 now.

**Guests have already answered, so be careful when rewording:**
- **Question text is also the Sheet column name**, unless "Sheet column" is filled in. Before rewording a question people have
  answered, put the old wording in its "Sheet column" box. Otherwise new answers go into a new column.
- **Rewording an option** leaves earlier answers in the Sheet with the old text. A guest who comes back to edit finds that one
  answer empty and the rest filled in (since 2026-12-17; before that the whole form came back empty).
- **Edit the existing question; don't delete and re-add it.** Saved answers are matched by the question's hidden id.
- Two people editing at the same time overwrite each other. The last one to publish wins.
- The "stay the night before" question keeps its old column name with "March 20, 2026" on purpose. Don't rename that column.

## 6. How the RSVP matching works (`src/lib/match.ts`)

The site checks a typed name against the guest list in this order, and only returns a result if exactly one guest matches:
1. Exact full name. Case, accents and punctuation are ignored.
2. All typed words appear in the name ("Maria Santos" finds "Maria Clara Reyes Santos"). A single word only matches someone whose whole name is one word.
3. Small typo allowance, measured on what the guest typed: 1 letter off for 6 to 11 characters, 2 letters for 12 or more, and none for shorter input.

If two guests could match, the guest is asked to type their full name. When a match is found, the browser gets that guest's party only: ids, names and their previous answers, so they can edit until the deadline.

## 7. People

- **PJ:** owns the GitHub repo, the Vercel account (domain, environment variables, rollback, preview access), and the Google Sheet.
- **Jedah:** collaborator on GitHub and editor on the Sheet. She decides wording and content.

## 8. Known open items (updated 2026-12-17)

**For Jedah (added by PJ's agent 2026-12-03):**

- [ ] Set up the Sheet deploy on this computer once, if not done yet (section 5, "Update the Sheet script"): `GOOGLE_SCRIPT_URL` and
      `GOOGLE_SCRIPT_SECRET` in `.env.local`, `npx -y @google/clasp@2.4.2 login` with her Google account, and
      "Google Apps Script API" On at https://script.google.com/home/usersettings. Then try `npm run sheet:deploy` with
      no code changes and check a live lookup still works. The deployment runs as PJ; if Google refuses her deploy, use
      the manual fallback in that section and tell PJ.

**General:**

- [ ] The `TODO`s in `src/content.ts` (see section 1)
- [ ] The Sheet's `Log` tab has test rows from setup that can be deleted
- [ ] Optional: custom domain (PJ, through Vercel)
- [ ] Guest photos: decide on passwords, then test-scan one printed card with a real iPhone and Android before printing them all
- [ ] Guest photos: check mobile signal / wifi at the venue; uploads need internet
