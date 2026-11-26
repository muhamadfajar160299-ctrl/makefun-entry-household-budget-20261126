/* data.js — one job: the example household's figures.
   Keluarga Santoso is an invented example family. Every amount below is an
   EXAMPLE figure chosen to show how the site works, never an official statistic. */

var FAMILY = {
  name: "Keluarga Santoso",
  city: "Jakarta",
  members: "Ayah, Ibu, dan dua anak (usia 9 dan 6 tahun)",
  note: "Keluarga contoh — semua angka di situs ini adalah angka contoh."
};

var CATEGORIES = [
  { id: "makanan",    name: "Makanan & Belanja",  budget: 1600000, color: "#15803d", note: "Pasar, supermarket, beras, dan makan di luar." },
  { id: "hunian",     name: "Hunian & Utilitas",  budget: 1200000, color: "#1d4ed8", note: "Kontrakan, listrik, air, gas, dan internet." },
  { id: "transport",  name: "Transportasi",       budget: 600000,  color: "#b45309", note: "Bensin motor, ojek daring, parkir, dan servis." },
  { id: "sekolah",    name: "Sekolah Anak",       budget: 700000,  color: "#7c3aed", note: "SPP, buku, alat tulis, dan les." },
  { id: "kesehatan",  name: "Kesehatan",         budget: 300000,  color: "#be185d", note: "Obat, vitamin, dan periksa dokter." },
  { id: "hiburan",    name: "Hiburan & Lainnya",  budget: 250000,  color: "#0e7490", note: "Langganan tontonan, pulsa, dan jalan-jalan." },
  { id: "tabungan",   name: "Tabungan",           budget: 750000,  color: "#166534", note: "Uang yang dipindah ke rekening tabungan." }
];

var MONTHS = ["2026-10", "2026-11"];

