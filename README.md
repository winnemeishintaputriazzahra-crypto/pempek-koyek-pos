# 🥟 Kasir & Panel Pemilik - Pempek Koyek Palembang

Sistem aplikasi kasir (Point of Sale / POS) dan **Panel Pemilik Berkeamanan Tinggi (Strict Privacy)** yang modern, responsif, dan siap pakai untuk kedai kuliner khas Palembang **Pempek Koyek**.

---

## 🔒 Privasi Khusus Pemilik (Strict Security & Privacy):
Sistem dirancang khusus agar privasi keuangan, modal bahan, dan laporan laba bersih **hanya dapat diakses oleh pemilik toko**:
1. **Mode Kasir (Default)**:
   - Kasir di bagian depan hanya dapat menginput pesanan (POS) dan melihat riwayat untuk cetak ulang struk.
   - Semua tab rahasia (*Dashboard Laba Bersih, Kelola Menu & Modal HPP, Kas Kecil, dan Pengaturan*) **otomatis disembunyikan total**.
2. **Akses PIN Rahasia Pemilik**:
   - Pemilik masuk melalui tombol **`👑 Masuk Pemilik`** di pojok kanan atas.
   - Wajib memasukkan PIN Pemilik (Standar Default: **`1234`**).
   - **Tanpa Tombol Bypass / Tanpa Celah**: Kasir atau pihak lain tidak dapat membuka panel ini tanpa PIN sah.
3. **1-Click Lock (`🔒 Kunci Mode Kasir`)**:
   - Setelah pemilik selesai mengecek laporan, cukup klik tombol merah **`🔒 Kunci Mode Kasir`** untuk langsung mengunci kembali aplikasi ke mode kasir biasa.
4. **Ganti PIN Mandiri**:
   - Pemilik dapat mengganti PIN rahasia kapan saja melalui menu **Pengaturan Toko**.

---

## 📸 Foto Asli Kuliner Khas Palembang:
Semua menu dilengkapi foto kuliner asli berkualitas tinggi:
1. **Pempek Kapal Selam**: Foto asli pempek kapal selam berkuah cuko pekat dan timun (Rp 18.000).
2. **Pempek Adaan**: Foto asli pempek bulat adonan bawang merah gurih wangi (Rp 5.000).
3. **Pempek Lenjer**: Foto asli pempek lenjer lonjong kenyal murni tenggiri (Rp 5.000).
4. **Pempek Telur**: Foto asli pempek satuan dengan isian telur gurih (Rp 5.000).
5. **Tekwan Palembang**: Foto asli seporsi tekwan kaldu udang jamur kuping, sedap malam, dan seledri (Rp 18.000).
6. **Model Ikan Palembang**: Foto asli model ikan tahu berkuah kaldu udang hangat (Rp 18.000).
7. **Otak-Otak Bakar**: Foto asli otak-otak bakar daun pisang tradisional (Rp 5.000).
8. **Es Jeruk Segar**: Foto asli perasan es jeruk segar dingin (Rp 8.000).
9. **Es Teh Manis**: Foto asli es teh manis melati segar (Rp 5.000).
10. **Es Tawar**: Foto es tawar dingin beres kristal (Rp 2.000).

---

## 📊 Fitur Lengkap Panel Pemilik:
- **Dashboard Finansial & Laba Bersih**:
  - Omset Penjualan Real-time.
  - Estimasi Laba Bersih (Omset - Modal HPP - Biaya Kas Kecil).
  - Grafik Penjualan Interaktif (Chart.js).
  - Porsi Terjual per Kategori.
  - Peringatan Stok Menipis (< 15 porsi) dengan tombol **Quick Restock (+30)**.
- **Kelola Menu & Stok**:
  - Live stock tracking (otomatis berkurang saat transaksi selesai & terkunci jika habis).
  - Edit harga jual & harga modal bahan (HPP).
- **Kas Kecil Toko (Petty Cash)**:
  - Catat pembelian bahan dapur harian (es batu, minyak goreng, mentimun, cabe) yang otomatis memotong laba bersih.
- **Multi Pembayaran**:
  - Tunai (dengan kalkulator kembalian otomatis & tombol nominal cepat).
  - QRIS (simulasi kode QRIS dinamis).
- **Struk Belanja Thermal**:
  - Format standar thermal 58mm/80mm siap print (`Ctrl+P` / tombol Cetak Struk).
  - Kirim struk langsung ke WhatsApp pelanggan.

---

## 💻 Cara Menjalankan

1. Buka folder proyek di VS Code:
   `C:\Users\User\.gemini\antigravity\scratch\aplikasi-kasir-pempek-koyek`
2. Buka file [index.html](file:///C:/Users/User/.gemini/antigravity/scratch/aplikasi-kasir-pempek-koyek/index.html).
3. Klik kanan > **Open with Live Server** (atau klik dua kali filenya untuk langsung membukanya di browser).
4. **Masuk ke Mode Pemilik**: Klik tombol **`👑 Masuk Pemilik`** di pojok kanan atas, lalu masukkan PIN: **`1234`**.
5. **Kembali ke Mode Kasir**: Klik tombol merah **`🔒 Kunci Mode Kasir`**.
