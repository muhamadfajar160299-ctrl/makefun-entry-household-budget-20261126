/* app.js — one job: run the site. Routing, rendering, forms, filters, sorting.
   All state lives here; example data comes from data.js, charts from charts.js. */

var STORE_KEY = "dompetkeluarga-v1";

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
  } catch (e) { /* storage penuh atau dimatikan: situs tetap jalan */ }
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
    else if (txs[i].category === "tabungan") saving += txs[i].amount;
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
    if (txs[i].type !== "expense" || txs[i].category === "tabungan") continue;
    var day = Number(txs[i].date.slice(8, 10));
    var w = Math.min(3, Math.floor((day - 1) / 7));
    weeks[w] += txs[i].amount;
  }
  var labels = ["Mgg 1", "Mgg 2", "Mgg 3", "Mgg 4"];
  var out = [];
  for (var j = 0; j < 4; j++) {
    out.push({ label: labels[j], short: formatRupiahShort(weeks[j]), value: weeks[j] });
  }
  return out;
}

/* ---------- routing ---------- */

function currentRoute() {
  var hash = window.location.hash || "#/dashboard";
  var route = hash.replace(/^#\//, "").split("/")[0];
  var known = ["dashboard", "kategori", "perencana", "tujuan", "transaksi", "tips"];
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
  else if (state.route === "kategori") view.innerHTML = viewCategories();
  else if (state.route === "perencana") view.innerHTML = viewPlanner();
  else if (state.route === "tujuan") view.innerHTML = viewGoals();
  else if (state.route === "transaksi") view.innerHTML = viewTransactions();
  else view.innerHTML = viewTips();
  bindView();
  window.scrollTo(0, 0);
}

function bindView() {
  if (state.route === "transaksi") bindTransactions();
  if (state.route === "perencana") bindPlanner();
  if (state.route === "tujuan") bindGoals();
  if (state.route === "kategori") bindCategories();
}

/* ---------- shared bits ---------- */

function budgetBar(cat, actual, budget) {
  var pct = budget > 0 ? Math.round((actual / budget) * 100) : 0;
  var cls = actual > budget ? "over" : (pct >= 85 ? "near" : "");
  var diff = budget - actual;
  var status = actual > budget
    ? '<span class="pill warn">Lewat ' + formatRupiahShort(Math.abs(diff)) + '</span>'
    : '<span class="pill">Sisa ' + formatRupiahShort(diff) + '</span>';
  return '<div class="bar-row"><span class="bar-name"><span class="dot" style="background:' + cat.color + '"></span>' +
    escapeHtml(cat.name) + '</span><span class="meter"><span class="' + cls + '" style="width:' +
    Math.min(100, pct) + '%"></span></span><span class="bar-amount">' + formatRupiahShort(actual) +
    ' / ' + formatRupiahShort(budget) + '<br>' + status + '</span></div>';
}

/* ---------- Dasbor ---------- */

function viewDashboard() {
  var t = monthTotals(state.month);
  var ct = categoryTotals(state.month);
  var b = budgets();
  var rate = t.income > 0 ? (t.saving / t.income) * 100 : 0;
  var donutItems = [];
  for (var i = 0; i < CATEGORIES.length; i++) {
    var cat = CATEGORIES[i];
    if (cat.id === "tabungan") continue;
    donutItems.push({ label: cat.name, value: ct[cat.id], color: cat.color, short: formatRupiahShort(ct[cat.id]) });
  }
  var legend = "";
  for (var j = 0; j < donutItems.length; j++) {
    legend += '<div class="bar-row"><span class="bar-name"><span class="dot" style="background:' + donutItems[j].color +
      '"></span>' + escapeHtml(donutItems[j].label) + '</span><span></span><span class="bar-amount">' +
      formatRupiah(donutItems[j].value) + '</span></div>';
  }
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
      (tx.type === "income" ? "+" : "−") + formatRupiah(tx.amount) + '</td></tr>';
  }
  var warn = "";
  for (var w = 0; w < CATEGORIES.length; w++) {
    if (ct[CATEGORIES[w].id] > b[CATEGORIES[w].id]) {
      warn = '<p class="notice"><strong>Perhatian:</strong> pos ' + escapeHtml(CATEGORIES[w].name) +
        ' sudah lewat anggaran ' + monthLabel(state.month) + ' sebesar ' +
        formatRupiah(ct[CATEGORIES[w].id] - b[CATEGORIES[w].id]) +
        '. Cek <a href="#/perencana">Perencana</a> untuk menyesuaikan anggaran bulan depan.</p>';
      break;
    }
  }
  return '' +
    '<div class="page-head"><h1>Dasbor ' + escapeHtml(FAMILY.name) + '</h1>' +
    '<p>' + escapeHtml(FAMILY.city) + ' · ' + escapeHtml(FAMILY.members) + '. ' + escapeHtml(FAMILY.note) +
    ' Bulan yang ditampilkan: <strong>' + monthLabel(state.month) + '</strong> — ganti bulan dari menu di atas.</p></div>' +
    warn +
    '<div class="grid grid-4">' +
    '<div class="card"><div class="stat-label">Pemasukan</div><div class="stat-value">' + formatRupiah(t.income) + '</div><div class="stat-sub">Gaji Ayah + penghasilan Ibu</div></div>' +
    '<div class="card"><div class="stat-label">Pengeluaran</div><div class="stat-value">' + formatRupiah(t.expense) + '</div><div class="stat-sub">Di luar tabungan</div></div>' +
    '<div class="card"><div class="stat-label">Tabungan</div><div class="stat-value positive">' + formatRupiah(t.saving) + '</div><div class="stat-sub">Tingkat tabungan ' + formatPercent(rate) + ' dari pemasukan</div></div>' +
    '<div class="card"><div class="stat-label">Sisa Uang</div><div class="stat-value ' + (t.remaining >= 0 ? "positive" : "negative") + '">' + formatRupiah(t.remaining) + '</div><div class="stat-sub">' + (t.remaining >= 0 ? "Masih ada sisa untuk dana darurat" : "Pengeluaran melebihi pemasukan") + '</div></div>' +
    '</div>' +
    '<div class="grid grid-2" style="margin-top:16px">' +
    '<div class="card"><h2>Pengeluaran per kategori</h2>' +
    '<div style="display:flex;gap:16px;align-items:center;flex-wrap:wrap">' + donutChart(donutItems, 190, "Total belanja", formatRupiahShort(t.expense)) + '</div>' + legend +
    '<p class="small muted">Makanan masih jadi pos terbesar. <a href="#/kategori">Lihat rincian kategori</a>.</p></div>' +
    '<div class="card"><h2>Anggaran vs realisasi</h2>' + bars +
    '<p class="small muted"><a href="#/perencana">Ubah anggaran tiap kategori di Perencana</a>.</p></div>' +
    '</div>' +
    '<div class="grid grid-2" style="margin-top:16px">' +
    '<div class="card"><h2>Belanja mingguan — ' + monthLabel(state.month) + '</h2>' +
    lineChart(weeklySpending(state.month), 520, 260, "Belanja mingguan") +
    '<p class="small muted">Minggu pertama biasanya paling besar karena bayar kontrakan dan belanja awal bulan.</p></div>' +
    '<div class="card"><h2>Transaksi terbaru</h2><div class="table-wrap"><table>' +
    '<thead><tr><th>Tanggal</th><th>Keterangan</th><th>Kategori</th><th class="num">Jumlah</th></tr></thead><tbody>' + rows + '</tbody></table></div>' +
    '<p class="small muted"><a href="#/transaksi">Lihat semua transaksi dan tambah yang baru</a>.</p></div>' +
    '</div>' +
    '<div class="callout" style="margin-top:16px"><h2>' + escapeHtml(GUIDE_503020.title) + '</h2><p>' +
    escapeHtml(GUIDE_503020.body) + '</p></div>';
}