/* type: "income" (uang masuk) or "expense" (uang keluar). */
var TRANSACTIONS = [
  /* --- Oktober 2026 --- */
  { id: "okt-01", date: "2026-10-01", desc: "Gaji Ayah (karyawan toko)", category: "makanan", amount: 3800000, type: "income" },
  { id: "okt-02", date: "2026-10-02", desc: "Belanja pasar mingguan", category: "makanan", amount: 390000, type: "expense" },
  { id: "okt-03", date: "2026-10-03", desc: "Bayar kontrakan", category: "hunian", amount: 700000, type: "expense" },
  { id: "okt-04", date: "2026-10-05", desc: "Gaji Ibu (jualan kue)", category: "makanan", amount: 1600000, type: "income" },
  { id: "okt-05", date: "2026-10-05", desc: "Beras 10 kg", category: "makanan", amount: 130000, type: "expense" },
  { id: "okt-06", date: "2026-10-06", desc: "SPP anak (2 anak)", category: "sekolah", amount: 450000, type: "expense" },
  { id: "okt-07", date: "2026-10-07", desc: "Listrik token", category: "hunian", amount: 275000, type: "expense" },
  { id: "okt-08", date: "2026-10-08", desc: "Bensin motor", category: "transport", amount: 200000, type: "expense" },
  { id: "okt-09", date: "2026-10-09", desc: "Belanja pasar mingguan", category: "makanan", amount: 370000, type: "expense" },
  { id: "okt-10", date: "2026-10-10", desc: "Pindah ke rekening tabungan", category: "tabungan", amount: 750000, type: "expense" },
  { id: "okt-11", date: "2026-10-12", desc: "Air PAM", category: "hunian", amount: 95000, type: "expense" },
  { id: "okt-12", date: "2026-10-13", desc: "Ojek daring (antar anak)", category: "transport", amount: 160000, type: "expense" },
  { id: "okt-13", date: "2026-10-14", desc: "Buku dan alat tulis", category: "sekolah", amount: 120000, type: "expense" },
  { id: "okt-14", date: "2026-10-15", desc: "Periksa gigi anak", category: "kesehatan", amount: 150000, type: "expense" },
  { id: "okt-15", date: "2026-10-16", desc: "Belanja pasar mingguan", category: "makanan", amount: 360000, type: "expense" },
  { id: "okt-16", date: "2026-10-17", desc: "Gas LPG 3 kg", category: "hunian", amount: 27000, type: "expense" },
  { id: "okt-17", date: "2026-10-18", desc: "Internet rumah", category: "hunian", amount: 83000, type: "expense" },
  { id: "okt-18", date: "2026-10-19", desc: "Les matematika anak", category: "sekolah", amount: 130000, type: "expense" },
  { id: "okt-19", date: "2026-10-20", desc: "Obat batuk", category: "kesehatan", amount: 85000, type: "expense" },
  { id: "okt-20", date: "2026-10-21", desc: "Pulsa dan paket data", category: "hiburan", amount: 96000, type: "expense" },
  { id: "okt-21", date: "2026-10-22", desc: "Servis motor", category: "transport", amount: 120000, type: "expense" },
  { id: "okt-22", date: "2026-10-23", desc: "Belanja pasar mingguan", category: "makanan", amount: 270000, type: "expense" },
  { id: "okt-23", date: "2026-10-24", desc: "Vitamin keluarga", category: "kesehatan", amount: 65000, type: "expense" },
  { id: "okt-24", date: "2026-10-25", desc: "Langganan tontonan", category: "hiburan", amount: 54000, type: "expense" },
  { id: "okt-25", date: "2026-10-26", desc: "Makan di luar (akhir pekan)", category: "makanan", amount: 80000, type: "expense" },
  { id: "okt-26", date: "2026-10-27", desc: "Parkir dan tol", category: "transport", amount: 80000, type: "expense" },
  { id: "okt-27", date: "2026-10-28", desc: "Jajan anak sekolah", category: "makanan", amount: 40000, type: "expense" },

  /* --- November 2026 --- */
  { id: "nov-01", date: "2026-11-01", desc: "Gaji Ayah (karyawan toko)", category: "makanan", amount: 3800000, type: "income" },
  { id: "nov-02", date: "2026-11-02", desc: "Belanja pasar mingguan", category: "makanan", amount: 400000, type: "expense" },
  { id: "nov-03", date: "2026-11-03", desc: "Bayar kontrakan", category: "hunian", amount: 700000, type: "expense" },
  { id: "nov-04", date: "2026-11-05", desc: "Gaji Ibu (jualan kue)", category: "makanan", amount: 1600000, type: "income" },
  { id: "nov-05", date: "2026-11-05", desc: "Beras 10 kg", category: "makanan", amount: 135000, type: "expense" },
  { id: "nov-06", date: "2026-11-06", desc: "SPP anak (2 anak)", category: "sekolah", amount: 450000, type: "expense" },
  { id: "nov-07", date: "2026-11-07", desc: "Listrik token", category: "hunian", amount: 285000, type: "expense" },
  { id: "nov-08", date: "2026-11-08", desc: "Bensin motor", category: "transport", amount: 200000, type: "expense" },
  { id: "nov-09", date: "2026-11-09", desc: "Belanja pasar mingguan", category: "makanan", amount: 360000, type: "expense" },
  { id: "nov-10", date: "2026-11-10", desc: "Pindah ke rekening tabungan", category: "tabungan", amount: 750000, type: "expense" },
  { id: "nov-11", date: "2026-11-12", desc: "Air PAM", category: "hunian", amount: 95000, type: "expense" },
  { id: "nov-12", date: "2026-11-13", desc: "Ojek daring (antar anak)", category: "transport", amount: 150000, type: "expense" },
  { id: "nov-13", date: "2026-11-14", desc: "Buku dan alat tulis", category: "sekolah", amount: 120000, type: "expense" },
  { id: "nov-14", date: "2026-11-15", desc: "Obat batuk", category: "kesehatan", amount: 85000, type: "expense" },
  { id: "nov-15", date: "2026-11-16", desc: "Belanja pasar mingguan", category: "makanan", amount: 340000, type: "expense" },
  { id: "nov-16", date: "2026-11-17", desc: "Gas LPG 3 kg", category: "hunian", amount: 27000, type: "expense" },
  { id: "nov-17", date: "2026-11-18", desc: "Internet rumah", category: "hunian", amount: 93000, type: "expense" },
  { id: "nov-18", date: "2026-11-19", desc: "Les matematika anak", category: "sekolah", amount: 130000, type: "expense" },
  { id: "nov-19", date: "2026-11-20", desc: "Vitamin keluarga", category: "kesehatan", amount: 65000, type: "expense" },
  { id: "nov-20", date: "2026-11-21", desc: "Pulsa dan paket data", category: "hiburan", amount: 96000, type: "expense" },
  { id: "nov-21", date: "2026-11-22", desc: "Servis motor", category: "transport", amount: 80000, type: "expense" },
  { id: "nov-22", date: "2026-11-23", desc: "Belanja pasar mingguan", category: "makanan", amount: 310000, type: "expense" },
  { id: "nov-23", date: "2026-11-24", desc: "Makan di luar (akhir pekan)", category: "makanan", amount: 120000, type: "expense" },
  { id: "nov-24", date: "2026-11-25", desc: "Parkir dan tol", category: "transport", amount: 70000, type: "expense" },
  { id: "nov-25", date: "2026-11-26", desc: "Jajan anak sekolah", category: "makanan", amount: 45000, type: "expense" },
  { id: "nov-26", date: "2026-11-26", desc: "Langganan tontonan", category: "hiburan", amount: 54000, type: "expense" }
];

