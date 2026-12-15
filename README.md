# 🎒 Lost and Found Kampus

Platform digital terpusat untuk membantu mahasiswa, staf, dan dosen **melaporkan barang hilang**, **mengunggah barang ditemukan**, **mencari barang**, dan **menghubungi penemu** — semua dalam satu website modern, ringan, dan responsif.

Dibangun dengan **HTML5, CSS3, dan Vanilla JavaScript (ES6+)** tanpa framework, tanpa build step, dan tanpa package manager. Data prototipe disimpan di `localStorage` browser.

---

## ✨ Fitur Utama

### Public Website
- **Landing page** dengan hero, statistik, cara kerja, fitur, dan testimoni.
- **Listing Barang Hilang** & **Barang Ditemukan** dengan kartu item.
- **Pencarian & filter** berdasarkan kata kunci, kategori, lokasi, status, dan tanggal.
- **Halaman detail barang** dengan info lengkap, pelapor, dan tombol kontak.
- **Form Lapor Barang Hilang** & **Form Unggah Barang Ditemukan** dengan upload foto + preview.
- **Login & Registrasi mahasiswa**.
- **Dashboard siswa**: ringkasan, laporan saya, notifikasi, edit/hapus laporan, profil.
- **Halaman Tentang Kami**.

### Admin Dashboard (`admin.html`)
- **Login admin** terpisah dengan validasi.
- **Ringkasan** dengan kartu statistik & grafik (bar chart, donut chart, tren bulanan).
- **Manajemen Barang Hilang / Ditemukan**: approve, reject, edit, hapus, tandai dikembalikan.
- **Manajemen Pengguna**: cari, suspend/aktifkan, hapus.
- **Manajemen Laporan Listing Mencurigakan**.
- **Daftar Barang Berhasil Dikembalikan**.

### UX & Engineering
- Desain modern (Bento-grid, rounded cards, soft shadows, whitespace).
- Animasi halus (hover, scroll-reveal, page transitions, loading skeleton, toast, modal).
- Responsif penuh (mobile/tablet/desktop) + dukungan `prefers-reduced-motion`.
- States: loading (skeleton), empty, error, success (toast).
- Komponen reusable & semantic HTML.
- Aksesibilitas: kontras warna, label form, fokus terlihat.

---

## 🎨 Identitas Visual
- **Warna**: Navy `#173B63` (primary), Bright Blue `#3B82F6` (accent), Off-white `#F8FAFC` (bg), Light Blue `#E8F1F8` (surface), hijau `#22C55E` (success), amber `#F59E0B` (warning).
- **Tipografi**: Poppins (heading) + Inter (body).
- **Logo**: Logo resmi disimpan di `assets/logo.png` (juga `assets/logo pnup transparan.png`). Untuk mengganti, timpa file `assets/logo.png` dengan logo baru tanpa mengubah kode.

---

## 📁 Struktur Proyek

```
lost-and-found-kampus/
├── index.html              # Public SPA (Beranda, listing, detail, report, dashboard siswa)
├── admin.html              # Admin dashboard
├── login.html              # Halaman login (mahasiswa & admin)
├── register.html           # Halaman registrasi mahasiswa
├── css/
│   └── style.css           # Seluruh sistem desain & layout
├── js/
│   ├── storage.js          # Data layer localStorage + seed data demo
│   ├── auth.js             # Autentikasi (DEMO)
│   ├── items.js            # Logika domain item (CRUD, search, render kartu)
│   ├── app.js              # Router SPA + halaman publik + komponen
│   └── admin.js            # Logika dashboard admin
├── assets/
│   ├── logo.png            # Logo resmi (digunakan di seluruh halaman)
│   └── logo pnup transparan.png
├── vercel.json             # Konfigurasi deploy Vercel
├── netlify.toml            # Konfigurasi deploy Netlify
├── .nojekyll               # Nonaktifkan Jekyll untuk GitHub Pages
└── README.md
```

---

## ▶️ Menjalankan Secara Lokal

Tidak butuh build. Pilih salah satu:

**Opsi 1 — Buka langsung**
Buka `index.html` di browser. (Beberapa browser membatasi `localStorage` pada protokol `file://`; jika terjadi, gunakan opsi 2.)

**Opsi 2 — Static server (disarankan)**
```bash
# Python
python3 -m http.server 8000

# atau Node (jika punya npx)
npx serve .
```
Lalu buka `http://localhost:8000`.

---

## 🔑 Akun Demo

Data demo otomatis di-seed saat pertama kali dibuka.

