<?php

namespace App\Http\Controllers;

use App\Models\Kuis;
use App\Models\KuisRiwayat;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;

class KuisController extends Controller
{
    public function index(Request $request): JsonResponse
    {
        $user = $request->user();

        if (Kuis::where('user_id', $user->id)->count() === 0) {
            $this->seedStarterQuizzes($user->id);
        }

        $kuis = Kuis::where('user_id', $user->id)
            ->orderByDesc('created_at')
            ->get()
            ->map(fn (Kuis $item) => $this->formatKuis($item));

        $riwayat = KuisRiwayat::where('user_id', $user->id)
            ->orderByDesc('created_at')
            ->limit(20)
            ->get()
            ->map(fn (KuisRiwayat $r) => $this->formatRiwayat($r));

        return response()->json([
            'kuis' => $kuis,
            'riwayat' => $riwayat,
        ]);
    }

    public function store(Request $request): JsonResponse
    {
        $data = $request->validate([
            'mata_kuliah' => ['required', 'string', 'max:120'],
            'judul' => ['required', 'string', 'max:180'],
            'soal' => ['required', 'array', 'min:1'],
            'soal.*.pertanyaan' => ['required', 'string'],
            'soal.*.ringkasan' => ['nullable', 'string', 'max:120'],
            'soal.*.opsi' => ['required', 'array', 'min:2'],
            'soal.*.opsi.*.kode' => ['required', 'in:A,B,C,D'],
            'soal.*.opsi.*.teks' => ['required', 'string'],
            'soal.*.kunci' => ['required', 'in:A,B,C,D'],
        ]);

        $normalizedSoal = collect($data['soal'])->values()->map(function (array $q, int $idx) {
            return [
                'id' => $idx + 1,
                'ringkasan' => $q['ringkasan'] ?? mb_substr($q['pertanyaan'], 0, 56),
                'pertanyaan' => $q['pertanyaan'],
                'opsi' => $q['opsi'],
                'kunci' => $q['kunci'],
            ];
        })->all();

        $kuis = Kuis::create([
            'user_id' => $request->user()->id,
            'mata_kuliah' => $data['mata_kuliah'],
            'judul' => $data['judul'],
            'soal' => $normalizedSoal,
            'skor_terbaik' => null,
        ]);

        return response()->json([
            'message' => 'Kuis berhasil dibuat',
            'kuis' => $this->formatKuis($kuis),
        ], 201);
    }

    public function update(Request $request, int $id): JsonResponse
    {
        $kuis = Kuis::where('user_id', $request->user()->id)->findOrFail($id);

        $data = $request->validate([
            'mata_kuliah' => ['sometimes', 'required', 'string', 'max:120'],
            'judul' => ['sometimes', 'required', 'string', 'max:180'],
            'soal' => ['sometimes', 'required', 'array', 'min:1'],
        ]);

        $kuis->update($data);

        return response()->json([
            'message' => 'Kuis berhasil diperbarui',
            'kuis' => $this->formatKuis($kuis->fresh()),
        ]);
    }

    public function destroy(Request $request, int $id): JsonResponse
    {
        $kuis = Kuis::where('user_id', $request->user()->id)->findOrFail($id);
        $kuis->delete();

        return response()->json(['message' => 'Kuis berhasil dihapus']);
    }

    public function submit(Request $request, int $id): JsonResponse
    {
        $kuis = Kuis::where('user_id', $request->user()->id)->findOrFail($id);

        $data = $request->validate([
            'jawaban' => ['required', 'array'],
        ]);

        $jawaban = $data['jawaban'];
        $soalList = $kuis->soal ?? [];
        $total = max(count($soalList), 1);
        $benar = 0;

        foreach ($soalList as $soal) {
            $sid = (string) ($soal['id'] ?? '');
            $dipilih = $jawaban[$sid] ?? ($jawaban[(int) $sid] ?? null);
            if ($dipilih !== null && strtoupper((string) $dipilih) === strtoupper((string) ($soal['kunci'] ?? ''))) {
                $benar++;
            }
        }

        $skor = (int) round(($benar / $total) * 100);

        if ($kuis->skor_terbaik === null || $skor > $kuis->skor_terbaik) {
            $kuis->skor_terbaik = $skor;
            $kuis->save();
        }

        $riwayat = KuisRiwayat::create([
            'user_id' => $request->user()->id,
            'kuis_id' => $kuis->id,
            'judul' => $kuis->judul,
            'mata_kuliah' => $kuis->mata_kuliah,
            'skor' => $skor,
            'benar' => $benar,
            'total_soal' => count($soalList),
        ]);

        return response()->json([
            'skor' => $skor,
            'benar' => $benar,
            'salah' => count($soalList) - $benar,
            'total_soal' => count($soalList),
            'kuis' => $this->formatKuis($kuis),
            'riwayat' => $this->formatRiwayat($riwayat),
        ], 201);
    }

