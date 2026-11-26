// Hearth & Ledger — views: one renderer per page. Every figure is computed
// from the store at render time, so edits on any page show up everywhere.

import { HOUSEHOLD, CATEGORIES, categoryById, monthLabel } from './data.js';
import {
  state, money, money0, monthTx, monthIncome, monthSpending, monthSaved,
  savingsRate, spentByCategory, budgetStatus, budgetTotal, billsDue,
  billsUnpaidTotal, goalsTotalSaved, biggestTransactions,
} from './store.js';
import { donutChart, donutLegend, barChart, trendChart, categoryRows } from './charts.js';

const esc = (s) => String(s ?? '').replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/"/g, '&quot;');
const pct = (n) => n.toFixed(1) + '%';
const monthOptions = (current) =>
  HOUSEHOLD.months.map((m) => `<option value="${m}"${m === current ? ' selected' : ''}>${monthLabel(m)}</option>`).join('');

function monthSwitcher() {
  return `<label class="month-switch">Month <select id="month-select" aria-label="Choose month">${monthOptions(state.month)}</select></label>`;
}

function summaryCards(ym) {
  const income = monthIncome(ym);
  const spending = monthSpending(ym);
  const saved = monthSaved(ym);
  const rate = savingsRate(ym);
  const health = rate >= 20 ? 'On track — saving well above the 20% rule of thumb.' : rate >= 10 ? 'Steady — a little under the 20% savings rule of thumb.' : 'Tight month — savings are below 10% of income.';
  return `<section class="cards" aria-label="Month summary">
    <article class="card income"><span>Income</span><strong>${money(income)}</strong><small>Paychecks + side income</small></article>
    <article class="card spending"><span>Spending</span><strong>${money(spending)}</strong><small>Across ${monthTx(ym).filter((t) => t.amount < 0).length} expenses</small></article>
    <article class="card saved"><span>Saved</span><strong>${money(saved)}</strong><small>Savings rate ${pct(rate)}</small></article>
    <article class="card health"><span>Budget health</span><strong>${rate >= 20 ? 'Healthy' : rate >= 10 ? 'Steady' : 'Tight'}</strong><small>${health}</small></article>
  </section>`;
}

// ---------- Dashboard ----------

export function viewDashboard() {
  const ym = state.month;
  const spent = spentByCategory(ym);
  const rows = categoryRows(spent, 12);
  const recent = [...monthTx(ym)].sort((a, b) => b.date.localeCompare(a.date)).slice(0, 6);
  const unpaid = state.bills.filter((b) => !b.paid);
  const txs = monthTx(ym);
  const weeks = [1, 2, 3, 4, 5].map((w) => {
    const start = (w - 1) * 7 + 1;
    const end = Math.min(w * 7, 31);
    const weekSpend = txs.filter((t) => {
      const d = Number(t.date.slice(8));
      return t.amount < 0 && d >= start && d <= end;
    }).reduce((s, t) => s + -t.amount, 0);
    return { label: `Wk ${w} (${start}–${end})`, value: weekSpend, color: '#2e7d5b' };
  });
  const trendMonths = [
    { label: 'Oct', income: monthIncome('2026-10'), spending: monthSpending('2026-10') },
    { label: 'Nov', income: monthIncome('2026-11'), spending: monthSpending('2026-11') },
  ];
  return `
  <div class="page-head"><div><h1>Good evening, Hartonos</h1><p class="lede">Here's where ${monthLabel(ym)} stands for ${esc(HOUSEHOLD.members)}.</p></div>${monthSwitcher()}</div>
  ${summaryCards(ym)}
  <div class="grid-2">
    <section class="panel"><h2>Where the money went</h2>${donutChart(rows)}${donutLegend(rows)}</section>
    <section class="panel"><h2>Income vs spending</h2><p class="muted">October and November side by side, from the ledger.</p>${trendChart(trendMonths)}</section>
  </div>
  <div class="grid-2">
    <section class="panel"><h2>Weekly spending — ${monthLabel(ym)}</h2><p class="muted">Spending by week of the month, computed from the transactions below.</p>${barChart(weeks)}</section>
    <section class="panel"><h2>Upcoming bills</h2>
      ${unpaid.length ? `<ul class="bill-list">${unpaid.map((b) => `<li><span>${esc(b.name)}</span><b>${money(b.amount)}</b><span class="muted">due ${b.dueDay} ${monthLabel(ym).split(' ')[0]}</span></li>`).join('')}</ul><p><strong>${money(billsUnpaidTotal())}</strong> still to pay this month. <a href="#/bills">Manage bills →</a></p>` : `<p>All bills are paid for ${monthLabel(ym)}. Nicely done.</p>`}
    </section>
    <section class="panel"><h2>Recent transactions</h2>
      <ul class="tx-list">${recent.map((t) => `<li><span class="cat-ico">${categoryById(t.category).icon}</span><span>${esc(t.description)}<small>${t.date} · ${categoryById(t.category).label}</small></span><b class="${t.amount < 0 ? 'neg' : 'pos'}">${money(t.amount)}</b></li>`).join('')}</ul>
      <p><a href="#/transactions">See all transactions →</a></p>
    </section>
  </div>`;
}

