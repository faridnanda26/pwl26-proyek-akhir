# CampGear — Sistem Penyewaan & Inventaris Perlengkapan Outdoor/Camping

Aplikasi web full-stack untuk mengelola inventaris perlengkapan camping/outdoor (tenda, carrier, sleeping bag, alat masak, penerangan) sekaligus proses penyewaan multi-item dengan pembaruan stok otomatis menggunakan transaksi database.

Dibangun sebagai Proyek Akhir (EAS) mata kuliah **Pemrograman Web Lanjut** — Teknik Informatika, Universitas Mataram (2026).

---

## Anggota Kelompok

| No | Nama | NIM | Role di Tim |
| :-: | :--- | :--- | :--- |
| 1 | *(Isi Nama Anggota 1)* | *(Isi NIM Anggota 1)* | Auth, Pengguna & Modul Inventaris |
| 2 | *(Isi Nama Anggota 2)* | *(Isi NIM Anggota 2)* | Modul Penyewaan, Transaksi Stok & Seed |

---

## Link Aplikasi (Produksi)

* **Front End (Vue 3):** `https://(isi-domain-frontend-anda).vercel.app`
* **Back End REST API (Express + Railway):** `https://(isi-domain-backend-anda).up.railway.app`
* **Repository GitHub:** `https://github.com/(username-anda)/pwl26-proyek-akhir`

---

## Ringkasan Teknologi & Arsitektur

* **Backend:** Node.js (ESM), Express 5, Prisma 7 (`@prisma/adapter-mariadb`), MySQL, Joi, JWT (Access + Refresh Token), bcrypt, Helmet, CORS, express-rate-limit.
* **Frontend:** Vue 3 (`<script setup>`), Vue Router 5 (`createWebHistory`), Vite 8, CSS responsif.
* **Database (6 Tabel):**
  * `users` — data pengguna dengan role `admin` dan `penyewa`.
  * `refresh_tokens` — penyimpanan refresh token agar bisa dicabut saat logout.
  * `kategori` — pengelompokan jenis perlengkapan.
  * `alat` — inventaris perlengkapan, URL gambar (`gambarUrl`), harga/hari, stok total & stok tersedia, kondisi.
  * `penyewaan` — data transaksi booking (tanggal mulai/selesai, durasi, total harga, status).
  * `detail_penyewaan` — tabel penghubung **Many-to-Many** antara `penyewaan` dan `alat`.
* **Transaksi Atomik (`prisma.$transaction`):**
  1. `POST /penyewaan`: memeriksa stok tiap alat, mengurangi `stokTersedia` pada tabel `alat`, lalu menyimpan data `penyewaan` dan `detail_penyewaan` secara atomik.
  2. `PATCH /penyewaan/:id/status`: saat status berubah menjadi `selesai` atau `dibatalkan`, status di `penyewaan` diperbarui sekaligus mengembalikan `stokTersedia` seluruh item terkait di tabel `alat`.

---

## Contoh Akun untuk Pengujian

Akun berikut otomatis dibuat setelah menjalankan `npm run seed`:

| Role | Email | Password | Hak Akses |
| :--- | :--- | :--- | :--- |
| **Admin** | `admin@campgear.id` | `admin12345` | Kelola kategori & alat (CRUD), lihat & ubah status semua penyewaan, lihat daftar pengguna |
| **Penyewa** | `budi@campgear.id` | `penyewa12345` | Lihat katalog & detail alat, buat penyewaan multi-item, lihat riwayat & batalkan penyewaan sendiri |
| **Penyewa** | `siti@campgear.id` | `penyewa12345` | Sama seperti akun penyewa di atas |

---

## Cara Instalasi & Menjalankan Secara Lokal

### Prasyarat
* **Node.js** versi `>= 22.18.0` (direkomendasikan Node 24 LTS)
* **MySQL** server aktif (lokal seperti XAMPP/MySQL 8 atau database MySQL dari Railway)

### 1. Clone Repository
```bash
git clone https://github.com/(username-anda)/pwl26-proyek-akhir.git
cd pwl26-proyek-akhir
```

### 2. Siapkan Backend & Database
```bash
cd backend
npm install
```

Salin file contoh environment lalu sesuaikan `DATABASE_URL` dan secret JWT:
```bash
cp .env.example .env
```

Pastikan database (misalnya `campgear_db`) sudah dibuat di MySQL, lalu jalankan skema Prisma dan seed data awal:
```bash
npx prisma db push
# atau jika ingin membuat migrasi:
# npx prisma migrate dev --name init

npm run seed
npm run dev
```
Server API akan berjalan di `http://localhost:3000`.

### 3. Siapkan Frontend
Buka terminal baru:
```bash
cd frontend
npm install
cp .env.example .env
npm run dev
```
Pastikan `VITE_API_URL` di `frontend/.env` mengarah ke `http://localhost:3000`. Aplikasi frontend akan berjalan di `http://localhost:5173`.

---

## Panduan Singkat Deploy (Railway + Vercel)

1. **Database MySQL (Railway):** Buat service MySQL baru di Railway dan salin `MYSQL_URL` / `DATABASE_URL`.
2. **Backend Express (Railway):**
   * Hubungkan repository GitHub, atur **Root Directory** ke `backend`.
   * Tambahkan environment variables: `DATABASE_URL`, `CORS_ORIGIN` (URL frontend produksi), `JWT_ACCESS_SECRET`, `JWT_REFRESH_SECRET`, `LOGIN_MAX_GAGAL`.
   * Jalankan migrasi/push skema & seed ke database Railway: `npx prisma db push` (atau `npm run migrate`) dan `npm run seed`.
