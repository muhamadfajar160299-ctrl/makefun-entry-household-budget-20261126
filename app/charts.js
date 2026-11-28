// Charts for FamilyWallet: a spending donut and grouped monthly bars,
// drawn as plain SVG strings. No library, no network, no canvas.

// A donut of spending by category (savings is set aside, not spending,
// so it is left out of the ring). Returns an SVG string.
export function donut(spent, size) {
  const cats = [
    { name: 'Food & Groceries', value: spent.food, color: '#b45309' },
    { name: 'Housing & Utilities', value: spent.housing, color: '#166534' },
    { name: 'Transportation', value: spent.transport, color: '#1d4ed8' },
    { name: "Kids' School", value: spent.kids, color: '#7c3aed' },
    { name: 'Health', value: spent.health, color: '#db2777' },
    { name: 'Fun & Extras', value: spent.fun, color: '#0d9488' },
  ];
  const total = cats.reduce((s, c) => s + c.value, 0);
  const cx = size / 2;
  const cy = size / 2;
  const r = size / 2 - 14;
  const inner = r - 30;
  let start = -Math.PI / 2;
  const parts = [];
  for (const c of cats) {
    const frac = c.value / total;
    const end = start + frac * Math.PI * 2;
    const large = frac > 0.5 ? 1 : 0;
    const x1 = cx + r * Math.cos(start);
    const y1 = cy + r * Math.sin(start);
    const x2 = cx + r * Math.cos(end);
    const y2 = cy + r * Math.sin(end);
    const xi1 = cx + inner * Math.cos(end);
    const yi1 = cy + inner * Math.sin(end);
    const xi2 = cx + inner * Math.cos(start);
    const yi2 = cy + inner * Math.sin(start);
    parts.push(
      '<path d="M ' + x1.toFixed(1) + ' ' + y1.toFixed(1) +
      ' A ' + r + ' ' + r + ' 0 ' + large + ' 1 ' + x2.toFixed(1) + ' ' + y2.toFixed(1) +
      ' L ' + xi1.toFixed(1) + ' ' + yi1.toFixed(1) +
      ' A ' + inner + ' ' + inner + ' 0 ' + large + ' 0 ' + xi2.toFixed(1) + ' ' + yi2.toFixed(1) +
      ' Z" fill="' + c.color + '"><title>' + c.name + ' $' + c.value.toLocaleString('en-US') + '</title></path>'
    );
    start = end;
  }
  return '<svg viewBox="0 0 ' + size + ' ' + size + '" width="' + size + '" height="' + size +
    '" role="img" aria-label="Spending by category, total $' + total.toLocaleString('en-US') + '">' +
    parts.join('') +
    '<text x="' + cx + '" y="' + (cy - 8) + '" text-anchor="middle" font-size="12" fill="#6b7280">Total spent</text>' +
    '<text x="' + cx + '" y="' + (cy + 14) + '" text-anchor="middle" font-size="19" font-weight="700" fill="#1f2937">$' + total.toLocaleString('en-US') + '</text>' +
    '</svg>';
}

