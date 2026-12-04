<?php

namespace Database\Seeders;

use App\Models\Flashcard;
use App\Models\Kuis;
use App\Models\KuisRiwayat;
use App\Models\User;
use Carbon\Carbon;
use Illuminate\Database\Seeder;
use Illuminate\Support\Facades\Hash;

class DemoDataSeeder extends Seeder
{
    public function run(): void
    {
        $demoUser = User::firstOrCreate(
            ['email' => 'demo@koalearn.test'],
            [
                'name' => 'Koalaner Demo',
                'password' => Hash::make('password123'),
            ]
        );

        $demoUser->mataKuliah()->firstOrCreate(
            ['kode' => 'CIF61008'],
            ['nama' => 'Basis Data', 'dosen' => 'Tim Dosen', 'warna' => '#B87B3B']
        );
        $demoUser->mataKuliah()->firstOrCreate(
            ['kode' => 'CIF61015'],
            ['nama' => 'Pemrograman Web', 'dosen' => 'Tim Dosen', 'warna' => '#2E8555']
        );

        $kuisNormalisasi = Kuis::firstOrCreate(
            [
                'user_id' => $demoUser->id,
                'judul' => 'Normalisasi 1NF – BCNF',
            ],
            [
                'mata_kuliah' => 'Basis Data',
                'skor_terbaik' => 100,
                'soal' => [
                    [
                        'id' => 1,
                        'ringkasan' => 'Pengertian nilai atomik pada 1NF',
                        'pertanyaan' => 'Apa syarat paling mendasar agar sebuah tabel memenuhi bentuk normal pertama (1NF)?',
                        'opsi' => [
                            ['kode' => 'A', 'teks' => 'Setiap kolom hanya berisi satu nilai atomik dan tidak ada atribut multivalue'],
                            ['kode' => 'B', 'teks' => 'Tidak memiliki foreign key ke tabel lain'],
                            ['kode' => 'C', 'teks' => 'Semua atribut non-kunci bergantung transitif pada primary key'],
                            ['kode' => 'D', 'teks' => 'Tabel wajib memiliki minimal tiga atribut'],
                        ],
                        'kunci' => 'A',
                    ],
                    [
                        'id' => 2,
                        'ringkasan' => 'Ketergantungan parsial pada 2NF',
                        'pertanyaan' => 'Syarat utama relasi basis data agar memenuhi bentuk normal kedua (2NF) adalah...',
                        'opsi' => [
                            ['kode' => 'A', 'teks' => 'Tidak memiliki atribut multivalue dan semua nilai atomik'],
                            ['kode' => 'B', 'teks' => 'Sudah 1NF dan tidak ada ketergantungan parsial terhadap sebagian primary key'],
                            ['kode' => 'C', 'teks' => 'Tidak ada ketergantungan transitif antar atribut non-kunci'],
                            ['kode' => 'D', 'teks' => 'Setiap determinan merupakan candidate key'],
                        ],
                        'kunci' => 'B',
                    ],
                    [
                        'id' => 3,
                        'ringkasan' => 'Perbedaan 3NF dan BCNF',
                        'pertanyaan' => 'Apa kondisi tambahan yang membedakan BCNF dari 3NF?',
                        'opsi' => [
                            ['kode' => 'A', 'teks' => 'BCNF mengizinkan atribut multivalue untuk efisiensi query'],
                            ['kode' => 'B', 'teks' => 'BCNF hanya berlaku jika tabel punya composite key'],
                            ['kode' => 'C', 'teks' => 'BCNF menghapus seluruh foreign key dalam relasi'],
                            ['kode' => 'D', 'teks' => 'Untuk setiap ketergantungan fungsional X → Y, X harus merupakan superkey'],
                        ],
                        'kunci' => 'D',
                    ],
                ],
            ]
        );

        Kuis::firstOrCreate(
            [
                'user_id' => $demoUser->id,
                'judul' => 'Laravel Routing & Auth',
            ],
            [
                'mata_kuliah' => 'Pemrograman Web',
                'skor_terbaik' => 85,
                'soal' => [
                    [
                        'id' => 1,
                        'ringkasan' => 'Fungsi middleware auth:sanctum',
                        'pertanyaan' => 'Apa fungsi utama middleware auth:sanctum pada route API di Laravel?',
                        'opsi' => [
                            ['kode' => 'A', 'teks' => 'Meng-compile file CSS Tailwind secara otomatis'],
                            ['kode' => 'B', 'teks' => 'Memastikan request memiliki Bearer token autentikasi yang valid'],
                            ['kode' => 'C', 'teks' => 'Membuat migrasi tabel database baru'],
                            ['kode' => 'D', 'teks' => 'Mengubah format response menjadi HTML Blade'],
                        ],
                        'kunci' => 'B',
                    ],
                    [
                        'id' => 2,
                        'ringkasan' => 'Peran Controller pada arsitektur MVC',
                        'pertanyaan' => 'Dalam pola MVC, lapisan mana yang bertugas menerima request HTTP, memvalidasi input, dan mengoordinasikan Model?',
                        'opsi' => [
                            ['kode' => 'A', 'teks' => 'Controller'],
                            ['kode' => 'B', 'teks' => 'Migration'],
                            ['kode' => 'C', 'teks' => 'Stylesheet'],
                            ['kode' => 'D', 'teks' => 'Seeder'],
                        ],
                        'kunci' => 'A',
                    ],
                ],
            ]
        );

        // Seed 4 hari riwayat kuis beruntun hingga hari ini agar query Streak Belajar langsung terlihat nyata
        if (KuisRiwayat::where('user_id', $demoUser->id)->count() === 0) {
            foreach ([3, 2, 1, 0] as $daysAgo) {
                $ts = Carbon::today()->subDays($daysAgo)->setTime(19, 30);
                $r = new KuisRiwayat([
                    'user_id' => $demoUser->id,
                    'kuis_id' => $kuisNormalisasi->id,
                    'judul' => $kuisNormalisasi->judul,
                    'mata_kuliah' => $kuisNormalisasi->mata_kuliah,
                    'skor' => $daysAgo === 0 ? 100 : 85,
                    'benar' => $daysAgo === 0 ? 3 : 2,
                    'total_soal' => 3,
                ]);
                $r->created_at = $ts;
                $r->updated_at = $ts;
                $r->save();
            }
        }

        Flashcard::firstOrCreate(
            [
                'user_id' => $demoUser->id,
                'judul' => 'Istilah Normalisasi DB',
            ],
            [
                'mata_kuliah' => 'Basis Data',
                'kartu' => [
                    [
                        'id' => 101,
                        'depan' => 'Apa perbedaan utama antara 3NF dan BCNF?',
                        'belakang' => 'Pada 3NF determinan boleh bukan superkey jika atribut kanan prime attribute; pada BCNF setiap determinan wajib superkey.',
                        'hafal' => true,
                    ],
                    [
                        'id' => 102,
                        'depan' => 'Apa itu ketergantungan parsial?',
                        'belakang' => 'Atribut non-kunci yang hanya bergantung pada sebagian composite primary key (melanggar 2NF).',
                        'hafal' => false,
                    ],
                ],
            ]
        );
    }
}
