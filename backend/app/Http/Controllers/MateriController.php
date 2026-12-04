<?php

namespace App\Http\Controllers;

use App\Models\Materi;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Storage;
use Illuminate\Validation\Rule;
use Illuminate\Validation\ValidationException;
use Throwable;

class MateriController extends Controller
{
    public function index(Request $request)
    {
        $filters = $request->validate([
            'mata_kuliah_id' => [
                'sometimes',
                'integer',
                'min:1',
                Rule::exists('mata_kuliah', 'id')
                    ->where('user_id', $request->user()->id),
            ],
            'bookmarked' => ['sometimes', 'boolean'],
            'q' => ['sometimes', 'string', 'max:100'],
        ]);

        $query = $request->user()->materi()->with('mataKuliah:id,nama');

        if (array_key_exists('mata_kuliah_id', $filters)) {
            $query->where('mata_kuliah_id', $filters['mata_kuliah_id']);
        }

        if (array_key_exists('bookmarked', $filters)) {
            $query->where('bookmarked', $filters['bookmarked']);
        }

        if (! empty($filters['q'])) {
            $query->where('nama', 'like', '%'.$filters['q'].'%');
        }

        return response()->json([
            'data' => $query->latest()->get()->map(fn (Materi $materi) => $this->present($materi)),
        ]);
    }

    public function store(Request $request)
    {
        $data = $request->validate([
            'mata_kuliah_id' => [
                'required_without:mata_kuliah',
                'nullable',
                'integer',
                'min:1',
                Rule::exists('mata_kuliah', 'id')
                    ->where('user_id', $request->user()->id),
            ],
            'mata_kuliah' => ['required_without:mata_kuliah_id', 'nullable', 'string', 'max:150'],
            'file' => 'required|file|mimes:pdf,png|max:10240',
            'nama' => 'nullable|string|max:255',
        ]);

        if (empty($data['mata_kuliah_id'])) {
            $matchingCourses = $request->user()
                ->mataKuliah()
                ->where('nama', $data['mata_kuliah'])
                ->limit(2)
                ->get(['id']);

            if ($matchingCourses->count() !== 1) {
                throw ValidationException::withMessages([
                    'mata_kuliah' => [
                        $matchingCourses->isEmpty()
                            ? 'Mata kuliah belum terdaftar pada akun ini.'
                            : 'Nama mata kuliah tidak unik; pilih mata kuliah berdasarkan ID.',
                    ],
                ]);
            }

            $data['mata_kuliah_id'] = $matchingCourses->first()->id;
        }

        $file = $data['file'];
        $path = $file->store('materi/'.$request->user()->id, 'local');

        if ($path === false) {
            return response()->json(['message' => 'File materi gagal disimpan.'], 500);
        }

        try {
            $materi = DB::transaction(fn () => $request->user()->materi()->create([
                'mata_kuliah_id' => $data['mata_kuliah_id'],
                'nama' => $data['nama'] ?? $file->getClientOriginalName(),
                'file_path' => $path,
                'mime_type' => $file->getMimeType(),
                'file_size' => $file->getSize(),
            ]));
        } catch (Throwable $exception) {
            if (! Storage::disk('local')->delete($path)) {
                report(new \RuntimeException("Failed to clean up uploaded material at {$path}."));
            }

            throw $exception;
        }

        return response()->json(['data' => $this->present($materi->load('mataKuliah:id,nama'))], 201);
    }

    public function update(Request $request, int $id)
    {
        $materi = $request->user()->materi()->findOrFail($id);
        $data = $request->validate([
            'nama' => 'sometimes|required|string|max:255',
            'bookmarked' => 'sometimes|required|boolean',
        ]);

        $materi->update($data);

        return response()->json(['data' => $this->present($materi->load('mataKuliah:id,nama'))]);
    }

    public function toggleBookmark(Request $request, int $id)
    {
        $materi = DB::transaction(function () use ($request, $id) {
            $materi = $request->user()->materi()->lockForUpdate()->findOrFail($id);
            $materi->bookmarked = ! $materi->bookmarked;
            $materi->save();

            return $materi;
        });

        return response()->json(['data' => $this->present($materi->load('mataKuliah:id,nama'))]);
    }

    public function download(Request $request, int $id)
    {
        $materi = $request->user()->materi()->findOrFail($id);

        abort_unless(Storage::disk('local')->exists($materi->file_path), 404);

        return Storage::disk('local')->download(
            $materi->file_path,
            $materi->nama,
            ['Content-Type' => $materi->mime_type],
        );
    }

    public function destroy(Request $request, int $id)
    {
        $materi = $request->user()->materi()->findOrFail($id);

        $disk = Storage::disk('local');
        if ($disk->exists($materi->file_path) && ! $disk->delete($materi->file_path)) {
            return response()->json(['message' => 'File materi tidak dapat dihapus.'], 500);
        }

        $materi->delete();

        return response()->noContent();
    }

    private function present(Materi $materi): array
    {
        return [
            'id' => $materi->id,
            'mata_kuliah_id' => $materi->mata_kuliah_id,
            'mata_kuliah' => $materi->mataKuliah->nama,
            'nama' => $materi->nama,
            'mime_type' => $materi->mime_type,
            'file_size' => $materi->file_size,
            'tipe' => $materi->mime_type === 'application/pdf' ? 'PDF' : 'PNG',
            'ukuran' => $materi->file_size,
            'bookmarked' => $materi->bookmarked,
            'file_url' => route('api.materi.file', $materi),
            'created_at' => $materi->created_at,
            'updated_at' => $materi->updated_at,
        ];
    }
}
