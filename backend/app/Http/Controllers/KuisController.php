<?php

namespace App\Http\Controllers;

use App\Models\Kuis;
use App\Models\KuisRiwayat;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Arr;
use Illuminate\Support\Facades\DB;
use Illuminate\Validation\Rule;
use Illuminate\Validation\ValidationException;

class KuisController extends Controller
{
    public function index(Request $request): JsonResponse
    {
        $userId = $request->user()->id;
        $courseNames = $request->user()->mataKuliah()->select('nama');

        return response()->json([
            'kuis' => Kuis::where('user_id', $userId)
                ->whereIn('mata_kuliah', $courseNames)
                ->orderByDesc('created_at')
                ->get()
                ->map(fn (Kuis $item) => $this->formatKuis($item)),
            'riwayat' => KuisRiwayat::where('user_id', $userId)
                ->whereIn('mata_kuliah', $courseNames)
                ->orderByDesc('created_at')
                ->limit(20)
                ->get()
                ->map(fn (KuisRiwayat $item) => $this->formatRiwayat($item)),
        ]);
    }

    public function store(Request $request): JsonResponse
    {
        $data = $this->validateQuiz($request, true);
        $kuis = Kuis::create([
            'user_id' => $request->user()->id,
            'mata_kuliah' => $data['mata_kuliah'],
            'judul' => $data['judul'],
            'soal' => $this->normalizeQuestions($data['soal']),
        ]);

        return response()->json([
            'message' => 'Kuis berhasil dibuat',
            'kuis' => $this->formatKuis($kuis),
        ], 201);
    }

    public function update(Request $request, int $id): JsonResponse
    {
        $kuis = Kuis::where('user_id', $request->user()->id)->findOrFail($id);
        $data = $this->validateQuiz($request, false);

        if (array_key_exists('soal', $data)) {
            $data['soal'] = $this->normalizeQuestions($data['soal']);
        }

        $kuis->update($data);

        return response()->json([
            'message' => 'Kuis berhasil diperbarui',
            'kuis' => $this->formatKuis($kuis->fresh()),
        ]);
    }

    public function destroy(Request $request, int $id): JsonResponse
    {
        Kuis::where('user_id', $request->user()->id)->findOrFail($id)->delete();

        return response()->json(['message' => 'Kuis berhasil dihapus']);
    }

    public function submit(Request $request, int $id): JsonResponse
    {
        $data = $request->validate([
            'jawaban' => ['required', 'array', 'max:100'],
            'jawaban.*' => ['required', 'string', 'in:A,B,C,D'],
        ]);

        return DB::transaction(function () use ($request, $id, $data) {
            $kuis = Kuis::where('user_id', $request->user()->id)
                ->lockForUpdate()
                ->findOrFail($id);
            $soalList = $kuis->soal ?? [];

            if ($soalList === []) {
                abort(409, 'Kuis ini belum memiliki soal yang valid.');
            }

            $questionIds = array_map(
                fn (array $question) => (string) ($question['id'] ?? ''),
                $soalList,
            );
            $unknownIds = array_diff(array_map('strval', array_keys($data['jawaban'])), $questionIds);

            if ($unknownIds !== []) {
                throw ValidationException::withMessages([
                    'jawaban' => ['Jawaban memuat ID soal yang tidak tersedia pada kuis ini.'],
                ]);
            }

            $benar = 0;
            $review = [];

            foreach ($soalList as $soal) {
                $soalId = (string) $soal['id'];
                $jawaban = $data['jawaban'][$soalId] ?? null;
                $isCorrect = $jawaban !== null && $jawaban === ($soal['kunci'] ?? null);
                $benar += (int) $isCorrect;
                $review[] = [
                    'soal_id' => (int) $soalId,
                    'jawaban' => $jawaban,
                    'kunci' => $soal['kunci'],
                    'benar' => $isCorrect,
                ];
            }

            $total = count($soalList);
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
                'total_soal' => $total,
            ]);

            return response()->json([
                'skor' => $skor,
                'benar' => $benar,
                'salah' => $total - $benar,
                'total_soal' => $total,
                'review' => $review,
                'kuis' => $this->formatKuis($kuis),
                'riwayat' => $this->formatRiwayat($riwayat),
            ], 201);
        });
    }

    private function validateQuiz(Request $request, bool $isCreate): array
    {
        $presence = $isCreate ? ['required'] : ['sometimes', 'required'];
        $data = $request->validate([
            'mata_kuliah' => [
                ...$presence,
                'string',
                'max:150',
                Rule::exists('mata_kuliah', 'nama')->where('user_id', $request->user()->id),
            ],
            'judul' => [...$presence, 'string', 'max:180'],
            'soal' => [...$presence, 'array', 'min:1', 'max:100'],
            'soal.*.pertanyaan' => ['required', 'string', 'max:2000'],
            'soal.*.ringkasan' => ['nullable', 'string', 'max:120'],
            'soal.*.opsi' => ['required', 'array', 'min:2', 'max:4'],
            'soal.*.opsi.*.kode' => ['required', 'string', 'in:A,B,C,D'],
            'soal.*.opsi.*.teks' => ['required', 'string', 'max:500'],
            'soal.*.kunci' => ['required', 'string', 'in:A,B,C,D'],
        ]);

        foreach ($data['soal'] ?? [] as $index => $question) {
            $codes = array_column($question['opsi'], 'kode');
            if (count($codes) !== count(array_unique($codes))) {
                throw ValidationException::withMessages([
                    "soal.{$index}.opsi" => ['Kode opsi dalam satu soal harus unik.'],
                ]);
            }

            if (! in_array($question['kunci'], $codes, true)) {
                throw ValidationException::withMessages([
                    "soal.{$index}.kunci" => ['Kunci jawaban harus cocok dengan salah satu opsi.'],
                ]);
            }
        }

        return $data;
    }

    private function normalizeQuestions(array $questions): array
    {
        return collect($questions)->values()->map(function (array $question, int $index) {
            return [
                'id' => $index + 1,
                'ringkasan' => $question['ringkasan'] ?? mb_substr($question['pertanyaan'], 0, 56),
                'pertanyaan' => $question['pertanyaan'],
                'opsi' => array_map(
                    fn (array $option) => Arr::only($option, ['kode', 'teks']),
                    array_values($question['opsi']),
                ),
                'kunci' => $question['kunci'],
            ];
        })->all();
    }

    private function formatKuis(Kuis $item): array
    {
        return [
            'id' => $item->id,
            'mataKuliah' => $item->mata_kuliah,
            'judul' => $item->judul,
            'skorTerbaik' => $item->skor_terbaik,
            'soal' => array_map(function (array $question) {
                return [
                    'id' => $question['id'] ?? null,
                    'ringkasan' => $question['ringkasan'] ?? '',
                    'pertanyaan' => $question['pertanyaan'] ?? '',
                    'opsi' => array_map(
                        fn (array $option) => Arr::only($option, ['kode', 'teks']),
                        $question['opsi'] ?? [],
                    ),
                ];
            }, $item->soal ?? []),
        ];
    }

    private function formatRiwayat(KuisRiwayat $item): array
    {
        return [
            'id' => $item->id,
            'judul' => $item->judul,
            'mataKuliah' => $item->mata_kuliah,
            'tanggal' => $item->created_at?->locale('id')->translatedFormat('d M Y') ?? date('d M Y'),
            'skor' => $item->skor,
        ];
    }
}
