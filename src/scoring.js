// Scoring for the AS400 knowledge-risk self-assessment.
// Shared by the page (src/App.jsx) and the serverless function (api/submit.js),
// so the band a person sees and the band Kit tags them with can't drift apart.
// Questions, areas and "done when" lines come from the guide
// "Before Your AS400 Expert Retires" (self-assessment + checklist sections).

export const QUESTIONS = [
  { id: "monthEnd", area: "month-end",
    q: "If your system expert were away for a month, could month-end still close on time?",
    gap: "Month-end depends on one person.",
    fix: "List every month-end job, its order, timing and checks. Done when month-end closes with the expert away." },
  { id: "jobs", area: "month-end",
    q: "Is there a written list of every scheduled job, what it does and what order it runs in?",
    gap: "Scheduled jobs aren't written down.",
    fix: "Write down each job, what it does and the order it runs in. Done when a second person can run the schedule from the list." },
  { id: "pricing", area: "pricing",
    q: "Could someone else explain how a customer-specific price is calculated, start to finish?",
    gap: "Customer pricing logic lives in one head.",
    fix: "Document price levels, contracts, cost-plus formulas and overrides. Done when anyone can explain how a quoted price was reached, and every override has a reason and an owner." },
  { id: "rebates", area: "pricing",
    q: "Are your rebate, deal and promotion programs documented outside the system?",
    gap: "Rebates, deals and promotions aren't documented outside the system.",
    fix: "Write up program rules, accruals and payouts. Done when accruals tie out at month-end and every active deal has an owner and a claim process." },
  { id: "reports", area: "reporting",
    q: "Do you know which custom reports exist, who uses them and what decisions they support?",
    gap: "Nobody has a full list of the custom reports.",
    fix: "List each report, its purpose, its users and where it lives. Done when unused reports are retired and the rest are listed." },
  { id: "edi", area: "integrations",
    q: "Is there a current list of every EDI trading partner and who maintains each connection?",
    gap: "EDI partners and connections aren't listed.",
    fix: "Record every trading partner, document type and map. Done when a failed EDI message can be fixed by a second person." },
  { id: "restore", area: "system-care",
    q: "Has anyone restored your system from backup in the last 12 months to prove it works?",
    gap: "Backups haven't been proven with a restore.",
    fix: "Run and record a test restore. Done when a restore has been tested in the last 12 months." },
  { id: "contacts", area: "system-care",
    q: "Do you have a current contact list for your software vendor, business partner and hardware support?",
    gap: "There's no current list of who to call.",
    fix: "Collect vendor, business partner and hardware contacts with account details. Done when the list is current and stored outside the system." },
  { id: "access", area: "people",
    q: "Does at least one other person have the access and know-how to add a user or reset a password?",
    gap: "Only one person can manage users and passwords.",
    fix: "Confirm who holds admin authority. Done when at least two trusted people can reach the admin accounts, stored securely." },
  { id: "successor", area: "people",
    q: "Is someone already learning alongside your expert, with time set aside for it?",
    gap: "Nobody is learning alongside your expert.",
    fix: "Name a successor and protect their time. Done when it's in their calendar every week." },
];

export const AREAS = {
  "pricing": "Pricing and margin",
  "month-end": "Month-end and reporting",
  "reporting": "Reporting and BI",
  "integrations": "Integrations",
  "system-care": "System care",
  "people": "People and access",
};

// Gaps are shown in this order. Pricing comes first because it's where
// key-person risk turns into lost margin, and it's the work Brightpoint does.
export const AREA_ORDER = ["pricing", "month-end", "reporting", "integrations", "system-care", "people"];

// Bands from the guide, counted on "yes" answers. `key` is what Kit sees.
export const BANDS = [
  { min: 8, key: "8-10", label: "In good shape",
    note: "Use the checklist to fill the remaining gaps." },
  { min: 5, key: "5-7", label: "Real exposure",
    note: "Plan to close the gaps within the next year." },
  { min: 0, key: "0-4", label: "Start now",
    note: "A planned retirement, or an unplanned absence, would put day-to-day operations at risk." },
];

/** answers: { [questionId]: true | false }. Anything other than true counts as no. */
export function score(answers = {}) {
  const yes = QUESTIONS.filter((q) => answers[q.id] === true).length;
  const band = BANDS.find((b) => yes >= b.min);
  const gaps = QUESTIONS
    .filter((q) => answers[q.id] !== true)
    .sort((a, b) => AREA_ORDER.indexOf(a.area) - AREA_ORDER.indexOf(b.area));
  const gapAreas = [...new Set(gaps.map((g) => g.area))];
  return { yes, total: QUESTIONS.length, band, gaps, gapAreas };
}

/** True when every question has a yes/no answer. */
export function complete(answers = {}) {
  return QUESTIONS.every((q) => typeof answers[q.id] === "boolean");
}
