// Hearth & Ledger — store: state, persistence and every computed number.
// All totals on every page come from these helpers, so the dashboard, the
// budgets page and the reports can never disagree with each other.

import { SEED_TRANSACTIONS, SEED_BILLS, SEED_GOALS, MONTHLY_BUDGETS, HOUSEHOLD } from './data.js';

const STORAGE_KEY = 'hearth-ledger-v1';
let memoryFallback = null;

function loadSaved() {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (raw) return JSON.parse(raw);
  } catch {
    // Private mode or blocked storage: keep going in memory only.
  }
  return memoryFallback;
}

function persist() {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
  } catch {
    memoryFallback = JSON.parse(JSON.stringify(state));
  }
}

function freshState() {
  return {
    month: HOUSEHOLD.defaultMonth,
    transactions: SEED_TRANSACTIONS.map(([date, description, category, amount], i) => ({
      id: 'tx-' + (i + 1),
      date,
      description,
      category,
      amount,
    })),
    budgets: { ...MONTHLY_BUDGETS },
    bills: SEED_BILLS.map((b) => ({ ...b })),
    goals: SEED_GOALS.map((g) => ({ ...g })),
    nextTx: SEED_TRANSACTIONS.length + 1,
    nextBill: SEED_BILLS.length + 1,
    nextGoal: SEED_GOALS.length + 1,
  };
}

const saved = loadSaved();
export const state = saved && Array.isArray(saved.transactions) ? saved : freshState();

export function save() {
  persist();
}

export function resetAll() {
  const fresh = freshState();
  Object.keys(state).forEach((k) => delete state[k]);
  Object.assign(state, fresh);
  persist();
}

// ---------- formatting ----------

export const money = (n) =>
  (n < 0 ? '-$' : '$') + Math.abs(n).toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 });

export const money0 = (n) =>
  (n < 0 ? '-$' : '$') + Math.abs(Math.round(n)).toLocaleString('en-US');

// ---------- queries ----------

export function monthTx(ym) {
  return state.transactions.filter((t) => t.date.startsWith(ym));
}

export function monthIncome(ym) {
  return monthTx(ym).filter((t) => t.amount > 0).reduce((s, t) => s + t.amount, 0);
}

export function monthSpending(ym) {
  return monthTx(ym).filter((t) => t.amount < 0).reduce((s, t) => s + -t.amount, 0);
}

export function monthSaved(ym) {
  return monthIncome(ym) - monthSpending(ym);
}

export function savingsRate(ym) {
  const income = monthIncome(ym);
  return income > 0 ? (monthSaved(ym) / income) * 100 : 0;
}

export function spentByCategory(ym) {
  const out = {};
  for (const t of monthTx(ym)) {
    if (t.amount < 0) out[t.category] = (out[t.category] || 0) + -t.amount;
  }
  return out;
}

export function budgetTotal() {
  return Object.values(state.budgets).reduce((s, v) => s + v, 0);
}

export function budgetStatus(ym) {
  const spent = spentByCategory(ym);
  return Object.entries(state.budgets).map(([cat, planned]) => {
    const used = spent[cat] || 0;
    return { category: cat, planned, used, left: planned - used, pct: planned > 0 ? (used / planned) * 100 : 0 };
  });
}

export function billsDue(ym) {
  // Bills are monthly; "due this month" is the whole recurring list.
  void ym;
  return state.bills;
}

export function billsUnpaidTotal() {
  return state.bills.filter((b) => !b.paid).reduce((s, b) => s + b.amount, 0);
}

export function goalsTotalSaved() {
  return state.goals.reduce((s, g) => s + g.saved, 0);
}

export function biggestTransactions(ym, n = 5) {
  return monthTx(ym)
    .filter((t) => t.amount < 0)
    .sort((a, b) => a.amount - b.amount)
    .slice(0, n);
}

// ---------- mutations (every one saves, so every page re-renders fresh) ----------

export function addTransaction({ date, description, category, type, amount }) {
  const value = Math.abs(Number(amount) || 0);
  if (!date || !description.trim() || value <= 0) return null;
  const tx = {
    id: 'tx-' + state.nextTx++,
    date,
    description: description.trim(),
    category,
    amount: type === 'income' ? value : -value,
  };
  state.transactions.push(tx);
  persist();
  return tx;
}

export function updateTransaction(id, patch) {
  const tx = state.transactions.find((t) => t.id === id);
  if (!tx) return false;
  Object.assign(tx, patch);
  persist();
  return true;
}

export function deleteTransaction(id) {
  const i = state.transactions.findIndex((t) => t.id === id);
  if (i === -1) return false;
  state.transactions.splice(i, 1);
  persist();
  return true;
}

export function setBudget(category, amount) {
  const value = Math.max(0, Number(amount) || 0);
  state.budgets[category] = value;
  persist();
}

export function toggleBill(id) {
  const bill = state.bills.find((b) => b.id === id);
  if (!bill) return false;
  bill.paid = !bill.paid;
  persist();
  return true;
}

export function addBill({ name, category, amount, dueDay }) {
  const value = Math.abs(Number(amount) || 0);
  if (!name.trim() || value <= 0) return null;
  const bill = {
    id: 'bill-' + state.nextBill++,
    name: name.trim(),
    category,
    amount: value,
    dueDay: Math.min(28, Math.max(1, Number(dueDay) || 1)),
    paid: false,
    note: 'Added by the household',
  };
  state.bills.push(bill);
  persist();
  return bill;
}

export function addToGoal(id, amount) {
  const goal = state.goals.find((g) => g.id === id);
  const value = Number(amount) || 0;
  if (!goal || value <= 0) return false;
  goal.saved = Math.min(goal.target, goal.saved + value);
  persist();
  return true;
}

export function addGoal({ name, target, saved }) {
  const t = Math.abs(Number(target) || 0);
  if (!name.trim() || t <= 0) return null;
  const goal = {
    id: 'goal-' + state.nextGoal++,
    name: name.trim(),
    target: t,
    saved: Math.min(t, Math.abs(Number(saved) || 0)),
    note: 'Added by the household',
  };
  state.goals.push(goal);
  persist();
  return goal;
}
