// Section renderers for FamilyWallet. Each function takes the selected
// month's data and the app state and returns an HTML string for #view.
// Nothing here fetches anything: every figure comes from data.js.
import { CATEGORIES, TREND, BILL_TOTALS, DECEMBER_PLAN, CATEGORY_NOTES, TIPS, money, signed } from './data.js';
import { donut, trendBars, simpleBars } from './charts.js';

function cat(id) {
  return CATEGORIES.find((c) => c.id === id);
}

function diffLabel(budget, spent) {
  const d = budget - spent;
  if (d === 0) return '<span class="pill ok">On budget</span>';
  if (d < 0) return '<span class="pill bad">Over budget</span>';
  return '<span class="pill good">On track</span>';
}

function barRow(label, spent, budget, color, over) {
  const pct = Math.min(100, Math.round((spent / budget) * 100));
  return '<div class="bar-row">' +
    '<div class="bar-top"><span><span class="dot" style="background:' + color + '"></span>' + label + '</span>' +
    '<span class="bar-nums">' + money(spent) + ' / ' + money(budget) + '</span></div>' +
    '<div class="bar-track"><div class="bar-fill' + (over ? ' over' : '') + '" style="width:' + pct + '%;background:' + color + '"></div></div>' +
    '</div>';
}

function statCard(label, value, note) {
  return '<div class="stat"><div class="stat-label">' + label + '</div>' +
    '<div class="stat-value">' + value + '</div>' +
    '<div class="stat-note">' + note + '</div></div>';
}

function txRow(t) {
  const c = cat(t.cat);
  return '<div class="tx-row"><span class="tx-date">' + t.date + '</span>' +
    '<span class="tx-what">' + t.what + '</span>' +
    '<span class="tx-cat"><span class="dot" style="background:' + c.color + '"></span>' + c.name.split(' &')[0] + '</span>' +
    '<span class="tx-amt neg">' + signed(t.amount) + '</span></div>';
}

export function renderDashboard(m) {
  const goal = m.goals[0];
  const gpct = Math.round((goal.saved / goal.target) * 100);
  const due = m.bills.filter((b) => b.status === 'upcoming').slice(0, 3);
  return '' +
    '<h1>Dashboard — The Johnson Family</h1>' +
    '<p class="lede">Austin, Texas · Two parents and two kids, ages 9 and 6 · All figures are example figures for this family.</p>' +
    '<div class="alert">' + m.checkAlert + '</div>' +
    '<div class="stats">' +
    statCard('Income', money(m.income), m.incomeNote) +
    statCard('Spending', money(m.spending), 'Excluding savings') +
    statCard('Savings', money(m.savings), 'Savings rate ' + m.savingsRate + '%') +
    statCard('Money left', money(m.left), m.leftNote + '<br><strong>Safe to spend: ' + money(m.safePerDay) + ' a day for the last ' + m.safeDaysLeft + ' days of ' + m.label.split(' ')[0] + '</strong>') +
    '</div>' +
    '<div class="card check-card"><h2>' + m.short + ' budget check</h2><p>' + m.check + ' <span class="muted">As of ' + m.asOf + '.</span></p></div>' +
    '<div class="grid3">' +
    '<section class="card"><h2>Spending by category</h2><div class="donut-wrap">' + donut(m.spent, 144) + '</div><ul class="legend">' +
    CATEGORIES.slice(0, 6).map((c) => '<li><span class="dot" style="background:' + c.color + '"></span>' + c.name + '<strong>' + money(m.spent[c.id]) + ' · ' + Math.round((m.spent[c.id] / m.spending) * 1000) / 10 + '%</strong></li>').join('') +
    '</ul></section>' +
    '<section class="card"><h2>Budget vs actual</h2>' +
    CATEGORIES.map((c) => barRow(c.name, m.spent[c.id], m.budget[c.id], c.color, m.spent[c.id] > m.budget[c.id])).join('') +
    '</section>' +
    '<section class="card"><h2>Bills due</h2><p class="muted">All six ' + m.short + ' bills are paid (' + money(m.billsPaid) + ').</p>' +
    due.map((b) => '<div class="bill-line"><span>' + b.name + ' · due ' + b.due.replace(', 2026', '') + '</span><strong>' + money(b.amount) + '</strong></div>').join('') +
    '<p><strong>December total still due: ' + money(m.billsDue) + '</strong></p>' +
    '<p><a href="#/bills">See all bills →</a></p></section>' +
    '</div>' +
    '<div class="grid3">' +
    '<section class="card"><h2>Goal in focus</h2><p><strong>' + goal.name + '</strong> <span class="pill good">' + gpct + '% there</span></p>' +
    '<p><strong>' + money(goal.saved) + '</strong> saved of ' + money(goal.target) + ' target, ' + money(goal.target - goal.saved) + ' left.</p>' +
    '<div class="bar-track big"><div class="bar-fill" style="width:' + gpct + '%;background:#166534"></div></div>' +
    '<p class="muted">' + goal.note + '</p>' +
    '<p><a href="#/goals">See all savings goals →</a></p></section>' +
    '<section class="card"><h2>Latest transactions</h2>' +
    m.transactions.slice(0, 5).map(txRow).join('') +
    '<p><a href="#/transactions">See all transactions →</a></p></section>' +
    '<section class="card"><h2>6-month trend: income vs spending</h2>' +
    trendBars(TREND, 360, 112) +
    '<p class="legend-inline"><span class="swatch" style="background:#166534"></span> Income ' + money(m.income) + ' &nbsp; <span class="swatch" style="background:#d97706"></span> Spending</p>' +
    '<p class="muted">June–Sep are example history; Oct–Nov come from the transactions.</p></section>' +
    '</div>';
}

