[![make.fun](https://make.fun/badge/best-household-budget-site-20261126-1457.svg)](https://make.fun/bounty/best-household-budget-site-20261126-1457)
[![rank](https://make.fun/badge/best-household-budget-site-20261126-1457/muhamadfajar160299-ctrl/makefun-entry-household-budget-20261126/rank.svg)](https://make.fun/bounty/best-household-budget-site-20261126-1457)
[![reward](https://make.fun/badge/best-household-budget-site-20261126-1457/muhamadfajar160299-ctrl/makefun-entry-household-budget-20261126/reward.svg)](https://make.fun/bounty/best-household-budget-site-20261126-1457)

# FamilyWallet — Household Budget

A working household budget site for the Johnson family of Austin, Texas — two parents and two kids, ages 9 and 6 — for November 2026. Income $5,400, spending $4,410, savings $750, $240 left. Seven spending categories, six bills a month, four savings goals, a month-by-month planner and money tips, all with real figures and every control doing what it says.

## What it shows

- **Dashboard** — the four headline numbers, the November budget check (Food ran $110 over), a spending donut, budget-vs-actual bars, bills due, the goal in focus, the latest transactions and a six-month income-vs-spending bar chart.
- **Categories** — donut or bars, the full budget-vs-spent table, notes per category and an October-vs-November comparison.
- **Planner** — the November review, the December plan, and the $110 fix as a working control: move $110 of December's Health budget onto Food and the plan still balances.
- **Savings Goals** — Emergency Fund, Family Vacation, Laptop for the Kids and Kitchen Renovation, with progress bars and a goal in focus.
- **Transactions** — the month's spending, filterable by category.
- **Bills** — the schedule with All / Paid / Upcoming filters, Mark-paid buttons that stick, a December preview and bill totals by month.
- **Money Tips** — six habits tied to the family's own numbers.

The month selector switches between November and October 2026, each with its own figures. Marked-paid bills and the planner fix are saved in the browser.

## Run it

Serve `app/` with any static server and open `index.html`:

```sh
python3 -m http.server --directory app 8080
```

No build step, no network request, no framework. The site is plain HTML, CSS and JavaScript under `app/`, split into files with one job each (`data.js`, `charts.js`, `render.js`, `app.js`).

Every figure on the site is an example figure for this family, not official statistics and not financial advice.

## Entry

Built for the make.fun competition [Make the best household budget site](https://make.fun/bounty/best-household-budget-site-20261126-1457). `main.ts` copies `app/` and `screenshots/` to the output directory and writes `dossier.json` with `buildDossier` from `vendor/makefun-frontend.ts`.
