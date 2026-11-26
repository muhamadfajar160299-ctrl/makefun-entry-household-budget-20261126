/* app.js — one job: run the site. Routing, rendering, forms, filters, sorting.
   All state lives here; example data comes from data.js, charts from charts.js. */

var STORE_KEY = "familywallet-v1";

var state = {
  month: "2026-11",
  route: "dashboard",
  categoryFilter: "all",
  chartType: "donut",
  sortKey: "date",
  sortDir: -1,
  search: "",
  editingId: null,
  plannerSaved: false,
  goalMessage: ""
};

var store = loadStore();

function loadStore() {
  try {
    var raw = window.localStorage.getItem(STORE_KEY);
    if (!raw) return { transactions: null, budgets: null, goals: null };
    var parsed = JSON.parse(raw);
    return {
      transactions: parsed.transactions || null,
      budgets: parsed.budgets || null,
      goals: parsed.goals || null
    };
  } catch (e) {
    return { transactions: null, budgets: null, goals: null };
  }
}

function saveStore() {
  try {
    window.localStorage.setItem(STORE_KEY, JSON.stringify(store));
  } catch (e) { /* storage full or disabled: the site keeps working */ }
}

function transactions() {
  return store.transactions || TRANSACTIONS;
}

function budgets() {
  var out = {};
  for (var i = 0; i < CATEGORIES.length; i++) out[CATEGORIES[i].id] = CATEGORIES[i].budget;
  if (store.budgets) {
    for (var key in store.budgets) out[key] = store.budgets[key];
  }
  return out;
}

function goals() {
  return store.goals || GOALS;
}

function categoryById(id) {
  for (var i = 0; i < CATEGORIES.length; i++) {
    if (CATEGORIES[i].id === id) return CATEGORIES[i];
  }
  return { id: id, name: id, budget: 0, color: "#666666", note: "" };
}

function monthList() {
  var seen = {};
  var list = [];
  var txs = transactions();
  for (var i = 0; i < txs.length; i++) {
    var m = txs[i].date.slice(0, 7);
    if (!seen[m]) { seen[m] = true; list.push(m); }
  }
  for (var j = 0; j < MONTHS.length; j++) {
    if (!seen[MONTHS[j]]) { seen[MONTHS[j]] = true; list.push(MONTHS[j]); }
  }
  return list.sort();
}

function monthTransactions(month) {
  var out = [];
  var txs = transactions();
  for (var i = 0; i < txs.length; i++) {
    if (txs[i].date.slice(0, 7) === month) out.push(txs[i]);
  }
  return out;
}

function monthTotals(month) {
  var income = 0, expense = 0, saving = 0;
  var txs = monthTransactions(month);
  for (var i = 0; i < txs.length; i++) {
    if (txs[i].type === "income") income += txs[i].amount;
    else if (txs[i].category === "savings") saving += txs[i].amount;
    else expense += txs[i].amount;
  }
  return { income: income, expense: expense, saving: saving, remaining: income - expense - saving };
}

function categoryTotals(month) {
  var totals = {};
  for (var i = 0; i < CATEGORIES.length; i++) totals[CATEGORIES[i].id] = 0;
  var txs = monthTransactions(month);
  for (var j = 0; j < txs.length; j++) {
    if (txs[j].type === "expense" && totals[txs[j].category] !== undefined) {
      totals[txs[j].category] += txs[j].amount;
    }
  }
  return totals;
}

function weeklySpending(month) {
  var weeks = [0, 0, 0, 0];
  var txs = monthTransactions(month);
  for (var i = 0; i < txs.length; i++) {
    if (txs[i].type !== "expense" || txs[i].category === "savings") continue;
    var day = Number(txs[i].date.slice(8, 10));
    var w = Math.min(3, Math.floor((day - 1) / 7));
    weeks[w] += txs[i].amount;
  }
  var labels = ["Week 1", "Week 2", "Week 3", "Week 4"];
  var out = [];
  for (var j = 0; j < 4; j++) {
    out.push({ label: labels[j], short: formatDollarsShort(weeks[j]), value: weeks[j] });
  }
  return out;
}

/* ---------- routing ---------- */

