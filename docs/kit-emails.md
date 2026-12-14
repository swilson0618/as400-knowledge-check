# AS400 Guide emails (Kit)

Draft copy for the Kit sequence **"AS400 Guide (DRAFT, not live)"** (id 3014590). All three emails are saved in Kit as unpublished drafts. Nothing sends until Sarah publishes them and turns on an automation.

Band-specific lines use Liquid on the `as400_band` custom field, which `api/submit.js` sets to `Start now` (0–4), `Real exposure` (5–7) or `In good shape` (8–10). The band tags (`as400-band-0-4`, `-5-7`, `-8-10`) are there too, for segments and for branching in an automation.

Placeholders to fill before publishing: `[GUIDE LINK]` (booklet PDF) and `[BOOKING LINK]` (GHL Discovery Call calendar).

After email 3, subscribers should move on to the case-study video drip and then The Huddle. The case-study drip doesn't exist in Kit yet, so email 3 only promises "a few short videos" without dates.

---

## Email 1: send immediately

**Subject:** Your AS400 guide, and where to start
**Preview:** You scored {{ subscriber.as400_score }} out of 10.

Hi {{ subscriber.first_name | default: "there" }},

Here's your copy of Before Your AS400 Expert Retires: [GUIDE LINK]

You scored {{ subscriber.as400_score }} out of 10 ({{ subscriber.as400_band }}). {% if subscriber.as400_first_gap != blank %}Based on your answers, the first place I'd look is this one: {{ subscriber.as400_first_gap }}{% endif %}

The checklist covers nine business areas. Don't try to do all of it at once. Pick the area your answers flagged first, book an hour with your expert and the person who owns that process, and write down what they do and why. A document is finished when someone else can follow it and get the same result.

{% if subscriber.as400_band == "Start now" %}With 0 to 4 yes answers, a planned retirement or an unplanned absence would put day-to-day operations at risk. If you'd like to talk through where to start, you can book a call with me here: [BOOKING LINK]{% elsif subscriber.as400_band == "Real exposure" %}You have real exposure, but you also have time. Most businesses can close gaps like yours within a year with an hour or two a week.{% else %}You're in better shape than most. The checklist is still worth an hour with your expert to confirm nothing has drifted.{% endif %}

Sarah

---

## Email 2: 2 days later

**Subject:** One outage in 14 years
**Preview:** What the AS400 taught me about reliable systems and the people behind them.

Hi {{ subscriber.first_name | default: "there" }},

In 14 years at Sysco, I saw our AS400 go down once. That one outage had a company president on a bridge call with updates every 15 minutes.

I tell that story because it shows two things at once. The system is very reliable, and the business depends on it completely. The people who know how it's set up are a different matter. In Fortra's 2026 survey of IBM i users, 69% said finding people with the skills to work on the platform was a top concern.

For food businesses, the part that worries me most is pricing. Customer-specific prices, contract and cost-plus formulas, rebates and deal programs often live partly in the system and partly in one person's head. When that person leaves, nobody can explain why a price is what it is, or what happens to margin when a cost changes. That's how key-person risk ends up costing margin without anyone noticing.

If your answers flagged pricing, start there. If they flagged something else, the same approach works: sit with the expert, record the reason behind each rule as well as the steps, and test the document by having someone else use it.

Reply and tell me which area worries you most. I read every reply.

Sarah

---

## Email 3: 3 days after email 2

**Subject:** What a 90-day capture looks like
**Preview:** Map, capture, prove it.

Hi {{ subscriber.first_name | default: "there" }},

Most of the work in the guide fits into three 30-day phases, with an hour or two a week from your expert and each process owner.

Days 1 to 30, map. List what lives in your expert's head, area by area, and rank it by what would hurt most if it stopped tomorrow.

Days 31 to 60, capture. Sit with the expert and the process owner, one area at a time. Record the steps and the reason behind each rule.

Days 61 to 90, prove it. Someone other than your expert does the job from the document. Anything they get stuck on goes back into the document. This is the phase that counts.

A few things help. Treat it as recognition of what your expert built, not an exit interview. Put the sessions in the calendar and take something else off their plate. Pair them with whoever will take over.

It pays off beyond retirement planning too. In my post-merger integration work, written processes were a big part of cutting integration time from about a year to 60 to 90 days. Buyers look for the same thing in diligence.

If you'd rather not run this alone, this is the work I do with founder-led food businesses. I sit with your expert and your process owners, starting with the area that matters most to margin, and leave you with documents your team will actually use. {% if subscriber.as400_band == "In good shape" %}If that's useful at some point, just reply.{% else %}You can book a call here: [BOOKING LINK]{% endif %}

Over the next couple of weeks I'll send a few short videos showing how I've worked through problems like this with other businesses.

Sarah
