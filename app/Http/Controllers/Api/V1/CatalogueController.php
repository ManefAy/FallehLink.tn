<?php

namespace App\Http\Controllers\Api\V1;

use App\Enums\TypeArticle;
use App\Enums\UserRole;
use App\Http\Controllers\Controller;
use App\Http\Resources\ArticleVendableResource;
use App\Http\Resources\CategorieResource;
use App\Http\Resources\UserResource;
use App\Http\Resources\ZoneLivraisonResource;
use App\Models\ArticleVendable;
use App\Models\Categorie;
use App\Models\User;
use App\Models\ZoneLivraison;
use Illuminate\Database\Eloquent\Builder;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;

class CatalogueController extends Controller
{
    public function categories(): JsonResponse
    {
        $categories = Categorie::query()->orderBy('nom')->get();

        return CategorieResource::collection($categories)->response();
    }

    public function zonesLivraison(Request $request): JsonResponse
    {
        $zones = ZoneLivraison::query()
            ->active()
            ->when(
                $request->filled('gouvernorat'),
                fn (Builder $q) => $q->where('gouvernorat', $request->string('gouvernorat')->toString())
            )
            ->orderBy('gouvernorat')
            ->orderBy('nom_zone')
            ->get();

        return ZoneLivraisonResource::collection($zones)->response();
    }

    public function articles(Request $request): JsonResponse
    {
        $query = ArticleVendable::query()
            ->with(['categorie', 'agriculteur.profilAgriculteur', 'produitsInclus'])
            ->actif()
            ->whereHas('agriculteur', function (Builder $q): void {
                $q->where('actif', true)
                    ->whereHas('profilAgriculteur', fn (Builder $pq) => $pq->where('badge_verifie', true));
            });

        if ($request->filled('q')) {
            $term = $request->string('q')->toString();
            $query->where(function (Builder $q) use ($term): void {
                $q->where('nom', 'like', "%{$term}%")
                    ->orWhere('description', 'like', "%{$term}%");
            });
        }

        if ($request->filled('type') && TypeArticle::tryFrom($request->string('type')->toString()) !== null) {
            $query->where('type', $request->string('type')->toString());
        }

        if ($request->filled('categorie_id')) {
            $query->where('categorie_id', $request->integer('categorie_id'));
        }

        if ($request->filled('gouvernorat')) {
            $query->parRegion($request->string('gouvernorat')->toString());
        } elseif ($request->filled('origine_region')) {
            $query->parRegion($request->string('origine_region')->toString());
        }

        if ($request->filled('agriculteur_id')) {
            $query->where('agriculteur_id', $request->integer('agriculteur_id'));
        }

        if ($request->boolean('in_stock')) {
            $query->enStock();
        }

        $articles = $query
            ->orderByDesc('date_publication')
            ->orderByDesc('id')
            ->paginate($request->integer('per_page', 15));

        return ArticleVendableResource::collection($articles)->response();
    }

    public function showArticle(ArticleVendable $article): JsonResponse
    {
        $article->load(['categorie', 'agriculteur.profilAgriculteur', 'produitsInclus']);

        if (! $article->est_actif || ! $article->agriculteur?->estVerifie()) {
            return response()->json(['message' => 'Article introuvable.'], 404);
        }

        return (new ArticleVendableResource($article))->response();
    }

    public function agriculteurs(Request $request): JsonResponse
    {
        $query = User::query()
            ->with('profilAgriculteur')
            ->where('role', UserRole::Agriculteur->value)
            ->where('actif', true)
            ->whereHas('profilAgriculteur', fn (Builder $q) => $q->where('badge_verifie', true));

        if ($request->filled('gouvernorat')) {
            $gouvernorat = $request->string('gouvernorat')->toString();
            $query->whereHas('profilAgriculteur', fn (Builder $q) => $q->where('gouvernorat', $gouvernorat));
        }

        if ($request->filled('q')) {
            $term = $request->string('q')->toString();
            $query->where(function (Builder $q) use ($term): void {
                $q->where('nom', 'like', "%{$term}%")
                    ->orWhere('prenom', 'like', "%{$term}%")
                    ->orWhereHas('profilAgriculteur', fn (Builder $pq) => $pq->where('nom_exploitation', 'like', "%{$term}%"));
            });
        }

        $agriculteurs = $query->orderBy('id')->paginate($request->integer('per_page', 15));

        return UserResource::collection($agriculteurs)->response();
    }

    public function showAgriculteur(User $agriculteur): JsonResponse
    {
        if (! $agriculteur->isAgriculteur() || ! $agriculteur->actif) {
            return response()->json(['message' => 'Agriculteur introuvable.'], 404);
        }

        $agriculteur->load('profilAgriculteur');

        $articles = $agriculteur->articlesVendables()
            ->with(['categorie', 'produitsInclus'])
            ->actif()
            ->orderByDesc('date_publication')
            ->get();

        return response()->json([
            'agriculteur' => new UserResource($agriculteur),
            'articles' => ArticleVendableResource::collection($articles),
        ]);
    }
}
