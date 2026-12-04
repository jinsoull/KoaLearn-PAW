<?php

namespace App\Http\Controllers;

use App\Models\Flashcard;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;

class FlashcardController extends Controller
{
    public function index(Request $request): JsonResponse
    {
        $user = $request->user();

        if (Flashcard::where('user_id', $user->id)->count() === 0) {
            $this->seedStarterDecks($user->id);
        }

        $decks = Flashcard::where('user_id', $user->id)
            ->orderByDesc('created_at')
            ->get()
            ->map(fn (Flashcard $deck) => $this->formatDeck($deck));

        return response()->json([
            'decks' => $decks,
        ]);
    }

    public function store(Request $request): JsonResponse
    {
        $data = $request->validate([
            'judul' => ['required', 'string', 'max:180'],
            'mata_kuliah' => ['required', 'string', 'max:120'],
            'kartu' => ['required', 'array', 'min:1'],
            'kartu.*.depan' => ['required', 'string'],
            'kartu.*.belakang' => ['required', 'string'],
        ]);

        $normalized = collect($data['kartu'])->values()->map(function (array $c, int $idx) {
            return [
                'id' => $idx + 1,
                'depan' => $c['depan'],
                'belakang' => $c['belakang'],
                'hafal' => false,
            ];
        })->all();

        $deck = Flashcard::create([
            'user_id' => $request->user()->id,
            'judul' => $data['judul'],
            'mata_kuliah' => $data['mata_kuliah'],
            'kartu' => $normalized,
        ]);

        return response()->json([
            'message' => 'Set flashcard berhasil dibuat',
            'deck' => $this->formatDeck($deck),
        ], 201);
    }

    public function updateStatus(Request $request, int $id): JsonResponse
    {
        $deck = Flashcard::where('user_id', $request->user()->id)->findOrFail($id);

        $data = $request->validate([
            'kartu_id' => ['required', 'integer'],
            'hafal' => ['required', 'boolean'],
        ]);

        $updatedCards = collect($deck->kartu ?? [])->map(function (array $card) use ($data) {
            if ((int) ($card['id'] ?? 0) === (int) $data['kartu_id']) {
                $card['hafal'] = (bool) $data['hafal'];
            }
            return $card;
        })->all();

        $deck->kartu = $updatedCards;
        $deck->save();

        return response()->json([
            'message' => 'Status hafalan kartu diperbarui',
            'deck' => $this->formatDeck($deck),
        ]);
    }

    public function destroy(Request $request, int $id): JsonResponse
    {
        $deck = Flashcard::where('user_id', $request->user()->id)->findOrFail($id);
        $deck->delete();

        return response()->json(['message' => 'Set flashcard berhasil dihapus']);
    }

    private function formatDeck(Flashcard $deck): array
    {
        return [
            'id' => $deck->id,
            'judul' => $deck->judul,
            'mataKuliah' => $deck->mata_kuliah,
            'kartu' => $deck->kartu ?? [],
        ];
    }

    private function seedStarterDecks(int $userId): void
    {
        $starters = [
            [
                'judul' => 'Istilah Normalisasi DB',
                'mata_kuliah' => 'Basis Data',
                'kartu' => [
                    [
                        'id' => 101,
                        'depan' => 'Apa perbedaan utama antara 3NF dan BCNF?',
                        'belakang' => 'Pada 3NF, determinan boleh bukan superkey jika atribut di sisi kanan adalah prime attribute. Pada BCNF, setiap determinan WAJIB merupakan superkey tanpa pengecualian.',
                        'hafal' => false,
                    ],
                    [
                        'id' => 102,
                        'depan' => 'Apa yang dimaksud dengan ketergantungan parsial?',
                        'belakang' => 'Kondisi saat atribut non-kunci hanya bergantung pada sebagian dari composite primary key (melanggar 2NF).',
                        'hafal' => true,
                    ],
                    [
                        'id' => 103,
                        'depan' => 'Apa itu ketergantungan transitif?',
                        'belakang' => 'Kondisi saat A → B dan B → C sehingga C bergantung tidak langsung pada primary key A (melanggar 3NF).',
                        'hafal' => true,
                    ],
                    [
                        'id' => 104,
                        'depan' => 'Apa tujuan utama normalisasi basis data?',
                        'belakang' => 'Mengurangi redundansi data dan mencegah anomali insert, update, serta delete.',
                        'hafal' => true,
                    ],
                ],
            ],
            [
                'judul' => 'HTTP Status Codes',
                'mata_kuliah' => 'Pemrograman Web',
                'kartu' => [
                    [
                        'id' => 201,
                        'depan' => 'Apa arti status HTTP 201 Created?',
                        'belakang' => 'Request berhasil dan menghasilkan resource baru di server (misalnya setelah POST /api/register).',
                        'hafal' => true,
                    ],
                    [
                        'id' => 202,
                        'depan' => 'Kapan Laravel mengembalikan status HTTP 422?',
                        'belakang' => 'Unprocessable Content — ketika data request valid secara sintaks tetapi gagal validasi bisnis/form.',
                        'hafal' => true,
                    ],
                    [
                        'id' => 203,
                        'depan' => 'Apa beda 401 Unauthorized dan 403 Forbidden?',
                        'belakang' => '401 berarti pengguna belum terautentikasi (token tidak ada/salah); 403 berarti sudah login tetapi tidak punya hak akses.',
                        'hafal' => true,
                    ],
                ],
            ],
            [
                'judul' => 'Kompleksitas Big-O',
                'mata_kuliah' => 'Struktur Data',
                'kartu' => [
                    [
                        'id' => 301,
                        'depan' => 'Berapa kompleksitas waktu Binary Search?',
                        'belakang' => 'O(log n) karena setiap langkah membagi ruang pencarian menjadi dua bagian sama besar.',
                        'hafal' => true,
                    ],
                    [
                        'id' => 302,
                        'depan' => 'Berapa kompleksitas rata-rata pencarian pada Hash Table?',
                        'belakang' => 'O(1) pada rata-rata kasus berkat fungsi hash yang memetakan key langsung ke bucket.',
                        'hafal' => false,
                    ],
                ],
            ],
        ];

        foreach ($starters as $item) {
            Flashcard::create([
                'user_id' => $userId,
                'judul' => $item['judul'],
                'mata_kuliah' => $item['mata_kuliah'],
                'kartu' => $item['kartu'],
            ]);
        }
    }
}