export function renderCategories(m, state) {
  const rows = CATEGORIES.map((c) => {
    const b = m.budget[c.id];
    const s = m.spent[c.id];
    const d = b - s;
    return '<tr><td><span class="dot" style="background:' + c.color + '"></span>' + c.name + '</td>' +
      '<td class="num">' + money(b) + '</td><td class="num">' + money(s) + '</td>' +
      '<td class="num">' + (d < 0 ? '−' : '+') + money(Math.abs(d)).slice(1) + '</td>' +
      '<td>' + diffLabel(b, s) + '</td>' +
      '<td><a href="#/transactions" data-cat="' + c.id + '">View transactions</a></td></tr>';
  }).join('');
  const compare = CATEGORIES.map((c) => {
    const oct = { food: 1580, housing: 1200, transport: 520, kids: 680, health: 210, fun: 180, savings: 750 }[c.id];
    const nov = m.spent[c.id];
    const delta = nov - oct;
    return '<tr><td><span class="dot" style="background:' + c.color + '"></span>' + c.name + '</td>' +
      '<td class="num">' + money(oct) + '</td><td class="num">' + money(nov) + '</td>' +
      '<td class="num">' + (delta >= 0 ? '+' : '−') + money(Math.abs(delta)).slice(1) + '</td></tr>';
  }).join('');
  return '' +
    '<h1>Spending categories</h1>' +
    '<p class="lede">Where the Johnsons\u2019 money goes in ' + m.label + '. All figures are example figures.</p>' +
    '<div class="grid2">' +
    '<section class="card"><h2>Chart <span class="seg"><button data-chart="donut" class="' + (state.chartMode === 'donut' ? 'on' : '') + '">Donut</button><button data-chart="bars" class="' + (state.chartMode === 'bars' ? 'on' : '') + '">Bars</button></span></h2>' +
    (state.chartMode === 'donut'
      ? '<div class="donut-wrap big">' + donut(m.spent, 210) + '</div><p class="muted">Savings is money set aside, not spending, so it is not part of this donut. It still shows in the table below.</p>'
      : '<div class="cat-bars">' + CATEGORIES.slice(0, 6).map((c) => barRow(c.name, m.spent[c.id], Math.max(m.spent[c.id], m.budget[c.id]), c.color, m.spent[c.id] > m.budget[c.id])).join('') + '</div>') +
    '</section>' +
    '<section class="card"><h2>Breakdown</h2><table class="tbl"><thead><tr><th>Category</th><th class="num">Budget</th><th class="num">Spent</th><th class="num">Difference</th><th>Status</th><th></th></tr></thead><tbody>' + rows + '</tbody></table></section>' +
    '</div>' +
    '<div class="grid2">' +
    '<section class="card"><h2>Notes per category</h2>' +
    CATEGORIES.map((c) => '<p><strong><span class="dot" style="background:' + c.color + '"></span>' + c.name + ':</strong> ' + CATEGORY_NOTES[c.id] + '</p>').join('') +
    '</section>' +
    '<section class="card"><h2>October vs November spending</h2><table class="tbl"><thead><tr><th>Category</th><th class="num">October</th><th class="num">November</th><th class="num">Change</th></tr></thead><tbody>' + compare + '</tbody></table>' +
    '<p class="muted">Food is the mover: $130 more in November, the three big grocery runs. Everything else moved less than $30.</p></section>' +
    '</div>';
}

