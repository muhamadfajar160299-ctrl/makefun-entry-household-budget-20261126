// FamilyWallet data: example figures for the Johnson family, Austin, Texas.
// All figures are examples. No network, no dates from the clock: the reference
// dates below are fixed fiction (November 26, 2026 / October 28, 2026).

var FW_DATA = (function () {
  var CATEGORIES = [
    { id: "food", name: "Food & Groceries", short: "Food", color: "#c05621", note: "Groceries, rice, and eating out.", budget: 1600 },
    { id: "housing", name: "Housing & Utilities", short: "Housing", color: "#2f6f4f", note: "Rent, electricity, water, gas, and internet.", budget: 1200 },
    { id: "transport", name: "Transportation", short: "Transport", color: "#2563eb", note: "Car gas, rideshare, parking, and service.", budget: 600 },
    { id: "school", name: "Kids' School", short: "School", color: "#7c3aed", note: "School fees, books, supplies, and tutoring.", budget: 700 },
    { id: "health", name: "Health", short: "Health", color: "#db2777", note: "Medicine, vitamins, and doctor visits.", budget: 300 },
    { id: "fun", name: "Fun & Extras", short: "Fun", color: "#0891b2", note: "Streaming, phone plan, and days out.", budget: 250 },
    { id: "savings", name: "Savings", short: "Savings", color: "#65a30d", note: "Money moved to the savings account.", budget: 750 }
  ];

  // [month, day, description, category, amount, type]
  // Income rows carry the Food & Groceries label in the data but are counted
  // as income, never as food spending.
  var RAW_TX = [
    [10, 1, "Dad's paycheck (store clerk)", "food", 3800, "income"],
    [10, 2, "Weekly grocery run", "food", 390, "expense"],
    [10, 3, "Rent payment", "housing", 700, "expense"],
    [10, 5, "Mom's income (home bakery)", "food", 1600, "income"],
    [10, 5, "Rice, 10 kg bag", "food", 130, "expense"],
    [10, 6, "Kids' school fees (2 kids)", "school", 450, "expense"],
    [10, 7, "Electricity bill", "housing", 275, "expense"],
    [10, 8, "Gas for the car", "transport", 200, "expense"],
    [10, 9, "Weekly grocery run", "food", 370, "expense"],
    [10, 10, "Moved to savings account", "savings", 750, "expense"],
    [10, 12, "Water bill", "housing", 95, "expense"],
    [10, 13, "Rideshare (school drop-off)", "transport", 160, "expense"],
    [10, 14, "Books and school supplies", "school", 120, "expense"],
    [10, 15, "Kids' dentist visit", "health", 150, "expense"],
    [10, 16, "Weekly grocery run", "food", 360, "expense"],
    [10, 17, "Propane tank refill", "housing", 27, "expense"],
    [10, 18, "Home internet", "housing", 83, "expense"],
    [10, 19, "Math tutoring", "school", 130, "expense"],
    [10, 20, "Cough medicine", "health", 85, "expense"],
    [10, 21, "Phone plan and data", "fun", 96, "expense"],
    [10, 22, "Car service", "transport", 120, "expense"],
    [10, 23, "Weekly grocery run", "food", 270, "expense"],
    [10, 24, "Family vitamins", "health", 65, "expense"],
    [10, 25, "Streaming subscription", "fun", 54, "expense"],
    [10, 26, "Eating out (weekend)", "food", 80, "expense"],
    [10, 27, "Parking and tolls", "transport", 80, "expense"],
    [10, 28, "Kids' school snacks", "food", 40, "expense"],
    [11, 1, "Dad's paycheck (store clerk)", "food", 3800, "income"],
    [11, 2, "Weekly grocery run", "food", 400, "expense"],
    [11, 3, "Rent payment", "housing", 700, "expense"],
    [11, 5, "Mom's income (home bakery)", "food", 1600, "income"],
    [11, 5, "Rice, 10 kg bag", "food", 135, "expense"],
    [11, 6, "Kids' school fees (2 kids)", "school", 450, "expense"],
    [11, 7, "Electricity bill", "housing", 285, "expense"],
    [11, 8, "Gas for the car", "transport", 200, "expense"],
    [11, 9, "Weekly grocery run", "food", 360, "expense"],
    [11, 10, "Moved to savings account", "savings", 750, "expense"],
    [11, 12, "Water bill", "housing", 95, "expense"],
    [11, 13, "Rideshare (school drop-off)", "transport", 150, "expense"],
    [11, 14, "Books and school supplies", "school", 120, "expense"],
    [11, 15, "Cough medicine", "health", 85, "expense"],
    [11, 16, "Weekly grocery run", "food", 340, "expense"],
    [11, 17, "Propane tank refill", "housing", 27, "expense"],
    [11, 18, "Home internet", "housing", 93, "expense"],
    [11, 19, "Math tutoring", "school", 130, "expense"],
    [11, 20, "Family vitamins", "health", 65, "expense"],
    [11, 21, "Phone plan and data", "fun", 96, "expense"],
    [11, 22, "Car service", "transport", 80, "expense"],
    [11, 23, "Weekly grocery run", "food", 310, "expense"],
    [11, 24, "Eating out (weekend)", "food", 120, "expense"],
    [11, 25, "Parking and tolls", "transport", 70, "expense"],
    [11, 26, "Kids' school snacks", "food", 45, "expense"],
    [11, 26, "Streaming subscription", "fun", 54, "expense"]
  ];

  var TRANSACTIONS = RAW_TX.map(function (r, i) {
    return {
      id: "tx" + (i + 1),
      date: "2026-" + (r[0] < 10 ? "0" + r[0] : r[0]) + "-" + (r[1] < 10 ? "0" + r[1] : r[1]),
      desc: r[2],
      cat: r[3],
      amount: r[4],
      type: r[5]
    };
  });

  var GOALS = [
    { id: "emergency", name: "Emergency Fund", target: 10000, saved: 4250, note: "Target: 6 months of core spending. Kept in a separate account." },
    { id: "vacation", name: "Family Vacation to the Beach", target: 3000, saved: 1150, note: "Train tickets, 2 nights away, and spending money for the trip." },
    { id: "laptop", name: "Laptop for the Kids", target: 5500, saved: 2050, note: "For homework and school projects for the oldest child." },
    { id: "kitchen", name: "Kitchen Renovation", target: 8000, saved: 900, note: "New stove, dish rack, and a fresh coat of paint on the kitchen walls." }
  ];

  // Bills are the recurring payments already in the transactions, as a schedule.
  // October and November bills are all paid. December bills start unpaid and
  // can be marked paid (persisted in localStorage).
  var BILLS = {
    "2026-10": [
      { id: "oct-rent", name: "Rent", amount: 700, due: "2026-10-03", paid: true },
      { id: "oct-electricity", name: "Electricity", amount: 275, due: "2026-10-07", paid: true },
      { id: "oct-water", name: "Water", amount: 95, due: "2026-10-12", paid: true },
      { id: "oct-internet", name: "Internet", amount: 83, due: "2026-10-18", paid: true },
      { id: "oct-phone", name: "Phone plan", amount: 96, due: "2026-10-21", paid: true },
      { id: "oct-streaming", name: "Streaming", amount: 54, due: "2026-10-25", paid: true }
    ],
    "2026-11": [
      { id: "nov-rent", name: "Rent", amount: 700, due: "2026-11-03", paid: true },
      { id: "nov-electricity", name: "Electricity", amount: 285, due: "2026-11-07", paid: true },
      { id: "nov-water", name: "Water", amount: 95, due: "2026-11-12", paid: true },
      { id: "nov-internet", name: "Internet", amount: 93, due: "2026-11-18", paid: true },
      { id: "nov-phone", name: "Phone plan", amount: 96, due: "2026-11-21", paid: true },
      { id: "nov-streaming", name: "Streaming", amount: 54, due: "2026-11-26", paid: true }
    ],
    "2026-12": [
      { id: "dec-rent", name: "Rent", amount: 700, due: "2026-12-03", paid: false },
      { id: "dec-electricity", name: "Electricity", amount: 285, due: "2026-12-07", paid: false },
      { id: "dec-water", name: "Water", amount: 95, due: "2026-12-12", paid: false },
      { id: "dec-internet", name: "Internet", amount: 93, due: "2026-12-18", paid: false },
      { id: "dec-phone", name: "Phone plan", amount: 96, due: "2026-12-21", paid: false },
      { id: "dec-streaming", name: "Streaming", amount: 54, due: "2026-12-26", paid: false }
    ]
  };

  var TREND = {
    months: ["Jun", "Jul", "Aug", "Sep", "Oct", "Nov"],
    income: [5400, 5400, 5400, 5400, 5400, 5400],
    spending: [4180, 4260, 4090, 4340, 4530, 4410],
    note: "June through September are example history. October and November come from the Johnsons' transactions."
  };

  var MONTHS = [
    { id: "2026-10", label: "October 2026", short: "October", refDate: "October 28, 2026", safePerDay: 40, safeDays: 3, safeMonth: "October",
      narrativeTitle: "October budget check",
      narrative: "October closed $120 ahead. Food & Groceries ran $40 over budget, but Fun & Extras came in $100 under, so the month still ended ahead. The $750 savings transfer went out on October 10, right on plan, and every bill was paid on time." },
    { id: "2026-11", label: "November 2026", short: "November", refDate: "November 26, 2026", safePerDay: 60, safeDays: 4, safeMonth: "November",
      narrativeTitle: "November budget check",
      narrative: "Food & Groceries ran $110 over budget after three big grocery runs and two weekend meals out. Transportation came in $100 under and Health $150 under, so the month still ends $240 ahead \u2014 the fix is to move $110 onto next month's Food budget in the Planner." }
  ];

  var TIPS = [
    { title: "Shop with a list, once a week", body: "Write the shopping list before you go to the store and stick to it. The Johnsons shop once a week and save about $100 a month compared with daily trips with no list." },
    { title: "Pack lunches, cut back on eating out", body: "One meal out for four people can cost $120. Packed lunches for the kids and for work cut this category to about half." },
    { title: "Move the money as soon as payday lands", body: "The moment the paycheck arrives, move the savings share (here $750) to a separate account. Money you cannot see does not get spent." },
    { title: "Review subscriptions every month", body: "Cancel a streaming or data plan you rarely use. One $54-a-month subscription is $648 a year." },
    { title: "Emergency fund first, wants second", body: "Before adding fun spending, make sure the emergency fund is growing. First goal: enough for 3 months of core spending, then raise it to 6 months." },
    { title: "Compare prices before big purchases", body: "For anything over $500 \u2014 a laptop or a stove, say \u2014 compare prices in three places first. The difference often covers a whole week of groceries." },
    { title: "Service the car on schedule", body: "A routine service at $80\u2013$120 is far cheaper than an engine repair. Note the service date in the Transactions page as a reminder." },
    { title: "Let the kids save too", body: "Give each child a piggy bank and a small target, say $50 for a toy. Kids learn to wait and choose, and the whole family learns discipline together." }
  ];

  var RULE_503020 = "A simple rule many families use: 50% of income for needs (food, housing, transport, school), 30% for wants (fun, eating out), 20% for saving and paying off debt. The Johnsons this month: needs about 79%, wants about 5% (fun and eating out), savings 14% \u2014 the savings are already close to the target, but needs still weigh heavy because of rent. Use the rule as a direction, not a punishment.";

  return {
    CATEGORIES: CATEGORIES,
    TRANSACTIONS: TRANSACTIONS,
    GOALS: GOALS,
    BILLS: BILLS,
    TREND: TREND,
    MONTHS: MONTHS,
    TIPS: TIPS,
    RULE_503020: RULE_503020,
    STORAGE_KEY: "familywallet-v1"
  };
})();
