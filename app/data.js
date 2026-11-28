// FamilyWallet data: the Johnson family of Austin, Texas.
// Two parents and two kids, ages 9 and 6. Every figure here is an
// example figure for this family, not official statistics and not
// financial advice. November 2026 is the current month; October 2026
// is kept so the month selector shows a real second month.

export const CATEGORIES = [
  { id: 'food', name: 'Food & Groceries', color: '#b45309' },
  { id: 'housing', name: 'Housing & Utilities', color: '#166534' },
  { id: 'transport', name: 'Transportation', color: '#1d4ed8' },
  { id: 'kids', name: "Kids' School", color: '#7c3aed' },
  { id: 'health', name: 'Health', color: '#db2777' },
  { id: 'fun', name: 'Fun & Extras', color: '#0d9488' },
  { id: 'savings', name: 'Savings', color: '#65a30d' },
];

export const MONTHS = {
  '2026-11': {
    label: 'November 2026',
    short: 'Nov 2026',
    asOf: 'November 26, 2026',
    income: 5400,
    incomeNote: "Dad's pay + Mom's income",
    spending: 4410,
    savings: 750,
    savingsRate: 13.9,
    left: 240,
    leftNote: 'For the emergency fund',
    safePerDay: 60,
    safeDaysLeft: 4,
    budget: { food: 1600, housing: 1200, transport: 600, kids: 700, health: 300, fun: 250, savings: 750 },
    spent: { food: 1710, housing: 1200, transport: 500, kids: 700, health: 150, fun: 150, savings: 750 },
    check: 'Food & Groceries ran $110 over budget after three big grocery runs and two weekend meals out. Transportation came in $100 under and Health $150 under, so the month still ends $240 ahead — the fix is to move $110 onto next month\u2019s Food budget in the Planner.',
    checkAlert: 'Heads up: Food & Groceries is $110 over budget ($1,710 of $1,600).',
    billsPaid: 1323,
    billsDue: 1323,
    bills: [
      { name: 'Rent', amount: 700, due: 'November 3, 2026', status: 'paid' },
      { name: 'Electricity', amount: 285, due: 'November 7, 2026', status: 'paid' },
      { name: 'Water', amount: 95, due: 'November 12, 2026', status: 'paid' },
      { name: 'Internet', amount: 93, due: 'November 18, 2026', status: 'paid' },
      { name: 'Phone plan', amount: 96, due: 'November 21, 2026', status: 'paid' },
      { name: 'Streaming', amount: 54, due: 'November 26, 2026', status: 'paid' },
      { name: 'Rent', amount: 700, due: 'December 3, 2026', status: 'upcoming' },
      { name: 'Electricity', amount: 285, due: 'December 7, 2026', status: 'upcoming' },
      { name: 'Water', amount: 95, due: 'December 12, 2026', status: 'upcoming' },
      { name: 'Internet', amount: 93, due: 'December 18, 2026', status: 'upcoming' },
      { name: 'Phone plan', amount: 96, due: 'December 21, 2026', status: 'upcoming' },
      { name: 'Streaming', amount: 54, due: 'December 26, 2026', status: 'upcoming' },
    ],
    goals: [
      { name: 'Emergency Fund', saved: 4250, target: 10000, note: 'Save $750 a month and it is full in 8 months, by July 2027.' },
      { name: 'Family Vacation to the Beach', saved: 1150, target: 3000, note: 'Beach trip next summer — flights and a week by the sea.' },
      { name: 'Laptop for the Kids', saved: 2050, target: 5500, note: 'One shared laptop for homework and school projects.' },
      { name: 'Kitchen Renovation', saved: 900, target: 8000, note: 'New counters and a bigger pantry, a little at a time.' },
    ],
    transactions: [
      { date: 'Nov 26', what: 'Streaming subscription', cat: 'fun', amount: -54 },
      { date: 'Nov 26', what: 'Kids\u2019 school snacks', cat: 'food', amount: -45 },
      { date: 'Nov 25', what: 'Parking and tolls', cat: 'transport', amount: -70 },
      { date: 'Nov 24', what: 'Eating out (weekend)', cat: 'food', amount: -120 },
      { date: 'Nov 23', what: 'Weekly grocery run', cat: 'food', amount: -310 },
      { date: 'Nov 22', what: 'Fuel for the car', cat: 'transport', amount: -62 },
      { date: 'Nov 21', what: 'Phone plan', cat: 'housing', amount: -96 },
      { date: 'Nov 20', what: 'Pharmacy — cold medicine', cat: 'health', amount: -28 },
      { date: 'Nov 19', what: 'Weekly grocery run', cat: 'food', amount: -296 },
      { date: 'Nov 18', what: 'Internet bill', cat: 'housing', amount: -93 },
      { date: 'Nov 17', what: 'Movie night rental', cat: 'fun', amount: -12 },
      { date: 'Nov 16', what: 'Saturday market vegetables', cat: 'food', amount: -41 },
      { date: 'Nov 15', what: 'Kids\u2019 shoes', cat: 'kids', amount: -58 },
      { date: 'Nov 12', what: 'Water bill', cat: 'housing', amount: -95 },
      { date: 'Nov 10', what: 'Weekly grocery run', cat: 'food', amount: -322 },
      { date: 'Nov 8', what: 'Eating out (Sunday lunch)', cat: 'food', amount: -86 },
      { date: 'Nov 7', what: 'Electricity bill', cat: 'housing', amount: -285 },
      { date: 'Nov 3', what: 'Rent', cat: 'housing', amount: -700 },
    ],
  },
  '2026-10': {
    label: 'October 2026',
    short: 'Oct 2026',
    asOf: 'October 26, 2026',
    income: 5400,
    incomeNote: "Dad's pay + Mom's income",
    spending: 4370,
    savings: 750,
    savingsRate: 13.9,
    left: 280,
    leftNote: 'For the emergency fund',
    safePerDay: 70,
    safeDaysLeft: 4,
    budget: { food: 1600, housing: 1200, transport: 600, kids: 700, health: 300, fun: 250, savings: 750 },
    spent: { food: 1580, housing: 1200, transport: 520, kids: 680, health: 210, fun: 180, savings: 750 },
    check: 'October ended $280 ahead. Food came in $20 under budget and Fun $70 under, so the extra $280 went to the emergency fund. Health was $90 under after a quiet month at the pharmacy.',
    checkAlert: 'October ended $280 ahead — Food $20 under budget, Fun $70 under.',
    billsPaid: 1323,
    billsDue: 1323,
    bills: [
      { name: 'Rent', amount: 700, due: 'October 3, 2026', status: 'paid' },
      { name: 'Electricity', amount: 285, due: 'October 7, 2026', status: 'paid' },
      { name: 'Water', amount: 95, due: 'October 12, 2026', status: 'paid' },
      { name: 'Internet', amount: 93, due: 'October 18, 2026', status: 'paid' },
      { name: 'Phone plan', amount: 96, due: 'October 21, 2026', status: 'paid' },
      { name: 'Streaming', amount: 54, due: 'October 26, 2026', status: 'paid' },
      { name: 'Rent', amount: 700, due: 'November 3, 2026', status: 'upcoming' },
      { name: 'Electricity', amount: 285, due: 'November 7, 2026', status: 'upcoming' },
      { name: 'Water', amount: 95, due: 'November 12, 2026', status: 'upcoming' },
      { name: 'Internet', amount: 93, due: 'November 18, 2026', status: 'upcoming' },
      { name: 'Phone plan', amount: 96, due: 'November 21, 2026', status: 'upcoming' },
      { name: 'Streaming', amount: 54, due: 'November 26, 2026', status: 'upcoming' },
    ],
    goals: [
      { name: 'Emergency Fund', saved: 3750, target: 10000, note: 'Save $750 a month and it is full in 9 months, by July 2027.' },
      { name: 'Family Vacation to the Beach', saved: 1050, target: 3000, note: 'Beach trip next summer — flights and a week by the sea.' },
      { name: 'Laptop for the Kids', saved: 1950, target: 5500, note: 'One shared laptop for homework and school projects.' },
      { name: 'Kitchen Renovation', saved: 850, target: 8000, note: 'New counters and a bigger pantry, a little at a time.' },
    ],
    transactions: [
      { date: 'Oct 26', what: 'Streaming subscription', cat: 'fun', amount: -54 },
      { date: 'Oct 24', what: 'Weekly grocery run', cat: 'food', amount: -285 },
      { date: 'Oct 22', what: 'Kids\u2019 school lunch', cat: 'food', amount: -38 },
      { date: 'Oct 20', what: 'Fuel for the car', cat: 'transport', amount: -62 },
      { date: 'Oct 18', what: 'Eating out (Sunday lunch)', cat: 'food', amount: -95 },
      { date: 'Oct 17', what: 'Weekly grocery run', cat: 'food', amount: -301 },
      { date: 'Oct 15', what: 'Kids\u2019 school supplies', cat: 'kids', amount: -44 },
      { date: 'Oct 12', what: 'Water bill', cat: 'housing', amount: -95 },
      { date: 'Oct 10', what: 'Weekly grocery run', cat: 'food', amount: -274 },
      { date: 'Oct 7', what: 'Electricity bill', cat: 'housing', amount: -285 },
      { date: 'Oct 3', what: 'Rent', cat: 'housing', amount: -700 },
    ],
  },
};