export function renderPlanner(m, state) {
  const plan = DECEMBER_PLAN;
  const applied = state.fixApplied;
  const dec = {};
  for (const c of CATEGORIES) {
    dec[c.id] = plan.base[c.id];
  }
  if (applied) {
    dec[plan.fix.to] += plan.fix.amount;
    dec[plan.fix.from] -= plan.fix.amount;
  }
  const total = Object.values(dec).reduce((a, b) => a + b, 0);
  const rows = CATEGORIES.map((c) => '<tr><td><span class="dot" style="background:' + c.color + '"></span>' + c.name + '</td>' +
    '<td class="num">' + money(plan.base[c.id]) + '</td>' +
    '<td class="num"><strong>' + money(dec[c.id]) + '</strong></td></tr>').join('');
  return '' +
    '<h1>Planner — December 2026</h1>' +
    '<p class="lede">November is nearly done. Here is the plan for December, built from November\u2019s numbers.</p>' +
    '<div class="grid2">' +
    '<section class="card"><h2>November review</h2>' +
    '<p>' + m.check + '</p>' +
    '<p>Income <strong>' + money(m.income) + '</strong> · Spending <strong>' + money(m.spending) + '</strong> · Savings <strong>' + money(m.savings) + '</strong> · Left <strong>' + money(m.left) + '</strong></p>' +
    '<p class="muted">As of ' + m.asOf + '. December starts with the same $5,400 of income.</p>' +
    '<h3>December bills, already known</h3>' +
    '<p>Rent $700 (Dec 3), Electricity $285 (Dec 7), Water $95 (Dec 12), Internet $93 (Dec 18), Phone plan $96 (Dec 21), Streaming $54 (Dec 26) — <strong>' + money(m.billsDue) + ' in all</strong>, the same as November.</p>' +
    '</section>' +
    '<section class="card fix-card"><h2>The $110 fix</h2>' +
    (applied
      ? '<p class="applied">✓ Fix applied — Food\u2019s December budget is now <strong>$1,710</strong> and Health\u2019s is <strong>$190</strong>. The plan still balances at $5,400.</p>' +
        '<p>Health came in $150 under in November, so it can spare the $110. Food gets room for the big grocery runs; nothing else moves.</p>' +
        '<button class="btn" data-fix="undo">Undo the fix</button>'
      : '<p>Food ran <strong>$110 over</strong> in November. Move $110 of December\u2019s Health budget onto Food — Health drops from $300 to $190, Food rises from $1,600 to $1,710, and the December plan still adds up to the $5,400 income.</p>' +
        '<button class="btn primary" data-fix="apply">Apply the $110 fix</button>') +
    '<p class="muted">Saved in this browser — the fix stays applied when you come back.</p></section>' +
    '</div>' +
    '<section class="card"><h2>December budget' + (applied ? ' — with the fix applied' : ' — before the fix') + '</h2>' +
    '<table class="tbl"><thead><tr><th>Category</th><th class="num">November budget</th><th class="num">December budget</th></tr></thead><tbody>' + rows + '</tbody>' +
    '<tfoot><tr><td><strong>Total planned</strong></td><td></td><td class="num"><strong>' + money(total) + '</strong></td></tr></tfoot></table>' +
    '<p>December income <strong>' + money(plan.income) + '</strong> · Planned <strong>' + money(total) + '</strong> · ' + (total === plan.income ? 'The plan balances exactly.' : 'The plan is $' + (plan.income - total) + ' off — check the fix.') + '</p></section>';
}

