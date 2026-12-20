<?php

namespace App\Http\Controllers\Api\V1\Agriculteur;

use App\Enums\TypeArticle;
use App\Exceptions\DomainRuleException;
use App\Http\Controllers\Controller;
use App\Http\Requests\Api\V1\StoreArticleRequest;
use App\Http\Resources\ArticleVendableResource;
use App\Models\ArticleVendable;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Gate;

class ArticleController extends Controller
{
    public function index(Request $request): JsonResponse
    {
        $articles = $request->user()
            ->articlesVendables()
            ->with(['categorie', 'produitsInclus'])
            ->orderByDesc('date_publication')
            ->orderByDesc('id')
            ->paginate($request->integer('per_page', 15));

        return ArticleVendableResource::collection($articles)->response();
    }

    public function store(StoreArticleRequest $request): JsonResponse
    {
        Gate::authorize('create', ArticleVendable::class);

        $validated = $request->validated();
        $user = $request->user();
        $type = TypeArticle::from($validated['type']);

        if ($type === TypeArticle::PanierSaisonnier) {
            $produitIds = collect($validated['produits_inclus'])->pluck('produit_id')->all();
            $produitsValides = ArticleVendable::query()
                ->whereIn('id', $produitIds)
                ->where('agriculteur_id', $user->id)
                ->where('type', TypeArticle::Produit->value)
                ->count();

            if ($produitsValides !== count(array_unique($produitIds))) {
                throw new DomainRuleException(
                    'Un panier saisonnier ne peut contenir que vos propres produits.'
                );
            }
        }

        $article = DB::transaction(function () use ($validated, $user, $type): ArticleVendable {
            $article = ArticleVendable::query()->create([
                'agriculteur_id' => $user->id,
                'categorie_id' => $validated['categorie_id'] ?? null,
                'type' => $type,
                'nom' => $validated['nom'],
                'description' => $validated['description'] ?? null,
                'prix_unitaire' => $validated['prix_unitaire'],
                'unite' => $validated['unite'],
                'stock_disponible' => $validated['stock_disponible'],
                'image_url' => $validated['image_url'] ?? null,
                'est_actif' => $validated['est_actif'] ?? true,
                'date_publication' => now(),
                'origine_region' => $type === TypeArticle::Produit ? ($validated['origine_region'] ?? null) : null,
                'est_perissable' => $type === TypeArticle::Produit ? (bool) ($validated['est_perissable'] ?? false) : false,
                'saison' => $type === TypeArticle::PanierSaisonnier ? ($validated['saison'] ?? null) : null,
                'date_debut_disponibilite' => $type === TypeArticle::PanierSaisonnier ? ($validated['date_debut_disponibilite'] ?? null) : null,
                'date_fin_disponibilite' => $type === TypeArticle::PanierSaisonnier ? ($validated['date_fin_disponibilite'] ?? null) : null,
            ]);

            if ($type === TypeArticle::PanierSaisonnier && ! empty($validated['produits_inclus'])) {
                $syncData = [];
                foreach ($validated['produits_inclus'] as $item) {
                    $syncData[$item['produit_id']] = ['quantite_incluse' => $item['quantite_incluse']];
                }
                $article->produitsInclus()->sync($syncData);
            }

            return $article;
        });

        return response()->json([
            'message' => 'Article publié avec succès.',
            'article' => new ArticleVendableResource($article->load(['categorie', 'produitsInclus'])),
        ], 201);
    }

    public function show(Request $request, ArticleVendable $article): JsonResponse
    {
        if ((int) $article->agriculteur_id !== (int) $request->user()->id) {
            return response()->json(['message' => 'Article introuvable.'], 404);
        }

        return (new ArticleVendableResource($article->load(['categorie', 'produitsInclus'])))->response();
    }

    public function update(Request $request, ArticleVendable $article): JsonResponse
    {
        Gate::authorize('update', $article);

        $validated = $request->validate([
            'nom' => ['sometimes', 'string', 'max:255'],
            'description' => ['sometimes', 'nullable', 'string', 'max:2000'],
            'prix_unitaire' => ['sometimes', 'numeric', 'min:0.01'],
            'unite' => ['sometimes', 'string', 'max:40'],
            'stock_disponible' => ['sometimes', 'numeric', 'min:0'],
            'image_url' => ['sometimes', 'nullable', 'url', 'max:500'],
            'est_actif' => ['sometimes', 'boolean'],
            'origine_region' => ['sometimes', 'nullable', 'string', 'max:100'],
            'est_perissable' => ['sometimes', 'boolean'],
            'saison' => ['sometimes', 'nullable', 'string', 'max:60'],
            'date_debut_disponibilite' => ['sometimes', 'nullable', 'date'],
            'date_fin_disponibilite' => ['sometimes', 'nullable', 'date'],
        ]);

        if ($article->masque_par_admin && ($validated['est_actif'] ?? false)) {
            throw new DomainRuleException(
                "Cette annonce a été masquée par l'administration ({$article->motif_moderation}). Contactez le support pour la réactiver."
            );
        }

        $article->update($validated);

        return response()->json([
            'message' => 'Article mis à jour.',
            'article' => new ArticleVendableResource($article->load(['categorie', 'produitsInclus'])),
        ]);
    }

    public function destroy(ArticleVendable $article): JsonResponse
    {
        Gate::authorize('delete', $article);

        $article->update(['est_actif' => false]);

        return response()->json([
            'message' => 'Article désactivé.',
        ]);
    }
}
