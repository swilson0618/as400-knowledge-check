// api/submit.js
// Vercel serverless function behind the email gate. Scores the raw answers,
// upserts the subscriber in Kit with the score fields, then applies two tags:
// the guide tag (everyone) and one score-band tag. Kit owns everything after
// that: guide delivery and the band emails start from those tags.
//
// No HubSpot (address book only) and no GHL (booking link only, on the page).
//
// Environment variables (Vercel > Settings > Environment Variables):
//   KIT_API_KEY         Kit v4 key (Settings > Developer). V4 keys are NOT v3 compatible.
//   KIT_TAG_GUIDE       tag id for "as400-guide" (everyone who opts in)
//   KIT_TAG_BAND_0_4    tag id for "as400-band-0-4"
//   KIT_TAG_BAND_5_7    tag id for "as400-band-5-7"
//   KIT_TAG_BAND_8_10   tag id for "as400-band-8-10"
//   ALERT_EMAIL         optional. Where to send a failure notice when Kit rejects a
//                       sign-up (Vercel Hobby keeps runtime logs for one hour).
//   RESEND_API_KEY      optional, only needed for ALERT_EMAIL
//   FROM_EMAIL          optional, only needed for ALERT_EMAIL

import { score, complete, AREAS } from "../src/scoring.js";

const BAND_TAG_ENV = { "0-4": "KIT_TAG_BAND_0_4", "5-7": "KIT_TAG_BAND_5_7", "8-10": "KIT_TAG_BAND_8_10" };

const escapeHtml = (s) => String(s).replace(/[&<>"]/g, (c) =>
  ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]));

const clip = (s, n) => (typeof s === "string" ? s.trim().slice(0, n) : "");

async function kit(path, body) {
  const res = await fetch(`https://api.kit.com/v4/${path}`, {
    method: "POST",
    headers: { "Content-Type": "application/json", "X-Kit-Api-Key": process.env.KIT_API_KEY },
    body: JSON.stringify(body),
  });
  if (!res.ok) throw new Error(`${path} ${res.status}: ${await res.text()}`);
  return res;
}

export default async function handler(req, res) {
  if (req.method !== "POST") return res.status(405).json({ error: "Method not allowed" });

  const d = req.body || {};
  // Kit matches on the address, so normalise it before Kit sees it.
  const email = typeof d.email === "string" ? d.email.trim().toLowerCase() : "";
  const firstName = clip(d.firstName, 80);
  const company = clip(d.company, 120);
  const answers = d.answers && typeof d.answers === "object" ? d.answers : null;

  if (!email || !/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(email))
    return res.status(400).json({ error: "Enter a valid email address." });
  if (!answers || !complete(answers))
    return res.status(400).json({ error: "Invalid submission." });

  // Score on the server from the raw answers. Never trust a score in the payload.
  const r = score(answers);
  const results = {};
  const errors = {};

  /* -------- KIT -------- */
  // Order matters: create (Kit v4 create is an upsert), THEN tag. Tagging an
  // address Kit doesn't know yet fails. Tag calls are idempotent.
  try {
    if (!process.env.KIT_API_KEY) throw new Error("KIT_API_KEY is not set");
    const guideTag = process.env.KIT_TAG_GUIDE;
    const bandTag = process.env[BAND_TAG_ENV[r.band.key]];
    if (!guideTag) throw new Error("KIT_TAG_GUIDE is not set");
    if (!bandTag) throw new Error(`${BAND_TAG_ENV[r.band.key]} is not set`);

    await kit("subscribers", {
      email_address: email, first_name: firstName || undefined, state: "active",
      fields: {
        as400_score: String(r.yes),
        as400_band: r.band.label,
        as400_first_gap: r.gaps[0] ? r.gaps[0].gap : "",
        as400_gap_areas: r.gapAreas.map((a) => AREAS[a]).join(", "),
        company: company || undefined,
      },
    });
    // Band tag before the guide tag: if a Kit automation starts on the guide
    // tag, the band tag is already there for it to branch on.
    await kit(`tags/${bandTag}/subscribers`, { email_address: email });
    await kit(`tags/${guideTag}/subscribers`, { email_address: email });
    results.kit = "ok";
  } catch (e) {
    console.error("KIT:", email, e.message);
    results.kit = "failed"; errors.kit = e.message;
  }

  /* -------- FAILURE NOTICE -------- */
  // The person never sees a failure, so somebody else has to.
  if (Object.keys(errors).length && process.env.ALERT_EMAIL && process.env.RESEND_API_KEY) {
    try {
      const a = await fetch("https://api.resend.com/emails", {
        method: "POST",
        headers: { "Content-Type": "application/json", Authorization: `Bearer ${process.env.RESEND_API_KEY}` },
        body: JSON.stringify({
          from: process.env.FROM_EMAIL,
          to: [process.env.ALERT_EMAIL],
          subject: "AS400 assessment sign-up did not reach Kit",
          html: `<p>An AS400 knowledge-check sign-up did not reach Kit. Add them by hand.</p>
            <p>Email: ${escapeHtml(email)}<br>Name: ${escapeHtml(firstName)}<br>Company: ${escapeHtml(company)}<br>
            Score: ${r.yes}/10 (${escapeHtml(r.band.label)})</p>
            <p>${escapeHtml(String(errors.kit)).slice(0, 2000)}</p>`,
        }),
      });
      if (!a.ok) console.error("ALERT:", a.status, await a.text());
    } catch (e) { console.error("ALERT:", e.message); }
  }

  // Always 200. If Kit is down the person still gets their results page.
  return res.status(200).json({ ok: true, band: r.band.key, results });
}