export function renderGoals(m) {
  const totalSaved = m.goals.reduce((s, g) => s + g.saved, 0);
  const totalTarget = m.goals.reduce((s, g) => s + g.target, 0);
  const focus = m.goals[0];
  const fpct = Math.round((focus.saved / focus.target) * 100);
  return '' +
    '<h1>Savings goals</h1>' +
    '<p class="lede">What the Johnsons are saving for, in ' + m.label + '. ' + money(totalSaved) + ' saved across four goals, of ' + money(totalTarget) + ' in targets.</p>' +
    '<div class="grid2 goals-grid">' +
    m.goals.map((g) => {
      const pct = Math.round((g.saved / g.target) * 100);
      return '<section class="card goal"><div class="goal-top"><h2>' + g.name + '</h2><span class="pill good">' + pct + '%</span></div>' +
        '<p class="goal-nums"><strong>' + money(g.saved) + '</strong> of ' + money(g.target) + ' · ' + money(g.target - g.saved) + ' left</p>' +
        '<div class="bar-track big"><div class="bar-fill" style="width:' + pct + '%;background:#166534"></div></div>' +
        '<p class="muted">' + g.note + '</p></section>';
    }).join('') +
    '</div>' +
    '<section class="card"><h2>Goal in focus: ' + focus.name + '</h2>' +
    '<p><strong>' + money(focus.saved) + '</strong> saved of ' + money(focus.target) + ' target — ' + fpct + '% there, ' + money(focus.target - focus.saved) + ' to go.</p>' +
    '<div class="bar-track big"><div class="bar-fill" style="width:' + fpct + '%;background:#166534"></div></div>' +
    '<p>' + focus.note + ' The $750 saved each month goes $500 here and $250 split across the other three goals, so this one fills first and the others keep moving.</p>' +
    '<p class="muted">Every figure on this page is an example figure for the Johnson family.</p></section>';
}

export function renderTransactions(m, state) {
  const cats = [{ id: 'all', name: 'All' }].concat(CATEGORIES.slice(0, 6));
  const list = state.txFilter === 'all' ? m.transactions : m.transactions.filter((t) => t.cat === state.txFilter);
  const out = list.reduce((s, t) => s + t.amount, 0);
  return '' +
    '<h1>Transactions — ' + m.label + '</h1>' +
    '<p class="lede">Every spend the Johnsons logged in ' + m.label + ', newest first. All figures are example figures.</p>' +
    '<div class="chips">' + cats.map((c) => '<button data-tx="' + c.id + '" class="' + (state.txFilter === c.id ? 'on' : '') + '">' + c.name + '</button>').join('') + '</div>' +
    '<section class="card"><div class="tx-head"><span><strong>' + list.length + ' transactions</strong> shown</span><span>Total out: <strong>' + signed(out) + '</strong></span></div>' +
    list.map(txRow).join('') +
    (list.length === 0 ? '<p class="muted">No transactions in this category this month.</p>' : '') +
    '</section>' +
    '<p class="muted">Rent, electricity, water, internet, phone and streaming are the month\u2019s bills — they show here too, so the list and the Bills page always agree.</p>';
}

