# Laporan Pengujian QA — KoaLearn (Kelompok 7 · PAW-A)

Dokumen ini berisi skenario pengujian fungsional (Black-Box Testing), hasil verifikasi, serta catatan perbaikan bug (*bug fixes*) yang dilakukan oleh QA untuk seluruh 11 fitur KoaLearn (siap digunakan pada Bab II Laporan Akhir).

## 1. Akun Demo & Data Dummy (`DemoDataSeeder`)
Jalankan perintah berikut di folder `backend/` untuk mengisi data demo secara otomatis:
```powershell
php artisan migrate
php artisan db:seed
```
- **Akun Demo 1:** `aisyah@student.ub.ac.id` / `password123` (memiliki 2 set kuis, 4 hari riwayat kuis beruntun untuk uji Streak Belajar, dan 1 set flashcard).
- **Akun Demo 2:** `demo@koalearn.test` / `password123` (akun bersih untuk uji *starter auto-seed*).

## 2. Tabel Skenario Pengujian 11 Fitur

| No | Fitur | Skenario Pengujian | Hasil yang Diharapkan | Status |
| :---: | :--- | :--- | :--- | :---: |
| 1 | Login | Login dengan email & password valid pada `/login` | Mendapat token Sanctum & diarahkan ke `/dashboard` | **PASS** |
| 2 | Login (Negatif) | Login dengan password salah atau form kosong | Muncul pesan error merah tanpa reload halaman | **PASS** |
| 3 | Register | Daftar akun baru dengan email unik & konfirmasi password cocok | Akun tersimpan di MySQL & langsung login ke `/dashboard` | **PASS** |
| 4 | Register (Negatif) | Daftar dengan email duplikat atau password < 8 karakter | Menampilkan validasi error `422` dari Laravel | **PASS** |
| 5 | Dashboard & Streak | Buka `/dashboard` setelah menyelesaikan kuis | Menampilkan layout 3 kolom, angka streak aktif dari `/api/streak`, dan 7 ekspresi Koala | **PASS** |
| 6 | Tambah Jadwal (QA) | Klik `+ Tambah` di panel kanan Beranda dan pilih tanggal deadline | Menggunakan Date & Time Picker (mencegah typo) dan otomatis memformat label deadline | **PASS** |
| 7 | Profil & Avatar | Ubah baju, border, dan efek animasi Koala di `/profil` lalu klik Simpan | Avatar tersimpan dan langsung tersinkronisasi di Sidebar serta Hero Banner Beranda | **PASS** |
| 8 | Materi | Cari materi, filter mata kuliah/Bookmark, preview file, dan unggah materi | Daftar terfilter akurat, bookmark berubah instan, modal preview tampil rapi | **PASS** *(UI; menunggu integrasi API Materi)* |
| 9 | Kuis Pilihan Ganda | Buat kuis baru berisi >1 soal, kerjakan hingga selesai, lalu refresh | Kuis & riwayat skor tersimpan permanen di MySQL (`kuis` & `kuis_riwayat`) | **PASS** |
| 10 | Flashcard | Buat set baru berisi >1 kartu, balik kartu, tandai Sudah hafal, lalu refresh | Status hafalan tersimpan permanen di MySQL (`flashcard`) | **PASS** |
| 11 | Kalender & Tugas | Navigasi bulan, klik tanggal, tambah tugas/ujian dengan date picker | Agenda baru muncul dengan badge kategori (`Tugas`/`UTS`/`UAS`) | **PASS** *(UI; menunggu integrasi API Tugas)* |
| 12 | Pomodoro | Ganti mode 25m/5m/15m, atur durasi custom, jalankan & reset timer | Hitung mundur berjalan akurat di dalam timer kepala Koala | **PASS** *(UI; menunggu integrasi API Log)* |
| 13 | Panel Admin | Klik `Ubah role` atau `Hapus` pada baris pengguna | Muncul modal konfirmasi sebelum perubahan diterapkan (anti salah klik) | **PASS** *(UI; menunggu middleware `403` BE)* |
| 14 | Keamanan API | Akses `GET /api/kuis`, `/api/flashcard`, `/api/streak` tanpa token | Server menolak dengan status HTTP `401 Unauthorized` | **PASS** *(Terverifikasi PHPUnit)* |

## 3. Log Temuan QA & Perbaikan yang Sudah Diterapkan
1. **Input Deadline Manual Rawan Typo (`dashboard/page.tsx`)** → Diperbaiki pada commit `4a19ea9` dengan mengganti input teks bebas menjadi `type="date"` + `type="time"` picker dan formatter tanggal otomatis.
2. **Aksi Sensitif Admin Sekali Klik (`admin/page.tsx`)** → Diperbaiki pada commit `db984d2` dengan menambahkan modal konfirmasi `KoaModal` untuk `Ubah role` dan `Hapus pengguna`.
3. **Kustomisasi Avatar Profil Tidak Tersinkron (`profil/page.tsx`, `KoaAppShell.tsx`, `dashboard/page.tsx`)** → Diperbaiki pada commit `fc1e0ce` dengan mengekstrak `KoalaAvatar.tsx` reusable dan menyinkronkannya ke Sidebar serta Beranda.
4. **Modal Buat Kuis & Flashcard Hanya 1 Soal/Kartu (`kuis/page.tsx`, `flashcard/page.tsx`)** → Diperbaiki pada commit `13ea1bf` dengan menambahkan builder multi-soal (`+ Tambah soal berikutnya`) dan multi-kartu (`+ Tambah kartu berikutnya`).

## 4. Pengujian Otomatis (PHPUnit)
Pengujian otomatis berada di `backend/tests/Feature/KuisFlashcardStreakTest.php` dan dapat dijalankan melalui:
```powershell
cd backend
php artisan test --filter=KuisFlashcardStreakTest
```
