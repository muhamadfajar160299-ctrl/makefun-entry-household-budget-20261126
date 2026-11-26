/* data.js — one job: the example household's figures.
   The Johnsons are an invented example family. Every amount below is an
   EXAMPLE figure chosen to show how the site works, never an official statistic. */

var FAMILY = {
  name: "The Johnson Family",
  city: "Austin, Texas",
  members: "Two parents and two kids (ages 9 and 6)",
  note: "Example family — every figure on this site is an example figure."
};

var CATEGORIES = [
  { id: "food",       name: "Food & Groceries",   budget: 1600, color: "#15803d", note: "Groceries, rice, and eating out." },
  { id: "housing",    name: "Housing & Utilities", budget: 1200, color: "#1d4ed8", note: "Rent, electricity, water, gas, and internet." },
  { id: "transport",  name: "Transportation",     budget: 600,  color: "#b45309", note: "Car gas, rideshare, parking, and service." },
  { id: "school",     name: "Kids' School",       budget: 700,  color: "#7c3aed", note: "School fees, books, supplies, and tutoring." },
  { id: "health",     name: "Health",             budget: 300,  color: "#be185d", note: "Medicine, vitamins, and doctor visits." },
  { id: "fun",        name: "Fun & Extras",       budget: 250,  color: "#0e7490", note: "Streaming, phone plan, and days out." },
  { id: "savings",    name: "Savings",            budget: 750,  color: "#166534", note: "Money moved to the savings account." }
];

var MONTHS = ["2026-10", "2026-11"];

/* type: "income" (uang masuk) or "expense" (uang keluar). */
var TRANSACTIONS = [
  /* --- October 2026 --- */
  { id: "oct-01", date: "2026-10-01", desc: "Dad's paycheck (store clerk)", category: "food", amount: 3800, type: "income" },
  { id: "oct-02", date: "2026-10-02", desc: "Weekly grocery run", category: "food", amount: 390, type: "expense" },
  { id: "oct-03", date: "2026-10-03", desc: "Rent payment", category: "housing", amount: 700, type: "expense" },
  { id: "oct-04", date: "2026-10-05", desc: "Mom's income (home bakery)", category: "food", amount: 1600, type: "income" },
  { id: "oct-05", date: "2026-10-05", desc: "Rice, 10 kg bag", category: "food", amount: 130, type: "expense" },
  { id: "oct-06", date: "2026-10-06", desc: "Kids' school fees (2 kids)", category: "school", amount: 450, type: "expense" },
  { id: "oct-07", date: "2026-10-07", desc: "Electricity bill", category: "housing", amount: 275, type: "expense" },
  { id: "oct-08", date: "2026-10-08", desc: "Gas for the car", category: "transport", amount: 200, type: "expense" },
  { id: "oct-09", date: "2026-10-09", desc: "Weekly grocery run", category: "food", amount: 370, type: "expense" },
  { id: "oct-10", date: "2026-10-10", desc: "Moved to savings account", category: "savings", amount: 750, type: "expense" },
  { id: "oct-11", date: "2026-10-12", desc: "Water bill", category: "housing", amount: 95, type: "expense" },
  { id: "oct-12", date: "2026-10-13", desc: "Rideshare (school drop-off)", category: "transport", amount: 160, type: "expense" },
  { id: "oct-13", date: "2026-10-14", desc: "Books and school supplies", category: "school", amount: 120, type: "expense" },
  { id: "oct-14", date: "2026-10-15", desc: "Kids' dentist visit", category: "health", amount: 150, type: "expense" },
  { id: "oct-15", date: "2026-10-16", desc: "Weekly grocery run", category: "food", amount: 360, type: "expense" },
  { id: "oct-16", date: "2026-10-17", desc: "Propane tank refill", category: "housing", amount: 27, type: "expense" },
  { id: "oct-17", date: "2026-10-18", desc: "Home internet", category: "housing", amount: 83, type: "expense" },
  { id: "oct-18", date: "2026-10-19", desc: "Math tutoring", category: "school", amount: 130, type: "expense" },
  { id: "oct-19", date: "2026-10-20", desc: "Cough medicine", category: "health", amount: 85, type: "expense" },
  { id: "oct-20", date: "2026-10-21", desc: "Phone plan and data", category: "fun", amount: 96, type: "expense" },
  { id: "oct-21", date: "2026-10-22", desc: "Car service", category: "transport", amount: 120, type: "expense" },
  { id: "oct-22", date: "2026-10-23", desc: "Weekly grocery run", category: "food", amount: 270, type: "expense" },
  { id: "oct-23", date: "2026-10-24", desc: "Family vitamins", category: "health", amount: 65, type: "expense" },
  { id: "oct-24", date: "2026-10-25", desc: "Streaming subscription", category: "fun", amount: 54, type: "expense" },
  { id: "oct-25", date: "2026-10-26", desc: "Eating out (weekend)", category: "food", amount: 80, type: "expense" },
  { id: "oct-26", date: "2026-10-27", desc: "Parking and tolls", category: "transport", amount: 80, type: "expense" },
  { id: "oct-27", date: "2026-10-28", desc: "Kids' school snacks", category: "food", amount: 40, type: "expense" },

  /* --- November 2026 --- */
  { id: "nov-01", date: "2026-11-01", desc: "Dad's paycheck (store clerk)", category: "food", amount: 3800, type: "income" },
  { id: "nov-02", date: "2026-11-02", desc: "Weekly grocery run", category: "food", amount: 400, type: "expense" },
  { id: "nov-03", date: "2026-11-03", desc: "Rent payment", category: "housing", amount: 700, type: "expense" },
  { id: "nov-04", date: "2026-11-05", desc: "Mom's income (home bakery)", category: "food", amount: 1600, type: "income" },
  { id: "nov-05", date: "2026-11-05", desc: "Rice, 10 kg bag", category: "food", amount: 135, type: "expense" },
  { id: "nov-06", date: "2026-11-06", desc: "Kids' school fees (2 kids)", category: "school", amount: 450, type: "expense" },
  { id: "nov-07", date: "2026-11-07", desc: "Electricity bill", category: "housing", amount: 285, type: "expense" },
  { id: "nov-08", date: "2026-11-08", desc: "Gas for the car", category: "transport", amount: 200, type: "expense" },
  { id: "nov-09", date: "2026-11-09", desc: "Weekly grocery run", category: "food", amount: 360, type: "expense" },
  { id: "nov-10", date: "2026-11-10", desc: "Moved to savings account", category: "savings", amount: 750, type: "expense" },
  { id: "nov-11", date: "2026-11-12", desc: "Water bill", category: "housing", amount: 95, type: "expense" },
  { id: "nov-12", date: "2026-11-13", desc: "Rideshare (school drop-off)", category: "transport", amount: 150, type: "expense" },
  { id: "nov-13", date: "2026-11-14", desc: "Books and school supplies", category: "school", amount: 120, type: "expense" },
  { id: "nov-14", date: "2026-11-15", desc: "Cough medicine", category: "health", amount: 85, type: "expense" },
  { id: "nov-15", date: "2026-11-16", desc: "Weekly grocery run", category: "food", amount: 340, type: "expense" },
  { id: "nov-16", date: "2026-11-17", desc: "Propane tank refill", category: "housing", amount: 27, type: "expense" },
  { id: "nov-17", date: "2026-11-18", desc: "Home internet", category: "housing", amount: 93, type: "expense" },
  { id: "nov-18", date: "2026-11-19", desc: "Math tutoring", category: "school", amount: 130, type: "expense" },
  { id: "nov-19", date: "2026-11-20", desc: "Family vitamins", category: "health", amount: 65, type: "expense" },
  { id: "nov-20", date: "2026-11-21", desc: "Phone plan and data", category: "fun", amount: 96, type: "expense" },
  { id: "nov-21", date: "2026-11-22", desc: "Car service", category: "transport", amount: 80, type: "expense" },
  { id: "nov-22", date: "2026-11-23", desc: "Weekly grocery run", category: "food", amount: 310, type: "expense" },
  { id: "nov-23", date: "2026-11-24", desc: "Eating out (weekend)", category: "food", amount: 120, type: "expense" },
  { id: "nov-24", date: "2026-11-25", desc: "Parking and tolls", category: "transport", amount: 70, type: "expense" },
  { id: "nov-25", date: "2026-11-26", desc: "Kids' school snacks", category: "food", amount: 45, type: "expense" },
  { id: "nov-26", date: "2026-11-26", desc: "Streaming subscription", category: "fun", amount: 54, type: "expense" }
];

