/* format.js — one job: turn numbers and dates into readable Indonesian text. */

function formatDollars(amount) {
  var n = Math.round(Number(amount) || 0);
  var sign = n < 0 ? "-" : "";
  var digits = String(Math.abs(n)).split("").reverse();
  var grouped = [];
  for (var i = 0; i < digits.length; i += 3) {
    grouped.push(digits.slice(i, i + 3).reverse().join(""));
  }
  return sign + "$" + grouped.reverse().join(",");
}

function formatDollarsShort(amount) {
  var n = Number(amount) || 0;
  if (Math.abs(n) >= 1000) {
    var k = n / 1000;
    return "$" + (Math.round(k * 100) / 100).toString() + "k";
  }
  return formatDollars(n);
}

function formatPercent(value, decimals) {
  var d = decimals === undefined ? 1 : decimals;
  return (Math.round(value * Math.pow(10, d)) / Math.pow(10, d)).toString() + "%";
}

/* Read back what a dollar field shows: keep only the digits, so
   "$1,600" and "1600" both come back as 1600. */
function parseDollarsInput(text) {
  var digits = String(text || "").replace(/[^0-9]/g, "");
  if (!digits) return 0;
  var n = parseInt(digits, 10);
  return isNaN(n) ? 0 : n;
}

/* How a dollar field displays its value while the user types:
   grouped thousands with a $ prefix, blank when there is no amount. */
function formatDollarsField(amount) {
  var n = Math.round(Number(amount) || 0);
  if (!n) return "";
  var digits = String(Math.abs(n)).split("").reverse();
  var grouped = [];
  for (var i = 0; i < digits.length; i += 3) {
    grouped.push(digits.slice(i, i + 3).reverse().join(""));
  }
  return "$" + grouped.reverse().join(",");
}

var MONTH_NAMES = [
  "January", "February", "March", "April", "May", "June",
  "July", "August", "September", "October", "November", "December"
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
  return MONTH_NAMES[month - 1] + " " + day + ", " + year;
}

function escapeHtml(text) {
  return String(text)
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;");
}
