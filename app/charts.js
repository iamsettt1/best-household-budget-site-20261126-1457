// Hearth & Ledger — charts: small inline-SVG builders (donut + bars).
// No chart library, no images: every chart is drawn from the live numbers.

import { categoryById } from './data.js';

const esc = (s) => String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;');

export function donutChart(rows, size = 220) {
  // rows: [{label, value, color}] — values are spending amounts.
  const total = rows.reduce((s, r) => s + r.value, 0);
  const cx = size / 2;
  const cy = size / 2;
  const r = size / 2 - 14;
  const stroke = 30;
  if (total <= 0) {
    return `<svg viewBox="0 0 ${size} ${size}" role="img" aria-label="No spending yet" class="chart"><circle cx="${cx}" cy="${cy}" r="${r}" fill="none" stroke="#e8e0d2" stroke-width="${stroke}"/><text x="${cx}" y="${cy}" text-anchor="middle" class="chart-center">No spending</text></svg>`;
  }
  let offset = 0;
  const arcs = rows
    .map((row) => {
      const frac = row.value / total;
      const len = frac * 2 * Math.PI * r;
      const gap = frac > 0.02 ? 2 : 0;
      const seg = `<circle cx="${cx}" cy="${cy}" r="${r}" fill="none" stroke="${row.color}" stroke-width="${stroke}" stroke-dasharray="${Math.max(0, len - gap)} ${2 * Math.PI * r - len + gap}" stroke-dashoffset="${-offset}" transform="rotate(-90 ${cx} ${cy})"><title>${esc(row.label)}: $${row.value.toFixed(2)}</title></circle>`;
      offset += len;
      return seg;
    })
    .join('');
  return `<svg viewBox="0 0 ${size} ${size}" role="img" aria-label="Spending by category" class="chart">${arcs}<text x="${cx}" y="${cy - 4}" text-anchor="middle" class="chart-center-num">$${Math.round(total).toLocaleString('en-US')}</text><text x="${cx}" y="${cy + 18}" text-anchor="middle" class="chart-center">spent</text></svg>`;
}

export function donutLegend(rows) {
  const total = rows.reduce((s, r) => s + r.value, 0) || 1;
  return `<ul class="legend">${rows
    .map(
      (row) =>
        `<li><span class="dot" style="background:${row.color}"></span>${esc(row.label)}<b>$${row.value.toFixed(2)}</b><span class="muted">${((row.value / total) * 100).toFixed(0)}%</span></li>`,
    )
    .join('')}</ul>`;
}

export function barChart(rows, height = 180) {
  // rows: [{label, value}] — horizontal bars, scaled to the largest value.
  const max = Math.max(...rows.map((r) => r.value), 1);
  const width = 100;
  return `<div class="bars" role="img" aria-label="Bar chart">${rows
    .map(
      (row) => `<div class="bar-row"><span class="bar-label">${esc(row.label)}</span><div class="bar-track"><div class="bar-fill" style="width:${((row.value / max) * width).toFixed(1)}%;background:${row.color || '#2e7d5b'}"></div></div><b class="bar-value">$${Math.round(row.value).toLocaleString('en-US')}</b></div>`,
    )
    .join('')}</div>`;
}

export function trendChart(months) {
  // months: [{label, income, spending}] — grouped vertical bars.
  const max = Math.max(...months.flatMap((m) => [m.income, m.spending]), 1);
  const h = 160;
  return `<div class="trend" role="img" aria-label="Income versus spending by month">${months
    .map(
      (m) => `<div class="trend-col"><div class="trend-bars"><div class="trend-bar income" style="height:${((m.income / max) * h).toFixed(0)}px" title="Income $${m.income.toFixed(0)}"></div><div class="trend-bar spend" style="height:${((m.spending / max) * h).toFixed(0)}px" title="Spending $${m.spending.toFixed(0)}"></div></div><span>${esc(m.label)}</span></div>`,
    )
    .join('')}</div><p class="trend-key"><span class="key income"></span> Income <span class="key spend"></span> Spending</p>`;
}

export function categoryRows(spentMap, limit = 8) {
  return Object.entries(spentMap)
    .map(([id, value]) => ({ id, label: categoryById(id).label, value, color: categoryById(id).color }))
    .sort((a, b) => b.value - a.value)
    .slice(0, limit);
}
