<?php

namespace App\Http\Controllers;

use App\Models\Flashcard;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\DB;
use Illuminate\Validation\Rule;

class FlashcardController extends Controller
{
    public function index(Request $request): JsonResponse
    {
        $courseNames = $request->user()->mataKuliah()->select('nama');
        $decks = Flashcard::where('user_id', $request->user()->id)
            ->whereIn('mata_kuliah', $courseNames)
            ->orderByDesc('created_at')
            ->get()
            ->map(fn (Flashcard $deck) => $this->formatDeck($deck));

        return response()->json(['decks' => $decks]);
    }

    public function store(Request $request): JsonResponse
    {
        $data = $request->validate([
            'judul' => ['required', 'string', 'max:180'],
            'mata_kuliah' => [
                'required',
                'string',
                'max:150',
                Rule::exists('mata_kuliah', 'nama')->where('user_id', $request->user()->id),
            ],
            'kartu' => ['required', 'array', 'min:1', 'max:200'],
            'kartu.*.depan' => ['required', 'string', 'max:1000'],
            'kartu.*.belakang' => ['required', 'string', 'max:2000'],
        ]);

        $cards = collect($data['kartu'])->values()->map(function (array $card, int $index) {
            return [
                'id' => $index + 1,
                'depan' => $card['depan'],
                'belakang' => $card['belakang'],
                'hafal' => false,
            ];
        })->all();

        $deck = Flashcard::create([
            'user_id' => $request->user()->id,
            'judul' => $data['judul'],
            'mata_kuliah' => $data['mata_kuliah'],
            'kartu' => $cards,
        ]);

        return response()->json([
            'message' => 'Set flashcard berhasil dibuat',
            'deck' => $this->formatDeck($deck),
        ], 201);
    }

    public function updateStatus(Request $request, int $id): JsonResponse
    {
        $data = $request->validate([
            'kartu_id' => ['required', 'integer', 'min:1'],
            'hafal' => ['required', 'boolean'],
        ]);

        $deck = DB::transaction(function () use ($request, $id, $data) {
            $deck = Flashcard::where('user_id', $request->user()->id)
                ->lockForUpdate()
                ->findOrFail($id);
            $cards = $deck->kartu ?? [];
            $found = false;

            foreach ($cards as &$card) {
                if ((int) ($card['id'] ?? 0) === (int) $data['kartu_id']) {
                    $card['hafal'] = (bool) $data['hafal'];
                    $found = true;
                    break;
                }
            }
            unset($card);

            if (! $found) {
                abort(404, 'Kartu tidak ditemukan pada set ini.');
            }

            $deck->kartu = $cards;
            $deck->save();

            return $deck;
        });

        return response()->json([
            'message' => 'Status hafalan kartu diperbarui',
            'deck' => $this->formatDeck($deck),
        ]);
    }

    public function destroy(Request $request, int $id): JsonResponse
    {
        Flashcard::where('user_id', $request->user()->id)->findOrFail($id)->delete();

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
}
