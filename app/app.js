// FamilyWallet app: hash router, month selector, and the controls.
// State that must stick (marked-paid bills, the planner fix) lives in
// localStorage under one key; everything else re-renders from data.js.
import { MONTHS } from './data.js';
import { renderDashboard, renderCategories, renderPlanner, renderGoals, renderTransactions, renderBills, renderTips } from './render.js';

const STORE_KEY = 'familywallet-v5';
const ROUTES = {
  dashboard: renderDashboard,
  categories: renderCategories,
  planner: renderPlanner,
  goals: renderGoals,
  transactions: renderTransactions,
  bills: renderBills,
  tips: renderTips,
};

function loadStore() {
  try {
    const raw = localStorage.getItem(STORE_KEY);
    if (!raw) return { paid: {}, fixApplied: false };
    const parsed = JSON.parse(raw);
    return { paid: parsed.paid || {}, fixApplied: !!parsed.fixApplied };
  } catch (e) {
    return { paid: {}, fixApplied: false };
  }
}

function saveStore() {
  try {
    localStorage.setItem(STORE_KEY, JSON.stringify(state.store));
  } catch (e) { /* private mode: the site still works for the visit */ }
}

const state = {
  month: '2026-11',
  route: 'dashboard',
  billFilter: 'all',
  txFilter: 'all',
  chartMode: 'donut',
  store: loadStore(),
};

Object.defineProperty(state, 'paid', { get: function () { return state.store.paid; } });
Object.defineProperty(state, 'fixApplied', { get: function () { return state.store.fixApplied; } });

const view = document.getElementById('view');
const monthSelect = document.getElementById('month-select');

function currentMonth() {
  return MONTHS[state.month];
}

function render() {
  const fn = ROUTES[state.route] || renderDashboard;
  view.innerHTML = fn(currentMonth(), state);
  document.querySelectorAll('#nav a').forEach((a) => {
    a.classList.toggle('active', a.dataset.route === state.route);
    if (a.dataset.route === state.route) a.setAttribute('aria-current', 'page');
    else a.removeAttribute('aria-current');
  });
  document.title = 'FamilyWallet — ' + state.route.charAt(0).toUpperCase() + state.route.slice(1);
}

function routeFromHash() {
  const raw = (location.hash || '#/dashboard').replace(/^#\//, '');
  const name = raw.split('?')[0];
  state.route = ROUTES[name] ? name : 'dashboard';
}

function onHash() {
  routeFromHash();
  render();
  window.scrollTo(0, 0);
}

monthSelect.addEventListener('change', () => {
  state.month = monthSelect.value;
  state.txFilter = 'all';
  state.billFilter = 'all';
  render();
});

view.addEventListener('click', (ev) => {
  const t = ev.target.closest('button, a');
  if (!t) return;
  if (t.dataset.chart) {
    state.chartMode = t.dataset.chart;
    render();
    return;
  }
  if (t.dataset.bill) {
    state.billFilter = t.dataset.bill;
    render();
    return;
  }
  if (t.dataset.tx) {
    state.txFilter = t.dataset.tx;
    render();
    return;
  }
  if (t.dataset.pay) {
    state.store.paid[t.dataset.pay] = true;
    saveStore();
    render();
    return;
  }
  if (t.dataset.restore) {
    state.store.paid = {};
    saveStore();
    render();
    return;
  }
  if (t.dataset.fix === 'apply') {
    state.store.fixApplied = true;
    saveStore();
    render();
    return;
  }
  if (t.dataset.fix === 'undo') {
    state.store.fixApplied = false;
    saveStore();
    render();
    return;
  }
  if (t.dataset.cat) {
    state.txFilter = t.dataset.cat;
  }
});

window.addEventListener('hashchange', onHash);
routeFromHash();
render();