// ---------- Transactions ----------

export function viewTransactions() {
  const ym = state.month;
  const cats = CATEGORIES.filter((c) => c.id !== 'income');
  return `
  <div class="page-head"><div><h1>Transactions</h1><p class="lede">Every dollar in and out for ${monthLabel(ym)} — ${monthTx(ym).length} entries.</p></div>${monthSwitcher()}</div>
  <section class="panel"><h2>Add a transaction</h2>
    <form id="add-tx" class="form-grid">
      <label>Date <input type="date" name="date" value="${ym}-26" required></label>
      <label>Description <input type="text" name="description" placeholder="e.g. Weekly shop — GreenMart" required maxlength="80"></label>
      <label>Category <select name="category">${cats.map((c) => `<option value="${c.id}">${c.label}</option>`).join('')}<option value="income">Income</option></select></label>
      <label>Type <select name="type"><option value="expense">Expense</option><option value="income">Income</option></select></label>
      <label>Amount ($) <input type="number" name="amount" min="0.01" step="0.01" placeholder="0.00" required></label>
      <button type="submit" class="btn">Add transaction</button>
    </form>
    <p class="form-note" id="tx-note" aria-live="polite"></p>
  </section>
  <section class="panel"><h2>Filter</h2>
    <div class="filters">
      <label>Search <input type="search" id="tx-search" placeholder="Search description…"></label>
      <label>Category <select id="tx-filter"><option value="">All categories</option>${CATEGORIES.map((c) => `<option value="${c.id}">${c.label}</option>`).join('')}</select></label>
    </div>
    <div class="table-wrap"><table id="tx-table">
      <thead><tr><th>Date</th><th>Description</th><th>Category</th><th class="num">Amount</th><th>Actions</th></tr></thead>
      <tbody id="tx-body"></tbody>
    </table></div>
    <p class="muted" id="tx-count"></p>
  </section>`;
}

export function txRow(t) {
  return `<tr data-id="${t.id}">
    <td>${t.date}</td>
    <td>${esc(t.description)}</td>
    <td><span class="cat-ico">${categoryById(t.category).icon}</span> ${categoryById(t.category).label}</td>
    <td class="num ${t.amount < 0 ? 'neg' : 'pos'}">${money(t.amount)}</td>
    <td><button class="btn-small" data-edit-tx="${t.id}">Edit</button> <button class="btn-small danger" data-del-tx="${t.id}">Delete</button></td>
  </tr>`;
}

// ---------- Budgets ----------

