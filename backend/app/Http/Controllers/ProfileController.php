<?php

namespace App\Http\Controllers;

use Illuminate\Http\Request;
use Illuminate\Validation\Rule;

class ProfileController extends Controller
{
    // Item terkunci (topi, aurora) sengaja tidak masuk daftar.
    private const OUTFITS = ['none', 'hoodie', 'kemeja', 'toga'];

    private const BORDERS = ['none', 'hijau', 'coklat', 'gradasi', 'cahaya'];

    private const ANIMS = ['diam', 'goyang', 'melayang', 'kilau'];

    public function show(Request $request)
    {
        return response()->json(['user' => $request->user()->fresh()]);
    }

    public function update(Request $request)
    {
        $user = $request->user();

        $data = $request->validate([
            'name' => 'required|string|max:100',
            'email' => ['required', 'email', Rule::unique('users', 'email')->ignore($user->id)],
            'password' => 'nullable|string|min:8|confirmed',
            'current_password' => 'required_with:password|nullable|current_password:sanctum',
        ]);

        $user->name = $data['name'];
        $user->email = $data['email'];

        if (! empty($data['password'])) {
            $user->password = $data['password']; // di-hash otomatis oleh cast 'hashed'
        }

        $user->save();

        return response()->json(['user' => $user]);
    }

    public function updateAvatar(Request $request)
    {
        $data = $request->validate([
            'display_name' => 'nullable|string|max:100',
            'avatar_outfit' => ['required', Rule::in(self::OUTFITS)],
            'avatar_border' => ['required', Rule::in(self::BORDERS)],
            'avatar_anim' => ['required', Rule::in(self::ANIMS)],
        ]);

        $user = $request->user();
        $user->update($data);

        return response()->json(['user' => $user->fresh()]);
    }
}