// Grouped bars: income vs spending by month, with a value label on
// every bar and a readable axis. Returns an SVG string sized to fit
// its card; the caller sets the width through the viewBox.
export function trendBars(trend, width, height) {
  const padL = 44;
  const padR = 8;
  const padT = 22;
  const padB = 22;
  const max = Math.max.apply(null, trend.map((t) => t.income)) * 1.08;
  const innerW = width - padL - padR;
  const innerH = height - padT - padB;
  const groupW = innerW / trend.length;
  const barW = Math.min(22, (groupW - 14) / 2);
  const y = (v) => padT + innerH * (1 - v / max);
  const parts = [];
  // gridlines with dollar labels
  const steps = [0, 2000, 4000, 6000];
  for (const s of steps) {
    parts.push('<line x1="' + padL + '" y1="' + y(s).toFixed(1) + '" x2="' + (width - padR) + '" y2="' + y(s).toFixed(1) + '" stroke="#e5e0d3" stroke-width="1"/>');
    parts.push('<text x="' + (padL - 6) + '" y="' + (y(s) + 4).toFixed(1) + '" text-anchor="end" font-size="10" fill="#6b7280">$' + (s / 1000) + 'k</text>');
  }
  trend.forEach((t, i) => {
    const gx = padL + i * groupW + groupW / 2;
    const ih = innerH * (t.income / max);
    const sh = innerH * (t.spending / max);
    parts.push('<rect x="' + (gx - barW - 2).toFixed(1) + '" y="' + (padT + innerH - ih).toFixed(1) + '" width="' + barW + '" height="' + ih.toFixed(1) + '" rx="3" fill="#166534"><title>Income ' + t.month + ' $' + t.income.toLocaleString('en-US') + '</title></rect>');
    parts.push('<rect x="' + (gx + 2).toFixed(1) + '" y="' + (padT + innerH - sh).toFixed(1) + '" width="' + barW + '" height="' + sh.toFixed(1) + '" rx="3" fill="#d97706"><title>Spending ' + t.month + ' $' + t.spending.toLocaleString('en-US') + '</title></rect>');
    parts.push('<text x="' + (gx - barW / 2 - 2).toFixed(1) + '" y="' + (padT + innerH - ih - 5).toFixed(1) + '" text-anchor="middle" font-size="9.5" font-weight="600" fill="#166534">' + (t.income / 1000).toFixed(1) + 'k</text>');
    parts.push('<text x="' + (gx + barW / 2 + 2).toFixed(1) + '" y="' + (padT + innerH - sh - 5).toFixed(1) + '" text-anchor="middle" font-size="9.5" font-weight="600" fill="#b45309">' + (t.spending / 1000).toFixed(1) + 'k</text>');
    parts.push('<text x="' + gx.toFixed(1) + '" y="' + (height - 6) + '" text-anchor="middle" font-size="11" fill="#4b5563">' + t.month + '</text>');
  });
  return '<svg viewBox="0 0 ' + width + ' ' + height + '" width="100%" role="img" aria-label="Income versus spending, June to November 2026">' + parts.join('') + '</svg>';
}

// Small single-series bars (bill totals by month). Same treatment:
// a value label on every bar.
export function simpleBars(rows, width, height, color) {
  const padL = 40;
  const padR = 8;
  const padT = 20;
  const padB = 20;
  const max = Math.max.apply(null, rows.map((r) => r.total)) * 1.05;
  const innerW = width - padL - padR;
  const innerH = height - padT - padB;
  const slot = innerW / rows.length;
  const barW = Math.min(26, slot * 0.55);
  const y = (v) => padT + innerH * (1 - v / max);
  const parts = [];
  for (const s of [0, 500, 1000, 1500]) {
    parts.push('<line x1="' + padL + '" y1="' + y(s).toFixed(1) + '" x2="' + (width - padR) + '" y2="' + y(s).toFixed(1) + '" stroke="#e5e0d3" stroke-width="1"/>');
    parts.push('<text x="' + (padL - 6) + '" y="' + (y(s) + 4).toFixed(1) + '" text-anchor="end" font-size="10" fill="#6b7280">$' + s.toLocaleString('en-US') + '</text>');
  }
  rows.forEach((r, i) => {
    const cx = padL + i * slot + slot / 2;
    const h = innerH * (r.total / max);
    parts.push('<rect x="' + (cx - barW / 2).toFixed(1) + '" y="' + (padT + innerH - h).toFixed(1) + '" width="' + barW + '" height="' + h.toFixed(1) + '" rx="3" fill="' + color + '"><title>' + r.month + ' $' + r.total.toLocaleString('en-US') + '</title></rect>');
    parts.push('<text x="' + cx.toFixed(1) + '" y="' + (padT + innerH - h - 5).toFixed(1) + '" text-anchor="middle" font-size="9.5" font-weight="600" fill="#374151">$' + r.total.toLocaleString('en-US') + '</text>');
    parts.push('<text x="' + cx.toFixed(1) + '" y="' + (height - 5) + '" text-anchor="middle" font-size="11" fill="#4b5563">' + r.month + '</text>');
  });
  return '<svg viewBox="0 0 ' + width + ' ' + height + '" width="100%" role="img" aria-label="Bill totals by month">' + parts.join('') + '</svg>';
}
