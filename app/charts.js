/* charts.js — one job: draw charts as hand-written SVG strings. No libraries. */

function donutChart(items, size, centerLabel, centerValue) {
  var total = 0;
  for (var i = 0; i < items.length; i++) total += items[i].value;
  if (total <= 0) total = 1;
  var r = 70;
  var c = 2 * Math.PI * r;
  var offset = 0;
  var parts = [];
  parts.push('<svg viewBox="0 0 200 200" width="' + size + '" height="' + size + '" role="img" aria-label="Diagram lingkaran pengeluaran per kategori">');
  parts.push('<circle cx="100" cy="100" r="' + r + '" fill="none" stroke="#e7e2d2" stroke-width="26"></circle>');
  for (var j = 0; j < items.length; j++) {
    var frac = items[j].value / total;
    if (frac <= 0) continue;
    var len = frac * c;
    parts.push('<circle cx="100" cy="100" r="' + r + '" fill="none" stroke="' + items[j].color +
      '" stroke-width="26" stroke-dasharray="' + (len - 2).toFixed(1) + ' ' + (c - len + 2).toFixed(1) +
      '" stroke-dashoffset="' + (-offset).toFixed(1) + '" transform="rotate(-90 100 100)"></circle>');
    offset += len;
  }
  parts.push('<text x="100" y="96" text-anchor="middle" font-size="12" fill="#5b6b60">' + escapeHtml(centerLabel) + '</text>');
  parts.push('<text x="100" y="118" text-anchor="middle" font-size="16" font-weight="700" fill="#123f27">' + escapeHtml(centerValue) + '</text>');
  parts.push('</svg>');
  return parts.join("");
}

function barChart(items, width, height) {
  var max = 0;
  for (var i = 0; i < items.length; i++) if (items[i].value > max) max = items[i].value;
  if (max <= 0) max = 1;
  var rowH = Math.floor(height / items.length);
  var barH = Math.min(22, rowH - 14);
  var labelW = 150;
  var valueW = 92;
  var trackW = width - labelW - valueW - 16;
  var parts = [];
  parts.push('<svg viewBox="0 0 ' + width + ' ' + height + '" width="100%" role="img" aria-label="Diagram batang pengeluaran per kategori">');
  for (var j = 0; j < items.length; j++) {
    var y = j * rowH + Math.floor((rowH - barH) / 2);
    var w = Math.max(2, Math.round((items[j].value / max) * trackW));
    var label = items[j].label.length > 18 ? items[j].label.slice(0, 17) + "…" : items[j].label;
    parts.push('<text x="0" y="' + (y + barH - 5) + '" font-size="13" fill="#1c2b21">' + escapeHtml(label) + '</text>');
    parts.push('<rect x="' + labelW + '" y="' + y + '" width="' + trackW + '" height="' + barH + '" rx="5" fill="#e7e2d2"></rect>');
    parts.push('<rect x="' + labelW + '" y="' + y + '" width="' + w + '" height="' + barH + '" rx="5" fill="' + items[j].color + '"></rect>');
    parts.push('<text x="' + (labelW + trackW + 8) + '" y="' + (y + barH - 5) + '" font-size="13" font-weight="700" fill="#123f27">' + escapeHtml(items[j].short) + '</text>');
  }
  parts.push('</svg>');
  return parts.join("");
}

function lineChart(points, width, height, label) {
  /* points: [{label, value}] — draws a line with dots and value labels. */
  var max = 0;
  for (var i = 0; i < points.length; i++) if (points[i].value > max) max = points[i].value;
  if (max <= 0) max = 1;
  var padL = 8, padR = 8, padT = 26, padB = 26;
  var innerW = width - padL - padR;
  var innerH = height - padT - padB;
  function xAt(i) {
    if (points.length === 1) return padL + innerW / 2;
    return padL + (i / (points.length - 1)) * innerW;
  }
  function yAt(v) { return padT + innerH - (v / max) * innerH; }
  var parts = [];
  parts.push('<svg viewBox="0 0 ' + width + ' ' + height + '" width="100%" role="img" aria-label="' + escapeHtml(label) + '">');
  for (var g = 0; g <= 3; g++) {
    var gy = padT + (innerH * g) / 3;
    parts.push('<line x1="' + padL + '" y1="' + gy + '" x2="' + (width - padR) + '" y2="' + gy + '" stroke="#e3ddcd" stroke-width="1"></line>');
  }
  var d = "";
  for (var j = 0; j < points.length; j++) {
    d += (j === 0 ? "M" : "L") + xAt(j).toFixed(1) + " " + yAt(points[j].value).toFixed(1) + " ";
  }
  parts.push('<path d="' + d + '" fill="none" stroke="#166534" stroke-width="3" stroke-linejoin="round" stroke-linecap="round"></path>');
  for (var k = 0; k < points.length; k++) {
    var cx = xAt(k), cy = yAt(points[k].value);
    parts.push('<circle cx="' + cx.toFixed(1) + '" cy="' + cy.toFixed(1) + '" r="5" fill="#fbbf24" stroke="#166534" stroke-width="2"></circle>');
    parts.push('<text x="' + cx.toFixed(1) + '" y="' + (cy - 10).toFixed(1) + '" text-anchor="middle" font-size="12" font-weight="700" fill="#123f27">' + escapeHtml(points[k].short) + '</text>');
    parts.push('<text x="' + cx.toFixed(1) + '" y="' + (height - 6) + '" text-anchor="middle" font-size="12" fill="#5b6b60">' + escapeHtml(points[k].label) + '</text>');
  }
  parts.push('</svg>');
  return parts.join("");
}
