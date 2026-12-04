<?php

namespace App\Http\Controllers;

use Illuminate\Http\Request;
use Illuminate\Support\Facades\Storage;
use Illuminate\Validation\Rule;

class MataKuliahController extends Controller
{
    public function index(Request $request)
    {
        $mataKuliah = $request->user()
            ->mataKuliah()
            ->withCount('materi')
            ->latest()
            ->get();

        return response()->json(['data' => $mataKuliah]);
    }

    public function store(Request $request)
    {
        $data = $request->validate([
            'kode' => [
                'required',
                'string',
                'max:30',
                Rule::unique('mata_kuliah', 'kode')
                    ->where('user_id', $request->user()->id),
            ],
            'nama' => 'required|string|max:150',
            'dosen' => 'nullable|string|max:150',
            'warna' => ['nullable', 'regex:/^#[0-9A-Fa-f]{6}$/'],
        ]);

        $mataKuliah = $request->user()->mataKuliah()->create($data);

        return response()->json(['data' => $mataKuliah], 201);
    }

    public function destroy(Request $request, int $id)
    {
        $mataKuliah = $request->user()->mataKuliah()->with('materi')->findOrFail($id);
        $disk = Storage::disk('local');
        $filePaths = $mataKuliah->materi
            ->pluck('file_path')
            ->filter(fn (string $path) => $disk->exists($path))
            ->values()
            ->all();

        if ($filePaths !== [] && ! $disk->delete($filePaths)) {
            return response()->json(['message' => 'File materi tidak dapat dihapus.'], 500);
        }

        $mataKuliah->delete();

        return response()->noContent();
    }
}
