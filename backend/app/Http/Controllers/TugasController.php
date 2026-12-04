<?php

namespace App\Http\Controllers;

use App\Models\Tugas;
use Illuminate\Http\Request;

class TugasController extends Controller
{
    public function index(Request $request)
    {
        return Tugas::where('user_id', $request->user()->id)
            ->orderBy('tanggal')
            ->get();
    }

    public function store(Request $request)
    {
        $data = $request->validate([
            'judul' => 'required|string|max:150',
            'kategori' => 'required|in:Tugas,UTS,UAS',
            'tanggal' => 'required|date_format:Y-m-d',
        ]);

        $tugas = Tugas::create($data + ['user_id' => $request->user()->id]);

        return response()->json($tugas, 201);
    }

    public function update(Request $request, $id)
    {
        $tugas = Tugas::where('user_id', $request->user()->id)->findOrFail($id);

        $data = $request->validate([
            'judul' => 'sometimes|string|max:150',
            'kategori' => 'sometimes|in:Tugas,UTS,UAS',
            'tanggal' => 'sometimes|date_format:Y-m-d',
            'selesai' => 'sometimes|boolean',
        ]);

        $tugas->update($data);

        return $tugas;
    }

    public function destroy(Request $request, $id)
    {
        Tugas::where('user_id', $request->user()->id)->findOrFail($id)->delete();

        return response()->json(['message' => 'ok']);
    }
}
