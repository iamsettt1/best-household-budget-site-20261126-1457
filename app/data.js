// Hearth & Ledger — seed data for the Hartono household, October–November 2026.
// Every figure on the site is computed from these rows (plus anything the
// household adds in the browser); nothing on a page is a hard-coded total.
// Amounts are US dollars. Positive = money in, negative = money out.

export const HOUSEHOLD = {
  name: 'The Hartono Household',
  members: 'Maya & Daniel Hartono, with Sofia (9) and Leo (6)',
  currency: 'USD',
  months: ['2026-10', '2026-11'],
  defaultMonth: '2026-11',
};

export const CATEGORIES = [
  { id: 'groceries', label: 'Groceries', color: '#2e7d5b', icon: '🛒' },
  { id: 'rent', label: 'Rent', color: '#7a5c3e', icon: '🏠' },
  { id: 'utilities', label: 'Utilities', color: '#3f6fb5', icon: '💡' },
  { id: 'transport', label: 'Transport', color: '#b5542d', icon: '🚗' },
  { id: 'dining', label: 'Dining Out', color: '#c98a2e', icon: '🍽️' },
  { id: 'entertainment', label: 'Entertainment', color: '#7b5ea7', icon: '🎬' },
  { id: 'health', label: 'Health', color: '#c24b6b', icon: '💊' },
  { id: 'kids', label: 'Kids', color: '#2e8b8b', icon: '🧒' },
  { id: 'clothing', label: 'Clothing', color: '#8a6d3b', icon: '👕' },
  { id: 'home', label: 'Home', color: '#5b7a3a', icon: '🛠️' },
  { id: 'subscriptions', label: 'Subscriptions', color: '#4a6b8a', icon: '📺' },
  { id: 'misc', label: 'Misc', color: '#8a8a8a', icon: '🧾' },
  { id: 'income', label: 'Income', color: '#2e7d5b', icon: '💰' },
];

export const MONTHLY_BUDGETS = {
  groceries: 650,
  rent: 1450,
  utilities: 260,
  transport: 320,
  dining: 280,
  entertainment: 150,
  health: 200,
  kids: 300,
  clothing: 120,
  home: 180,
  subscriptions: 85,
  misc: 150,
};

// [date, description, category, amount] — amount > 0 is income.
export const SEED_TRANSACTIONS = [
  // ---- October 2026 ----
  ['2026-10-01', 'Monthly rent — Maple Court Apt 4B', 'rent', -1450],
  ['2026-10-02', 'Paycheck — Maya (Riverbank Credit Union)', 'income', 2900],
  ['2026-10-02', 'Weekly shop — GreenMart', 'groceries', -142.6],
  ['2026-10-03', 'Electric bill — City Power', 'utilities', -96.4],
  ['2026-10-04', 'Family pizza night', 'dining', -48.5],
  ['2026-10-05', 'Bus passes — Maya & Daniel', 'transport', -64],
  ['2026-10-07', 'Pharmacy — flu medicine', 'health', -28.9],
  ['2026-10-08', 'Weekly shop — GreenMart', 'groceries', -158.2],
  ['2026-10-09', 'Cinema — Sofia & Leo, Saturday matinee', 'entertainment', -36],
  ['2026-10-10', 'Kids swimming lessons (October)', 'kids', -85],
  ['2026-10-11', 'Sofia new school shoes', 'clothing', -54.95],
  ['2026-10-12', 'Internet — NorthLink Broadband', 'utilities', -59],
  ['2026-10-13', 'Petrol — Shell, Daniel', 'transport', -52.3],
  ['2026-10-14', 'Weekly shop — GreenMart', 'groceries', -131.75],
  ['2026-10-15', 'Streaming — StreamBox', 'subscriptions', -15.99],
  ['2026-10-16', 'Paycheck — Daniel (Northfield Logistics)', 'income', 2900],
  ['2026-10-16', 'Freelance design — Maya, weekend project', 'income', 450],
  ['2026-10-17', 'Dentist check-up — Leo', 'health', -62],
  ['2026-10-18', 'Birthday gift for Aunt Rosa', 'misc', -42],
  ['2026-10-19', 'Weekly shop — GreenMart', 'groceries', -149.1],
  ['2026-10-20', 'Water bill — City Water', 'utilities', -41.2],
  ['2026-10-21', 'Takeaway Thai — Friday treat', 'dining', -34.75],
  ['2026-10-22', 'New kettle + light bulbs', 'home', -47.8],
  ['2026-10-24', 'School trip contribution — Sofia', 'kids', -38],
  ['2026-10-25', 'Weekly shop — GreenMart', 'groceries', -127.4],
  ['2026-10-27', 'Mobile top-up — Daniel', 'utilities', -35],
  ['2026-10-28', 'Board games night supplies', 'entertainment', -22.5],
  ['2026-10-30', 'Halloween pumpkins & sweets', 'kids', -31.2],
  ['2026-10-31', 'Coffee & cake with neighbours', 'dining', -18.6],
  // ---- November 2026 ----
  ['2026-11-01', 'Monthly rent — Maple Court Apt 4B', 'rent', -1450],
  ['2026-11-02', 'Paycheck — Maya (Riverbank Credit Union)', 'income', 2900],
  ['2026-11-02', 'Weekly shop — GreenMart', 'groceries', -151.35],
  ['2026-11-03', 'Electric bill — City Power', 'utilities', -104.8],
  ['2026-11-04', 'School lunches top-up', 'kids', -45],
  ['2026-11-05', 'Petrol — Shell, Maya', 'transport', -48.9],
  ['2026-11-06', 'Dinner out — anniversary, Bistro Verde', 'dining', -86.4],
  ['2026-11-07', 'Weekly shop — GreenMart', 'groceries', -163.2],
  ['2026-11-08', 'Kids swimming lessons (November)', 'kids', -85],
  ['2026-11-09', 'Streaming — StreamBox', 'subscriptions', -15.99],
  ['2026-11-10', 'Winter coats — Sofia & Leo', 'clothing', -118.5],
  ['2026-11-11', 'Internet — NorthLink Broadband', 'utilities', -59],
  ['2026-11-12', 'Weekly shop — GreenMart', 'groceries', -139.75],
  ['2026-11-13', 'Pharmacy — vitamins & plasters', 'health', -33.4],
  ['2026-11-14', 'Family film night — streaming rental', 'entertainment', -12.99],
  ['2026-11-15', 'Music lessons — Sofia (piano)', 'kids', -60],
  ['2026-11-16', 'Paycheck — Daniel (Northfield Logistics)', 'income', 2900],
  ['2026-11-16', 'Freelance design — Maya, logo refresh', 'income', 620],
  ['2026-11-17', 'Weekly shop — GreenMart', 'groceries', -146.9],
  ['2026-11-18', 'Bus passes — Maya & Daniel', 'transport', -64],
  ['2026-11-19', 'Takeaway sushi — Thursday treat', 'dining', -41.2],
  ['2026-11-20', 'Water bill — City Water', 'utilities', -43.6],
  ['2026-11-21', 'New vacuum cleaner bags + mop', 'home', -28.4],
  ['2026-11-22', 'Leo birthday present — Lego set', 'kids', -52.99],
  ['2026-11-23', 'Weekly shop — GreenMart', 'groceries', -128.5],
  ['2026-11-24', 'Dentist check-up — Maya', 'health', -74],
  ['2026-11-25', 'Coffee & cake with neighbours', 'dining', -21.3],
];

