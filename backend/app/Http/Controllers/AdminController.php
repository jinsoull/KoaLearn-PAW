<?php

namespace App\Http\Controllers;

use App\Models\User;
use Illuminate\Http\Request;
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

        $user = User::query()->findOrFail($id);

        if (
            $user->role === 'admin'
            && $data['role'] !== 'admin'
            && User::query()->where('role', 'admin')->count() <= 1
        ) {
            return response()->json([
                'message' => 'Role admin terakhir tidak dapat diubah.',
            ], 422);
        }

        $user->role = $data['role'];
        $user->save();

        return response()->json([
            'data' => $user->only(['id', 'name', 'email', 'role', 'created_at']),
        ]);
    }

    public function destroy(int $id)
    {
        $user = User::query()->findOrFail($id);

        if (
            $user->role === 'admin'
            && User::query()->where('role', 'admin')->count() <= 1
        ) {
            return response()->json([
                'message' => 'Admin terakhir tidak dapat dihapus.',
            ], 422);
        }

        $user->delete();

        return response()->noContent();
    }
}
