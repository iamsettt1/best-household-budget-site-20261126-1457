// Hearth & Ledger — main: hash router + event wiring. Renders the page for
// the current hash, then wires that page's forms and buttons. Every mutation
// re-renders, so the numbers on screen always match the store.

import { state, save, resetAll, addTransaction, updateTransaction, deleteTransaction, setBudget, toggleBill, addBill, addToGoal, addGoal, monthTx } from './store.js';
import { VIEWS, txRow } from './views.js';

const app = document.getElementById('app');

function currentRoute() {
  const hash = location.hash.replace(/^#\/?/, '') || 'dashboard';
  return VIEWS[hash] ? hash : 'dashboard';
}

function render() {
  const route = currentRoute();
  app.innerHTML = VIEWS[route]();
  document.querySelectorAll('[data-nav]').forEach((a) => a.classList.toggle('active', a.dataset.nav === route));
  if (route === 'transactions') renderTxTable();
}

function rerender() {
  render();
}

// ---------- transactions table (filterable, editable) ----------

function renderTxTable() {
  const body = document.getElementById('tx-body');
  if (!body) return;
  const q = (document.getElementById('tx-search')?.value || '').toLowerCase();
  const cat = document.getElementById('tx-filter')?.value || '';
  const rows = [...monthTx(state.month)]
    .sort((a, b) => b.date.localeCompare(a.date))
    .filter((t) => (!cat || t.category === cat) && (!q || t.description.toLowerCase().includes(q)));
  body.innerHTML = rows.length
    ? rows.map(txRow).join('')
    : '<tr><td colspan="5">No transactions match — try a different search or category.</td></tr>';
  const count = document.getElementById('tx-count');
  if (count) count.textContent = `Showing ${rows.length} of ${monthTx(state.month).length} transactions for this month.`;
}

function note(id, text) {
  const el = document.getElementById(id);
  if (el) el.textContent = text;
}

// ---------- wiring (event delegation on the app shell) ----------

app.addEventListener('submit', (event) => {
  event.preventDefault();
  const form = event.target;
  const data = new FormData(form);

  if (form.id === 'add-tx') {
    const tx = addTransaction({
      date: String(data.get('date')),
      description: String(data.get('description')),
      category: String(data.get('category')),
      type: String(data.get('type')),
      amount: data.get('amount'),
    });
    if (tx) {
      rerender();
      note('tx-note', `Added “${tx.description}” — totals updated everywhere.`);
    } else {
      note('tx-note', 'Please fill in a date, a description and an amount above $0.');
    }
    return;
  }

  if (form.id === 'add-bill') {
    const bill = addBill({
      name: String(data.get('name')),
      category: String(data.get('category')),
      amount: data.get('amount'),
      dueDay: data.get('dueDay'),
    });
    if (bill) {
      rerender();
      note('bill-note', `Added “${bill.name}” — due on the ${bill.dueDay}th each month.`);
    } else {
      note('bill-note', 'Please fill in a name and an amount above $0.');
    }
    return;
  }

  if (form.id === 'add-goal') {
    const goal = addGoal({
      name: String(data.get('name')),
      target: data.get('target'),
      saved: data.get('saved'),
    });
    if (goal) {
      rerender();
      note('goal-note', `Goal “${goal.name}” added — good luck reaching it.`);
    } else {
      note('goal-note', 'Please give the goal a name and a target above $0.');
    }
    return;
  }

  if (form.classList.contains('budget-edit')) {
    setBudget(form.dataset.budgetCat, data.get('amount'));
    rerender();
    return;
  }

  if (form.classList.contains('goal-add')) {
    if (addToGoal(form.dataset.goalId, data.get('amount'))) rerender();
  }
});

app.addEventListener('click', (event) => {
  const toggle = event.target.closest('[data-toggle-bill]');
  if (toggle) {
    toggleBill(toggle.dataset.toggleBill);
    rerender();
    return;
  }
  const del = event.target.closest('[data-del-tx]');
  if (del) {
    const row = del.closest('tr');
    const label = row ? row.children[1].textContent : 'transaction';
    if (window.confirm(`Delete “${label}”?`)) {
      deleteTransaction(del.dataset.delTx);
      rerender();
    }
    return;
  }
  const edit = event.target.closest('[data-edit-tx]');
  if (edit) {
    const row = edit.closest('tr');
    const cells = row.querySelectorAll('td');
    const currentDesc = cells[1].textContent;
    const currentAmount = cells[3].textContent.replace(/[^0-9.]/g, '');
    const nextDesc = window.prompt('Description', currentDesc);
    if (nextDesc === null) return;
    const nextAmount = window.prompt('Amount in dollars (positive number)', currentAmount);
    if (nextAmount === null) return;
    const value = Math.abs(Number(nextAmount));
    if (!nextDesc.trim() || !(value > 0)) {
      window.alert('That edit was not saved — it needs a description and an amount above $0.');
      return;
    }
    const wasExpense = cells[3].textContent.trim().startsWith('-');
    updateTransaction(edit.dataset.editTx, { description: nextDesc.trim(), amount: wasExpense ? -value : value });
    rerender();
  }
});

app.addEventListener('input', (event) => {
  if (event.target.id === 'tx-search' || event.target.id === 'tx-filter') renderTxTable();
});

app.addEventListener('change', (event) => {
  if (event.target.id === 'month-select') {
    state.month = event.target.value;
    save();
    rerender();
  }
  if (event.target.id === 'tx-filter') renderTxTable();
});

document.getElementById('reset-data').addEventListener('click', () => {
  if (window.confirm('Reset the ledger to the original October–November data? Your edits will be lost.')) {
    resetAll();
    rerender();
  }
});

window.addEventListener('hashchange', render);
render();