function currentRoute() {
  var hash = window.location.hash || "#/dashboard";
  var route = hash.replace(/^#\//, "").split("/")[0];
  var known = ["dashboard", "categories", "planner", "goals", "transactions", "tips"];
  return known.indexOf(route) >= 0 ? route : "dashboard";
}

function render() {
  state.route = currentRoute();
  var links = document.querySelectorAll(".mainnav a");
  for (var i = 0; i < links.length; i++) {
    links[i].classList.toggle("active", links[i].getAttribute("data-route") === state.route);
  }
  var view = document.getElementById("view");
  if (state.route === "dashboard") view.innerHTML = viewDashboard();
  else if (state.route === "categories") view.innerHTML = viewCategories();
  else if (state.route === "planner") view.innerHTML = viewPlanner();
  else if (state.route === "goals") view.innerHTML = viewGoals();
  else if (state.route === "transactions") view.innerHTML = viewTransactions();
  else view.innerHTML = viewTips();
  bindView();
  window.scrollTo(0, 0);
}

function bindView() {
  if (state.route === "transactions") bindTransactions();
  if (state.route === "planner") bindPlanner();
  if (state.route === "goals") bindGoals();
  if (state.route === "categories") bindCategories();
}

/* Keep every dollar field on the page showing grouped thousands with a
   $ prefix while the user types; the stored value stays a plain number. */
function attachDollarInputs() {
  var fields = document.querySelectorAll(".usd-input");
  for (var i = 0; i < fields.length; i++) {
    fields[i].addEventListener("input", function (ev) {
      var box = ev.currentTarget;
      var shown = formatDollarsField(parseDollarsInput(box.value));
      if (box.value !== shown) {
        box.value = shown;
        box.setSelectionRange(box.value.length, box.value.length);
      }
    });
  }
}

/* ---------- shared bits ---------- */

function budgetBar(cat, actual, budget) {
  var pct = budget > 0 ? Math.round((actual / budget) * 100) : 0;
  var cls = actual > budget ? "over" : (actual === budget ? "exact" : (pct >= 85 ? "near" : ""));
  var diff = budget - actual;
  var status = actual > budget
    ? '<span class="pill warn">Over ' + formatDollarsShort(Math.abs(diff)) + '</span>'
    : '<span class="pill">Left ' + formatDollarsShort(diff) + '</span>';
  return '<div class="bar-row"><span class="bar-name"><span class="dot" style="background:' + cat.color + '"></span>' +
    escapeHtml(cat.name) + '</span><span class="meter"><span class="' + cls + '" style="width:' +
    Math.min(100, pct) + '%"></span></span><span class="bar-amount">' + formatDollarsShort(actual) +
    ' / ' + formatDollarsShort(budget) + '<br>' + status + '</span></div>';
}

/* ---------- Dashboard ---------- */

function viewDashboard() {
  var t = monthTotals(state.month);
  var ct = categoryTotals(state.month);
  var b = budgets();
  var rate = t.income > 0 ? (t.saving / t.income) * 100 : 0;
  var donutItems = [];
  for (var i = 0; i < CATEGORIES.length; i++) {
    var cat = CATEGORIES[i];
    if (cat.id === "savings") continue;
    donutItems.push({ label: cat.name, value: ct[cat.id], color: cat.color, short: formatDollarsShort(ct[cat.id]) });
  }
  var legend = '<div class="legend">';
  for (var j = 0; j < donutItems.length; j++) {
    legend += '<span><span class="dot" style="background:' + donutItems[j].color +
      '"></span>' + escapeHtml(donutItems[j].label) + ' — ' + formatDollarsShort(donutItems[j].value) + '</span>';
  }
  legend += '</div>';
  var bars = "";
  for (var k = 0; k < CATEGORIES.length; k++) {
    bars += budgetBar(CATEGORIES[k], ct[CATEGORIES[k].id], b[CATEGORIES[k].id]);
  }
  var recent = monthTransactions(state.month).slice().sort(function (a, c) {
    return c.date < a.date ? -1 : (c.date > a.date ? 1 : 0);
  }).slice(0, 5);
  var rows = "";
  for (var r = 0; r < recent.length; r++) {
    var tx = recent[r];
    rows += '<tr class="' + tx.type + '"><td>' + formatDate(tx.date) + '</td><td>' + escapeHtml(tx.desc) +
      '</td><td>' + escapeHtml(categoryById(tx.category).name) + '</td><td class="num amount">' +
      (tx.type === "income" ? "+" : "−") + formatDollars(tx.amount) + '</td></tr>';
  }
  var warn = "";
  for (var w = 0; w < CATEGORIES.length; w++) {
    if (ct[CATEGORIES[w].id] > b[CATEGORIES[w].id]) {
      warn = '<p class="notice"><strong>Heads up:</strong> ' + escapeHtml(CATEGORIES[w].name) +
        ' is ' + formatDollars(ct[CATEGORIES[w].id] - b[CATEGORIES[w].id]) +
        ' over budget for ' + monthLabel(state.month) + ' — adjust it in the <a href="#/planner">Planner</a>.</p>';
      break;
    }
  }
  return '' +
    '<div class="page-head"><h1>Dashboard — ' + escapeHtml(FAMILY.name) + '</h1>' +
    '<p class="wide">' + escapeHtml(FAMILY.city) + ' · ' + escapeHtml(FAMILY.members) + '. ' + escapeHtml(FAMILY.note) + '</p></div>' +
    warn +
    '<div class="grid grid-4">' +
    '<div class="card"><div class="stat-label">Income</div><div class="stat-value">' + formatDollars(t.income) + '</div><div class="stat-sub">Dad&rsquo;s pay + Mom&rsquo;s income</div></div>' +
    '<div class="card"><div class="stat-label">Spending</div><div class="stat-value">' + formatDollars(t.expense) + '</div><div class="stat-sub">Excluding savings</div></div>' +
    '<div class="card"><div class="stat-label">Savings</div><div class="stat-value positive">' + formatDollars(t.saving) + '</div><div class="stat-sub">Savings rate ' + formatPercent(rate) + '</div></div>' +
    '<div class="card"><div class="stat-label">Money Left</div><div class="stat-value ' + (t.remaining >= 0 ? "positive" : "negative") + '">' + formatDollars(t.remaining) + '</div><div class="stat-sub">' + (t.remaining >= 0 ? "For the emergency fund" : "Spending is over income") + '</div></div>' +
    '</div>' +
    '<div class="grid grid-2" style="margin-top:12px">' +
    '<div class="card"><h2>Spending by category</h2>' +
    '<div style="display:flex;gap:16px;align-items:center;flex-wrap:wrap">' + donutChart(donutItems, 170, "Total spent", formatDollars(t.expense)) + '</div>' + legend +
    '<p class="small muted">Food is still the biggest category. <a href="#/categories">See the category breakdown</a>.</p></div>' +
    '<div class="card"><h2>Budget vs actual</h2>' + bars +
    '<p class="small muted"><a href="#/planner">Change each category budget in the Planner</a>.</p></div>' +
    '</div>' +
    '<div class="grid grid-2" style="margin-top:16px">' +
    '<div class="card"><h2>Weekly spending — ' + monthLabel(state.month) + '</h2>' +
    lineChart(weeklySpending(state.month), 520, 260, "Weekly spending") +
    '<p class="small muted">Week one is usually the biggest: rent and the first grocery run of the month.</p></div>' +
    '<div class="card"><h2>Recent transactions</h2><div class="table-wrap"><table>' +
    '<thead><tr><th>Date</th><th>Description</th><th>Category</th><th class="num">Amount</th></tr></thead><tbody>' + rows + '</tbody></table></div>' +
    '<p class="small muted"><a href="#/transactions">See all transactions and add a new one</a>.</p></div>' +
    '</div>' +
    '<div class="callout" style="margin-top:16px"><h2>' + escapeHtml(GUIDE_503020.title) + '</h2><p>' +
    escapeHtml(GUIDE_503020.body) + '</p></div>';
}

/* ---------- Categories ---------- */

function viewCategories() {
  var ct = categoryTotals(state.month);
  var b = budgets();
  var items = [];
  for (var i = 0; i < CATEGORIES.length; i++) {
    items.push({ label: CATEGORIES[i].name, value: ct[CATEGORIES[i].id], color: CATEGORIES[i].color, short: formatDollarsShort(ct[CATEGORIES[i].id]) });
  }
  var donutItems = [];
  for (var k = 0; k < CATEGORIES.length; k++) {
    if (CATEGORIES[k].id === "savings") continue;
    donutItems.push({ label: CATEGORIES[k].name, value: ct[CATEGORIES[k].id], color: CATEGORIES[k].color, short: formatDollarsShort(ct[CATEGORIES[k].id]) });
  }
  var spentTotal = monthTotals(state.month).expense;
  var legendItems = state.chartType === "bar" ? items : donutItems;
  var chart = state.chartType === "bar"
    ? barChart(items, 520, 280)
    : '<div style="display:flex;gap:16px;align-items:center;flex-wrap:wrap">' + donutChart(donutItems, 210, "Total spent", formatDollars(spentTotal)) + '</div>';
  var rows = "";
  for (var j = 0; j < CATEGORIES.length; j++) {
    var cat = CATEGORIES[j];
    var actual = ct[cat.id];
    var diff = b[cat.id] - actual;
    var status;
    if (actual > b[cat.id]) status = '<span class="pill warn">Over budget</span>';
    else if (actual === b[cat.id]) status = '<span class="pill">On budget</span>';
    else if (actual >= b[cat.id] * 0.85) status = '<span class="pill amber">Almost gone</span>';
    else status = '<span class="pill">On track</span>';
    rows += '<tr><td><span class="dot" style="background:' + cat.color + '"></span><strong>' + escapeHtml(cat.name) +
      '</strong><br><span class="small muted">' + escapeHtml(cat.note) + '</span></td>' +
      '<td class="num">' + formatDollars(b[cat.id]) + '</td><td class="num">' + formatDollars(actual) + '</td>' +
      '<td class="num ' + (diff < 0 ? "negative" : "positive") + '">' + (diff < 0 ? "−" : "+") + formatDollars(Math.abs(diff)) + '</td>' +
      '<td>' + status + '</td><td><a href="#/transactions">View transactions</a></td></tr>';
  }
  return '' +
    '<div class="page-head"><h1>Spending categories</h1>' +
    '<p>Where the family money went in ' + monthLabel(state.month) + '. Pick a chart style, then compare each category budget with what was actually spent.</p></div>' +
    '<div class="card"><h2>Chart — ' + monthLabel(state.month) + '</h2>' +
    '<div class="toolbar"><div class="segmented" role="group" aria-label="Chart type">' +
    '<button type="button" data-chart="donut" class="' + (state.chartType === "donut" ? "active" : "") + '">Donut</button>' +
    '<button type="button" data-chart="bar" class="' + (state.chartType === "bar" ? "active" : "") + '">Bars</button>' +
    '</div></div>' + chart +
    '<div class="legend">' + legendItems.map(function (it) {
      return '<span><span class="dot" style="background:' + it.color + '"></span>' + escapeHtml(it.label) + ' — ' + formatDollarsShort(it.value) + '</span>';
    }).join("") + '</div>' +
    (state.chartType === "donut" ? '<p class="small muted">Savings is money set aside, not spending, so it is not part of this donut. It still shows in the table below.</p>' : "") + '</div>' +
    '<div class="card" style="margin-top:16px"><h2>Breakdown by category</h2><div class="table-wrap"><table>' +
    '<thead><tr><th>Category</th><th class="num">Budget</th><th class="num">Spent</th><th class="num">Difference</th><th>Status</th><th></th></tr></thead>' +
    '<tbody>' + rows + '</tbody></table></div></div>';
}

function bindCategories() {
  var btns = document.querySelectorAll("[data-chart]");
  for (var i = 0; i < btns.length; i++) {
    btns[i].addEventListener("click", function (ev) {
      state.chartType = ev.currentTarget.getAttribute("data-chart");
      render();
    });
  }
}

/* ---------- Planner ---------- */

function viewPlanner() {
  var b = budgets();
  var t = monthTotals(state.month);
  var totalBudget = 0;
  var rows = "";
  for (var i = 0; i < CATEGORIES.length; i++) {
    var cat = CATEGORIES[i];
    totalBudget += b[cat.id];
    rows += '<div class="form-grid" style="align-items:end;border-bottom:1px dashed var(--line);padding-bottom:12px;margin-bottom:12px">' +
      '<div><label class="field" for="budget-' + cat.id + '">' + escapeHtml(cat.name) + '</label>' +
      '<input type="text" class="usd-input" inputmode="numeric" id="budget-' + cat.id + '" data-budget="' + cat.id + '" value="' + formatDollars(b[cat.id]) + '"></div>' +
      '<div><span class="small muted">' + escapeHtml(cat.note) + '<br>Spent in ' + monthLabel(state.month) + ': <strong>' +
      formatDollars(categoryTotals(state.month)[cat.id]) + '</strong></span></div></div>';
  }
  var remaining = t.income - totalBudget;
  var savedNote = state.plannerSaved
    ? '<p class="notice" style="background:var(--green-50);border-color:#bbf7d0"><strong>Saved.</strong> The new budget applies to every month and is stored in your browser.</p>'
    : "";
  return '' +
    '<div class="page-head"><h1>Monthly budget planner</h1>' +
    '<p>Set each category allowance before the month starts. The total budget is compared with ' +
    monthLabel(state.month) + ' income of <strong>' + formatDollars(t.income) + '</strong>.</p></div>' +
    savedNote +
    '<div class="grid grid-3">' +
    '<div class="card"><div class="stat-label">Total budget</div><div class="stat-value">' + formatDollars(totalBudget) + '</div></div>' +
    '<div class="card"><div class="stat-label">Income this month</div><div class="stat-value">' + formatDollars(t.income) + '</div></div>' +
    '<div class="card"><div class="stat-label">Left after budget</div><div class="stat-value ' + (remaining >= 0 ? "positive" : "negative") + '">' + formatDollars(remaining) + '</div><div class="stat-sub">' + (remaining >= 0 ? "The budget fits within income" : "Budget is over income — trim one category") + '</div></div>' +
    '</div>' +
    '<div class="card" style="margin-top:16px"><h2>Budget per category</h2>' + rows +
    '<button type="button" class="btn" id="saveBudgets">Save budget</button> ' +
    '<button type="button" class="btn secondary" id="resetBudgets">Restore example figures</button>' +
    '<p class="small muted">Starting example: total budget equals income of $5,400, with $750 of savings inside it.</p></div>' +
    '<div class="callout" style="margin-top:16px"><h2>' + escapeHtml(GUIDE_503020.title) + '</h2><p>' +
    escapeHtml(GUIDE_503020.body) + '</p></div>';
}

function bindPlanner() {
  attachDollarInputs();
  var saveBtn = document.getElementById("saveBudgets");
  if (saveBtn) saveBtn.addEventListener("click", function () {
    var inputs = document.querySelectorAll("[data-budget]");
    var next = {};
    for (var i = 0; i < inputs.length; i++) {
      var v = Math.max(0, Math.round(parseDollarsInput(inputs[i].value)));
      next[inputs[i].getAttribute("data-budget")] = v;
    }
    store.budgets = next;
    saveStore();
    state.plannerSaved = true;
    render();
  });
  var resetBtn = document.getElementById("resetBudgets");
  if (resetBtn) resetBtn.addEventListener("click", function () {
    store.budgets = null;
    saveStore();
    state.plannerSaved = true;
    render();
  });
}

/* ---------- Savings goals ---------- */

function viewGoals() {
  var list = goals();
  var cards = "";
  for (var i = 0; i < list.length; i++) {
    var g = list[i];
    var pct = g.target > 0 ? Math.round((g.saved / g.target) * 100) : 0;
    var remain = Math.max(0, g.target - g.saved);
    cards += '<div class="card"><div class="goal-head"><h3>' + escapeHtml(g.name) + '</h3>' +
      '<span class="pill">' + pct + '% reached</span></div>' +
      '<p class="goal-amounts"><strong>' + formatDollars(g.saved) + '</strong> of ' + formatDollars(g.target) +
      ' · ' + formatDollars(remain) + ' left</p>' +
      '<div class="meter"><span style="width:' + Math.min(100, pct) + '%"></span></div>' +
      '<p class="small muted">' + escapeHtml(g.note) + '</p>' +
      '<form class="goal-form" data-goal="' + g.id + '"><div class="form-grid">' +
      '<div><label class="field" for="add-' + g.id + '">Add to savings ($)</label>' +
      '<input type="text" class="usd-input" inputmode="numeric" id="add-' + g.id + '" placeholder="e.g. $100" required></div>' +
      '<div style="align-self:end"><button type="submit" class="btn small">Add</button></div>' +
      '</div></form></div>';
  }
  var totalSaved = 0, totalTarget = 0;
  for (var j = 0; j < list.length; j++) { totalSaved += list[j].saved; totalTarget += list[j].target; }
  var msg = state.goalMessage ? '<p class="notice" style="background:var(--green-50);border-color:#bbf7d0">' + escapeHtml(state.goalMessage) + '</p>' : "";
  return '' +
    '<div class="page-head"><h1>Savings goals</h1>' +
    '<p>Four targets for the Johnson family. Total saved so far <strong>' + formatDollars(totalSaved) + '</strong> of ' +
    formatDollars(totalTarget) + '. Add a deposit with the form on each card — the figures are stored in your browser.</p></div>' +
    msg + '<div class="grid grid-2">' + cards + '</div>' +
    '<div class="card" style="margin-top:16px"><h2>How to use this page</h2>' +
    '<p>Whenever money is left at the end of the month, move it into one of the goals. Start with the smallest one so it gets reached fast and the family sees the result — for example the Family Vacation, already 38% reached.</p>' +
    '<p><button type="button" class="btn secondary" id="resetGoals">Restore example figures</button></p></div>';
}

function bindGoals() {
  attachDollarInputs();
  var forms = document.querySelectorAll(".goal-form");
  for (var i = 0; i < forms.length; i++) {
    forms[i].addEventListener("submit", function (ev) {
      ev.preventDefault();
      var form = ev.currentTarget;
      var goalId = form.getAttribute("data-goal");
      var input = form.querySelector("input");
      var amount = Math.round(parseDollarsInput(input.value));
      if (amount < 1) { state.goalMessage = "Enter a deposit of at least $1."; render(); return; }
      var list = goals().map(function (g) { return { id: g.id, name: g.name, target: g.target, saved: g.saved, note: g.note }; });
      for (var j = 0; j < list.length; j++) {
        if (list[j].id === goalId) list[j].saved += amount;
      }
      store.goals = list;
      saveStore();
      var name = "";
      for (var k = 0; k < list.length; k++) if (list[k].id === goalId) name = list[k].name;
      state.goalMessage = "Added " + formatDollars(amount) + " to " + name + ".";
      render();
    });
  }
  var resetBtn = document.getElementById("resetGoals");
  if (resetBtn) resetBtn.addEventListener("click", function () {
    store.goals = null;
    saveStore();
    state.goalMessage = "Goal figures restored to the starting example.";
    render();
  });
}

/* ---------- Transactions ---------- */

function filteredTransactions() {
  var txs = monthTransactions(state.month).slice();
  if (state.categoryFilter !== "all") {
    txs = txs.filter(function (t) { return t.category === state.categoryFilter; });
  }
  if (state.search) {
    var q = state.search.toLowerCase();
    txs = txs.filter(function (t) { return t.desc.toLowerCase().indexOf(q) >= 0; });
  }
  var key = state.sortKey, dir = state.sortDir;
  txs.sort(function (a, b) {
    var va = key === "amount" ? a.amount : (key === "category" ? categoryById(a.category).name : a.date);
    var vb = key === "amount" ? b.amount : (key === "category" ? categoryById(b.category).name : b.date);
    if (va < vb) return -1 * dir;
    if (va > vb) return 1 * dir;
    return 0;
  });
  return txs;
}

function viewTransactions() {
  var list = filteredTransactions();
  var catOptions = '<option value="all">All categories</option>';
  for (var i = 0; i < CATEGORIES.length; i++) {
    catOptions += '<option value="' + CATEGORIES[i].id + '"' + (state.categoryFilter === CATEGORIES[i].id ? " selected" : "") + '>' + escapeHtml(CATEGORIES[i].name) + '</option>';
  }
  var rows = "";
  for (var j = 0; j < list.length; j++) {
    var tx = list[j];
    rows += '<tr class="' + tx.type + '"><td>' + formatDate(tx.date) + '</td><td>' + escapeHtml(tx.desc) + '</td>' +
      '<td>' + escapeHtml(categoryById(tx.category).name) + '</td>' +
      '<td>' + (tx.type === "income" ? "Income" : (tx.category === "savings" ? "Savings" : "Spending")) + '</td>' +
      '<td class="num amount">' + (tx.type === "income" ? "+" : "−") + formatDollars(tx.amount) + '</td>' +
      '<td><button type="button" class="btn secondary small" data-edit="' + tx.id + '">Edit</button> ' +
      '<button type="button" class="btn danger small" data-delete="' + tx.id + '">Delete</button></td></tr>';
  }
  if (list.length === 0) {
    rows = '<tr><td colspan="6">No transactions match. Change the filter or add a new transaction.</td></tr>';
  }
  var editing = null;
  if (state.editingId) {
    var all = transactions();
    for (var e = 0; e < all.length; e++) if (all[e].id === state.editingId) editing = all[e];
  }
  var arrow = state.sortDir === 1 ? " ▲" : " ▼";
  function sortLabel(key, text) {
    return '<button type="button" class="sort-btn" data-sort="' + key + '">' + text + (state.sortKey === key ? arrow : "") + '</button>';
  }
  return '' +
    '<div class="page-head"><h1>Transactions — ' + monthLabel(state.month) + '</h1>' +
    '<p>All money in and out this month. Filter by category, search a description, sort the columns, or add a new transaction.</p></div>' +
    '<div class="card"><h2>' + (editing ? "Edit transaction" : "Add transaction") + '</h2>' +
    '<form id="txForm"><div class="form-grid">' +
    '<div><label class="field" for="txDate">Date</label><input type="date" id="txDate" required value="' + (editing ? editing.date : state.month + "-26") + '"></div>' +
    '<div><label class="field" for="txType">Type</label><select id="txType"><option value="expense"' + (editing && editing.type === "expense" ? " selected" : "") + '>Spending</option><option value="income"' + (editing && editing.type === "income" ? " selected" : "") + '>Income</option></select></div>' +
    '<div><label class="field" for="txDesc">Description</label><input type="text" id="txDesc" maxlength="80" required placeholder="e.g. Weekly grocery run" value="' + (editing ? escapeHtml(editing.desc) : "") + '"></div>' +
    '<div><label class="field" for="txAmount">Amount ($)</label><input type="text" class="usd-input" inputmode="numeric" id="txAmount" required placeholder="e.g. $250" value="' + (editing ? formatDollars(editing.amount) : "") + '"></div>' +
    '<div class="full"><label class="field" for="txCategory">Category</label><select id="txCategory">' +
    CATEGORIES.map(function (c) { return '<option value="' + c.id + '"' + (editing && editing.category === c.id ? " selected" : "") + '>' + escapeHtml(c.name) + '</option>'; }).join("") +
    '</select></div></div>' +
    '<div style="margin-top:12px"><button type="submit" class="btn">' + (editing ? "Save changes" : "Add transaction") + '</button> ' +
    (editing ? '<button type="button" class="btn secondary" id="cancelEdit">Cancel</button>' : "") +
    '</div></form></div>' +
    '<div class="card" style="margin-top:16px"><h2>Transaction list (' + list.length + ')</h2>' +
    '<div class="toolbar"><div class="field-wrap"><label class="field" for="filterCategory">Category</label><select id="filterCategory">' + catOptions + '</select></div>' +
    '<div class="field-wrap"><label class="field" for="searchTx">Search description</label><input type="text" id="searchTx" placeholder="e.g. groceries" value="' + escapeHtml(state.search) + '"></div></div>' +
    '<div class="table-wrap"><table><thead><tr><th>' + sortLabel("date", "Date") + '</th><th>Description</th><th>' +
    sortLabel("category", "Category") + '</th><th>Type</th><th class="num">' + sortLabel("amount", "Amount") +
    '</th><th>Actions</th></tr></thead><tbody>' + rows + '</tbody></table></div>' +
    '<p class="small muted">Click a Date, Category, or Amount heading to sort. Anything you add is stored in your browser.</p></div>';
}

function bindTransactions() {
  attachDollarInputs();
  var form = document.getElementById("txForm");
  if (form) form.addEventListener("submit", function (ev) {
    ev.preventDefault();
    var date = document.getElementById("txDate").value;
    var desc = document.getElementById("txDesc").value.trim();
    var amount = Math.round(parseDollarsInput(document.getElementById("txAmount").value));
    var type = document.getElementById("txType").value;
    var category = document.getElementById("txCategory").value;
    if (!date || !desc || amount < 1) return;
    var list = transactions().slice();
    if (state.editingId) {
      for (var i = 0; i < list.length; i++) {
        if (list[i].id === state.editingId) {
          list[i] = { id: list[i].id, date: date, desc: desc, category: category, amount: amount, type: type };
        }
      }
      state.editingId = null;
    } else {
      list.push({ id: "user-" + Date.now(), date: date, desc: desc, category: category, amount: amount, type: type });
    }
    store.transactions = list;
    saveStore();
    state.month = date.slice(0, 7);
    syncMonthSelect();
    render();
  });
  var cancelBtn = document.getElementById("cancelEdit");
  if (cancelBtn) cancelBtn.addEventListener("click", function () { state.editingId = null; render(); });
  var filter = document.getElementById("filterCategory");
  if (filter) filter.addEventListener("change", function (ev) { state.categoryFilter = ev.currentTarget.value; render(); });
  var search = document.getElementById("searchTx");
  if (search) search.addEventListener("input", function (ev) {
    state.search = ev.currentTarget.value;
    var view = document.getElementById("view");
    var keepFocus = document.activeElement === search;
    render();
    if (keepFocus) {
      var again = document.getElementById("searchTx");
      if (again) { again.focus(); again.setSelectionRange(again.value.length, again.value.length); }
    }
  });
  var sortBtns = document.querySelectorAll("[data-sort]");
  for (var s = 0; s < sortBtns.length; s++) {
    sortBtns[s].addEventListener("click", function (ev) {
      var key = ev.currentTarget.getAttribute("data-sort");
      if (state.sortKey === key) state.sortDir = -state.sortDir;
      else { state.sortKey = key; state.sortDir = 1; }
      render();
    });
  }
  var editBtns = document.querySelectorAll("[data-edit]");
  for (var ed = 0; ed < editBtns.length; ed++) {
    editBtns[ed].addEventListener("click", function (ev) {
      state.editingId = ev.currentTarget.getAttribute("data-edit");
      render();
    });
  }
  var delBtns = document.querySelectorAll("[data-delete]");
  for (var d = 0; d < delBtns.length; d++) {
    delBtns[d].addEventListener("click", function (ev) {
      var id = ev.currentTarget.getAttribute("data-delete");
      var list = transactions().slice();
      var desc = "";
      for (var i = 0; i < list.length; i++) if (list[i].id === id) desc = list[i].desc;
      if (!window.confirm("Delete transaction \"" + desc + "\"?")) return;
      store.transactions = list.filter(function (t) { return t.id !== id; });
      saveStore();
      render();
    });
  }
}

/* ---------- Tips ---------- */

function viewTips() {
  var cards = "";
  for (var i = 0; i < TIPS.length; i++) {
    cards += '<div class="card tip"><h3>' + (i + 1) + '. ' + escapeHtml(TIPS[i].title) + '</h3><p>' + escapeHtml(TIPS[i].body) + '</p></div>';
  }
  return '' +
    '<div class="page-head"><h1>Money-saving tips for the household</h1>' +
    '<p>Eight practical habits the Johnson family uses. Every tip can be tried this week — no other app and no extra cost needed.</p></div>' +
    '<div class="tip-list">' + cards + '</div>' +
    '<div class="callout" style="margin-top:16px"><h2>' + escapeHtml(GUIDE_503020.title) + '</h2><p>' +
    escapeHtml(GUIDE_503020.body) + '</p>' +
    '<p><a class="btn" href="#/planner">Open the Budget Planner</a></p></div>';
}

/* ---------- start ---------- */

function syncMonthSelect() {
  var sel = document.getElementById("monthSelect");
  if (!sel) return;
  var months = monthList();
  sel.innerHTML = months.map(function (m) {
    return '<option value="' + m + '"' + (m === state.month ? " selected" : "") + '>' + monthLabel(m) + '</option>';
  }).join("");
}

function init() {
  syncMonthSelect();
  var sel = document.getElementById("monthSelect");
  sel.addEventListener("change", function (ev) {
    state.month = ev.currentTarget.value;
    render();
  });
  window.addEventListener("hashchange", render);
  render();
}

document.addEventListener("DOMContentLoaded", init);