    private function formatKuis(Kuis $item): array
    {
        return [
            'id' => $item->id,
            'mataKuliah' => $item->mata_kuliah,
            'judul' => $item->judul,
            'skorTerbaik' => $item->skor_terbaik,
            'soal' => $item->soal ?? [],
        ];
    }

    private function formatRiwayat(KuisRiwayat $r): array
    {
        return [
            'id' => $r->id,
            'judul' => $r->judul,
            'mataKuliah' => $r->mata_kuliah,
            'tanggal' => $r->created_at?->locale('id')->translatedFormat('d M Y') ?? date('d M Y'),
            'skor' => $r->skor,
        ];
    }

    private function seedStarterQuizzes(int $userId): void
    {
        $starters = [
            [
                'mata_kuliah' => 'Basis Data',
                'judul' => 'Normalisasi 1NF – BCNF',
                'skor_terbaik' => 90,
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
            ],
            [
                'mata_kuliah' => 'Pemrograman Web',
                'judul' => 'Laravel Routing & Auth',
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
            ],
            [
                'mata_kuliah' => 'Struktur Data',
                'judul' => 'Struktur Data Tree',
                'skor_terbaik' => null,
                'soal' => [
                    [
                        'id' => 1,
                        'ringkasan' => 'Properti Binary Search Tree (BST)',
                        'pertanyaan' => 'Pada Binary Search Tree (BST), nilai node pada subtree sebelah kiri selalu...',
                        'opsi' => [
                            ['kode' => 'A', 'teks' => 'Lebih besar dari nilai parent-nya'],
                            ['kode' => 'B', 'teks' => 'Lebih kecil dari nilai parent-nya'],
                            ['kode' => 'C', 'teks' => 'Sama dengan nilai root'],
                            ['kode' => 'D', 'teks' => 'Selalu bernilai genap'],
                        ],
                        'kunci' => 'B',
                    ],
                    [
                        'id' => 2,
                        'ringkasan' => 'Traversal Inorder pada BST',
                        'pertanyaan' => 'Urutan kunjungan traversal Inorder pada binary tree adalah...',
                        'opsi' => [
                            ['kode' => 'A', 'teks' => 'Root → Kiri → Kanan'],
                            ['kode' => 'B', 'teks' => 'Kiri → Kanan → Root'],
                            ['kode' => 'C', 'teks' => 'Kiri → Root → Kanan'],
                            ['kode' => 'D', 'teks' => 'Kanan → Root → Kiri'],
                        ],
                        'kunci' => 'C',
                    ],
                ],
            ],
        ];

        foreach ($starters as $item) {
            $created = Kuis::create([
                'user_id' => $userId,
                'mata_kuliah' => $item['mata_kuliah'],
                'judul' => $item['judul'],
                'soal' => $item['soal'],
                'skor_terbaik' => $item['skor_terbaik'],
            ]);

            if ($item['skor_terbaik'] !== null) {
                KuisRiwayat::create([
                    'user_id' => $userId,
                    'kuis_id' => $created->id,
                    'judul' => $created->judul,
                    'mata_kuliah' => $created->mata_kuliah,
                    'skor' => $item['skor_terbaik'],
                    'benar' => count($item['soal']),
                    'total_soal' => count($item['soal']),
                ]);
            }
        }
    }
}
