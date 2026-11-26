# DompetKeluarga — Anggaran Rumah Tangga

[![Make.fun](https://make.fun/badge/best-household-budget-site-20261126-1457.svg)](https://make.fun/bounty/best-household-budget-site-20261126-1457)
[![Rank](https://make.fun/badge/best-household-budget-site-20261126-1457/muhamadfajar160299-ctrl/makefun-entry-household-budget-20261126/rank.svg)](https://make.fun/bounty/best-household-budget-site-20261126-1457)
[![Reward](https://make.fun/badge/best-household-budget-site-20261126-1457/muhamadfajar160299-ctrl/makefun-entry-household-budget-20261126/reward.svg)](https://make.fun/bounty/best-household-budget-site-20261126-1457)

A household budget site for an example Indonesian family (Keluarga Santoso, Jakarta), built as plain static files under `app/` — no build step, no network request, works on desktop and on a phone. All figures are example figures for the example family, labelled as such on the site; nothing is presented as an official statistic.

## What it covers

- **Dasbor** — monthly income, expenses, savings and remaining money, savings rate, expense donut, budget-vs-actual bars, recent transactions.
- **Kategori** — expense categories with a donut/bar chart toggle and a per-category budget vs actual table.
- **Perencana** — editable budget per category, totals vs income, 50/30/20 guide.
- **Tujuan Tabungan** — savings goals with progress meters and add-contribution forms.
- **Transaksi** — add, edit and delete transactions, filter by category and month, search, sortable columns.
- **Tips Hemat** — practical money-saving tips for a household.

## Structure

- `app/index.html` — the shell: header, navigation, footer
- `app/data.js` — the example family's figures and transactions
- `app/charts.js` — hand-written SVG charts (donut, bars, line)
- `app/app.js` — hash routing and all controls
- `app/format.js` — rupiah formatting helpers
- `app/style.css` — the whole look
- `main.ts` — hands the site in: copies `app/` and `screenshots/` to the output directory and writes `dossier.json`

## Run it

Serve `app/` with any static server, for example:

```sh
python3 -m http.server 8080 --directory app
```

Then open http://localhost:8080 — no network requests are made.

## License

MIT — see [LICENSE](LICENSE).
