// FamilyWallet app: hash router, pages, charts, localStorage persistence.
// Deterministic: no clock, no randomness, no network. Fixed reference dates
// live in data.js (November 26, 2026 / October 28, 2026).

(function () {
  "use strict";

  var MONTH_NAMES = ["January", "February", "March", "April", "May", "June", "July", "August", "September", "October", "November", "December"];
  var MONTH_SHORT = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];

  var currentMonth = "2026-11";
  var catChart = "donut";
  var billsFilter = "all";
  var txFilter = "all";
  var txQuery = "";
  var txSort = { key: "date", dir: -1 };
  var editingId = null;
  var plannerNotice = "";
  var goalNotice = "";
  var txNotice = "";

  // ---------- formatting ----------

  function fmt(n) {
    n = Math.round(n);
    var s = String(Math.abs(n)).replace(/\B(?=(\d{3})+(?!\d))/g, ",");
    return (n < 0 ? "-$" : "$") + s;
  }

  function fmtK(n) {
    var v = n / 1000;
    var s = v.toFixed(2).replace(/0$/, "").replace(/\.$/, "");
    return "$" + s + "k";
  }

  function pct1(n) {
    return (Math.round(n * 10) / 10).toFixed(1) + "%";
  }

  function esc(s) {
    return String(s).replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;");
  }

  function fmtDateLong(iso) {
    var p = iso.split("-");
    return MONTH_NAMES[parseInt(p[1], 10) - 1] + " " + parseInt(p[2], 10) + ", " + p[0];
  }

  function fmtDateShort(iso) {
    var p = iso.split("-");
    return MONTH_SHORT[parseInt(p[1], 10) - 1] + " " + parseInt(p[2], 10);
  }

  function monthLabel(id) {
    var m = FW_DATA.MONTHS.filter(function (x) { return x.id === id; })[0];
    if (m) return m.label;
    if (id === "2026-12") return "December 2026";
    return id;
  }

  function monthInfo(id) {
    return FW_DATA.MONTHS.filter(function (x) { return x.id === id; })[0] || FW_DATA.MONTHS[1];
  }

  function catById(id) {
    return FW_DATA.CATEGORIES.filter(function (c) { return c.id === id; })[0];
  }

  function nextMonthId(id) {
    return id === "2026-10" ? "2026-11" : "2026-12";
  }

  // ---------- state ----------

  function defaultState() {
    var budgets = {};
    FW_DATA.CATEGORIES.forEach(function (c) { budgets[c.id] = c.budget; });
    var goalsSaved = {};
    FW_DATA.GOALS.forEach(function (g) { goalsSaved[g.id] = g.saved; });
    return { budgets: budgets, goalsSaved: goalsSaved, billsPaid: {}, txSeq: 0, transactions: FW_DATA.TRANSACTIONS.slice() };
  }

  function loadState() {
    try {
      var raw = localStorage.getItem(FW_DATA.STORAGE_KEY);
      if (!raw) return defaultState();
      var s = JSON.parse(raw);
      var d = defaultState();
      if (s.budgets) Object.keys(d.budgets).forEach(function (k) { if (typeof s.budgets[k] === "number") d.budgets[k] = s.budgets[k]; });
      if (s.goalsSaved) Object.keys(d.goalsSaved).forEach(function (k) { if (typeof s.goalsSaved[k] === "number") d.goalsSaved[k] = s.goalsSaved[k]; });
      if (s.billsPaid) d.billsPaid = s.billsPaid;
      if (typeof s.txSeq === "number") d.txSeq = s.txSeq;
      if (Array.isArray(s.transactions) && s.transactions.length) d.transactions = s.transactions;
      return d;
    } catch (e) {
      return defaultState();
    }
  }

  var state = loadState();

  function saveState() {
    try { localStorage.setItem(FW_DATA.STORAGE_KEY, JSON.stringify(state)); } catch (e) { /* storage unavailable */ }
  }

  // ---------- computed figures ----------

  function monthTx(monthId) {
    return state.transactions.filter(function (t) { return t.date.indexOf(monthId) === 0; });
  }

  function sums(monthId) {
    var txs = monthTx(monthId);
    var income = 0, spending = 0, savings = 0;
    var byCat = {};
    FW_DATA.CATEGORIES.forEach(function (c) { byCat[c.id] = 0; });
    txs.forEach(function (t) {
      if (t.type === "income") { income += t.amount; return; }
      byCat[t.cat] = (byCat[t.cat] || 0) + t.amount;
      if (t.cat === "savings") savings += t.amount; else spending += t.amount;
    });
    return { income: income, spending: spending, savings: savings, left: income - spending - savings, byCat: byCat };
  }

  function totalBudget() {
    var t = 0;
    FW_DATA.CATEGORIES.forEach(function (c) { t += state.budgets[c.id]; });
    return t;
  }

  function statusFor(spent, budget) {
    if (spent > budget) return { label: "Over budget", cls: "pill-red", bar: "bar-over" };
    if (spent === budget) return { label: "On budget", cls: "pill-green", bar: "bar-exact" };
    if (spent >= budget * 0.85) return { label: "Almost gone", cls: "pill-amber", bar: "bar-amber" };
    return { label: "On track", cls: "pill-green", bar: "bar-ok" };
  }

  function typeLabel(t) {
    if (t.type === "income") return "Income";
    if (t.cat === "savings") return "Savings";
    return "Spending";
  }

  function billPaid(b) {
    return b.paid === true || state.billsPaid[b.id] === true;
  }

  function billsFor(monthId) {
    return (FW_DATA.BILLS[monthId] || []).map(function (b) {
      return { id: b.id, name: b.name, amount: b.amount, due: b.due, paid: billPaid(b) };
    });
  }

  function weeklySpending(monthId) {
    var weeks = [0, 0, 0, 0];
    monthTx(monthId).forEach(function (t) {
      if (t.type !== "expense" || t.cat === "savings") return;
      var day = parseInt(t.date.split("-")[2], 10);
      var w = day <= 7 ? 0 : day <= 14 ? 1 : day <= 21 ? 2 : 3;
      weeks[w] += t.amount;
    });
    return weeks;
  }

  function latestTx(monthId, n) {
    var txs = monthTx(monthId).slice();
    txs.sort(function (a, b) {
      if (a.date !== b.date) return a.date < b.date ? 1 : -1;
      return state.transactions.indexOf(b) - state.transactions.indexOf(a);
    });
    return txs.slice(0, n);
  }

  // ---------- charts (hand-written SVG, no libraries) ----------

  function donutSVG(cats, total) {
    var r = 58, cx = 75, cy = 75, sw = 24;
    var circ = 2 * Math.PI * r;
    var offset = 0;
    var segs = cats.map(function (c) {
      var frac = total > 0 ? c.spent / total : 0;
      var len = frac * circ;
      var s = '<circle cx="' + cx + '" cy="' + cy + '" r="' + r + '" fill="none" stroke="' + c.color + '" stroke-width="' + sw + '" stroke-dasharray="' + len.toFixed(1) + ' ' + (circ - len).toFixed(1) + '" stroke-dashoffset="' + (-offset).toFixed(1) + '" transform="rotate(-90 ' + cx + ' ' + cy + ')"/>';
      offset += len;
      return s;
    }).join("");
    return '<svg class="donut" viewBox="0 0 150 150" role="img" aria-label="Donut chart of spending by category">' +
      '<circle cx="75" cy="75" r="58" fill="none" stroke="#eee5cf" stroke-width="24"/>' + segs +
      '<text x="75" y="70" text-anchor="middle" class="donut-center-label">Total spent</text>' +
      '<text x="75" y="92" text-anchor="middle" class="donut-center-value">' + fmt(total) + '</text></svg>';
  }

  function barRowsHTML(s) {
    return FW_DATA.CATEGORIES.map(function (c) {
      var spent = s.byCat[c.id];
      var budget = state.budgets[c.id];
      var st = statusFor(spent, budget);
      var pct = budget > 0 ? Math.min(100, Math.round(spent / budget * 100)) : 0;
      var pill = spent > budget ? "Over " + fmt(spent - budget) : "Left " + fmt(budget - spent);
      return '<div class="bar-row"><span class="bar-name"><span class="dot" style="background:' + c.color + '"></span>' + esc(c.name) + '</span>' +
        '<span class="bar-track"><span class="bar-fill ' + st.bar + '" style="width:' + pct + '%"></span></span>' +
        '<span class="bar-nums">' + fmt(spent) + ' / ' + fmt(budget) + '</span>' +
        '<span class="pill ' + st.cls + '">' + pill + '</span></div>';
    }).join("");
  }

  function lineChartSVG(series, labels, valueFmt, height, labelSeries) {
    var W = 560, H = height || 150, padL = 46, padR = 14, padT = 22, padB = 26;
    var all = [];
    series.forEach(function (s) { s.values.forEach(function (v) { all.push(v); }); });
    var max = Math.max.apply(null, all), min = Math.min.apply(null, all);
    if (max === min) { max = min + 100; }
    var span = max - min;
    var lo = Math.max(0, min - span * 0.15), hi = max + span * 0.15;
    function X(i) { return padL + i * (W - padL - padR) / Math.max(1, labels.length - 1); }
    function Y(v) { return padT + (1 - (v - lo) / (hi - lo)) * (H - padT - padB); }
    var grid = "";
    [0, 0.5, 1].forEach(function (f) {
      var v = lo + (hi - lo) * f, y = Y(v);
      grid += '<line x1="' + padL + '" y1="' + y.toFixed(1) + '" x2="' + (W - padR) + '" y2="' + y.toFixed(1) + '" class="grid-line"/>' +
        '<text x="' + (padL - 6) + '" y="' + (y + 4).toFixed(1) + '" text-anchor="end" class="axis-label">' + valueFmt(Math.round(v)) + '</text>';
    });
    var lines = series.map(function (s, si) {
      var pts = s.values.map(function (v, i) { return X(i).toFixed(1) + "," + Y(v).toFixed(1); }).join(" ");
      var dots = s.values.map(function (v, i) {
        var label = (labelSeries === undefined || labelSeries === si)
          ? '<text x="' + X(i).toFixed(1) + '" y="' + (Y(v) - 9).toFixed(1) + '" text-anchor="middle" class="point-label">' + valueFmt(v) + '</text>' : "";
        return '<circle cx="' + X(i).toFixed(1) + '" cy="' + Y(v).toFixed(1) + '" r="4" fill="' + s.color + '"/>' + label;
      }).join("");
      return '<polyline points="' + pts + '" fill="none" stroke="' + s.color + '" stroke-width="2.5" stroke-linejoin="round" stroke-linecap="round"/>' + dots;
    }).join("");
    var xlabels = labels.map(function (l, i) {
      return '<text x="' + X(i).toFixed(1) + '" y="' + (H - 8) + '" text-anchor="middle" class="axis-label">' + esc(l) + '</text>';
    }).join("");
    return '<svg class="line-chart" viewBox="0 0 ' + W + ' ' + H + '" role="img" aria-label="Line chart">' + grid + lines + xlabels + '</svg>';
  }

  function legendHTML(cats, total) {
    return '<ul class="legend">' + cats.map(function (c) {
      return '<li><span class="dot" style="background:' + c.color + '"></span><span class="legend-name">' + esc(c.name) + '</span><span class="legend-val">' + fmt(c.spent) + ' &middot; ' + pct1(total ? c.spent / total * 100 : 0) + '</span></li>';
    }).join("") + '</ul>';
  }

  function hbarChartHTML(cats, total) {
    var max = Math.max.apply(null, cats.map(function (c) { return c.spent; }));
    return '<div class="hbar-list">' + cats.map(function (c) {
      var w = max > 0 ? Math.round(c.spent / max * 100) : 0;
      return '<div class="hbar-row"><span class="hbar-name">' + esc(c.name) + '</span>' +
        '<span class="bar-track"><span class="bar-fill" style="width:' + w + '%;background:' + c.color + '"></span></span>' +
        '<span class="hbar-val">' + fmtK(c.spent) + '</span></div>';
    }).join("") + '</div>';
  }

  // ---------- shared bits ----------

  function callout503020() {
    return '<div class="card callout"><h2>The 50 / 30 / 20 rule</h2><p>' + esc(FW_DATA.RULE_503020) + '</p></div>';
  }

  function overBanner(s) {
    var over = FW_DATA.CATEGORIES.filter(function (c) { return s.byCat[c.id] > state.budgets[c.id]; });
    if (!over.length) return '<div class="banner banner-ok">All categories are within budget this month. Nice work, Johnsons.</div>';
    var c = over[0];
    return '<div class="banner">Heads up: ' + esc(c.name) + ' is ' + fmt(s.byCat[c.id] - state.budgets[c.id]) + ' over budget (' + fmt(s.byCat[c.id]) + ' of ' + fmt(state.budgets[c.id]) + ').</div>';
  }

  function txRowHTML(t) {
    var cat = catById(t.cat);
    var signed = t.type === "income" ? "+" + fmt(t.amount) : "-" + fmt(t.amount);
    var cls = t.type === "income" ? "amt-in" : "amt-out";
    return '<tr><td>' + fmtDateShort(t.date) + '</td><td>' + esc(t.desc) + '</td><td>' + esc(cat ? cat.name : t.cat) + '</td><td>' + typeLabel(t) + '</td><td class="' + cls + '">' + signed + '</td></tr>';
  }

  // ---------- dashboard ----------

  function renderDashboard() {
    var info = monthInfo(currentMonth);
    var s = sums(currentMonth);
    var spendCats = FW_DATA.CATEGORIES.filter(function (c) { return c.id !== "savings"; }).map(function (c) {
      return { id: c.id, name: c.name, color: c.color, spent: s.byCat[c.id] };
    });
    var saveRate = s.income > 0 ? s.savings / s.income * 100 : 0;
    var weeks = weeklySpending(currentMonth);
    var latest = latestTx(currentMonth, 5);

    // Bills panel data
    var curBills = billsFor(currentMonth);
    var nextId = nextMonthId(currentMonth);
    var nextBills = billsFor(nextId);
    var curPaidTotal = curBills.filter(function (b) { return b.paid; }).reduce(function (a, b) { return a + b.amount; }, 0);
    var nextDueTotal = nextBills.filter(function (b) { return !b.paid; }).reduce(function (a, b) { return a + b.amount; }, 0);
    var nextPaidTotal = nextBills.filter(function (b) { return b.paid; }).reduce(function (a, b) { return a + b.amount; }, 0);
    var nextThree = nextBills.slice(0, 3);

    var billsSummary;
    if (curBills.every(function (b) { return b.paid; })) {
      billsSummary = 'All six ' + info.short + ' bills are paid (' + fmt(curPaidTotal) + ').';
    } else {
      billsSummary = fmt(curPaidTotal) + ' of ' + info.short + ' bills paid.';
    }
    var nextLine = nextDueTotal > 0
      ? monthLabel(nextId).replace(" 2026", "") + ' total still due: <strong>' + fmt(nextDueTotal) + '</strong>'
      : monthLabel(nextId).replace(" 2026", "") + ' bills: all paid (' + fmt(nextPaidTotal) + ').';

    // Goal in focus
    var g0 = FW_DATA.GOALS[0];
    var g0saved = state.goalsSaved[g0.id];
    var g0pct = Math.round(g0saved / g0.target * 100);
    var g0left = g0.target - g0saved;
    var monthsToFull = Math.ceil(g0left / 750);
    var goalRows = FW_DATA.GOALS.slice(1).map(function (g) {
      var sv = state.goalsSaved[g.id];
      var p = Math.round(sv / g.target * 100);
      return '<div class="mini-goal"><span class="mini-goal-name">' + esc(g.name) + '</span>' +
        '<span class="mini-bar"><span style="width:' + p + '%"></span></span>' +
        '<span class="mini-goal-val">' + fmt(sv) + ' of ' + fmt(g.target) + ' (' + p + '%)</span></div>';
    }).join("");

    var trend = FW_DATA.TREND;

    return '<section class="dash">' +
      '<div class="page-head"><h1>Dashboard \u2014 The Johnson Family</h1>' +
      '<p>Austin, Texas \u00b7 Two parents and two kids, ages 9 and 6 \u00b7 All figures are example figures for this family.</p></div>' +
      overBanner(s) +
      '<div class="stats">' +
      '<div class="stat"><span class="stat-label">Income</span><span class="stat-value">' + fmt(s.income) + '</span><span class="stat-sub">Dad\u2019s pay + Mom\u2019s income</span></div>' +
      '<div class="stat"><span class="stat-label">Spending</span><span class="stat-value">' + fmt(s.spending) + '</span><span class="stat-sub">Excluding savings</span></div>' +
      '<div class="stat"><span class="stat-label">Savings</span><span class="stat-value">' + fmt(s.savings) + '</span><span class="stat-sub">Savings rate ' + pct1(saveRate) + '</span></div>' +
      '<div class="stat"><span class="stat-label">Money Left</span><span class="stat-value">' + fmt(s.left) + '</span><span class="stat-sub">For the emergency fund</span><span class="stat-safe">Safe to spend: ' + fmt(info.safePerDay) + ' a day for the last ' + info.safeDays + ' days of ' + info.safeMonth + '</span></div>' +
      '</div>' +
      '<div class="card narrative"><h2>' + esc(info.narrativeTitle) + '</h2><p>' + esc(info.narrative) + ' <span class="narrative-ref">As of ' + esc(info.refDate) + '.</span></p></div>' +
      '<div class="dash-grid">' +
      '<div class="card"><h2>Spending by category</h2><div class="donut-wrap">' + donutSVG(spendCats, s.spending) + legendHTML(spendCats, s.spending) + '</div></div>' +
      '<div class="card"><h2>Budget vs actual</h2><div class="bars">' + barRowsHTML(s) + '</div></div>' +
      '<div class="card"><h2>Bills due</h2><p class="panel-line">' + billsSummary + '</p>' +
      '<ul class="bill-mini">' + nextThree.map(function (b) {
        return '<li><span>' + esc(b.name) + ' \u00b7 due ' + fmtDateShort(b.due) + '</span><strong>' + fmt(b.amount) + '</strong></li>';
      }).join("") + '</ul>' +
      '<p class="panel-line">' + nextLine + '</p><p><a href="#/bills">See all bills \u2192</a></p></div>' +
      '<div class="card"><h2>Goal in focus</h2>' +
      '<p class="goal-focus-name">' + esc(g0.name) + ' <span class="pill pill-green">' + g0pct + '% there</span></p>' +
      '<p class="panel-line"><strong>' + fmt(g0saved) + '</strong> saved of ' + fmt(g0.target) + ' target, ' + fmt(g0left) + ' left.</p>' +
      '<div class="goal-meter"><span style="width:' + g0pct + '%"></span></div>' +
      '<p class="panel-line">Save $750 a month and it is full in ' + monthsToFull + ' months, by July 2027.</p>' +
      goalRows +
      '<p><a href="#/goals">See all savings goals \u2192</a></p></div>' +
      '<div class="card"><h2>Latest transactions</h2><ul class="tx-mini">' + latest.map(function (t) {
        var signed = t.type === "income" ? "+" + fmt(t.amount) : "-" + fmt(t.amount);
        var cls = t.type === "income" ? "amt-in" : "amt-out";
        return '<li><span class="tx-mini-date">' + fmtDateShort(t.date) + '</span><span class="tx-mini-desc">' + esc(t.desc) + ' <em>' + esc(catById(t.cat).short) + '</em></span><span class="' + cls + '">' + signed + '</span></li>';
      }).join("") + '</ul><p><a href="#/transactions">See all transactions \u2192</a></p></div>' +
      '<div class="card"><h2>6-month trend: income vs spending</h2>' +
      lineChartSVG([{ name: "Income", color: "#2f6f4f", values: trend.income }, { name: "Spending", color: "#d97706", values: trend.spending }], trend.months, fmtK, 66, -1) +
      '<p class="chart-legend"><span><i class="swatch" style="background:#2f6f4f"></i>Income $5,400</span><span><i class="swatch" style="background:#d97706"></i>Spending</span></p>' +
      '<p class="fine-note">June\u2013Sep are example history; Oct\u2013Nov come from the transactions.</p></div>' +
      '</div>' +
      '<div class="card"><h2>Weekly spending</h2>' +
      lineChartSVG([{ name: "Spending", color: "#2f6f4f", values: weeks }], ["Week 1", "Week 2", "Week 3", "Week 4"], fmt, 150) +
      '<p class="fine-note">Spending per week in ' + esc(info.label) + ', excluding the savings transfer.</p></div>' +
      '<div class="card"><h2>Recent transactions</h2><table class="tbl"><thead><tr><th>Date</th><th>Description</th><th>Category</th><th>Type</th><th>Amount</th></tr></thead><tbody>' +
      latest.map(txRowHTML).join("") + '</tbody></table><p><a href="#/transactions">See all transactions \u2192</a></p></div>' +
      callout503020() +
      '</section>';
  }

  // ---------- categories ----------

  function renderCategories() {
    var s = sums(currentMonth);
    var spendCats = FW_DATA.CATEGORIES.filter(function (c) { return c.id !== "savings"; }).map(function (c) {
      return { id: c.id, name: c.name, color: c.color, spent: s.byCat[c.id] };
    });
    var chart = catChart === "bars"
      ? hbarChartHTML(spendCats, s.spending)
      : '<div class="donut-wrap">' + donutSVG(spendCats, s.spending) + legendHTML(spendCats, s.spending) + '</div>';
    var rows = FW_DATA.CATEGORIES.map(function (c) {
      var spent = s.byCat[c.id];
      var budget = state.budgets[c.id];
      var st = statusFor(spent, budget);
      var diff = budget - spent;
      var diffText = spent > budget ? "-" + fmt(spent - budget) : "+" + fmt(diff);
      return '<tr><td>' + esc(c.name) + '</td><td>' + fmt(budget) + '</td><td>' + fmt(spent) + '</td><td>' + diffText + '</td><td><span class="pill ' + st.cls + '">' + st.label + '</span></td><td><a href="#/transactions" data-action="view-cat-tx" data-cat="' + c.id + '">View transactions</a></td></tr>';
    }).join("");
    return '<section><div class="page-head"><h1>Spending categories</h1>' +
      '<p>Where the Johnsons\u2019 money goes in ' + esc(monthInfo(currentMonth).label) + '. All figures are example figures.</p></div>' +
      '<div class="card cat-chart"><div class="card-head"><h2>Chart</h2><div class="toggle" role="group" aria-label="Chart type">' +
      '<button type="button" data-action="cat-chart" data-kind="donut" class="' + (catChart === "donut" ? "active" : "") + '">Donut</button>' +
      '<button type="button" data-action="cat-chart" data-kind="bars" class="' + (catChart === "bars" ? "active" : "") + '">Bars</button></div></div>' +
      chart +
      '<p class="fine-note">Savings is money set aside, not spending, so it is not part of this donut. It still shows in the table below.</p></div>' +
      '<div class="card"><h2>Breakdown</h2><table class="tbl"><thead><tr><th>Category</th><th>Budget</th><th>Spent</th><th>Difference</th><th>Status</th><th></th></tr></thead><tbody>' + rows + '</tbody></table></div>' +
      '</section>';
  }

  // ---------- planner ----------

  function renderPlanner() {
    var s = sums(currentMonth);
    var tb = totalBudget();
    var leftAfter = s.income - tb;
    var inputs = FW_DATA.CATEGORIES.map(function (c) {
      return '<label class="plan-row"><span class="plan-info"><span class="plan-name">' + esc(c.name) + '</span><span class="plan-note">' + esc(c.note) + '</span><span class="plan-spent">Spent this month: ' + fmt(s.byCat[c.id]) + '</span></span>' +
        '<input type="text" inputmode="numeric" class="money-input" data-cat="' + c.id + '" value="' + fmt(state.budgets[c.id]) + '" aria-label="Budget for ' + esc(c.name) + '"></label>';
    }).join("");
    return '<section><div class="page-head"><h1>Planner</h1>' +
      '<p>Set next month\u2019s budget for each category. All figures are example figures.</p></div>' +
      '<div class="stats stats-3">' +
      '<div class="stat"><span class="stat-label">Total budget</span><span class="stat-value">' + fmt(tb) + '</span><span class="stat-sub">All categories together</span></div>' +
      '<div class="stat"><span class="stat-label">Income this month</span><span class="stat-value">' + fmt(s.income) + '</span><span class="stat-sub">' + esc(monthInfo(currentMonth).label) + '</span></div>' +
      '<div class="stat"><span class="stat-label">Left after budget</span><span class="stat-value">' + fmt(leftAfter) + '</span><span class="stat-sub">Income minus total budget</span></div>' +
      '</div>' +
      '<div class="card"><h2>Monthly budget by category</h2>' + inputs +
      '<div class="btn-row"><button type="button" class="btn" data-action="planner-save">Save budget</button>' +
      '<button type="button" class="btn btn-ghost" data-action="planner-restore">Restore example figures</button></div>' +
      (plannerNotice ? '<p class="notice">' + esc(plannerNotice) + '</p>' : "") +
      '<p class="fine-note">The starting example total budget equals income of $5,400, with $750 of savings inside it.</p></div>' +
      callout503020() +
      '</section>';
  }

  // ---------- goals ----------

  function renderGoals() {
    var totalSaved = FW_DATA.GOALS.reduce(function (a, g) { return a + state.goalsSaved[g.id]; }, 0);
    var totalTarget = FW_DATA.GOALS.reduce(function (a, g) { return a + g.target; }, 0);
    var cards = FW_DATA.GOALS.map(function (g) {
      var sv = state.goalsSaved[g.id];
      var p = Math.round(sv / g.target * 100);
      return '<div class="card goal-card"><h2>' + esc(g.name) + ' <span class="pill pill-green">' + p + '% reached</span></h2>' +
        '<p class="panel-line">' + fmt(sv) + ' saved of ' + fmt(g.target) + ' target, ' + fmt(g.target - sv) + ' left.</p>' +
        '<div class="goal-meter"><span style="width:' + p + '%"></span></div>' +
        '<p class="fine-note">' + esc(g.note) + '</p>' +
        '<label class="deposit-row">Add to savings ($) <input type="text" inputmode="numeric" class="money-input deposit-input" data-goal="' + g.id + '" value="" placeholder="$0" aria-label="Add to savings for ' + esc(g.name) + '"></label>' +
        '<button type="button" class="btn btn-small" data-action="goal-deposit" data-goal="' + g.id + '">Add to savings</button></div>';
    }).join("");
    return '<section><div class="page-head"><h1>Savings Goals</h1>' +
      '<p>Total saved ' + fmt(totalSaved) + ' of ' + fmt(totalTarget) + ' across all four goals. All figures are example figures.</p></div>' +
      (goalNotice ? '<p class="notice">' + esc(goalNotice) + '</p>' : "") +
      '<div class="goals-grid">' + cards + '</div>' +
      '<div class="card"><h2>How to start</h2><p>Start with the smallest goal and add a little every payday. A goal you can finish soon keeps the whole family motivated \u2014 then move the same monthly amount to the next goal.</p>' +
      '<button type="button" class="btn btn-ghost" data-action="goals-restore">Restore example figures</button></div>' +
      '</section>';
  }

  // ---------- transactions ----------

  function filteredTx() {
    var list = monthTx(currentMonth).slice();
    if (txFilter !== "all") list = list.filter(function (t) { return t.cat === txFilter; });
    if (txQuery) {
      var q = txQuery.toLowerCase();
      list = list.filter(function (t) { return t.desc.toLowerCase().indexOf(q) !== -1 || catById(t.cat).name.toLowerCase().indexOf(q) !== -1; });
    }
    list.sort(function (a, b) {
      var k = txSort.key, d = txSort.dir;
      if (k === "date") return a.date === b.date ? 0 : (a.date < b.date ? -d : d);
      if (k === "amount") return (a.amount - b.amount) * d;
      var ca = catById(a.cat).name, cb = catById(b.cat).name;
      return ca === cb ? 0 : (ca < cb ? -d : d);
    });
    return list;
  }

  function txTableRows() {
    var list = filteredTx();
    if (!list.length) return '<tr><td colspan="6">No transactions match.</td></tr>';
    return list.map(function (t) {
      var cat = catById(t.cat);
      var signed = t.type === "income" ? "+" + fmt(t.amount) : "-" + fmt(t.amount);
      var cls = t.type === "income" ? "amt-in" : "amt-out";
      return '<tr><td>' + fmtDateShort(t.date) + '</td><td>' + esc(t.desc) + '</td><td>' + esc(cat ? cat.name : t.cat) + '</td><td>' + typeLabel(t) + '</td><td class="' + cls + '">' + signed + '</td>' +
        '<td><button type="button" class="btn-link" data-action="tx-edit" data-id="' + t.id + '">Edit</button> ' +
        '<button type="button" class="btn-link" data-action="tx-delete" data-id="' + t.id + '">Delete</button></td></tr>';
    }).join("");
  }

  function renderTransactions() {
    var info = monthInfo(currentMonth);
    var defDate = currentMonth + "-26";
    var editing = editingId ? state.transactions.filter(function (t) { return t.id === editingId; })[0] : null;
    var opts = FW_DATA.CATEGORIES.map(function (c) {
      return '<option value="' + c.id + '"' + (editing && editing.cat === c.id ? " selected" : "") + '>' + esc(c.name) + '</option>';
    }).join("");
    var filterOpts = '<option value="all">All categories</option>' + FW_DATA.CATEGORIES.map(function (c) {
      return '<option value="' + c.id + '"' + (txFilter === c.id ? " selected" : "") + '>' + esc(c.name) + '</option>';
    }).join("");
    var arrow = function (key) { return txSort.key === key ? (txSort.dir === 1 ? " \u2191" : " \u2193") : ""; };
    return '<section><div class="page-head"><h1>Transactions</h1>' +
      '<p>Every paycheck and every payment in ' + esc(info.label) + '. All figures are example figures.</p></div>' +
      (txNotice ? '<p class="notice">' + esc(txNotice) + '</p>' : "") +
      '<div class="card"><h2>' + (editing ? "Edit transaction" : "Add a transaction") + '</h2>' +
      '<form id="txForm" class="tx-form" onsubmit="return false;">' +
      '<label>Date <input type="date" id="txDate" value="' + (editing ? editing.date : defDate) + '" min="2026-10-01" max="2026-11-30"></label>' +
      '<label>Type <select id="txType"><option value="expense"' + (!editing || editing.type === "expense" ? " selected" : "") + '>Spending</option><option value="income"' + (editing && editing.type === "income" ? " selected" : "") + '>Income</option></select></label>' +
      '<label>Description <input type="text" id="txDesc" maxlength="80" value="' + (editing ? esc(editing.desc) : "") + '" placeholder="What was it?"></label>' +
      '<label>Amount ($) <input type="text" inputmode="numeric" class="money-input" id="txAmount" value="' + (editing ? fmt(editing.amount) : "") + '" placeholder="$0"></label>' +
      '<label>Category <select id="txCat">' + opts + '</select></label>' +
      '<button type="button" class="btn" data-action="tx-save">' + (editing ? "Save changes" : "Add transaction") + '</button>' +
      (editing ? '<button type="button" class="btn btn-ghost" data-action="tx-cancel-edit">Cancel</button>' : "") +
      '</form></div>' +
      '<div class="card"><div class="tx-tools">' +
      '<label>Filter <select id="txFilter">' + filterOpts + '</select></label>' +
      '<label>Search <input type="search" id="txSearch" value="' + esc(txQuery) + '" placeholder="Search transactions"></label>' +
      '</div><table class="tbl"><thead><tr>' +
      '<th><button type="button" class="btn-link th-sort" data-action="tx-sort" data-key="date">Date' + arrow("date") + '</button></th>' +
      '<th>Description</th>' +
      '<th><button type="button" class="btn-link th-sort" data-action="tx-sort" data-key="category">Category' + arrow("category") + '</button></th>' +
      '<th>Type</th>' +
      '<th><button type="button" class="btn-link th-sort" data-action="tx-sort" data-key="amount">Amount' + arrow("amount") + '</button></th><th></th></tr></thead>' +
      '<tbody id="txBody">' + txTableRows() + '</tbody></table></div>' +
      '</section>';
  }

  // ---------- bills ----------

  function billsSummaryLine() {
    var cur = billsFor(currentMonth);
    var nextId = nextMonthId(currentMonth);
    var next = billsFor(nextId);
    var curPaid = cur.filter(function (b) { return b.paid; }).reduce(function (a, b) { return a + b.amount; }, 0);
    var nextDue = next.filter(function (b) { return !b.paid; }).reduce(function (a, b) { return a + b.amount; }, 0);
    var nextPaid = next.filter(function (b) { return b.paid; }).reduce(function (a, b) { return a + b.amount; }, 0);
    var curName = monthInfo(currentMonth).short;
    var nextName = monthLabel(nextId).replace(" 2026", "");
    var parts = [curName + " paid " + fmt(curPaid)];
    if (nextDue > 0) parts.push(nextName + " still due " + fmt(nextDue));
    else parts.push(nextName + " paid " + fmt(nextPaid));
    return parts.join("; ") + ".";
  }

  function renderBills() {
    var info = monthInfo(currentMonth);
    var nextId = nextMonthId(currentMonth);
    var all = billsFor(currentMonth).concat(billsFor(nextId));
    var shown = all.filter(function (b) {
      if (billsFilter === "paid") return b.paid;
      if (billsFilter === "upcoming") return !b.paid;
      return true;
    });
    var rows = shown.map(function (b) {
      var status = b.paid ? '<span class="pill pill-green">Paid</span>' : '<span class="pill pill-amber">Upcoming</span>';
      var action = b.paid ? "" : '<button type="button" class="btn btn-small" data-action="bill-pay" data-id="' + b.id + '">Mark paid</button>';
      return '<tr><td>' + esc(b.name) + '</td><td>' + fmt(b.amount) + '</td><td>' + fmtDateLong(b.due) + '</td><td>' + status + '</td><td>' + action + '</td></tr>';
    }).join("");
    if (!rows) rows = '<tr><td colspan="5">No bills match this filter.</td></tr>';
    var fbtn = function (k, label) {
      return '<button type="button" data-action="bills-filter" data-filter="' + k + '" class="' + (billsFilter === k ? "active" : "") + '">' + label + '</button>';
    };
    return '<section><div class="page-head"><h1>Bills</h1>' +
      '<p>The Johnsons\u2019 recurring bills, taken from their transactions. ' + esc(info.label) + ' bills are all paid; ' + esc(monthLabel(nextId)) + ' bills are coming up. All figures are example figures.</p></div>' +
      '<div class="card"><div class="card-head"><h2>Bill schedule</h2><div class="toggle" role="group" aria-label="Bill filter">' + fbtn("all", "All") + fbtn("paid", "Paid") + fbtn("upcoming", "Upcoming") + '</div></div>' +
      '<p class="panel-line summary-line">' + billsSummaryLine() + '</p>' +
      '<table class="tbl"><thead><tr><th>Bill</th><th>Amount</th><th>Due date</th><th>Status</th><th></th></tr></thead><tbody>' + rows + '</tbody></table>' +
      '<div class="btn-row"><button type="button" class="btn btn-ghost" data-action="bills-restore">Restore example schedule</button></div>' +
      '<p class="fine-note">Marking a bill paid is saved in this browser. Restoring brings back the example schedule.</p></div>' +
      '</section>';
  }

  // ---------- tips ----------

  function renderTips() {
    var cards = FW_DATA.TIPS.map(function (t, i) {
      return '<div class="card tip-card"><span class="tip-num">' + (i + 1) + '</span><h2>' + esc(t.title) + '</h2><p>' + esc(t.body) + '</p></div>';
    }).join("");
    return '<section><div class="page-head"><h1>Money Tips</h1>' +
      '<p>Eight small habits that keep the Johnsons\u2019 budget on track. All figures are example figures.</p></div>' +
      '<div class="tips-grid">' + cards + '</div>' +
      '<div class="card callout"><h2>The 50 / 30 / 20 rule</h2><p>' + esc(FW_DATA.RULE_503020) + '</p>' +
      '<p><a class="btn" href="#/planner">Open the Planner</a></p></div>' +
      '</section>';
  }

  // ---------- router ----------

  var ROUTES = {
    "/dashboard": renderDashboard,
    "/categories": renderCategories,
    "/planner": renderPlanner,
    "/goals": renderGoals,
    "/transactions": renderTransactions,
    "/tips": renderTips,
    "/bills": renderBills
  };

  var NAV = [
    ["/dashboard", "Dashboard"],
    ["/categories", "Categories"],
    ["/planner", "Planner"],
    ["/goals", "Savings Goals"],
    ["/transactions", "Transactions"],
    ["/bills", "Bills"],
    ["/tips", "Money Tips"]
  ];

  function currentRoute() {
    var h = window.location.hash || "#/dashboard";
    var r = h.slice(1);
    return ROUTES[r] ? r : "/dashboard";
  }

  function render() {
    var route = currentRoute();
    var fn = ROUTES[route];
    document.getElementById("page").innerHTML = fn();
    document.querySelectorAll("#mainNav a").forEach(function (a) {
      a.classList.toggle("active", a.getAttribute("href") === "#" + route);
    });
    document.querySelectorAll("#footNav a").forEach(function (a) {
      a.classList.toggle("active", a.getAttribute("href") === "#" + route);
    });
    var sel = document.getElementById("monthSel");
    if (sel) sel.value = currentMonth;
    window.scrollTo(0, 0);
  }

  // ---------- money inputs ----------

  function parseMoney(str) {
    var d = String(str || "").replace(/[^0-9]/g, "");
    return d ? parseInt(d, 10) : 0;
  }

  function formatMoneyInput(input) {
    var v = parseMoney(input.value);
    input.value = v ? fmt(v) : "";
  }

  // ---------- events ----------

  document.addEventListener("click", function (ev) {
    var el = ev.target.closest("[data-action]");
    if (!el) return;
    var action = el.getAttribute("data-action");

    if (action === "cat-chart") {
      catChart = el.getAttribute("data-kind");
      render();
    } else if (action === "bills-filter") {
      billsFilter = el.getAttribute("data-filter");
      render();
    } else if (action === "bill-pay") {
      state.billsPaid[el.getAttribute("data-id")] = true;
      saveState();
      render();
    } else if (action === "bills-restore") {
      state.billsPaid = {};
      saveState();
      render();
    } else if (action === "planner-save") {
      document.querySelectorAll(".money-input[data-cat]").forEach(function (inp) {
        var v = parseMoney(inp.value);
        if (v > 0) state.budgets[inp.getAttribute("data-cat")] = v;
      });
      saveState();
      plannerNotice = "Budget saved. Total budget is now " + fmt(totalBudget()) + ".";
      render();
    } else if (action === "planner-restore") {
      FW_DATA.CATEGORIES.forEach(function (c) { state.budgets[c.id] = c.budget; });
      saveState();
      plannerNotice = "Example figures restored. Total budget is " + fmt(totalBudget()) + ".";
      render();
    } else if (action === "goal-deposit") {
      var gid = el.getAttribute("data-goal");
      var input = document.querySelector('.deposit-input[data-goal="' + gid + '"]');
      var amt = input ? parseMoney(input.value) : 0;
      var goal = FW_DATA.GOALS.filter(function (g) { return g.id === gid; })[0];
      if (!goal) return;
      if (amt < 1) { goalNotice = "Please enter at least $1 to add to " + goal.name + "."; render(); return; }
      state.goalsSaved[gid] = (state.goalsSaved[gid] || 0) + amt;
      saveState();
      goalNotice = fmt(amt) + " added to " + goal.name + ". It now holds " + fmt(state.goalsSaved[gid]) + " of " + fmt(goal.target) + ".";
      render();
    } else if (action === "goals-restore") {
      FW_DATA.GOALS.forEach(function (g) { state.goalsSaved[g.id] = g.saved; });
      saveState();
      goalNotice = "Example figures restored for all savings goals.";
      render();
    } else if (action === "tx-sort") {
      var key = el.getAttribute("data-key");
      if (txSort.key === key) txSort.dir = -txSort.dir;
      else txSort = { key: key, dir: key === "date" ? -1 : 1 };
      render();
    } else if (action === "tx-edit") {
      editingId = el.getAttribute("data-id");
      txNotice = "";
      render();
      var f = document.getElementById("txDesc");
      if (f) f.focus();
    } else if (action === "tx-cancel-edit") {
      editingId = null;
      render();
    } else if (action === "tx-delete") {
      var id = el.getAttribute("data-id");
      var t = state.transactions.filter(function (x) { return x.id === id; })[0];
      if (t && window.confirm("Delete this transaction: " + t.desc + " (" + fmt(t.amount) + ")?")) {
        state.transactions = state.transactions.filter(function (x) { return x.id !== id; });
        if (editingId === id) editingId = null;
        saveState();
        txNotice = "Transaction deleted.";
        render();
      }
    } else if (action === "tx-save") {
      var date = document.getElementById("txDate").value || (currentMonth + "-26");
      var type = document.getElementById("txType").value;
      var desc = document.getElementById("txDesc").value.trim().slice(0, 80);
      var amount = parseMoney(document.getElementById("txAmount").value);
      var cat = document.getElementById("txCat").value;
      if (!desc) { txNotice = "Please write a short description."; render(); return; }
      if (amount < 1) { txNotice = "Please enter an amount of at least $1."; render(); return; }
      if (editingId) {
        var old = state.transactions.filter(function (x) { return x.id === editingId; })[0];
        if (old) { old.date = date; old.type = type; old.desc = desc; old.amount = amount; old.cat = cat; }
        txNotice = "Transaction updated.";
        editingId = null;
      } else {
        state.txSeq = (state.txSeq || 0) + 1;
        var nid = "txu" + state.txSeq;
        state.transactions.push({ id: nid, date: date, desc: desc, cat: cat, amount: amount, type: type });
        txNotice = "Transaction added.";
      }
      saveState();
      render();
    } else if (action === "view-cat-tx") {
      txFilter = el.getAttribute("data-cat");
      txQuery = "";
    }
  });

  document.addEventListener("input", function (ev) {
    var el = ev.target;
    if (el.classList && el.classList.contains("money-input")) {
      formatMoneyInput(el);
    } else if (el.id === "txSearch") {
      txQuery = el.value;
      var body = document.getElementById("txBody");
      if (body) body.innerHTML = txTableRows();
    }
  });

  document.addEventListener("change", function (ev) {
    var el = ev.target;
    if (el.id === "monthSel") {
      currentMonth = el.value;
      render();
    } else if (el.id === "txFilter") {
      txFilter = el.value;
      var body = document.getElementById("txBody");
      if (body) body.innerHTML = txTableRows();
    }
  });

  window.addEventListener("hashchange", render);

  // ---------- init ----------

  var sel = document.getElementById("monthSel");
  if (sel) {
    sel.addEventListener("change", function () { currentMonth = sel.value; render(); });
  }
  render();
})();
