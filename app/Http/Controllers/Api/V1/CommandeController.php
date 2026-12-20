<?php

namespace App\Http\Controllers\Api\V1;

use App\Enums\ModeRecuperation;
use App\Http\Controllers\Controller;
use App\Http\Requests\Api\V1\StoreCommandeRequest;
use App\Http\Resources\CommandeResource;
use App\Http\Resources\PaiementResource;
use App\Models\Commande;
use App\Services\CommandeService;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Gate;

class CommandeController extends Controller
{
    public function __construct(private readonly CommandeService $commandeService) {}

    public function index(Request $request): JsonResponse
    {
        $user = $request->user();

        $query = Commande::query()->with([
            'client',
            'agriculteur.profilAgriculteur',
            'zoneLivraison',
            'lignes.articleVendable',
            'paiement',
            'livraison.zoneLivraison',
        ]);

        if ($user->isClient()) {
            $query->where('client_id', $user->id);
        } elseif ($user->isAgriculteur()) {
            $query->where('agriculteur_id', $user->id);
        }

        if ($request->filled('statut')) {
            $query->where('statut', $request->string('statut')->toString());
        }

        $commandes = $query
            ->orderByDesc('date_commande')
            ->orderByDesc('id')
            ->paginate($request->integer('per_page', 15));

        return CommandeResource::collection($commandes)->response();
    }

    public function store(StoreCommandeRequest $request): JsonResponse
    {
        $validated = $request->validated();

        $commande = $this->commandeService->passerCommandeDepuisPanier($request->user(), [
            'mode_recuperation' => ModeRecuperation::from($validated['mode_recuperation']),
            'zone_livraison_id' => $validated['zone_livraison_id'] ?? null,
            'adresse_livraison' => $validated['adresse_livraison'] ?? null,
            'methode_paiement' => $validated['methode_paiement'] ?? 'PAIEMENT_SIMULE',
        ]);

        return response()->json([
            'message' => 'Commande créée avec succès.',
            'commande' => new CommandeResource($commande),
        ], 201);
    }

    public function show(Commande $commande): JsonResponse
    {
        Gate::authorize('view', $commande);

        $commande->load([
            'client',
            'agriculteur.profilAgriculteur',
            'zoneLivraison',
            'lignes.articleVendable',
            'paiement',
            'livraison.zoneLivraison',
        ]);

        return (new CommandeResource($commande))->response();
    }

    public function simulerPaiement(Request $request, Commande $commande): JsonResponse
    {
        Gate::authorize('simulatePayment', $commande);

        $validated = $request->validate([
            'reussite' => ['sometimes', 'boolean'],
        ]);

        $paiement = $this->commandeService->simulerPaiement(
            $commande,
            (bool) ($validated['reussite'] ?? true)
        );

        return response()->json([
            'message' => 'Simulation de paiement effectuée.',
            'paiement' => new PaiementResource($paiement),
        ]);
    }

    public function annuler(Commande $commande): JsonResponse
    {
        Gate::authorize('cancel', $commande);

        $commande = $this->commandeService->annulerParClient($commande);

        return response()->json([
            'message' => 'Commande annulée. Le stock a été restitué.',
            'commande' => new CommandeResource($commande),
        ]);
    }
}