/* ---------- Kategori ---------- */

function viewCategories() {
  var ct = categoryTotals(state.month);
  var b = budgets();
  var items = [];
  for (var i = 0; i < CATEGORIES.length; i++) {
    items.push({ label: CATEGORIES[i].name, value: ct[CATEGORIES[i].id], color: CATEGORIES[i].color, short: formatRupiahShort(ct[CATEGORIES[i].id]) });
  }
  var chart = state.chartType === "bar"
    ? barChart(items, 520, 280)
    : '<div style="display:flex;gap:16px;align-items:center;flex-wrap:wrap">' + donutChart(items, 210, "Total", formatRupiahShort(monthTotals(state.month).expense + monthTotals(state.month).saving)) + '</div>';
  var rows = "";
  for (var j = 0; j < CATEGORIES.length; j++) {
    var cat = CATEGORIES[j];
    var actual = ct[cat.id];
    var diff = b[cat.id] - actual;
    var status = actual > b[cat.id]
      ? '<span class="pill warn">Lewat anggaran</span>'
      : (actual >= b[cat.id] * 0.85 ? '<span class="pill amber">Hampir habis</span>' : '<span class="pill">Aman</span>');
    rows += '<tr><td><span class="dot" style="background:' + cat.color + '"></span><strong>' + escapeHtml(cat.name) +
      '</strong><br><span class="small muted">' + escapeHtml(cat.note) + '</span></td>' +
      '<td class="num">' + formatRupiah(b[cat.id]) + '</td><td class="num">' + formatRupiah(actual) + '</td>' +
      '<td class="num ' + (diff < 0 ? "negative" : "positive") + '">' + (diff < 0 ? "−" : "+") + formatRupiah(Math.abs(diff)) + '</td>' +
      '<td>' + status + '</td><td><a href="#/transaksi">Lihat transaksi</a></td></tr>';
  }
  return '' +
    '<div class="page-head"><h1>Kategori pengeluaran</h1>' +
    '<p>Ke mana uang keluarga pergi pada ' + monthLabel(state.month) + '. Pilih tampilan diagram, lalu bandingkan anggaran dengan realisasi tiap kategori.</p></div>' +
    '<div class="card"><h2>Diagram ' + monthLabel(state.month) + '</h2>' +
    '<div class="toolbar"><div class="segmented" role="group" aria-label="Jenis diagram">' +
    '<button type="button" data-chart="donut" class="' + (state.chartType === "donut" ? "active" : "") + '">Lingkaran</button>' +
    '<button type="button" data-chart="bar" class="' + (state.chartType === "bar" ? "active" : "") + '">Batang</button>' +
    '</div></div>' + chart +
    '<div class="legend">' + items.map(function (it) {
      return '<span><span class="dot" style="background:' + it.color + '"></span>' + escapeHtml(it.label) + ' — ' + formatRupiahShort(it.value) + '</span>';
    }).join("") + '</div></div>' +
    '<div class="card" style="margin-top:16px"><h2>Rincian tiap kategori</h2><div class="table-wrap"><table>' +
    '<thead><tr><th>Kategori</th><th class="num">Anggaran</th><th class="num">Terpakai</th><th class="num">Selisih</th><th>Status</th><th></th></tr></thead>' +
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

/* ---------- Perencana ---------- */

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
      '<input type="number" id="budget-' + cat.id + '" data-budget="' + cat.id + '" min="0" step="10000" value="' + b[cat.id] + '"></div>' +
      '<div><span class="small muted">' + escapeHtml(cat.note) + '<br>Terpakai ' + monthLabel(state.month) + ': <strong>' +
      formatRupiah(categoryTotals(state.month)[cat.id]) + '</strong></span></div></div>';
  }
  var remaining = t.income - totalBudget;
  var savedNote = state.plannerSaved
    ? '<p class="notice" style="background:var(--green-50);border-color:#bbf7d0"><strong>Tersimpan.</strong> Anggaran baru dipakai untuk semua bulan dan tersimpan di peramban Anda.</p>'
    : "";
  return '' +
    '<div class="page-head"><h1>Perencana anggaran bulanan</h1>' +
    '<p>Atur jatah tiap kategori sebelum bulan berjalan. Total anggaran dibandingkan dengan pemasukan ' +
    monthLabel(state.month) + ' sebesar <strong>' + formatRupiah(t.income) + '</strong>.</p></div>' +
    savedNote +
    '<div class="grid grid-3">' +
    '<div class="card"><div class="stat-label">Total anggaran</div><div class="stat-value">' + formatRupiah(totalBudget) + '</div></div>' +
    '<div class="card"><div class="stat-label">Pemasukan bulan ini</div><div class="stat-value">' + formatRupiah(t.income) + '</div></div>' +
    '<div class="card"><div class="stat-label">Sisa setelah anggaran</div><div class="stat-value ' + (remaining >= 0 ? "positive" : "negative") + '">' + formatRupiah(remaining) + '</div><div class="stat-sub">' + (remaining >= 0 ? "Anggaran muat dalam pemasukan" : "Anggaran melebihi pemasukan — kurangi salah satu pos") + '</div></div>' +
    '</div>' +
    '<div class="card" style="margin-top:16px"><h2>Anggaran tiap kategori</h2>' + rows +
    '<button type="button" class="btn" id="saveBudgets">Simpan anggaran</button> ' +
    '<button type="button" class="btn secondary" id="resetBudgets">Kembalikan ke contoh awal</button>' +
    '<p class="small muted">Contoh awal: total anggaran sama dengan pemasukan Rp 5.400.000, dengan tabungan Rp 750.000 di dalamnya.</p></div>' +
    '<div class="callout" style="margin-top:16px"><h2>' + escapeHtml(GUIDE_503020.title) + '</h2><p>' +
    escapeHtml(GUIDE_503020.body) + '</p></div>';
}