3. **Frontend Vue (Vercel / Netlify):**
   * Hubungkan repository GitHub, atur **Root Directory** ke `frontend`.
   * Tambahkan environment variable `VITE_API_URL` mengarah ke URL publik backend Railway.
   * File `frontend/vercel.json` sudah disertakan agar refresh pada rute Vue Router tidak menghasilkan 404.

---

## Daftar Endpoint API

| Method | Endpoint | Akses | Keterangan |
| :--- | :--- | :--- | :--- |
| `POST` | `/auth/register` | Publik | Daftar akun penyewa baru |
| `POST` | `/auth/login` | Publik (Rate-limited) | Login & dapatkan `accessToken` + `refreshToken` |
| `POST` | `/auth/refresh` | Publik | Terbitkan `accessToken` baru dari `refreshToken` |
| `POST` | `/auth/logout` | Publik | Cabut `refreshToken` dari database |
| `GET` | `/auth/saya` | Login | Profil pengguna yang sedang login |
| `GET` | `/users` | Admin | Daftar seluruh pengguna & jumlah penyewaan |
| `GET` | `/kategori` | Publik | Daftar kategori beserta jumlah alat |
| `POST` | `/kategori` | Admin | Tambah kategori baru |
| `PUT` | `/kategori/:id` | Admin | Ubah data kategori |
| `DELETE` | `/kategori/:id` | Admin | Hapus kategori (ditolak jika masih dipakai alat) |
| `GET` | `/alat` | Publik | Katalog alat (filter `kategoriId`, `cari`, `tersedia`, sort & pagination) |
| `GET` | `/alat/:id` | Publik | Detail satu perlengkapan |
| `POST` | `/alat` | Admin | Tambah perlengkapan baru |
| `PUT` | `/alat/:id` | Admin | Perbarui data & stok perlengkapan |
| `DELETE` | `/alat/:id` | Admin | Hapus alat (ditolak jika punya riwayat penyewaan) |
| `GET` | `/penyewaan` | Login | Daftar penyewaan (milik sendiri untuk penyewa, semua untuk admin) |
| `GET` | `/penyewaan/:id` | Login | Detail penyewaan + `detail_penyewaan` |
| `POST` | `/penyewaan` | Login | Buat penyewaan multi-item (**transaksi atomik kurangi stok**) |
| `PATCH` | `/penyewaan/:id/status` | Login / Admin | Ubah status penyewaan (**transaksi atomik kembalikan stok** saat `selesai`/`dibatalkan`) |

---

## Pembagian Tugas Tiap Anggota

### Anggota 1 — Auth, Pengguna & Modul Inventaris
* **Backend:** konfigurasi `index.js`, middleware (`auth`, `batasLogin`, `validasi`, `errorHandler`, `logger`, `notFound`), modul `auth`, `users`, `kategori`, dan `alat`.
* **Frontend:** `src/api.js` (auto-refresh JWT), `src/auth.js`, `src/router/index.js` (route guard login & role), `App.vue`, halaman `LoginView`, `DaftarView`, `KatalogView`, `DetailAlatView`, dan `AdminInventarisView` beserta `GambarAlat`, `KartuAlat`, `FormAlat` (dengan live preview gambar), dan `FormKategori`.

### Anggota 2 — Modul Penyewaan, Transaksi Stok & Data Awal
* **Backend:** perancangan relasi `penyewaan` & `detail_penyewaan`, modul `penyewaan` (termasuk 2 operasi `prisma.$transaction` untuk pengurangan dan pengembalian stok serta validasi transisi status), dan `prisma/seed.js`.
* **Frontend:** `src/utils/format.js`, `BadgeStatus`, halaman `BuatSewaView` (form multi-item + kalkulasi estimasi otomatis), `PenyewaanSayaView`, `DetailPenyewaanView`, `AdminPenyewaanView` (kelola transaksi & daftar pengguna), `NotFoundView`, dan styling responsif `style.css`.

---

## Deklarasi Penggunaan AI

Kami menggunakan asisten AI sebagai alat bantu belajar dan percepatan pengembangan pada bagian berikut:
* **Perancangan awal:** berdiskusi menyusun rancangan skema database (6 tabel dengan relasi many-to-many), daftar endpoint REST API, dan pembagian modul proyek agar selaras dengan pola kode latihan PWL.
* **Penulisan & penyempurnaan kode:** membantu menyusun kerangka awal controller/service/validator Express, transaksi atomik Prisma, serta halaman dan gaya CSS responsif Vue 3.
* **Cara kami memeriksa & memverifikasi hasil:**
  1. Membaca ulang seluruh baris kode pada bagian yang menjadi tanggung jawab masing-masing anggota dan memastikan kesesuaiannya dengan pola materi kuliah (Express 5, Prisma 7, Joi, JWT refresh token, Vue `<script setup>`).
  2. Menguji langsung setiap endpoint API (validasi input, otorisasi role, pengurangan & pengembalian stok pada transaksi) serta menjalankan aplikasi secara penuh di browser (desktop dan layar HP).
  3. Memperbaiki sendiri setiap error konfigurasi, migrasi database, maupun tampilan saat proses integrasi dan deployment ke Railway dan Vercel.
