<?php

namespace App\Http\Controllers;

use App\Models\Materi;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Storage;
use Illuminate\Validation\Rule;

class MateriController extends Controller
{
    public function index(Request $request)
    {
        $query = $request->user()->materi()->with('mataKuliah:id,nama');

        if ($request->filled('mata_kuliah_id')) {
            $query->where('mata_kuliah_id', $request->integer('mata_kuliah_id'));
        }

        if ($request->has('bookmarked')) {
            $query->where('bookmarked', $request->boolean('bookmarked'));
        }

        if ($request->filled('q')) {
            $query->where('nama', 'like', '%'.$request->string('q').'%');
        }

        return response()->json([
            'data' => $query->latest()->get()->map(fn (Materi $materi) => $this->present($materi)),
        ]);
    }

    public function store(Request $request)
    {
        $data = $request->validate([
            'mata_kuliah_id' => [
                'required',
                'integer',
                Rule::exists('mata_kuliah', 'id')
                    ->where('user_id', $request->user()->id),
            ],
            'file' => 'required|file|mimes:pdf,png|max:5120',
            'nama' => 'nullable|string|max:255',
        ]);

        $file = $data['file'];
        $path = $file->store('materi/'.$request->user()->id, 'local');

        if ($path === false) {
            return response()->json(['message' => 'File materi gagal disimpan.'], 500);
        }

        $materi = $request->user()->materi()->create([
            'mata_kuliah_id' => $data['mata_kuliah_id'],
            'nama' => $data['nama'] ?? $file->getClientOriginalName(),
            'file_path' => $path,
            'mime_type' => $file->getMimeType(),
            'file_size' => $file->getSize(),
        ]);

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
        $materi = $request->user()->materi()->findOrFail($id);
        $materi->bookmarked = ! $materi->bookmarked;
        $materi->save();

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

        if (! Storage::disk('local')->delete($materi->file_path)) {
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
            'bookmarked' => $materi->bookmarked,
            'file_url' => route('api.materi.file', $materi),
            'created_at' => $materi->created_at,
            'updated_at' => $materi->updated_at,
        ];
    }
}
