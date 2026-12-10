<?php

namespace App\Http\Controllers\Api\V1\Agriculteur;

use App\Enums\StatutCommande;
use App\Http\Controllers\Controller;
use App\Http\Resources\ArticleVendableResource;
use App\Http\Resources\CommandeResource;
use App\Models\Commande;
use App\Models\Recolte;
use App\Services\CommandeService;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Gate;
use Illuminate\Validation\Rule;

class CommandeController extends Controller
{
    public function __construct(private readonly CommandeService $commandeService) {}

    public function index(Request $request): JsonResponse
    {
        $commandes = $request->user()
            ->commandesRecues()
            ->with([
                'client',
                'zoneLivraison',
                'lignes.articleVendable',
                'paiement',
                'livraison.zoneLivraison',
            ])
            ->when($request->filled('statut'), fn ($q) => $q->where('statut', $request->string('statut')->toString()))
            ->orderByDesc('date_commande')
            ->orderByDesc('id')
            ->paginate($request->integer('per_page', 15));

        return CommandeResource::collection($commandes)->response();
    }

    public function updateStatut(Request $request, Commande $commande): JsonResponse
    {
        Gate::authorize('updateStatus', $commande);

        $validated = $request->validate([
            'statut' => ['required', Rule::enum(StatutCommande::class)],
        ]);

        $commande = $this->commandeService->changerStatutCommande(
            $commande,
            StatutCommande::from($validated['statut'])
        );

        return response()->json([
            'message' => 'Statut de commande mis à jour.',
            'commande' => new CommandeResource($commande),
        ]);
    }

    public function dashboard(Request $request): JsonResponse
    {
        $agriculteur = $request->user();

        $commandesValides = Commande::query()
            ->where('agriculteur_id', $agriculteur->id)
            ->where('statut', '!=', StatutCommande::Annulee->value);

        $chiffreAffairesBrut = round((float) (clone $commandesValides)->sum('sous_total_produits'), 2);
        $totalCommissions = round((float) (clone $commandesValides)->sum('montant_commission'), 2);
        $revenuNet = round((float) (clone $commandesValides)->sum('montant_net_agriculteur'), 2);
        $nombreCommandes = (clone $commandesValides)->count();

        $quantiteInvendueTotale = round((float) Recolte::query()
            ->whereHas('produit', fn ($q) => $q->where('agriculteur_id', $agriculteur->id))
            ->sum('quantite_invendue'), 2);

        $articlesStockFaible = $agriculteur->articlesVendables()
            ->actif()
            ->where('stock_disponible', '<=', 5)
            ->orderBy('stock_disponible')
            ->get();

        $commandesParZone = Commande::query()
            ->with('zoneLivraison:id,nom_zone,gouvernorat')
            ->where('agriculteur_id', $agriculteur->id)
            ->where('statut', '!=', StatutCommande::Annulee->value)
            ->get()
            ->groupBy(fn (Commande $c): string => $c->zoneLivraison?->nom_zone ?? 'Retrait sur place')
            ->map(fn ($group, string $zone): array => [
                'zone' => $zone,
                'nombre_commandes' => $group->count(),
                'montant_total' => round((float) $group->sum('sous_total_produits'), 2),
            ])
            ->values();

        return response()->json([
            'indicateurs' => [
                'nombre_commandes' => $nombreCommandes,
                'chiffre_affaires_brut' => $chiffreAffairesBrut,
                'total_commissions' => $totalCommissions,
                'revenu_net_agriculteur' => $revenuNet,
                'quantite_invendue_totale' => $quantiteInvendueTotale,
            ],
            'articles_stock_faible' => ArticleVendableResource::collection($articlesStockFaible),
            'commandes_par_zone' => $commandesParZone,
        ]);
    }
}
