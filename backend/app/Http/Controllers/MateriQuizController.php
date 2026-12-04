<?php

namespace App\Http\Controllers;

use App\Models\Kuis;
use App\Services\GeminiQuizGenerator;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;

class MateriQuizController extends Controller
{
    public function generate(Request $request, int $id, GeminiQuizGenerator $generator): JsonResponse
    {
        $data = $request->validate([
            'question_count' => ['required', 'integer', 'min:1', 'max:20'],
            'confirm_external_processing' => ['accepted'],
        ]);

        $materi = $request->user()
            ->materi()
            ->with('mataKuliah:id,nama')
            ->findOrFail($id);

        $questions = $generator->generate($materi, (int) $data['question_count']);
        $storedQuestions = array_map(function (array $question, int $index) {
            return [
                'id' => $index + 1,
                'ringkasan' => mb_substr($question['pertanyaan'], 0, 56),
                'pertanyaan' => $question['pertanyaan'],
                'opsi' => $question['opsi'],
                'kunci' => $question['kunci'],
            ];
        }, $questions, array_keys($questions));

        $quiz = Kuis::create([
            'user_id' => $request->user()->id,
            'mata_kuliah' => $materi->mataKuliah->nama,
            'judul' => mb_substr($materi->nama.' - Kuis AI', 0, 180),
            'soal' => $storedQuestions,
            'skor_terbaik' => null,
        ]);

        return response()->json([
            'message' => 'Kuis berhasil dibuat dari materi.',
            'kuis' => [
                'id' => $quiz->id,
                'mataKuliah' => $quiz->mata_kuliah,
                'judul' => $quiz->judul,
                'skorTerbaik' => $quiz->skor_terbaik,
                'soal' => array_map(
                    fn (array $question) => [
                        'id' => $question['id'],
                        'ringkasan' => $question['ringkasan'],
                        'pertanyaan' => $question['pertanyaan'],
                        'opsi' => $question['opsi'],
                    ],
                    $storedQuestions,
                ),
            ],
        ], 201);
    }
}
