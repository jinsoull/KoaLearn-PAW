# KoaLearn

Platform belajar mandiri all-in-one untuk mahasiswa: simpan materi kuliah, latihan lewat kuis dan flashcard, catat tugas, UTS, dan UAS, serta jaga konsistensi belajar dengan Pomodoro dan streak. Maskot aplikasi: koala.

Proyek Tugas Akhir **Pengembangan Aplikasi Web (PAW-A)**, **Kelompok 7**.

| | |
|---|---|
| Aplikasi (front-end) | https://koa-learn-paw.vercel.app |
| Repository | https://github.com/jinsoull/KoaLearn-PAW |

## Daftar Isi

1. [Fitur](#fitur)
2. [Teknologi](#teknologi)
3. [Arsitektur dan Struktur Repository](#arsitektur-dan-struktur-repository)
4. [Menjalankan di Komputer Sendiri](#menjalankan-di-komputer-sendiri)
5. [Struktur Database](#struktur-database)
6. [Endpoint API](#endpoint-api)
7. [Keamanan](#keamanan)
8. [Deployment](#deployment)
9. [Tim dan Kontribusi](#tim-dan-kontribusi)
10. [Alur Kerja Git](#alur-kerja-git)

## Fitur

| No | Fitur | Ringkasan | PJ |
|---|---|---|---|
| 1 | Login | Masuk dengan email dan password, token Laravel Sanctum | CICI |
| 2 | Register | Pendaftaran akun dengan validasi dan enkripsi password | CICI |
| 3 | Dashboard/Beranda | Ringkasan skor kuis, jumlah materi, kartu hafal, menit Pomodoro, tugas terdekat, materi terakhir, dan streak | NAB |
| 4 | Profil | Ubah data akun dan kustomisasi avatar koala (baju, border, animasi) | NAB |
| 5 | Materi dan Mata Kuliah | Unggah dan preview PDF atau PNG (maks. 10 MB) per mata kuliah, pencarian, filter, bookmark | CICI, NAB |
| 6 | Kuis | Kuis pilihan ganda manual atau otomatis dari materi PDF dengan Gemini AI; skor otomatis dan riwayat | CIA |
| 7 | Flashcard | Set kartu, balik kartu, tandai hafal atau belum hafal | CIA |
| 8 | Task Tracker dan Kalender | Catat Tugas, UTS, dan UAS dengan tenggat dan status | SAM |
| 9 | Pomodoro dan Log Belajar | Timer fokus dan istirahat, alarm dan pop-up waktu habis, riwayat sesi belajar | SAM |
| 10 | Streak Belajar | Menghitung hari belajar berurutan dan menampilkannya di Dashboard | CIA, NAB |
| 11 | Role Admin | Pembedaan peran admin dan pengguna; admin melihat daftar pengguna, mengubah role, dan menghapus pengguna | CICI, SAM |

## Teknologi

| Lapisan | Teknologi |
|---|---|
| Front-end | Next.js 16 (App Router), React 19, TypeScript, Tailwind CSS |
| Back-end | Laravel 12 (PHP 8.2+), Laravel Sanctum (Bearer token), REST API |
| Database | MySQL |
| AI | Google Gemini API (pembuatan soal kuis dari materi) |
| Hosting | Vercel (front-end), Railway (back-end, MySQL, penyimpanan file) |
| Kolaborasi | Git dan GitHub (branch per fitur, Pull Request, review), Figma (desain) |

## Arsitektur dan Struktur Repository

Front-end dan back-end berdiri terpisah dan berkomunikasi lewat REST API (JSON) dengan token Bearer.

```
Browser  ->  Next.js (Vercel)  ->  REST API Laravel (Railway)  ->  MySQL (Railway)
                                           |
                                           +->  Gemini API (kuis AI)
```

```
KoaLearn-PAW/
├── backend/    Laravel 12
│   ├── app/Http/Controllers    controller per fitur
│   ├── app/Http/Middleware     EnsureUserIsAdmin
│   ├── app/Models              model Eloquent
│   ├── app/Services            GeminiQuizGenerator
│   ├── database/migrations     skema tabel
│   └── routes/api.php          daftar endpoint
└── frontend/   Next.js
    └── src/
        ├── app/                halaman (login, dashboard, materi, kuis, dst.)
        ├── components/         komponen UI dan layout
        └── lib/                fungsi pemanggil API
```

## Menjalankan di Komputer Sendiri

Prasyarat: PHP 8.2+, Composer, Node.js 20+, MySQL (misalnya lewat Laragon atau XAMPP).

**1. Back-end**

```bash
cd backend
composer install
copy .env.example .env        # macOS/Linux: cp .env.example .env
php artisan key:generate
```

Buat database `koalearn` di MySQL, lalu isi `backend/.env`:

```
DB_DATABASE=koalearn
DB_USERNAME=root
DB_PASSWORD=<password MySQL kamu>
GEMINI_API_KEY=<API key Gemini, hanya diperlukan untuk fitur kuis AI>
```

```bash
php artisan migrate
php artisan serve             # http://127.0.0.1:8000
```

**2. Front-end** (terminal baru)

```bash
cd frontend
npm install
copy .env.example .env.local  # macOS/Linux: cp .env.example .env.local
npm run dev                   # http://localhost:3000
```

`NEXT_PUBLIC_API_URL` pada `.env.local` harus menunjuk ke API back-end (bawaan: `http://127.0.0.1:8000/api`).

**3. Menjadikan akun admin** (opsional). Daftar akun lewat aplikasi, lalu ubah kolom `role` pada tabel `users` dari `mahasiswa` menjadi `admin`:

```sql
UPDATE users SET role = 'admin' WHERE email = 'email-kamu@contoh.com';
```

Logout dan login ulang agar menu Admin muncul.

**Masalah umum**

| Gejala | Penyebab dan solusi |
|---|---|
| Front-end tidak bisa menghubungi server | Pastikan `php artisan serve` berjalan dan `NEXT_PUBLIC_API_URL` benar; restart `npm run dev` setelah mengubah `.env.local` |
| Error koneksi database saat `migrate` | MySQL belum berjalan, atau `DB_PASSWORD` di `.env` belum diisi |
| Kuis AI gagal dibuat | `GEMINI_API_KEY` belum diisi atau tidak valid; gunakan PDF berisi teks (bukan hasil scan) |

## Struktur Database

| Tabel | Isi |
|---|---|
| `users` | Akun pengguna: nama, email, password (hash), role, dan pengaturan avatar |
| `personal_access_tokens` | Token login Sanctum |
| `mata_kuliah` | Mata kuliah milik tiap pengguna |
| `materi` | Berkas materi (PDF atau gambar) per mata kuliah, status bookmark |
| `kuis` dan `kuis_riwayat` | Kuis beserta soalnya, dan riwayat skor tiap percobaan |
| `flashcard` | Set kartu beserta status hafal tiap kartu |
| `tugas` | Tugas, UTS, dan UAS dengan tenggat dan status selesai |
| `pomodoro_sessions` | Sesi timer yang sedang atau sudah berjalan |
| `log_belajar` | Riwayat durasi belajar per sesi |

Seluruh data bersifat per pengguna: setiap query dibatasi pada pemilik akunnya.

## Endpoint API

Semua endpoint memakai awalan `/api`. Selain register dan login, semuanya memerlukan header `Authorization: Bearer <token>`.

| Kelompok | Endpoint |
|---|---|
| Autentikasi | `POST /register`, `POST /login`, `POST /logout`, `GET /user` |
| Dashboard dan Profil | `GET /dashboard/summary`, `GET/PUT /profil`, `PUT /profil/avatar`, `GET /streak` |
| Mata Kuliah dan Materi | `GET/POST/DELETE /mata-kuliah`, `GET/POST/PATCH/DELETE /materi`, `PATCH /materi/{id}/bookmark`, `GET /materi/{id}/file`, `POST /materi/{id}/generate-quiz` |
| Kuis dan Flashcard | `GET/POST/PUT/DELETE /kuis`, `POST /kuis/{id}/submit`, `GET/POST/DELETE /flashcard`, `PATCH /flashcard/{id}/status` |
| Tugas | `GET/POST/PATCH/DELETE /tugas` |
| Pomodoro dan Log | `GET/POST /log-belajar`, `GET /pomodoro/sessions/active`, `POST /pomodoro/sessions` (lalu `/{id}/pause`, `/resume`, `/complete`, dan `DELETE /{id}`) |
| Admin (role admin) | `GET /admin/users`, `PATCH /admin/users/{id}`, `DELETE /admin/users/{id}` |

## Keamanan

- Password disimpan dalam bentuk hash (bcrypt), autentikasi memakai token Laravel Sanctum.
- Pembatasan laju (throttle) pada login dan register, pengumpulan jawaban kuis, sesi Pomodoro, dan pembuatan kuis AI.
- Endpoint admin dilindungi middleware `EnsureUserIsAdmin` (pengguna biasa menerima 403).
- File materi disimpan di penyimpanan privat dan hanya dapat diunduh oleh pemiliknya lewat endpoint yang memerlukan token.
- Materi hanya dikirim ke layanan Gemini setelah pengguna menyetujui pada kotak konfirmasi.
- Rahasia (`.env`, `APP_KEY`, `GEMINI_API_KEY`) tidak disimpan di repository.

## Deployment

- **Vercel (front-end):** Root Directory `frontend`; variabel `NEXT_PUBLIC_API_URL` berisi alamat API back-end berakhiran `/api`.
- **Railway (back-end dan database):** Root Directory `backend`; layanan MySQL terhubung lewat variabel referensi; Pre-Deploy Command `php artisan migrate --force`; variabel utama `APP_KEY`, `APP_ENV=production`, `APP_DEBUG=false`, `APP_URL`, dan `GEMINI_API_KEY`; Volume dipasang pada `/app/storage/app` agar berkas materi yang diunggah tidak hilang saat deploy ulang.
- Setiap push ke `main` memicu deploy ulang otomatis di Vercel dan Railway.

## Tim dan Kontribusi

Pembagian tugas berikut sama dengan Laporan Bab I subbab 1.4.

| No | Nama | GitHub |
|---|---|---|
| 1 | Aisyah Berlianti Afriandi (CIA) | [dinossillove](https://github.com/dinossillove) |
| 2 | Cici Ramadhani (CICI) | [bluellz](https://github.com/bluellz) |
| 3 | Mufidah Samlawi (SAM) | [jinsoull](https://github.com/jinsoull) |
| 4 | Mauliddya Nabilla Tri Aprillyani (NAB) | [liddyanabilla](https://github.com/liddyanabilla) |

**Aisyah Berlianti Afriandi (CIA)**
- **Front-end:** push dan penyempurnaan halaman aplikasi, meliputi edit dan hapus kuis dan flashcard, centang selesai dan hapus tugas pada kalender, pencegahan double-submit, tampilan akses admin ditolak (403), serta perapian dropdown Pomodoro dan konfirmasi hapus materi.
- **Penyempurnaan UI/UX:** perbaikan dan penyesuaian rancangan di Figma.
- **Kuis:** form pembuatan kuis dan soal pilihan ganda, halaman mengerjakan kuis, penghitungan skor otomatis, dan riwayat skor.
- **Flashcard:** pembuatan set kartu, tampilan kartu yang dapat dibalik, dan penandaan hafal atau belum hafal.
- **Streak Belajar (data):** query penghitungan hari belajar berurutan dari riwayat kuis dan log belajar.
- **Pengujian:** skenario uji dan data dummy, verifikasi seluruh tombol dan validasi error (termasuk pembatasan akses halaman admin), serta pelaporan bug melalui GitHub Issues.

**Cici Ramadhani (CICI)**
- **Setup project:** menyiapkan struktur back-end, koneksi database, migrasi tabel (users, mata kuliah, materi, kuis, flashcard, tugas, log belajar), serta route dan controller dasar.
- **Login dan Register:** controller, validasi, pengelolaan token autentikasi (Laravel Sanctum), dan enkripsi password.
- **Materi (back-end):** upload dan penyimpanan file PDF atau gambar, relasi materi dengan mata kuliah, pencarian, filter, dan bookmark.
- **Kuis AI:** pembuatan soal kuis otomatis dari materi PDF melalui Gemini API.
- **Pomodoro (back-end):** sesi timer di server (mulai, jeda, lanjut, selesai, batal).
- **Role Admin:** kolom role pada tabel users, middleware pembatas akses admin, endpoint pengelolaan pengguna, dan integrasi halaman Admin.

**Mufidah Samlawi (SAM)**
- **Task Tracker dan Kalender:** tabel tugas, tambah, ubah, dan hapus tugas (judul, jenis tugas, UTS, atau UAS, tenggat, status), serta tampilan kalender dan daftar tugas.
- **Pomodoro dan Log Belajar:** timer fokus dan istirahat, alarm dan pop-up waktu habis, penyimpanan log sesi ke database, serta riwayat dan total waktu belajar.
- **Beranda:** menyambungkan ringkasan, tugas, materi, kuis, flashcard, dan streak ke data asli dari server.
- **Deployment:** konfigurasi Railway (back-end, MySQL, penyimpanan file) dan Vercel (front-end).
- **Manajemen project dan Dokumentasi:** pembuatan repository GitHub, penyusunan laporan, deskripsi fitur, dan lampiran.

**Mauliddya Nabilla Tri Aprillyani (NAB)**
- **Desain UI/UX:** mockup seluruh halaman di Figma, penentuan palet warna (abu, cokelat, hijau) dan font, serta perancangan komponen tombol, kartu, input, dan modal, termasuk maskot koala dan kustomisasi avatar.
- **Login dan Register:** rancangan tampilan halaman masuk dan daftar akun, termasuk panel branding dan pesan validasi.
- **Dashboard/Home:** rancangan halaman ringkasan berisi kartu skor, jumlah materi, tugas terdekat, dan streak belajar.
- **Halaman Profil:** rancangan tampilan profil, pengubahan data akun, dan pilihan baju, border, serta animasi avatar koala.
- **Materi:** rancangan halaman daftar materi per mata kuliah, form upload, preview PDF atau gambar, filter, dan tombol bookmark.
- **Streak Belajar:** rancangan komponen angka streak dan penanda hari belajar pada Dashboard.
- **Implementasi:** antarmuka upload dan preview materi, halaman 404, komponen Toast, Skeleton, dan EmptyState, perbaikan responsif dan animasi flip flashcard, serta dokumentasi design system.

**Catatan kontribusi.** Kontribusi tidak hanya diukur dari jumlah commit pada GitHub, karena sebagian pekerjaan berupa desain, perancangan sistem, pengujian, dan dokumentasi yang tidak tercatat sebagai commit. Selain itu, riwayat commit pada branch `main` sempat dirapikan (di-reset) di tengah pengerjaan sehingga pekerjaan awal tercatat sebagai satu merge besar. Setelah aplikasi dipublikasikan, setiap anggota menguji sendiri fitur yang menjadi tanggung jawabnya langsung pada aplikasi yang sudah online, lalu melaporkan temuan untuk diperbaiki.

## Alur Kerja Git

Setiap fitur atau perbaikan dikerjakan pada branch sendiri (misalnya `feat/...`, `fix/...`), diajukan lewat Pull Request, ditinjau, lalu digabung ke `main`. Pesan commit mengikuti pola `jenis(bagian): deskripsi`, misalnya `feat(pomodoro): tambah suara alarm dan pop-up saat waktu habis`.
