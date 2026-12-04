<?php

namespace App\Http\Controllers;

use App\Models\User;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Storage;
use Illuminate\Validation\Rule;

class AdminController extends Controller
{
    public function index()
    {
        $users = User::query()
            ->select(['id', 'name', 'email', 'role', 'created_at'])
            ->orderBy('name')
            ->get();

        return response()->json(['data' => $users]);
    }

    public function updateRole(Request $request, int $id)
    {
        $data = $request->validate([
            'role' => ['required', Rule::in(['admin', 'mahasiswa'])],
        ]);

        $user = DB::transaction(function () use ($id, $data) {
            $admins = User::query()
                ->where('role', 'admin')
                ->orderBy('id')
                ->lockForUpdate()
                ->get(['id']);

            $user = User::query()->lockForUpdate()->findOrFail($id);

            if (
                $user->role === 'admin'
                && $data['role'] !== 'admin'
                && $admins->count() <= 1
            ) {
                abort(422, 'Role admin terakhir tidak dapat diubah.');
            }

            $user->role = $data['role'];
            $user->save();

            return $user;
        });

        return response()->json([
            'data' => $user->only(['id', 'name', 'email', 'role', 'created_at']),
        ]);
    }

    public function destroy(int $id)
    {
        $materialPaths = DB::transaction(function () use ($id) {
            $admins = User::query()
                ->where('role', 'admin')
                ->orderBy('id')
                ->lockForUpdate()
                ->get(['id']);

            $user = User::query()->lockForUpdate()->findOrFail($id);

            if (
                $user->role === 'admin'
                && $admins->count() <= 1
            ) {
                abort(422, 'Admin terakhir tidak dapat dihapus.');
            }

            $materialPaths = $user->materi()->pluck('file_path')->all();
            $user->delete();

            return $materialPaths;
        });

        if ($materialPaths !== [] && ! Storage::disk('local')->delete($materialPaths)) {
            report(new \RuntimeException("Failed to remove material files for deleted user {$id}."));

            return response()->json([
                'message' => 'Akun dihapus, tetapi file materi gagal dibersihkan.',
            ], 500);
        }

        return response()->noContent();
    }
}
