<?php

namespace App\Http\Controllers\Api\V1;

use App\Http\Controllers\Controller;
use App\Http\Resources\PanierResource;
use App\Models\ArticleVendable;
use App\Models\LignePanier;
use App\Services\PanierService;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;

class PanierController extends Controller
{
    public function __construct(private readonly PanierService $panierService) {}

    public function show(Request $request): JsonResponse
    {
        $panier = $this->panierService
            ->getOrCreatePanier($request->user())
            ->load(['agriculteur.profilAgriculteur', 'lignes.articleVendable']);

        return (new PanierResource($panier))->response();
    }

    public function ajouterArticle(Request $request): JsonResponse
    {
        $validated = $request->validate([
            'article_vendable_id' => ['required', 'integer', 'exists:articles_vendables,id'],
            'quantite' => ['required', 'numeric', 'min:0.01'],
        ]);

        $article = ArticleVendable::query()->findOrFail($validated['article_vendable_id']);
        $panier = $this->panierService->ajouterArticle(
            $request->user(),
            $article,
            (float) $validated['quantite']
        );

        return response()->json([
            'message' => 'Article ajouté au panier.',
            'panier' => new PanierResource($panier),
        ]);
    }

    public function mettreAJourQuantite(Request $request, LignePanier $lignePanier): JsonResponse
    {
        $validated = $request->validate([
            'quantite' => ['required', 'numeric', 'min:0.01'],
        ]);

        $panier = $this->panierService->mettreAJourQuantite(
            $request->user(),
            $lignePanier,
            (float) $validated['quantite']
        );

        return response()->json([
            'message' => 'Quantité mise à jour.',
            'panier' => new PanierResource($panier),
        ]);
    }

    public function retirerArticle(Request $request, LignePanier $lignePanier): JsonResponse
    {
        $panier = $this->panierService->retirerArticle($request->user(), $lignePanier);

        return response()->json([
            'message' => 'Article retiré du panier.',
            'panier' => new PanierResource($panier),
        ]);
    }

    public function vider(Request $request): JsonResponse
    {
        $panier = $this->panierService->vider($request->user());

        return response()->json([
            'message' => 'Panier vidé.',
            'panier' => new PanierResource($panier),
        ]);
    }
}
