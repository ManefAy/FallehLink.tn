<?php

namespace App\Http\Controllers\Api\V1\Admin;

use App\Enums\UserRole;
use App\Exceptions\DomainRuleException;
use App\Http\Controllers\Controller;
use App\Http\Resources\UserResource;
use App\Models\User;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;
use Illuminate\Validation\Rule;

class UtilisateurController extends Controller
{
    public function index(Request $request): JsonResponse
    {
        $validated = $request->validate([
            'role' => ['sometimes', Rule::enum(UserRole::class)],
            'actif' => ['sometimes', 'boolean'],
            'recherche' => ['sometimes', 'nullable', 'string', 'max:100'],
        ]);

        $utilisateurs = User::query()
            ->with('profilAgriculteur')
            ->when(isset($validated['role']), fn ($q) => $q->where('role', $validated['role']))
            ->when(isset($validated['actif']), fn ($q) => $q->where('actif', $request->boolean('actif')))
            ->when($validated['recherche'] ?? null, function ($q, string $recherche): void {
                $q->where(function ($sq) use ($recherche): void {
                    $sq->where('email', 'like', "%{$recherche}%")
                        ->orWhere('nom', 'like', "%{$recherche}%")
                        ->orWhere('prenom', 'like', "%{$recherche}%");
                });
            })
            ->orderBy('role')
            ->orderBy('nom')
            ->paginate($request->integer('per_page', 20));

        return UserResource::collection($utilisateurs)->response();
    }

    /**
     * Suspend or reactivate an account. A suspended user cannot log in, their tokens
     * are revoked and a suspended farmer's listings disappear from the catalogue.
     */
    public function suspension(Request $request, User $utilisateur): JsonResponse
    {
        $validated = $request->validate([
            'suspendu' => ['required', 'boolean'],
            'motif' => ['required_if:suspendu,true', 'nullable', 'string', 'max:500'],
        ]);

        if ($utilisateur->isAdministrateur()) {
            throw new DomainRuleException('Un compte administrateur ne peut pas être suspendu.');
        }

        $suspendu = (bool) $validated['suspendu'];

        $utilisateur->update([
            'actif' => ! $suspendu,
            'motif_suspension' => $suspendu ? $validated['motif'] : null,
            'date_suspension' => $suspendu ? now() : null,
        ]);

        if ($suspendu) {
            $utilisateur->apiTokens()->delete();
        }

        return response()->json([
            'message' => $suspendu ? 'Compte suspendu.' : 'Compte réactivé.',
            'utilisateur' => new UserResource($utilisateur->load('profilAgriculteur')),
        ]);
    }
}
