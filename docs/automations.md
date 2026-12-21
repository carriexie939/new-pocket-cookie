# Automations

Pocket Cookie has no server of its own. The page saves records in its Claude artifact store, and four cloud scheduled tasks (Claude Code) read that store on a timetable. Each task only **reads** the ledger, and each one writes to one place only.

| Task | When (Sydney time) | Reads | Writes |
|---|---|---|---|
| Weekly report | Mondays 07:00 | Last week's records, settings | 1 email to my own Gmail, 1 private Notion page |
| Evening reminder | Every day 20:00 | Today's records, this week's total | At most 1 Google Calendar event with a pop-up |
| Widget refresh | Every day 12:00 and 18:00 | This week's records, settings | The widget's `data.json` |
| FX alert | Weekdays 13:00, 17:00, 21:00 | The AUD→CNY mid rate, my two alert lines | 1 email when the rate crosses a line, a row in a private sheet |

## Weekly report
- Opens with a one-sentence **Summary**: where to spend less next week.
- Last week's total against the weekly budget, by category, with record names as I typed them (Chinese and English).
- An AI **forecast** for next week, a target per category, and a short plan.
- Rent, tuition and visa costs are shown apart, so the weekly number is everyday spending only.

## Evening reminder
- If nothing was recorded today: "🐱 Cookie: you haven't logged today".
- If this week's spending reaches 85% of the budget: "🐱 Cookie: X% of this week's budget used" (once a week).
- The title shows a percentage, never a dollar amount, because it can appear on the lock screen.
- Why the calendar: a web page cannot send push notifications to an iPhone, but a calendar event with a pop-up alert can.

## Widget refresh
- Works out this week's spending, the 7 days, the last 6 weeks and the top categories, then publishes them as `data.json`.
- The iPhone widget draws Cookie's mood from that file (see `widget/`).

## FX alert
- I set two lines in Settings: "OK to exchange" and "Exchange more".
- When the rate is below a line, I get one email with the rate and a short note.