// June–November income vs spending, for the dashboard trend chart.
// June–September are example history; October–November come from the
// transactions above.
export const TREND = [
  { month: 'Jun', income: 5200, spending: 4050 },
  { month: 'Jul', income: 5300, spending: 4180 },
  { month: 'Aug', income: 5400, spending: 4320 },
  { month: 'Sep', income: 5350, spending: 4120 },
  { month: 'Oct', income: 5400, spending: 4370 },
  { month: 'Nov', income: 5400, spending: 4410 },
];

// Monthly bill totals, June–December, for the Bills page.
export const BILL_TOTALS = [
  { month: 'Jun', total: 1298 },
  { month: 'Jul', total: 1305 },
  { month: 'Aug', total: 1310 },
  { month: 'Sep', total: 1318 },
  { month: 'Oct', total: 1320 },
  { month: 'Nov', total: 1323 },
  { month: 'Dec', total: 1323 },
];

// December 2026 plan: the Planner page. The base plan balances exactly
// at the $5,400 income; the $110 fix moves $110 of Health's December
// budget onto Food, so the plan still balances.
export const DECEMBER_PLAN = {
  income: 5400,
  base: { food: 1600, housing: 1200, transport: 600, kids: 700, health: 300, fun: 250, savings: 750 },
  fix: { from: 'health', to: 'food', amount: 110 },
};

