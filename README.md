# Pocket Cookie 🐱

**A personal expense tracker with my own cat, Cookie, whose mood shows how my week's spending is going.**

[中文说明](README.zh-CN.md)

<p align="center">
  <img src="docs/images/cookie-concept-moods.jpg" width="420" alt="Cookie mood concept sheet: 12 expressions of a silver cat">
</p>

> 🎬 A demo video is coming soon.

---

## Why I built it

1. **No app fit my habits.** I have kept a ledger for years, but no tracker matched how I actually live. I write records in Chinese and English mixed together ("奶茶 8", "Opal 4.20"), and I want to see my everyday spending **without rent**, which otherwise hides everything else.
2. **I wanted it to feel like mine.** So the main character is my own cat. Cookie's mood changes with my money: calm when I'm on track, begging near the budget, shocked when I go over.
3. **Logging has to be effortless.** One line of text, my voice, or a photo of a receipt is enough.
4. **I exchange money often.** I move money from China to Australia, and I wanted help deciding when to exchange.

## Highlights

| | Feature | What it does |
|---|---|---|
| 🐱 | **My pet as the main character** | 15 Cookie moods and actions, chosen by this week's spending against my weekly budget |
| 📱 | **iPhone Home Screen widget** | Cookie's face and this week's spending, without opening the app |
| 🤖 | **Chat with Cookie** | Ask in Chinese or English, like “how much on coffee in the last 3 months?” Cookie works out what you mean, the app adds up the records itself, so the sums are exact. *This week's tip* gives 1–2 tips; a weekly AI report adds a forecast and a target per category |
| 📸 | **Photo, voice or one line** | Scan a receipt, speak, or type `lunch 18.50, opal 4.20`; Chinese and English both work |
| 💵 | **Money in, the same way** | `工资 1200`, `朋友还钱 50` or `+50 refund` is saved as income, which never counts against the budget. Stats shows money in by source, what is left over, and a money-in line on the 12-month chart |
| 🗓️ | **Late entries** | `12.20 coffee 12.1` files a coffee under 20 Dec, even when I log it a day later |
| 🏠 | **Rent kept apart** | Charts stack rent under everyday spending; totals read like `$1,250 ($350 without rent)` |
| 📊 | **Week, month and year views** | This week by day, by category, and the last 12 months |
| 💸 | **PayID card** | Makes a "pay me" card with my PayID and the amount, to screenshot and send to friends |
| 💱 | **Exchange tracker and alert** | Logs each AUD→CNY exchange, compares today's rate with my average, and emails me when the rate crosses my lines |
| ⏰ | **Gentle reminders** | An 8 pm phone pop-up if I haven't logged today, or if I've used 85% of the week's budget |
| 📧 | **Weekly report** | Every Monday 7 am in Gmail and Notion: one-line summary, last week by category, next week's forecast and plan |

## Cookie's moods

<p align="center">
  <img src="docs/images/cookie-concept-poses.jpg" width="420" alt="Cookie pose concept sheet: sleeping, eating, peeking from a bag, celebrating">
</p>

<!-- Comparison picture: add docs/images/cookie-comparison.jpg here -->

| Shown all the time (this week's spending) | Shown for a few seconds (what I just did) | Special moments |
|---|---|---|
| 😄 Happy: spending slower than the week | 🍪 Eating: I just logged a record | 👋 Waving: first visit of the day |
| 😌 Lying down: spending a little fast | 🤔 Thinking: waiting for Ask Cookie | 👀 Peeking from a bag: 2 days without a record |
| 🥺 Begging: 85% of the budget used | ❤️ Love: tap her while under budget | 😴 Asleep: after 11 pm |
| 😲 Shocked: over budget | 🫂 Comfort: tap her while over budget | 💪 Cheering: a new week starts |
| 😡 Angry: 50% or more over budget | 🎉 Party: last week stayed under budget | 😭 Sad: two weeks over budget in a row |

## How it works

```mermaid
flowchart LR
  A[Pocket Cookie page<br/>phone or computer] -->|records, settings| S[(Claude artifact store)]
  A -->|receipt photo, voice text, Ask Cookie| AI[Claude AI]
  S --> W[Widget refresh<br/>12:00 and 18:00]
  S --> R[Weekly report<br/>Mon 07:00]
  S --> E[Evening reminder<br/>20:00]
  FX[AUD→CNY rate] --> F[FX alert<br/>weekdays]
  W --> I[iPhone widget]
  R --> G[Gmail] & N[Notion]
  E --> C[Google Calendar pop-up]
  F --> G
```

- **The app** is one page of plain HTML, CSS and JavaScript (no framework), made as a Claude artifact. It works on a phone (added to the Home Screen) and on a computer, and keeps data in the artifact's private store.
- **The AI parts** (reading a receipt, turning a sentence into records, Ask Cookie, checking the exchange rate) call Claude from the page.
- **The automations** are four Claude Code scheduled tasks. Each one only reads the ledger and writes to a single place. See [docs/automations.md](docs/automations.md).
- **The widget** is a Claude iPhone widget. Cookie's pictures are traced into flat shapes so they fit the widget. See [`widget/`](widget/).

## Product decisions

- **Weekly budget, not monthly.** A week is short enough to change course, and it gives Cookie a reason to react every day.
- **Rent, tuition and visa fees don't count** toward the weekly budget. They are large and fixed, and they would make every week look the same.
- **Dates are typed, not picked.** A separate "Paid on" date picker felt slow, so a date in front of the line (`12.20 coffee`) does the job.
- **The calendar for reminders.** A web page can't push to an iPhone, so the reminder is a short calendar event with an alert. Its title shows a percentage, never an amount, because it can appear on the lock screen.
- **No bill splitting.** I tried it in an earlier version. What I really needed was a quick way for friends to pay me back, so it became a PayID card.

## Repository

```
app/       index.html, app.js, cat-motion.js (Cookie's animation) and sample CSV files
widget/    the iPhone widget's source and settings
docs/      automations and concept pictures
```

The app runs inside Claude as an artifact (it uses the artifact store and Claude AI). Cookie's pictures are not in this repository: see [app/cats/README.md](app/cats/README.md).

## Privacy

My real records, exchange history and account details are not in this repository. The CSV files in `app/data/` are made-up samples.

## What's next

- Update the widget more often than twice a day
- A monthly report next to the weekly one
- Let other people bring their own pet

## License

Code under the MIT License. The Cookie character and pictures are © carriexie939, all rights reserved. See [LICENSE](LICENSE).
