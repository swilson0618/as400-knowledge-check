import React, { useState, useMemo } from "react";
import { QUESTIONS, AREAS, score } from "./scoring";

const NAVY = "#05407B", SKY = "#0199D5", INK = "#0B1B2B",
      MUTED = "#5A6B7C", WASH = "#F4F7FA", LINE = "#DDE5EC";

// Set in Vercel > Settings > Environment Variables. Both are public links.
// VITE_BOOKING_URL: the GHL Discovery Call calendar once it's live.
// VITE_GUIDE_URL:   the booklet PDF. Until it exists, the page says it's on its way by email.
const BOOKING_URL = import.meta.env.VITE_BOOKING_URL || "";
const GUIDE_URL = import.meta.env.VITE_GUIDE_URL || "";

const EMAIL_RE = /^[^@\s]+@[^@\s]+\.[^@\s]+$/;

const Choice = ({ label, selected, onClick }) => (
  <button onClick={onClick} className="w-full text-left px-5 py-4 mb-3 transition-all"
    style={{ background: selected ? NAVY : "#fff", color: selected ? "#fff" : INK,
      border: `1px solid ${selected ? NAVY : LINE}`, borderRadius: 4, fontSize: 16,
      lineHeight: 1.45, cursor: "pointer" }}>
    <span className="flex items-center gap-3">
      <span style={{ width: 16, height: 16, flexShrink: 0, borderRadius: 8,
        border: `2px solid ${selected ? "#fff" : LINE}`, background: selected ? SKY : "transparent" }} />
      {label}
    </span>
  </button>
);

const Bar = ({ pct, color, h = 8 }) => (
  <div style={{ background: LINE, borderRadius: 99, height: h, overflow: "hidden" }}>
    <div style={{ width: `${Math.max(2, pct)}%`, height: "100%", background: color,
      borderRadius: 99, transition: "width .8s cubic-bezier(.2,.8,.2,1)" }} />
  </div>
);

const Shell = ({ children, wide }) => (
  <div style={{ minHeight: "100%", background: "#fff", padding: "48px 24px",
    fontFamily: "'Metropolis','Montserrat',system-ui,sans-serif" }}>
    <div style={{ maxWidth: wide ? 760 : 620, margin: "0 auto" }}>{children}</div>
  </div>
);

const Kicker = ({ children, color = SKY }) => (
  <div style={{ color, fontSize: 12, letterSpacing: 2, fontWeight: 700, marginBottom: 16 }}>{children}</div>
);

const CTA = ({ href, children }) => (
  <a href={href} target="_blank" rel="noreferrer"
    style={{ display: "inline-block", background: SKY, color: "#fff", borderRadius: 4,
      padding: "15px 30px", fontSize: 16, fontWeight: 700, textDecoration: "none" }}>
    {children}
  </a>
);