export const CATEGORY_NOTES = {
  food: 'Three big grocery runs and two weekend meals out pushed Food $110 over. Plan one fewer takeout night in December.',
  housing: 'Rent and the utility bills landed exactly on budget — no surprises this month.',
  transport: '$100 under after a quiet driving month: fewer trips, one tank less of fuel.',
  kids: 'School lunches, snacks and one pair of shoes — exactly on the $700 plan.',
  health: '$150 under after a quiet month at the pharmacy. That slack is what covers the Food overrun.',
  fun: '$100 under: one movie night at home instead of two nights out.',
  savings: 'The $750 went straight to the goals — $500 to the emergency fund, the rest split three ways.',
};

export const TIPS = [
  { title: 'Give every dollar a job before the month starts', body: 'The Johnsons plan $5,400 of income against $4,650 of spending budgets and $750 of savings — nothing is left unassigned, so nothing drifts.' },
  { title: 'Move the overrun, don\u2019t hide it', body: 'Food ran $110 over in November. The fix is to move $110 of December\u2019s Health budget onto Food — the plan still balances, and the overrun is named, not ignored.' },
  { title: 'Pay the big bills first', body: 'Rent ($700, Dec 3) is the first bill of December. Paying it on the 3rd leaves the rest of the month calm — the other five bills are $623 together.' },
  { title: 'One fewer takeout night is $60 back', body: 'Two weekend meals out cost $206 in November. Cooking one of those weekends at home covers more than half the Food overrun.' },
  { title: 'Keep the emergency fund boring', body: '$4,250 of a $10,000 target, $750 a month, full by July 2027. It is the only goal that never gets raided for a sale.' },
  { title: 'Check the month on the 26th, not the 1st', body: 'On November 26 the Johnsons still had $240 left and 4 days to go — $60 a day. A mid-month check leaves time to steer; an end-of-month check only reports.' },
];

export function money(n) {
  return '$' + n.toLocaleString('en-US');
}

export function signed(n) {
  return (n < 0 ? '−$' : '$') + Math.abs(n).toLocaleString('en-US');
}