function bindPlanner() {
  var saveBtn = document.getElementById("saveBudgets");
  if (saveBtn) saveBtn.addEventListener("click", function () {
    var inputs = document.querySelectorAll("[data-budget]");
    var next = {};
    for (var i = 0; i < inputs.length; i++) {
      var v = Math.max(0, Math.round(Number(inputs[i].value) || 0));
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

/* ---------- Tujuan Tabungan ---------- */

function viewGoals() {
  var list = goals();
  var cards = "";
  for (var i = 0; i < list.length; i++) {
    var g = list[i];
    var pct = g.target > 0 ? Math.round((g.saved / g.target) * 100) : 0;
    var remain = Math.max(0, g.target - g.saved);
    cards += '<div class="card"><div class="goal-head"><h3>' + escapeHtml(g.name) + '</h3>' +
      '<span class="pill">' + pct + '% tercapai</span></div>' +
      '<p class="goal-amounts"><strong>' + formatRupiah(g.saved) + '</strong> dari ' + formatRupiah(g.target) +
      ' · sisa ' + formatRupiah(remain) + '</p>' +
      '<div class="meter"><span style="width:' + Math.min(100, pct) + '%"></span></div>' +
      '<p class="small muted">' + escapeHtml(g.note) + '</p>' +
      '<form class="goal-form" data-goal="' + g.id + '"><div class="form-grid">' +
      '<div><label class="field" for="add-' + g.id + '">Tambah tabungan (Rp)</label>' +
      '<input type="number" id="add-' + g.id + '" min="1000" step="1000" placeholder="contoh: 100000" required></div>' +
      '<div style="align-self:end"><button type="submit" class="btn small">Tambah</button></div>' +
      '</div></form></div>';
  }
  var totalSaved = 0, totalTarget = 0;
  for (var j = 0; j < list.length; j++) { totalSaved += list[j].saved; totalTarget += list[j].target; }
  var msg = state.goalMessage ? '<p class="notice" style="background:var(--green-50);border-color:#bbf7d0">' + escapeHtml(state.goalMessage) + '</p>' : "";
  return '' +
    '<div class="page-head"><h1>Tujuan tabungan</h1>' +
    '<p>Empat target keluarga Santoso. Total terkumpul <strong>' + formatRupiah(totalSaved) + '</strong> dari ' +
    formatRupiah(totalTarget) + '. Tambahkan setoran lewat formulir di tiap kartu — angka tersimpan di peramban Anda.</p></div>' +
    msg + '<div class="grid grid-2">' + cards + '</div>' +
    '<div class="card" style="margin-top:16px"><h2>Cara memakai halaman ini</h2>' +
    '<p>Setiap kali ada sisa uang di akhir bulan, pindahkan ke salah satu tujuan. Mulai dari yang paling kecil agar cepat tercapai dan keluarga merasakan hasilnya — misalnya Liburan Keluarga yang sudah 38% tercapai.</p>' +
    '<p><button type="button" class="btn secondary" id="resetGoals">Kembalikan angka contoh awal</button></p></div>';
}

function bindGoals() {
  var forms = document.querySelectorAll(".goal-form");
  for (var i = 0; i < forms.length; i++) {
    forms[i].addEventListener("submit", function (ev) {
      ev.preventDefault();
      var form = ev.currentTarget;
      var goalId = form.getAttribute("data-goal");
      var input = form.querySelector("input");
      var amount = Math.round(Number(input.value) || 0);
      if (amount < 1000) { state.goalMessage = "Masukkan setoran minimal Rp 1.000."; render(); return; }
      var list = goals().map(function (g) { return { id: g.id, name: g.name, target: g.target, saved: g.saved, note: g.note }; });
      for (var j = 0; j < list.length; j++) {
        if (list[j].id === goalId) list[j].saved += amount;
      }
      store.goals = list;
      saveStore();
      var name = "";
      for (var k = 0; k < list.length; k++) if (list[k].id === goalId) name = list[k].name;
      state.goalMessage = "Berhasil menambah " + formatRupiah(amount) + " ke " + name + ".";
      render();
    });
  }
  var resetBtn = document.getElementById("resetGoals");
  if (resetBtn) resetBtn.addEventListener("click", function () {
    store.goals = null;
    saveStore();
    state.goalMessage = "Angka tujuan dikembalikan ke contoh awal.";
    render();
  });
}

/* ---------- Transaksi ---------- */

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
  var catOptions = '<option value="all">Semua kategori</option>';
  for (var i = 0; i < CATEGORIES.length; i++) {
    catOptions += '<option value="' + CATEGORIES[i].id + '"' + (state.categoryFilter === CATEGORIES[i].id ? " selected" : "") + '>' + escapeHtml(CATEGORIES[i].name) + '</option>';
  }
  var rows = "";
  for (var j = 0; j < list.length; j++) {
    var tx = list[j];
    rows += '<tr class="' + tx.type + '"><td>' + formatDate(tx.date) + '</td><td>' + escapeHtml(tx.desc) + '</td>' +
      '<td>' + escapeHtml(categoryById(tx.category).name) + '</td>' +
      '<td>' + (tx.type === "income" ? "Pemasukan" : "Pengeluaran") + '</td>' +
      '<td class="num amount">' + (tx.type === "income" ? "+" : "−") + formatRupiah(tx.amount) + '</td>' +
      '<td><button type="button" class="btn secondary small" data-edit="' + tx.id + '">Ubah</button> ' +
      '<button type="button" class="btn danger small" data-delete="' + tx.id + '">Hapus</button></td></tr>';
  }
  if (list.length === 0) {
    rows = '<tr><td colspan="6">Tidak ada transaksi yang cocok. Ubah filter atau tambah transaksi baru.</td></tr>';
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
    '<div class="page-head"><h1>Transaksi — ' + monthLabel(state.month) + '</h1>' +
    '<p>Semua uang masuk dan keluar bulan ini. Saring berdasarkan kategori, cari keterangan, urutkan kolom, atau tambah transaksi baru.</p></div>' +
    '<div class="card"><h2>' + (editing ? "Ubah transaksi" : "Tambah transaksi") + '</h2>' +
    '<form id="txForm"><div class="form-grid">' +
    '<div><label class="field" for="txDate">Tanggal</label><input type="date" id="txDate" required value="' + (editing ? editing.date : state.month + "-26") + '"></div>' +
    '<div><label class="field" for="txType">Jenis</label><select id="txType"><option value="expense"' + (editing && editing.type === "expense" ? " selected" : "") + '>Pengeluaran</option><option value="income"' + (editing && editing.type === "income" ? " selected" : "") + '>Pemasukan</option></select></div>' +
    '<div><label class="field" for="txDesc">Keterangan</label><input type="text" id="txDesc" maxlength="80" required placeholder="contoh: Belanja pasar mingguan" value="' + (editing ? escapeHtml(editing.desc) : "") + '"></div>' +
    '<div><label class="field" for="txAmount">Jumlah (Rp)</label><input type="number" id="txAmount" min="100" step="100" required placeholder="contoh: 250000" value="' + (editing ? editing.amount : "") + '"></div>' +
    '<div class="full"><label class="field" for="txCategory">Kategori</label><select id="txCategory">' +
    CATEGORIES.map(function (c) { return '<option value="' + c.id + '"' + (editing && editing.category === c.id ? " selected" : "") + '>' + escapeHtml(c.name) + '</option>'; }).join("") +
    '</select></div></div>' +
    '<div style="margin-top:12px"><button type="submit" class="btn">' + (editing ? "Simpan perubahan" : "Tambah transaksi") + '</button> ' +
    (editing ? '<button type="button" class="btn secondary" id="cancelEdit">Batal</button>' : "") +
    '</div></form></div>' +
    '<div class="card" style="margin-top:16px"><h2>Daftar transaksi (' + list.length + ')</h2>' +
    '<div class="toolbar"><div class="field-wrap"><label class="field" for="filterCategory">Kategori</label><select id="filterCategory">' + catOptions + '</select></div>' +
    '<div class="field-wrap"><label class="field" for="searchTx">Cari keterangan</label><input type="text" id="searchTx" placeholder="contoh: pasar" value="' + escapeHtml(state.search) + '"></div></div>' +
    '<div class="table-wrap"><table><thead><tr><th>' + sortLabel("date", "Tanggal") + '</th><th>Keterangan</th><th>' +
    sortLabel("category", "Kategori") + '</th><th>Jenis</th><th class="num">' + sortLabel("amount", "Jumlah") +
    '</th><th>Aksi</th></tr></thead><tbody>' + rows + '</tbody></table></div>' +
    '<p class="small muted">Klik judul kolom Tanggal, Kategori, atau Jumlah untuk mengurutkan. Data yang Anda tambah tersimpan di peramban Anda.</p></div>';
}

function bindTransactions() {
  var form = document.getElementById("txForm");
  if (form) form.addEventListener("submit", function (ev) {
    ev.preventDefault();
    var date = document.getElementById("txDate").value;
    var desc = document.getElementById("txDesc").value.trim();
    var amount = Math.round(Number(document.getElementById("txAmount").value) || 0);
    var type = document.getElementById("txType").value;
    var category = document.getElementById("txCategory").value;
    if (!date || !desc || amount < 100) return;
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
      if (!window.confirm("Hapus transaksi \"" + desc + "\"?")) return;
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
    '<div class="page-head"><h1>Tips hemat untuk rumah tangga</h1>' +
    '<p>Delapan kebiasaan praktis yang dipakai Keluarga Santoso. Tiap tips bisa langsung dicoba minggu ini — tidak butuh aplikasi lain atau biaya tambahan.</p></div>' +
    '<div class="tip-list">' + cards + '</div>' +
    '<div class="callout" style="margin-top:16px"><h2>' + escapeHtml(GUIDE_503020.title) + '</h2><p>' +
    escapeHtml(GUIDE_503020.body) + '</p>' +
    '<p><a class="btn" href="#/perencana">Buka Perencana Anggaran</a></p></div>';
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