export const SEED_BILLS = [
  { id: 'bill-rent', name: 'Rent — Maple Court Apt 4B', category: 'rent', amount: 1450, dueDay: 1, paid: true, note: 'Due on the 1st' },
  { id: 'bill-electric', name: 'Electric — City Power', category: 'utilities', amount: 104.8, dueDay: 3, paid: true, note: 'Varies with usage' },
  { id: 'bill-internet', name: 'Internet — NorthLink Broadband', category: 'utilities', amount: 59, dueDay: 11, paid: true, note: '100 Mbps plan' },
  { id: 'bill-stream', name: 'Streaming — StreamBox', category: 'subscriptions', amount: 15.99, dueDay: 9, paid: true, note: 'Family plan' },
  { id: 'bill-water', name: 'Water — City Water', category: 'utilities', amount: 43.6, dueDay: 20, paid: true, note: 'Quarterly metered' },
  { id: 'bill-mobile', name: 'Mobile — Daniel', category: 'utilities', amount: 35, dueDay: 27, paid: false, note: 'Due 27 Nov' },
  { id: 'bill-insurance', name: 'Home insurance — SafeHouse', category: 'home', amount: 62.5, dueDay: 28, paid: false, note: 'Due 28 Nov' },
  { id: 'bill-swim', name: 'Swimming lessons — Sofia & Leo', category: 'kids', amount: 85, dueDay: 8, paid: true, note: 'Monthly, term time' },
];

export const SEED_GOALS = [
  { id: 'goal-emergency', name: 'Emergency fund', target: 6000, saved: 4250, note: 'Six months of essentials, one step at a time.' },
  { id: 'goal-holiday', name: 'Summer holiday — coast trip', target: 2400, saved: 1180, note: 'Two weeks by the sea in July 2027.' },
  { id: 'goal-fridge', name: 'New fridge', target: 950, saved: 620, note: 'The old one hums louder every month.' },
  { id: 'goal-bikes', name: 'Bikes for Sofia & Leo', target: 480, saved: 210, note: 'Spring birthdays, ready to ride.' },
];

export function categoryById(id) {
  return CATEGORIES.find((c) => c.id === id) || CATEGORIES[CATEGORIES.length - 2];
}

export function monthLabel(ym) {
  const [y, m] = ym.split('-').map(Number);
  return new Date(y, m - 1, 1).toLocaleDateString('en-US', { month: 'long', year: 'numeric' });
}