export default function AS400KnowledgeCheck() {
  const [step, setStep] = useState(-1);
  const [answers, setAnswers] = useState({});
  const [stage, setStage] = useState("free");
  const [firstName, setFirstName] = useState("");
  const [email, setEmail] = useState("");
  const [company, setCompany] = useState("");
  const [sending, setSending] = useState(false);
  const [err, setErr] = useState("");

  const total = QUESTIONS.length;
  const q = QUESTIONS[step];
  const r = useMemo(() => (step >= total ? score(answers) : null), [step, answers, total]);

  const answer = (v) => {
    setAnswers((p) => ({ ...p, [q.id]: v }));
    setTimeout(() => setStep((s) => s + 1), 180);
  };
  const reset = () => {
    setStep(-1); setAnswers({}); setStage("free");
    setFirstName(""); setEmail(""); setCompany(""); setErr("");
  };

  async function submit() {
    const clean = email.trim().toLowerCase();
    if (!EMAIL_RE.test(clean)) { setErr("Enter a valid email address."); return; }
    setErr(""); setSending(true);
    try {
      await fetch("/api/submit", {
        method: "POST", headers: { "Content-Type": "application/json" },
        // Only the raw answers go up. The server scores them itself.
        body: JSON.stringify({ email: clean, firstName: firstName.trim(), company: company.trim(), answers }),
      });
    } catch (e) {
      // Never block the person on a delivery failure. They get the page regardless.
      console.error(e);
    }
    setSending(false);
    setStage("full");
    window.scrollTo({ top: 0, behavior: "smooth" });
  }

  /* ---------------- INTRO ---------------- */
  if (step === -1)
    return (
      <Shell>
        <Kicker>BRIGHTPOINT OPERATIONS</Kicker>
        <h1 style={{ color: NAVY, fontSize: 42, lineHeight: 1.1, fontWeight: 800, letterSpacing: -1, marginBottom: 22 }}>
          Before Your AS400 Expert Retires
        </h1>
        <p style={{ color: INK, fontSize: 18, lineHeight: 1.6, marginBottom: 16 }}>
          Your AS400 will keep running for years. The question is whether anyone will still know
          how yours works once the person who built it up over decades retires.
        </p>
        <p style={{ color: MUTED, fontSize: 16, lineHeight: 1.6, marginBottom: 32 }}>
          Ten yes-or-no questions for owners, GMs and controllers of food businesses running on
          IBM i. About three minutes. You'll see how exposed you are and which areas to document first.
        </p>
        <button onClick={() => setStep(0)} className="px-8 py-4 transition-opacity hover:opacity-90"
          style={{ background: SKY, color: "#fff", border: "none", borderRadius: 4,
            fontSize: 16, fontWeight: 700, cursor: "pointer" }}>Start</button>
        <p style={{ color: MUTED, fontSize: 13, marginTop: 20 }}>No email needed to see your score.</p>
      </Shell>
    );

  /* ---------------- FULL RESULTS (after email) ---------------- */
  if (r && stage === "full") {
    const urgent = r.band.key !== "8-10";
    return (
      <Shell wide>
        <Kicker>YOUR FULL RESULTS</Kicker>
        <h1 style={{ color: NAVY, fontSize: 32, fontWeight: 800, letterSpacing: -0.8, marginBottom: 12, lineHeight: 1.2 }}>
          {r.yes} out of 10. Here's where to start.
        </h1>
        <p style={{ color: MUTED, fontSize: 16, lineHeight: 1.6, marginBottom: 30 }}>
          {GUIDE_URL
            ? <>The full guide, with the checklist for all nine business areas and the 90-day plan, is <a href={GUIDE_URL} target="_blank" rel="noreferrer" style={{ color: SKY, fontWeight: 700 }}>here to download</a>. A copy is on its way to {email.trim()}.</>
            : <>The full guide, with the checklist for all nine business areas and the 90-day plan, is on its way to {email.trim()}.</>}
        </p>

        {r.gaps.length === 0 ? (
          <div style={{ background: WASH, borderRadius: 6, padding: 26, marginBottom: 30 }}>
            <p style={{ color: INK, fontSize: 16, lineHeight: 1.6, margin: 0 }}>
              You answered yes to all ten. That's rare. The checklist in the guide goes a level
              deeper, area by area, and is worth an hour with your expert to confirm nothing has drifted.
            </p>
          </div>
        ) : (
          <>
            <h2 style={{ color: NAVY, fontSize: 21, fontWeight: 800, marginBottom: 6 }}>Your gaps, in the order to tackle them</h2>
            <p style={{ color: MUTED, fontSize: 15, marginBottom: 20, lineHeight: 1.55 }}>
              Each one is finished when someone other than your expert can follow the document and get the same result.
            </p>
            {r.gaps.map((g, i) => (
              <div key={g.id} style={{ background: WASH, borderRadius: 6, padding: 22, marginBottom: 14 }}>
                <div style={{ color: MUTED, fontSize: 11, letterSpacing: 1.5, fontWeight: 700, marginBottom: 6 }}>
                  {i + 1} · {AREAS[g.area].toUpperCase()}
                </div>
                <div style={{ color: NAVY, fontWeight: 800, fontSize: 17, marginBottom: 8 }}>{g.gap}</div>
                <p style={{ color: INK, fontSize: 15, lineHeight: 1.55, margin: 0 }}>{g.fix}</p>
              </div>
            ))}
          </>
        )}

        <div style={{ background: NAVY, borderRadius: 6, padding: 32, marginTop: 30 }}>
          <h2 style={{ color: "#fff", fontSize: 22, fontWeight: 800, marginBottom: 10 }}>
            {urgent ? "Talk it through before it's urgent" : "Want a second pair of eyes?"}
          </h2>
          <p style={{ color: "rgba(255,255,255,.82)", fontSize: 15.5, lineHeight: 1.6, marginBottom: 24 }}>
            {urgent
              ? "I spent 14 years running purchasing, finance and sales processes on an AS400. On a call we'll go through your answers, pick the first area to capture, and work out how to do it without pulling your expert off their day job."
              : "If you'd like to pressure-test the areas you said yes to, we can go through them together on a call."}
          </p>
          {BOOKING_URL
            ? <CTA href={BOOKING_URL}>Book a call</CTA>
            : <CTA href="https://www.brightpointoperations.com">Get in touch</CTA>}
          <p style={{ color: "rgba(255,255,255,.55)", fontSize: 13, marginTop: 18 }}>
            Sarah Wilson, Founder, Brightpoint Operations
          </p>
        </div>

        <button onClick={reset} style={{ background: "none", border: "none", color: MUTED,
          fontSize: 14, marginTop: 26, cursor: "pointer", textDecoration: "underline" }}>
          Start over
        </button>
      </Shell>
    );
  }

  /* ---------------- FREE RESULTS + EMAIL GATE ---------------- */
  if (r) {
    const areaCounts = Object.keys(AREAS)
      .map((k) => ({ k, n: r.gaps.filter((g) => g.area === k).length,
        of: QUESTIONS.filter((x) => x.area === k).length }));
    return (
      <Shell wide>
        <div style={{ background: NAVY, borderRadius: 6, padding: "40px 40px 36px", marginBottom: 32 }}>
          <Kicker>YOUR AS400 KNOWLEDGE-RISK SCORE</Kicker>
          <div className="flex items-end gap-5 flex-wrap" style={{ marginBottom: 8 }}>
            <div style={{ color: "#fff", fontSize: 82, fontWeight: 800, lineHeight: .85, letterSpacing: -3 }}>{r.yes}</div>
            <div style={{ color: "rgba(255,255,255,.55)", fontSize: 20, fontWeight: 600, paddingBottom: 6 }}>/ 10</div>
            <div style={{ color: SKY, fontSize: 26, fontWeight: 800, paddingBottom: 4, marginLeft: 8 }}>{r.band.label}</div>
          </div>
          <p style={{ color: "rgba(255,255,255,.8)", fontSize: 16, marginTop: 14, maxWidth: 540 }}>{r.band.note}</p>
        </div>

        <div className="grid gap-5 mb-10" style={{ gridTemplateColumns: "repeat(auto-fit,minmax(210px,1fr))" }}>
          {areaCounts.map(({ k, n, of }) => (
            <div key={k}>
              <div className="flex justify-between items-baseline mb-2">
                <span style={{ color: NAVY, fontWeight: 700, fontSize: 15 }}>{AREAS[k]}</span>
                <span style={{ color: MUTED, fontSize: 13, fontWeight: 600 }}>{of - n}/{of}</span>
              </div>
              <Bar pct={((of - n) / of) * 100} color={n ? SKY : NAVY} />
            </div>
          ))}
        </div>

        <p style={{ color: INK, fontSize: 16, lineHeight: 1.6, marginBottom: 30 }}>
          None of this means something is wrong. It's what happens when a capable person keeps a
          system running well for a long time. The goal is to make that knowledge shared before it has to be.
        </p>

        <div style={{ background: WASH, borderRadius: 6, padding: 34 }}>
          <h3 style={{ color: NAVY, fontSize: 24, fontWeight: 800, marginBottom: 12, lineHeight: 1.25 }}>
            Get your gaps in order, plus the full guide
          </h3>
          <p style={{ color: INK, fontSize: 16, lineHeight: 1.6, marginBottom: 22 }}>
            The next page lists {r.gaps.length ? `your ${r.gaps.length} gap${r.gaps.length === 1 ? "" : "s"}` : "what to check next"} in
            the order to tackle them, with what "done" looks like for each. We'll also email you the guide:
            the checklist across nine business areas, the 90-day plan, and how to work with a long-serving expert.
          </p>
          <div className="flex gap-3 flex-wrap mb-3">
            <input value={firstName} onChange={(e) => setFirstName(e.target.value)} placeholder="First name"
              style={{ flex: "1 1 150px", padding: "13px 16px", border: `1px solid ${LINE}`, borderRadius: 4, fontSize: 15, outline: "none" }} />
            <input value={company} onChange={(e) => setCompany(e.target.value)} placeholder="Company (optional)"
              style={{ flex: "1 1 180px", padding: "13px 16px", border: `1px solid ${LINE}`, borderRadius: 4, fontSize: 15, outline: "none" }} />
          </div>
          <div className="flex gap-3 flex-wrap mb-3">
            <input value={email} onChange={(e) => setEmail(e.target.value)} type="email" placeholder="you@company.com"
              onKeyDown={(e) => e.key === "Enter" && submit()}
              style={{ flex: "2 1 240px", padding: "13px 16px", border: `1px solid ${LINE}`, borderRadius: 4, fontSize: 15, outline: "none" }} />
            <button onClick={submit} disabled={sending}
              style={{ background: SKY, color: "#fff", border: "none", borderRadius: 4, padding: "13px 28px",
                fontSize: 15, fontWeight: 700, cursor: sending ? "wait" : "pointer", opacity: sending ? .7 : 1 }}>
              {sending ? "Working" : "Show me"}
            </button>
          </div>
          {err && <p style={{ color: "#B42318", fontSize: 14 }}>{err}</p>}
          <p style={{ color: MUTED, fontSize: 13, marginTop: 10 }}>
            You'll also get a few short emails from me on this topic. Unsubscribe any time.
          </p>
        </div>

        <button onClick={reset} style={{ background: "none", border: "none", color: MUTED,
          fontSize: 14, marginTop: 26, cursor: "pointer", textDecoration: "underline" }}>
          Start over
        </button>
      </Shell>
    );
  }

  /* ---------------- QUESTIONS ---------------- */
  return (
    <Shell>
      <div style={{ marginBottom: 34 }}>
        <div className="flex justify-between mb-2" style={{ fontSize: 12, color: MUTED, fontWeight: 600 }}>
          <span>{AREAS[q.area].toUpperCase()}</span>
          <span>{step + 1} / {total}</span>
        </div>
        <Bar pct={((step + 1) / total) * 100} color={SKY} h={4} />
      </div>

      <h2 style={{ color: NAVY, fontSize: 26, fontWeight: 800, lineHeight: 1.3, marginBottom: 26, letterSpacing: -.4 }}>
        {q.q}
      </h2>
      <Choice label="Yes" selected={answers[q.id] === true} onClick={() => answer(true)} />
      <Choice label="No, or I'm not sure" selected={answers[q.id] === false} onClick={() => answer(false)} />

      {step > 0 && (
        <button onClick={() => setStep((s) => s - 1)} style={{ background: "none", border: "none",
          color: MUTED, fontSize: 15, cursor: "pointer", marginTop: 20 }}>Back</button>
      )}
    </Shell>
  );
}