| Peran      | Email                 | Password        |
|------------|-----------------------|-----------------|
| Admin      | `admin@kampus.ac.id`  | `admin123`      |
| Mahasiswa  | `budi@kampus.ac.id`   | `mahasiswa123`  |
| Mahasiswa  | `siti@kampus.ac.id`   | `mahasiswa123`  |
| Mahasiswa  | `andi@kampus.ac.id`   | `mahasiswa123`  |
| Mahasiswa  | `dewi@kampus.ac.id`   | `mahasiswa123`  |

> ⚠️ **PENTING**: Autentikasi berbasis `localStorage` ini hanya untuk **demonstrasi/prototipe**, **tidak aman untuk produksi**, dan **tidak melakukan sinkronisasi antar perangkat**. Untuk produksi, gunakan backend dengan autentikasi nyata.

---

## 🧪 Panduan Pengujian

### 1. Mencari barang
- Buka Beranda → gunakan kotak pencarian → klik **Cari**, atau
- Buka **Barang Hilang** / **Barang Ditemukan** → filter kategori/lokasi/status.

### 2. Membuka detail & menghubungi penemu
- Klik kartu item → **Lihat Detail** → klik **Hubungi Pelapor** (wajib login).

### 3. Membuat laporan baru
- Login sebagai mahasiswa → klik **+ Laporkan Barang** atau tombol **Laporkan Barang** di header.
- Pilih tipe (Hilang/Ditemukan) → isi form → upload foto → submit.
- Laporan muncul di listing & dashboard Anda dengan status *Pending Verifikasi* (lalu otomatis *Aktif* untuk demo).

### 4. Dashboard siswa
- Login mahasiswa → buka **Dashboard** (menu header).
- Lihat ringkasan, edit/hapus laporan sendiri, cek notifikasi, edit profil.

### 5. Admin verifikasi & kelola
- Login admin di `login.html` (atau buka `admin.html` langsung) → Anda akan diarahkan ke dashboard admin.
- **Barang Hilang/Ditemukan**: Approve / Reject / tandai Dikembalikan / Edit / Hapus.
- **Pengguna**: suspend / aktifkan / hapus.
- **Laporan Listing**: selesaikan laporan listing mencurigakan.
- **Status berubah** tercermin di seluruh website (listing publik & dashboard siswa).

### 6. Reset data demo
Jalankan di console browser:
```js
Storage.resetAll();
```

---

## 🚀 Deployment

Proyek ini siap deploy tanpa perubahan kode ke Vercel, Netlify, dan GitHub Pages.

### Vercel
1. Push seluruh folder ke repository GitHub.
2. Di Vercel: **New Project** → import repo.
3. Framework preset: **Other**. Build command: kosong. Output directory: `.` (root).
4. Deploy. (`vercel.json` sudah mengatur cleanUrls & security headers.)

### Netlify
1. Push folder ke GitHub.
2. Di Netlify: **Add new site → Import from Git** → pilih repo.
3. Build command: kosong. Publish directory: `.` (root).
4. Deploy. (`netlify.toml` sudah mengatur publish directory & security headers.)

### GitHub Pages
1. Push folder ke repo GitHub (mis. `lost-and-found-kampus`).
2. **Settings → Pages → Build and deployment → Source: Deploy from a branch**.
3. Pilih branch `main` dan folder `/ (root)`. Save.
4. Tunggu beberapa menit, akses di `https://<username>.github.io/lost-and-found-kampus/`.
5. File `.nojekyll` memastikan file/folder dengan underscore (jika ada) tetap dipublikasikan; semua path aset sudah relatif sehingga kompatibel.

> Catatan: SPA memakai hash routing (`#/route`) sehingga semua rute bekerja tanpa konfigurasi rewrite tambahan di hosting statis manapun.

---

## 🔒 Catatan Privasi & Keamanan
- Detail sensitif (kontak lengkap) hanya ditampilkan setelah login, melalui mekanisme kontak.
- Detail verifikasi tambahan sengaja tidak dipublikasikan untuk mencegah klaim kepemilikan palsu.
- Sebagai prototipe, **jangan** menyimpan data sensitif nyata. Gunakan akun & data demo.

---

## 🛠️ Teknologi
- HTML5, CSS3 (custom properties, grid, flexbox, animasi)
- Vanilla JavaScript ES6+ (modul pattern IIFE, hash router)
- localStorage untuk persistensi data demo
- Tidak ada framework, tidak ada build step, tidak ada dependency

---

## 📄 Lisensi
Dibuat untuk tujuan demonstrasi proyek kampus. Bebas digunakan dan dimodifikasi untuk keperluan edukasi.