export function viewBudgets() {
  const ym = state.month;
  const status = budgetStatus(ym);
  const totalPlanned = budgetTotal();
  const totalSpent = monthSpending(ym);
  return `
  <div class="page-head"><div><h1>Budgets</h1><p class="lede">Monthly plan for ${monthLabel(ym)}: <strong>${money(totalPlanned)}</strong> planned, <strong>${money(totalSpent)}</strong> spent so far.</p></div>${monthSwitcher()}</div>
  <div class="progress-summary"><div class="bar-track big"><div class="bar-fill" style="width:${Math.min(100, (totalSpent / totalPlanned) * 100).toFixed(1)}%;background:#2e7d5b"></div></div><p>${pct((totalSpent / totalPlanned) * 100)} of the total monthly budget used · ${money(Math.max(0, totalPlanned - totalSpent))} left overall</p></div>
  <section class="budget-grid">
    ${status.map((s) => {
      const cat = categoryById(s.category);
      const over = s.left < 0;
      return `<article class="budget-card">
        <header><span class="cat-ico big">${cat.icon}</span><h2>${cat.label}</h2></header>
        <p class="big-num">${money(s.used)} <span class="muted">of ${money(s.planned)}</span></p>
        <div class="bar-track"><div class="bar-fill ${over ? 'over' : ''}" style="width:${Math.min(100, s.pct).toFixed(1)}%;background:${over ? '#b23a2e' : cat.color}"></div></div>
        <p class="${over ? 'neg' : 'pos'}">${over ? `${money(-s.left)} over budget` : `${money(s.left)} left · ${pct(s.pct)} used`}</p>
        <form class="budget-edit" data-budget-cat="${s.category}"><label>Monthly budget $<input type="number" name="amount" min="0" step="1" value="${s.planned}" aria-label="Monthly budget for ${cat.label}"></label><button type="submit" class="btn-small">Update</button></form>
      </article>`;
    }).join('')}
  </section>`;
}

// ---------- Bills ----------

export function viewBills() {
  const ym = state.month;
  const bills = billsDue(ym);
  const unpaid = bills.filter((b) => !b.paid);
  const paidTotal = bills.filter((b) => b.paid).reduce((s, b) => s + b.amount, 0);
  return `
  <div class="page-head"><div><h1>Bills &amp; subscriptions</h1><p class="lede">Recurring payments for ${monthLabel(ym)}: <strong>${money(billsUnpaidTotal())}</strong> still due, <strong>${money(paidTotal)}</strong> already paid.</p></div></div>
  <section class="panel"><h2>Add a bill</h2>
    <form id="add-bill" class="form-grid">
      <label>Name <input type="text" name="name" placeholder="e.g. Gym membership" required maxlength="60"></label>
      <label>Category <select name="category">${CATEGORIES.filter((c) => c.id !== 'income').map((c) => `<option value="${c.id}">${c.label}</option>`).join('')}</select></label>
      <label>Amount ($) <input type="number" name="amount" min="0.01" step="0.01" placeholder="0.00" required></label>
      <label>Due day <input type="number" name="dueDay" min="1" max="28" value="15" required></label>
      <button type="submit" class="btn">Add bill</button>
    </form>
    <p class="form-note" id="bill-note" aria-live="polite"></p>
  </section>
  <section class="panel"><h2>All recurring bills</h2>
    <ul class="bill-list full">${bills.map((b) => `<li class="${b.paid ? 'paid' : ''}">
      <span class="cat-ico">${categoryById(b.category).icon}</span>
      <span class="bill-name">${esc(b.name)}<small>Due ${b.dueDay} ${monthLabel(ym).split(' ')[0]} · ${esc(b.note)}</small></span>
      <b>${money(b.amount)}</b>
      <button class="btn-small ${b.paid ? '' : 'warn'}" data-toggle-bill="${b.id}">${b.paid ? 'Paid ✓ — undo' : 'Mark paid'}</button>
    </li>`).join('')}</ul>
    <p class="muted">${unpaid.length} of ${bills.length} bills still unpaid this month.</p>
  </section>`;
}

// ---------- Goals ----------