var GOALS = [
  { id: "emergency", name: "Emergency Fund",            target: 10000, saved: 4250, note: "Target: 6 months of core spending. Kept in a separate account." },
  { id: "vacation",  name: "Family Vacation to the Beach", target: 3000, saved: 1150, note: "Train tickets, 2 nights away, and spending money for the trip." },
  { id: "laptop",    name: "Laptop for the Kids",       target: 5500, saved: 2050, note: "For homework and school projects for the oldest child." },
  { id: "kitchen",   name: "Kitchen Renovation",        target: 8000, saved: 900,  note: "New stove, dish rack, and a fresh coat of paint on the kitchen walls." }
];

var TIPS = [
  { title: "Shop with a list, once a week", body: "Write the shopping list before you go to the store and stick to it. The Johnsons shop once a week and save about $100 a month compared with daily trips with no list." },
  { title: "Pack lunches, cut back on eating out", body: "One meal out for four people can cost $120. Packed lunches for the kids and for work cut this category to about half." },
  { title: "Move the money as soon as payday lands", body: "The moment the paycheck arrives, move the savings share (here $750) to a separate account. Money you cannot see does not get spent." },
  { title: "Review subscriptions every month", body: "Cancel a streaming or data plan you rarely use. One $54-a-month subscription is $648 a year." },
  { title: "Emergency fund first, wants second", body: "Before adding fun spending, make sure the emergency fund is growing. First goal: enough for 3 months of core spending, then raise it to 6 months." },
  { title: "Compare prices before big purchases", body: "For anything over $500 — a laptop or a stove, say — compare prices in three places first. The difference often covers a whole week of groceries." },
  { title: "Service the car on schedule", body: "A routine service at $80–$120 is far cheaper than an engine repair. Note the service date in the Transactions page as a reminder." },
  { title: "Let the kids save too", body: "Give each child a piggy bank and a small target, say $50 for a toy. Kids learn to wait and choose, and the whole family learns discipline together." }
];

var GUIDE_503020 = {
  title: "The 50 / 30 / 20 rule",
  body: "A simple rule many families use: 50% of income for needs (food, housing, transport, school), 30% for wants (fun, eating out), 20% for saving and paying off debt. The Johnsons this month: needs about 79%, wants about 5% (fun and eating out), savings 14% — the savings are already close to the target, but needs still weigh heavy because of rent. Use the rule as a direction, not a punishment."
};
