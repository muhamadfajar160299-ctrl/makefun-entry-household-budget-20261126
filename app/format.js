/* format.js — one job: turn numbers and dates into readable Indonesian text. */

function formatRupiah(amount) {
  var n = Math.round(Number(amount) || 0);
  var sign = n < 0 ? "-" : "";
  var digits = String(Math.abs(n)).split("").reverse();
  var grouped = [];
  for (var i = 0; i < digits.length; i += 3) {
    grouped.push(digits.slice(i, i + 3).reverse().join(""));
  }
  return sign + "Rp " + grouped.reverse().join(".");
}

function formatRupiahShort(amount) {
  var n = Number(amount) || 0;
  if (Math.abs(n) >= 1000000) {
    var jt = n / 1000000;
    return "Rp " + (Math.round(jt * 100) / 100).toString().replace(".", ",") + " jt";
  }
  if (Math.abs(n) >= 1000) {
    return "Rp " + Math.round(n / 1000) + " rb";
  }
  return formatRupiah(n);
}

function formatPercent(value, decimals) {
  var d = decimals === undefined ? 1 : decimals;
  return (Math.round(value * Math.pow(10, d)) / Math.pow(10, d)).toString().replace(".", ",") + "%";
}

var MONTH_NAMES = [
  "Januari", "Februari", "Maret", "April", "Mei", "Juni",
  "Juli", "Agustus", "September", "Oktober", "November", "Desember"
];

function monthLabel(monthKey) {
  var parts = monthKey.split("-");
  var year = parts[0];
  var month = Number(parts[1]);
  return MONTH_NAMES[month - 1] + " " + year;
}

function formatDate(dateStr) {
  var parts = dateStr.split("-");
  var day = Number(parts[2]);
  var month = Number(parts[1]);
  var year = parts[0];
  return day + " " + MONTH_NAMES[month - 1] + " " + year;
}

function escapeHtml(text) {
  return String(text)
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;");
}