export function viewGoals() {
  const saved = goalsTotalSaved();
  const targets = state.goals.reduce((s, g) => s + g.target, 0);
  return `
  <div class="page-head"><div><h1>Savings goals</h1><p class="lede"><strong>${money(saved)}</strong> saved toward <strong>${money(targets)}</strong> of goals — ${pct((saved / targets) * 100)} of the way there.</p></div></div>
  <section class="panel"><h2>Add a goal</h2>
    <form id="add-goal" class="form-grid">
      <label>Goal name <input type="text" name="name" placeholder="e.g. New washing machine" required maxlength="60"></label>
      <label>Target ($) <input type="number" name="target" min="1" step="1" placeholder="1000" required></label>
      <label>Already saved ($) <input type="number" name="saved" min="0" step="1" value="0"></label>
      <button type="submit" class="btn">Add goal</button>
    </form>
    <p class="form-note" id="goal-note" aria-live="polite"></p>
  </section>
  <section class="goal-grid">
    ${state.goals.map((g) => {
      const p = (g.saved / g.target) * 100;
      return `<article class="goal-card">
        <h2>${esc(g.name)}</h2>
        <p class="muted">${esc(g.note)}</p>
        <p class="big-num">${money(g.saved)} <span class="muted">of ${money(g.target)}</span></p>
        <div class="bar-track big"><div class="bar-fill" style="width:${p.toFixed(1)}%;background:#c96f3f"></div></div>
        <p>${pct(p)} funded · ${money(g.target - g.saved)} to go</p>
        <form class="goal-add" data-goal-id="${g.id}"><label>Add money $<input type="number" name="amount" min="1" step="1" value="50" aria-label="Add money to ${esc(g.name)}"></label><button type="submit" class="btn-small">Add</button></form>
      </article>`;
    }).join('')}
  </section>`;
}

// ---------- Reports ----------

export function viewReports() {
  const ym = state.month;
  const spent = spentByCategory(ym);
  const rows = categoryRows(spent, 12);
  const income = monthIncome(ym);
  const spending = monthSpending(ym);
  const top = biggestTransactions(ym, 5);
  const status = budgetStatus(ym);
  const over = status.filter((s) => s.left < 0);
  const under = status.filter((s) => s.pct < 50 && s.planned >= 100);
  const biggestCat = rows[0];
  const insights = [];
  if (biggestCat) insights.push(`${biggestCat.label} is the biggest spend at ${money(biggestCat.value)} — ${pct((biggestCat.value / spending) * 100)} of all ${monthLabel(ym)} spending.`);
  over.forEach((s) => insights.push(`${categoryById(s.category).label} is ${pct(s.pct - 100)} over its ${monthLabel(ym)} budget (${money(s.used)} spent vs ${money(s.planned)} planned).`));
  if (!over.length) insights.push('No category is over budget this month — every envelope is holding.');
  under.forEach((s) => insights.push(`${categoryById(s.category).label} is only ${pct(s.pct)} used, leaving ${money(s.left)} unspent — a good candidate to move toward a goal.`) );
  insights.push(`The household saved ${money(monthSaved(ym))} in ${monthLabel(ym)}, a ${pct(savingsRate(ym))} savings rate on ${money(income)} of income.`);
  return `
  <div class="page-head"><div><h1>Reports</h1><p class="lede">The story of ${monthLabel(ym)} in numbers — all computed from the ledger.</p></div>${monthSwitcher()}</div>
  ${summaryCards(ym)}
  <div class="grid-2">
    <section class="panel"><h2>Spending by category</h2>${barChart(rows.map((r) => ({ label: r.label, value: r.value, color: r.color })))}</section>
    <section class="panel"><h2>Biggest single expenses</h2>
      <ol class="top-list">${top.map((t) => `<li><span>${esc(t.description)}</span><b>${money(t.amount)}</b><small>${t.date}</small></li>`).join('')}</ol>
    </section>
  </div>
  <section class="panel"><h2>Insights</h2><ul class="insights">${insights.map((i) => `<li>${esc(i)}</li>`).join('')}</ul></section>
  <section class="panel"><h2>Budget vs actual</h2>
    <div class="table-wrap"><table><thead><tr><th>Category</th><th class="num">Planned</th><th class="num">Spent</th><th class="num">Left</th><th>Status</th></tr></thead>
    <tbody>${status.map((s) => `<tr><td>${categoryById(s.category).label}</td><td class="num">${money(s.planned)}</td><td class="num">${money(s.used)}</td><td class="num ${s.left < 0 ? 'neg' : 'pos'}">${money(s.left)}</td><td>${s.left < 0 ? 'Over budget' : s.pct >= 90 ? 'Nearly full' : 'On track'}</td></tr>`).join('')}</tbody></table></div>
  </section>`;
}

export const VIEWS = {
  dashboard: viewDashboard,
  transactions: viewTransactions,
  budgets: viewBudgets,
  bills: viewBills,
  goals: viewGoals,
  reports: viewReports,
};
