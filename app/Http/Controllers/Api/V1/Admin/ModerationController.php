<?php

namespace App\Http\Controllers\Api\V1\Admin;

use App\Enums\StatutCommande;
use App\Enums\StatutVerification;
use App\Enums\UserRole;
use App\Http\Controllers\Controller;
use App\Http\Resources\ArticleVendableResource;
use App\Http\Resources\CategorieResource;
use App\Http\Resources\ZoneLivraisonResource;
use App\Models\ArticleVendable;
use App\Models\Categorie;
use App\Models\Commande;
use App\Models\ProfilAgriculteur;
use App\Models\User;
use App\Models\ZoneLivraison;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Gate;
use Illuminate\Validation\Rule;

class ModerationController extends Controller
{
    public function toggleArticle(Request $request, ArticleVendable $article): JsonResponse
    {
        Gate::authorize('moderate', $article);

        $validated = $request->validate([
            'est_actif' => ['required', 'boolean'],
            'motif' => ['nullable', 'string', 'max:500'],
        ]);

        $article->update([
            'est_actif' => $validated['est_actif'],
            'masque_par_admin' => ! $validated['est_actif'],
            'motif_moderation' => $validated['est_actif'] ? null : ($validated['motif'] ?? 'Annonce non conforme à la charte.'),
        ]);

        return response()->json([
            'message' => 'Statut de publication modéré.',
            'article' => new ArticleVendableResource($article->load(['categorie', 'agriculteur.profilAgriculteur'])),
        ]);
    }

    public function storeCategory(Request $request): JsonResponse
    {
        $validated = $request->validate([
            'nom' => ['required', 'string', 'max:100', Rule::unique('categories', 'nom')],
            'description' => ['nullable', 'string', 'max:1000'],
        ]);

        $categorie = Categorie::query()->create($validated);

        return response()->json([
            'message' => 'Catégorie créée.',
            'categorie' => new CategorieResource($categorie),
        ], 201);
    }

    public function updateCategory(Request $request, Categorie $categorie): JsonResponse
    {
        $validated = $request->validate([
            'nom' => ['sometimes', 'string', 'max:100', Rule::unique('categories', 'nom')->ignore($categorie->id)],
            'description' => ['sometimes', 'nullable', 'string', 'max:1000'],
        ]);

        $categorie->update($validated);

        return response()->json([
            'message' => 'Catégorie mise à jour.',
            'categorie' => new CategorieResource($categorie),
        ]);
    }

    public function destroyCategory(Categorie $categorie): JsonResponse
    {
        $categorie->delete();

        return response()->json(['message' => 'Catégorie supprimée.']);
    }

    public function indexZones(): JsonResponse
    {
        $zones = ZoneLivraison::query()->orderBy('gouvernorat')->orderBy('nom_zone')->get();

        return ZoneLivraisonResource::collection($zones)->response();
    }

    public function storeZone(Request $request): JsonResponse
    {
        $validated = $request->validate([
            'nom_zone' => ['required', 'string', 'max:255'],
            'gouvernorat' => ['required', 'string', 'max:100'],
            'frais_client' => ['required', 'numeric', 'min:0'],
            'cout_estime' => ['required', 'numeric', 'min:0'],
            'delai_estime_jours' => ['required', 'integer', 'min:1'],
            'est_active' => ['sometimes', 'boolean'],
        ]);

        $zone = ZoneLivraison::query()->create($validated);

        return response()->json([
            'message' => 'Zone de livraison créée.',
            'zone' => new ZoneLivraisonResource($zone),
        ], 201);
    }

    public function updateZone(Request $request, ZoneLivraison $zone): JsonResponse
    {
        $validated = $request->validate([
            'nom_zone' => ['sometimes', 'string', 'max:255'],
            'gouvernorat' => ['sometimes', 'string', 'max:100'],
            'frais_client' => ['sometimes', 'numeric', 'min:0'],
            'cout_estime' => ['sometimes', 'numeric', 'min:0'],
            'delai_estime_jours' => ['sometimes', 'integer', 'min:1'],
            'est_active' => ['sometimes', 'boolean'],
        ]);

        $zone->update($validated);

        return response()->json([
            'message' => 'Zone de livraison mise à jour.',
            'zone' => new ZoneLivraisonResource($zone),
        ]);
    }

    public function destroyZone(ZoneLivraison $zone): JsonResponse
    {
        $zone->delete();

        return response()->json(['message' => 'Zone de livraison supprimée.']);
    }

    public function dashboard(): JsonResponse
    {
        $commandesActives = Commande::query()
            ->where('statut', '!=', StatutCommande::Annulee->value);
        $commandesLivrees = Commande::query()
            ->where('statut', StatutCommande::Livree->value);

        return response()->json([
            'utilisateurs' => [
                'clients' => User::query()->where('role', UserRole::Client->value)->count(),
                'agriculteurs_total' => User::query()->where('role', UserRole::Agriculteur->value)->count(),
                'agriculteurs_verifies' => ProfilAgriculteur::query()->where('badge_verifie', true)->count(),
                'comptes_suspendus' => User::query()->where('actif', false)->count(),
                'agriculteurs_en_attente' => ProfilAgriculteur::query()->where('statut_verification', StatutVerification::EnAttente->value)->count(),
            ],
            'catalogue' => [
                'articles_actifs' => ArticleVendable::query()->actif()->count(),
                'articles_inactifs' => ArticleVendable::query()->where('est_actif', false)->count(),
            ],
            'finances' => [
                'nombre_commandes' => (clone $commandesActives)->count(),
                'nombre_commandes_livrees' => (clone $commandesLivrees)->count(),
                'volume_produits_tnd' => round((float) (clone $commandesActives)->sum('sous_total_produits'), 3),
                'total_commissions_tnd' => round((float) (clone $commandesLivrees)->sum('montant_commission'), 3),
                'commissions_en_attente_tnd' => round((float) (clone $commandesActives)
                    ->where('statut', '!=', StatutCommande::Livree->value)
                    ->sum('montant_commission'), 3),
                'contribution_plateforme_tnd' => round((float) (clone $commandesLivrees)->sum('contribution_plateforme'), 3),
            ],
        ]);
    }
}