export function renderBills(m, state) {
  const paid = m.bills.filter((b) => b.status === 'paid' || state.paid[b.name + '|' + b.due]);
  const upcoming = m.bills.filter((b) => b.status === 'upcoming' && !state.paid[b.name + '|' + b.due]);
  const shown = state.billFilter === 'paid' ? paid : state.billFilter === 'upcoming' ? upcoming : m.bills.map((b) => ({ ...b, status: state.paid[b.name + '|' + b.due] ? 'paid' : b.status }));
  const next = upcoming[0];
  const rows = shown.map((b) => {
    const isPaid = b.status === 'paid';
    return '<tr><td>' + b.name + '</td><td class="num">' + money(b.amount) + '</td><td>' + b.due + '</td>' +
      '<td>' + (isPaid ? '<span class="pill ok">Paid</span>' : '<span class="pill warn">Upcoming</span>') + '</td>' +
      '<td>' + (isPaid ? '' : '<button class="btn small" data-pay="' + b.name + '|' + b.due + '">Mark paid</button>') + '</td></tr>';
  }).join('');
  return '' +
    '<h1>Bills</h1>' +
    '<p class="lede">The Johnsons\u2019 recurring bills, taken from their transactions. ' + m.label + ' bills are all paid; December 2026 bills are coming up. All figures are example figures.</p>' +
    '<div class="stats three">' +
    statCard(m.short + ' paid', money(m.billsPaid), 'All six bills paid') +
    statCard('December still due', money(m.billsDue), next ? 'Next: ' + next.name + ' ' + money(next.amount) + ', due ' + next.due.replace(', 2026', '') : 'Nothing due') +
    statCard('Biggest bill', money(700), 'Rent, due the 3rd of each month') +
    '</div>' +
    '<section class="card"><h2>Bill schedule <span class="seg"><button data-bill="all" class="' + (state.billFilter === 'all' ? 'on' : '') + '">All</button><button data-bill="paid" class="' + (state.billFilter === 'paid' ? 'on' : '') + '">Paid</button><button data-bill="upcoming" class="' + (state.billFilter === 'upcoming' ? 'on' : '') + '">Upcoming</button></span></h2>' +
    '<p><strong>' + m.label + ' paid ' + money(m.billsPaid) + '; December still due ' + money(m.billsDue) + '.</strong></p>' +
    '<table class="tbl"><thead><tr><th>Bill</th><th class="num">Amount</th><th>Due date</th><th>Status</th><th></th></tr></thead><tbody>' + rows + '</tbody></table>' +
    '<p><button class="btn" data-restore="1">Restore example schedule</button> <span class="muted">Marking a bill paid is saved in this browser. Restoring brings back the example schedule.</span></p></section>' +
    '<div class="grid2">' +
    '<section class="card"><h2>December preview</h2>' +
    '<p>December\u2019s six bills add up to <strong>' + money(m.billsDue) + '</strong> — the same as ' + m.short + '. Rent lands first, on December 3, then one bill every few days through the 26th, so no week carries more than $700.</p>' +
    '<p>After Rent on Dec 3, the remaining December bills total <strong>' + money(m.billsDue - 700) + '</strong> across five bills.</p>' +
    '<p class="muted">Set Rent aside on payday and the rest of December is calm.</p></section>' +
    '<section class="card"><h2>Bills by month</h2>' + simpleBars(BILL_TOTALS, 360, 150, '#166534') +
    '<p class="muted">The total crept from $1,298 in June to $1,323 in November as the streaming plan went up $5 and the phone plan $4. December holds at $1,323.</p></section>' +
    '</div>';
}

export function renderTips() {
  return '' +
    '<h1>Money tips</h1>' +
    '<p class="lede">Six habits that keep the Johnsons\u2019 budget working — each one tied to a real number from their November.</p>' +
    '<div class="grid2 tips-grid">' +
    TIPS.map((t, i) => '<section class="card tip"><div class="tip-num">' + (i + 1) + '</div><h2>' + t.title + '</h2><p>' + t.body + '</p></section>').join('') +
    '</div>' +
    '<p class="muted">These tips are general guidance for the Johnson family\u2019s example budget, not financial advice.</p>';
}
