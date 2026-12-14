# AS400 knowledge check

Scored self-assessment for the lead magnet **Before Your AS400 Expert Retires**. Ten yes/no questions from the guide, score out of 10, bands from the guide (8–10, 5–7, 0–4). Built on the same stack as `pricing-maturity-index`: Vite + React on Vercel, one serverless function, Kit for the audience.

## How it flows

1. The visitor answers the 10 questions and sees their score, band and a per-area bar. No email needed.
2. To see their gaps in order (with what "done" looks like for each) and get the guide, they enter first name, email and optionally company.
3. `api/submit.js` re-scores the raw answers on the server, upserts the subscriber in Kit with `as400_score`, `as400_band`, `as400_first_gap`, `as400_gap_areas` and `company`, then applies the band tag and the `as400-guide` tag (in that order, so an automation that starts on `as400-guide` can already branch on band).
4. Kit takes it from there: the guide delivery and band emails live in the Kit sequence **AS400 Guide (DRAFT, not live)**. Copy is in [`docs/kit-emails.md`](docs/kit-emails.md).
5. The results page links to the booking calendar (`VITE_BOOKING_URL`, the GHL Discovery Call calendar). That link is the only GHL touchpoint. No HubSpot.

Scoring, bands, areas and gap text are in `src/scoring.js`, shared by the page and the function so they can't disagree. Gaps are ordered pricing first, then month-end, reporting, integrations, system care, people.

## Kit setup (already created Dec 14, 2026)

| What | Name | Id |
| --- | --- | --- |
| Tag | as400-guide | 27385017 |
| Tag | as400-band-0-4 | 27385018 |
| Tag | as400-band-5-7 | 27385019 |
| Tag | as400-band-8-10 | 27385020 |
| Custom fields | as400_score, as400_band, as400_first_gap, as400_gap_areas, company | |
| Sequence (3 unpublished emails) | AS400 Guide (DRAFT, not live) | 3014590 |

No automation exists yet, so nobody can enter the sequence. To go live: fill `[GUIDE LINK]` and `[BOOKING LINK]` in the three emails, check the preview renders the first-name fallback and band lines, publish the emails, then create a Kit automation: trigger "tag added: as400-guide", action "subscribe to sequence AS400 Guide".

## Environment variables (Vercel)

| Variable | Value |
| --- | --- |
| `KIT_API_KEY` | Kit v4 key (same kind PMI uses) |
| `KIT_TAG_GUIDE` | 27385017 |
| `KIT_TAG_BAND_0_4` | 27385018 |
| `KIT_TAG_BAND_5_7` | 27385019 |
| `KIT_TAG_BAND_8_10` | 27385020 |
| `VITE_BOOKING_URL` | GHL Discovery Call link, once the calendar is live (until then the button goes to brightpointoperations.com) |
| `VITE_GUIDE_URL` | Booklet PDF link, once it exists (until then the page says the guide is on its way by email) |
| `ALERT_EMAIL`, `RESEND_API_KEY`, `FROM_EMAIL` | Optional. Emails you if a sign-up fails to reach Kit. |

Set in the Vercel project `as400-knowledge-check` on Dec 14 2026 for all environments: `KIT_API_KEY` (Sensitive), the four tag IDs, and `VITE_BOOKING_URL` = the 60-minute Calendly event "AS400 Knowledge Risk Call - Brightpoint" (swap for the GHL link once that calendar is live). `VITE_GUIDE_URL` = `/before-your-as400-expert-retires.pdf` (the booklet, served from `public/`). The alert variables are still unset.

No keys are in the code. `VITE_` variables are baked in at build time, so redeploy after changing them.

## Develop

```
npm ci
npm test        # scoring tests
npm run lint
npm run dev     # page only; /api needs `vercel dev`
npm run build
```
