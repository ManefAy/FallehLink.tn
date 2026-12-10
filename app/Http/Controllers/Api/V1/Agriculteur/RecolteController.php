<?php

namespace App\Http\Controllers\Api\V1\Agriculteur;

use App\Enums\TypeArticle;
use App\Exceptions\DomainRuleException;
use App\Http\Controllers\Controller;
use App\Http\Requests\Api\V1\StoreRecolteRequest;
use App\Http\Resources\RecolteResource;
use App\Models\ArticleVendable;
use App\Models\Recolte;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Gate;

class RecolteController extends Controller
{
    public function index(Request $request): JsonResponse
    {
        $recoltes = Recolte::query()
            ->with('produit')
            ->whereHas('produit', fn ($q) => $q->where('agriculteur_id', $request->user()->id))
            ->orderByDesc('date_recolte')
            ->orderByDesc('id')
            ->paginate($request->integer('per_page', 15));

        return RecolteResource::collection($recoltes)->response();
    }

    public function store(StoreRecolteRequest $request): JsonResponse
    {
        $validated = $request->validated();
        $produit = ArticleVendable::query()->findOrFail($validated['produit_id']);

        if ((int) $produit->agriculteur_id !== (int) $request->user()->id || $produit->type !== TypeArticle::Produit) {
            throw new DomainRuleException('Vous pouvez uniquement enregistrer des récoltes pour vos propres produits.', 403);
        }

        $recolte = Recolte::query()->create([
            'produit_id' => $produit->id,
            'date_recolte' => $validated['date_recolte'],
            'date_peremption' => $validated['date_peremption'] ?? null,
            'quantite_recoltee' => $validated['quantite_recoltee'],
            'quantite_restante' => $validated['quantite_restante'] ?? $validated['quantite_recoltee'],
            'quantite_invendue' => 0,
            'unite' => $validated['unite'],
            'notes' => $validated['notes'] ?? null,
        ]);

        return response()->json([
            'message' => 'Récolte enregistrée.',
            'recolte' => new RecolteResource($recolte->load('produit')),
        ], 201);
    }

    public function show(Recolte $recolte): JsonResponse
    {
        $recolte->load('produit');
        Gate::authorize('view', $recolte);

        return (new RecolteResource($recolte))->response();
    }

    public function update(Request $request, Recolte $recolte): JsonResponse
    {
        $recolte->load('produit');
        Gate::authorize('update', $recolte);

        $validated = $request->validate([
            'date_peremption' => ['sometimes', 'nullable', 'date'],
            'quantite_restante' => ['sometimes', 'numeric', 'min:0'],
            'notes' => ['sometimes', 'nullable', 'string', 'max:1000'],
        ]);

        $recolte->update($validated);

        return response()->json([
            'message' => 'Récolte mise à jour.',
            'recolte' => new RecolteResource($recolte->load('produit')),
        ]);
    }

    public function destroy(Recolte $recolte): JsonResponse
    {
        $recolte->load('produit');
        Gate::authorize('delete', $recolte);

        $recolte->delete();

        return response()->json(['message' => 'Récolte supprimée.']);
    }

    public function declarerInvendu(Request $request, Recolte $recolte): JsonResponse
    {
        $recolte->load('produit');
        Gate::authorize('update', $recolte);

        $validated = $request->validate([
            'quantite' => ['required', 'numeric', 'min:0.01'],
        ]);

        try {
            $recolte->declarerInvendu((float) $validated['quantite']);
        } catch (\DomainException $e) {
            throw new DomainRuleException($e->getMessage());
        }

        return response()->json([
            'message' => 'Quantité invendue déclarée.',
            'recolte' => new RecolteResource($recolte->fresh('produit')),
        ]);
    }
}
