<?php

namespace App\Http\Controllers\Api\V1\Agriculteur;

use App\Http\Controllers\Controller;
use App\Http\Resources\ProfilAgriculteurResource;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;

class ProfilController extends Controller
{
    public function show(Request $request): JsonResponse
    {
        $profil = $request->user()->profilAgriculteur;

        if (! $profil) {
            return response()->json(['message' => 'Profil agriculteur introuvable.'], 404);
        }

        return (new ProfilAgriculteurResource($profil))->response();
    }

    public function update(Request $request): JsonResponse
    {
        $profil = $request->user()->profilAgriculteur;

        if (! $profil) {
            return response()->json(['message' => 'Profil agriculteur introuvable.'], 404);
        }

        $validated = $request->validate([
            'nom_exploitation' => ['sometimes', 'string', 'max:255'],
            'gouvernorat' => ['sometimes', 'string', 'max:100'],
            'delegation' => ['sometimes', 'string', 'max:100'],
            'adresse_exploitation' => ['sometimes', 'string', 'max:255'],
            'description' => ['sometimes', 'nullable', 'string', 'max:2000'],
        ]);

        $profil->update($validated);

        return response()->json([
            'message' => 'Profil exploitation mis à jour.',
            'profil' => new ProfilAgriculteurResource($profil),
        ]);
    }
}
