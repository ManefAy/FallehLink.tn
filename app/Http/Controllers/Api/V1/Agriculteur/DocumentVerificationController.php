<?php

namespace App\Http\Controllers\Api\V1\Agriculteur;

use App\Enums\StatutVerification;
use App\Http\Controllers\Controller;
use App\Http\Resources\DocumentVerificationResource;
use App\Models\DocumentVerification;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;

class DocumentVerificationController extends Controller
{
    public function index(Request $request): JsonResponse
    {
        $documents = $request->user()
            ->documentsVerification()
            ->orderByDesc('date_soumission')
            ->orderByDesc('id')
            ->get();

        return DocumentVerificationResource::collection($documents)->response();
    }

    public function store(Request $request): JsonResponse
    {
        $validated = $request->validate([
            'type_document' => ['required', 'string', 'max:100'],
            'fichier' => ['required', 'file', 'mimes:pdf,jpg,jpeg,png', 'max:5120'],
        ]);

        $path = $request->file('fichier')->store('verification-documents', 'local');

        $document = DocumentVerification::query()->create([
            'agriculteur_id' => $request->user()->id,
            'type_document' => $validated['type_document'],
            'chemin_fichier' => $path,
            'statut' => StatutVerification::EnAttente,
            'date_soumission' => now(),
        ]);

        return response()->json([
            'message' => 'Justificatif soumis pour vérification.',
            'document' => new DocumentVerificationResource($document),
        ], 201);
    }
}