var GOALS = [
  { id: "darurat",  name: "Dana Darurat",            target: 10000000, saved: 4250000, note: "Target 6 bulan pengeluaran pokok. Disimpan di rekening terpisah." },
  { id: "liburan",  name: "Liburan Keluarga ke Bandung", target: 3000000, saved: 1150000, note: "Tiket kereta, penginapan 2 malam, dan jajan selama liburan." },
  { id: "laptop",   name: "Laptop untuk Anak",      target: 5500000, saved: 2050000, note: "Untuk belajar dan tugas sekolah anak sulung." },
  { id: "dapur",    name: "Renovasi Dapur",         target: 8000000, saved: 900000,  note: "Ganti kompor, rak piring, dan cat ulang dinding dapur." }
];

var TIPS = [
  { title: "Belanja dengan daftar, seminggu sekali", body: "Tulis daftar belanja sebelum ke pasar dan patuhi daftar itu. Keluarga Santoso belanja seminggu sekali dan menghemat sekitar Rp 100.000 per bulan dibanding belanja harian tanpa daftar." },
  { title: "Masak bekal, kurangi jajan di luar", body: "Satu kali makan di luar untuk empat orang bisa Rp 120.000. Bekal dari rumah untuk anak sekolah dan bekal kerja memangkas pos ini sampai setengahnya." },
  { title: "Pisahkan uang begitu gajian masuk", body: "Begitu gaji masuk, langsung pindahkan jatah tabungan (di sini Rp 750.000) ke rekening terpisah. Uang yang tidak terlihat tidak ikut terbelanjakan." },
  { title: "Cek langganan setiap bulan", body: "Langganan tontonan dan paket data yang jarang dipakai sebaiknya dihentikan. Satu langganan Rp 54.000 per bulan sama dengan Rp 648.000 setahun." },
  { title: "Dana darurat dulu, keinginan belakangan", body: "Sebelum menambah hiburan, pastikan dana darurat jalan. Target awal: cukup untuk 3 bulan pengeluaran pokok, lalu naikkan ke 6 bulan." },
  { title: "Bandingkan harga sebelum beli besar", body: "Untuk pembelian di atas Rp 500.000 — seperti laptop atau kompor — bandingkan harga di tiga tempat dulu. Selisihnya sering cukup untuk satu minggu belanja." },
  { title: "Servis motor tepat waktu", body: "Servis rutin Rp 80.000–120.000 jauh lebih murah daripada turun mesin. Catat jadwal servis di halaman Transaksi sebagai pengingat." },
  { title: "Ajak anak ikut menabung", body: "Beri anak celengan dan target kecil, misalnya Rp 50.000 untuk mainan. Anak belajar menunggu dan memilih, keluarga belajar disiplin bersama." }
];

var GUIDE_503020 = {
  title: "Patokan 50 / 30 / 20",
  body: "Patokan sederhana yang dipakai banyak keluarga: 50% penghasilan untuk kebutuhan (makan, hunian, transport, sekolah), 30% untuk keinginan (hiburan, makan di luar), 20% untuk tabungan dan bayar utang. Keluarga Santoso bulan ini: kebutuhan sekitar 79%, keinginan sekitar 5% (hiburan dan makan di luar), tabungan 14% — tabungannya sudah dekat patokan, tapi pos kebutuhan masih berat karena kontrakan. Gunakan patokan ini sebagai arah, bukan hukuman."
};
