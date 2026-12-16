# PJ & Jedah - wedding site

Multi-page wedding site with an RSVP name lookup, photo album, guest photo sharing and its own admin pages (full guide: `HANDOFF.md`). Next.js + Tailwind + Motion, hosted on Vercel (free),
RSVPs saved to a private Google Sheet through a small Apps Script.

**Use personal accounts only** (GitHub, Vercel, Google). Nothing here should touch work accounts.

## Run it locally

```bash
npm install
npm run seed          # builds the local guest list from data/guest-list.csv
npm run dev           # http://localhost:3000
```

Without Google settings, RSVPs are saved to `data/guests.local.json`, so you can test the whole flow offline.
`npm run seed -- --reset` clears test answers.

## Where to change things

| What | Where |
| --- | --- |
| All wording, date, venue, deadline, price, schedule, FAQ | `src/content.ts` (look for `TODO`) |
| RSVP questions | `/rsvp-admin` on the live site (not in the code) |
| Home photo | `src/assets/balloons-hero.webp` (desktop) and `balloons-hero-mobile.webp` (phones) |
| Colors | `src/app/globals.css` (`--color-dusk-*` = dusty blue, `--color-butter-*` = pastel yellow) |
| Pages and layout | `src/app/page.tsx` (home), `src/app/[section]/page.tsx` (the other pages), `src/components/*` |

## Guest list

`data/` is git-ignored, because it holds guests' names and answers. `data/guest-list.csv` is the working list:

- `ID` must be unique and never reused (G01, G02, ...). Rows added straight into the Google Sheet get an ID automatically.
- Everyone RSVPs for themselves. There is no `Party` grouping (dropped 2026-12-03); a `Party` column in the Sheet is ignored.
- Name lookup needs the full name, or first + last. A surname alone matches no one, on purpose.

## Connect the Google Sheet (needs your Google login)

1. `npm run seed` (also writes `data/sheet-import.csv`).
2. In Google Sheets (personal account), create a blank sheet. File > Import > Upload `data/sheet-import.csv` > "Replace current sheet". Rename the tab to **Guests**.
3. Extensions > Apps Script. Replace the code with `google/Code.gs`. Save.
4. Project Settings (gear) > Script properties > add `SECRET` = a long random string. To make one:
   `node -e "console.log(require('crypto').randomBytes(24).toString('hex'))"`
5. Deploy > New deployment > type **Web app**. Execute as **Me**, Who has access **Anyone**. Authorize, then copy the URL ending in `/exec`.
   (The URL is public but does nothing without the secret.)
6. Create `.env.local` from `.env.example` with that URL and secret, restart `npm run dev`, and do a test RSVP. It should appear in the sheet, with a history row in the **Log** tab.
7. If you edit `Code.gs` later: `npm run sheet:deploy` (see `HANDOFF.md`). The URL stays the same.

## Deploy to Vercel (needs GitHub + Vercel logins)

1. Push this folder to a GitHub repo. Ours is **public** on purpose (see `HANDOFF.md`, section 3).
2. On vercel.com, sign in with GitHub > Add New > Project > import the repo.
3. Add environment variables `GOOGLE_SCRIPT_URL` and `GOOGLE_SCRIPT_SECRET` (same values as `.env.local`). Deploy.
4. You get `https://<project>.vercel.app`. Every push to `main` redeploys. Other branches get private preview links.
5. Optional custom domain later (about $10-15 a year): Vercel > Project > Settings > Domains.

## Launched (December 2026)

Real guests are answering. Open items are in `HANDOFF.md`, section 8.
