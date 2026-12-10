<?php

namespace App\Http\Controllers\Api\V1\Admin;

use App\Enums\StatutVerification;
use App\Exceptions\DomainRuleException;
use App\Http\Controllers\Controller;
use App\Http\Resources\DocumentVerificationResource;
use App\Models\DocumentVerification;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Gate;
use Illuminate\Support\Facades\Storage;
use Illuminate\Validation\Rule;
use Symfony\Component\HttpFoundation\StreamedResponse;

class VerificationController extends Controller
{
    public function index(Request $request): JsonResponse
    {
        $documents = DocumentVerification::query()
            ->with('agriculteur.profilAgriculteur')
            ->when(
                $request->filled('statut'),
                fn ($q) => $q->where('statut', $request->string('statut')->toString())
            )
            ->orderByDesc('date_soumission')
            ->orderByDesc('id')
            ->paginate($request->integer('per_page', 15));

        return DocumentVerificationResource::collection($documents)->response();
    }

    public function decide(Request $request, DocumentVerification $document): JsonResponse
    {
        Gate::authorize('review', $document);

        $validated = $request->validate([
            'statut' => ['required', Rule::in([StatutVerification::Verifie->value, StatutVerification::Refuse->value])],
            'motif_refus' => [
                'nullable',
                'string',
                'max:1000',
                Rule::requiredIf(fn (): bool => $request->input('statut') === StatutVerification::Refuse->value),
            ],
            'supprimer_fichier' => ['sometimes', 'boolean'],
        ]);

        $statut = StatutVerification::from($validated['statut']);
        $admin = $request->user();

        DB::transaction(function () use ($document, $admin, $statut, $validated): void {
            $document->update([
                'administrateur_id' => $admin->id,
                'statut' => $statut,
                'motif_refus' => $statut === StatutVerification::Refuse ? ($validated['motif_refus'] ?? null) : null,
                'date_decision' => now(),
            ]);

            $profil = $document->agriculteur->profilAgriculteur;
            if ($profil) {
                $profil->update([
                    'statut_verification' => $statut,
                    'badge_verifie' => $statut === StatutVerification::Verifie,
                    'date_verification' => $statut === StatutVerification::Verifie ? now() : null,
                ]);
            }

            if ((bool) ($validated['supprimer_fichier'] ?? false)) {
                $document->supprimerCopiePhysique();
            }
        });

        return response()->json([
            'message' => 'Décision de vérification enregistrée.',
            'document' => new DocumentVerificationResource($document->fresh('agriculteur.profilAgriculteur')),
        ]);
    }

    public function downloadFile(DocumentVerification $document): StreamedResponse
    {
        Gate::authorize('download', $document);

        if (! $document->chemin_fichier || ! Storage::disk('local')->exists($document->chemin_fichier)) {
            throw new DomainRuleException('Fichier justificatif introuvable ou déjà supprimé.', 404);
        }

        return Storage::disk('local')->download($document->chemin_fichier);
    }
}
