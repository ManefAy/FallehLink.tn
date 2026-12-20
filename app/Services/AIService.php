<?php

namespace App\Services;

use App\Enums\StatutCommande;
use App\Enums\StatutServiceIA;
use App\Enums\TypeArticle;
use App\Enums\TypeIntentionChatbot;
use App\Enums\UserRole;
use App\Models\ArticleVendable;
use App\Models\DiagnosticPlante;
use App\Models\EchangeChatbotClient;
use App\Models\LigneCommande;
use App\Models\Recolte;
use App\Models\User;
use Illuminate\Http\UploadedFile;
use Illuminate\Support\Facades\Http;
use Throwable;

class AIService
{
    public function demanderDiagnostic(
        User $agriculteur,
        UploadedFile $photo,
        string $nomCulture,
        ?string $messageAgriculteur = null
    ): DiagnosticPlante {
        $path = $photo->store('diagnostics', 'local');

        $baseUrl = config('fellahlink.ai_service.url');
        $connectTimeout = (int) config('fellahlink.ai_service.connect_timeout', 2);
        $timeout = (int) config('fellahlink.ai_service.timeout', 5);
        $threshold = (float) config('fellahlink.ai_service.confidence_threshold', 0.70);

        $maladie = null;
        $confiance = null;
        $recommandations = null;
        $statut = StatutServiceIA::Indisponible;

        try {
            $response = Http::connectTimeout($connectTimeout)
                ->timeout($timeout)
                ->attach('image', file_get_contents($photo->getRealPath()), $photo->getClientOriginalName())
                ->post("{$baseUrl}/api/v1/diagnostic-plante", [
                    'nom_culture' => $nomCulture,
                    'message_agriculteur' => $messageAgriculteur,
                ]);

            if ($response->successful()) {
                $data = $response->json();
                $maladie = $data['maladie_detectee'] ?? null;
                $confiance = isset($data['indice_confiance']) ? (float) $data['indice_confiance'] : null;
                $recommandations = $data['recommandations'] ?? null;
                $statut = ($confiance !== null && $confiance >= $threshold)
                    ? StatutServiceIA::Termine
                    : StatutServiceIA::Incertain;
            } else {
                $recommandations = $response->json('detail') ?: "Le service d'analyse IA n'a pas pu traiter cette photo.";
            }
        } catch (Throwable) {
            $recommandations = "Service d'analyse IA temporairement indisponible. Votre demande a été enregistrée.";
            $statut = StatutServiceIA::Indisponible;
        }

        return DiagnosticPlante::query()->create([
            'agriculteur_id' => $agriculteur->id,
            'chemin_photo_feuille' => $path,
            'nom_culture' => $nomCulture,
            'message_agriculteur' => $messageAgriculteur,
            'maladie_detectee' => $maladie,
            'indice_confiance' => $confiance,
            'recommandations' => $recommandations,
            'statut' => $statut,
            'date_analyse' => now(),
        ]);
    }

    public function interrogerAssistantAchat(User $client, string $question): EchangeChatbotClient
    {
        $baseUrl = config('fellahlink.ai_service.url');
        $connectTimeout = (int) config('fellahlink.ai_service.connect_timeout', 2);
        $timeout = (int) config('fellahlink.ai_service.timeout', 5);

        $intention = TypeIntentionChatbot::Autre;
        $reponseIA = null;
        $statut = StatutServiceIA::Indisponible;

        try {
            $response = Http::connectTimeout($connectTimeout)
                ->timeout($timeout)
                ->post("{$baseUrl}/api/v1/chatbot", [
                    'question' => $question,
                    'contexte' => $this->construireContexteCatalogue(),
                ]);

            if ($response->successful()) {
                $data = $response->json();
                $intention = TypeIntentionChatbot::tryFrom((string) ($data['intention_detectee'] ?? 'AUTRE'))
                    ?? TypeIntentionChatbot::Autre;
                $reponseIA = $data['reponse_ia'] ?? '';
                $statut = StatutServiceIA::Termine;
            }
            if (! $response->successful()) {
                $intention = $this->detectLocalIntention($question);
                $reponseIA = $this->buildFallbackResponse($intention);
            }
        } catch (Throwable) {
            $intention = $this->detectLocalIntention($question);
            $reponseIA = $this->buildFallbackResponse($intention);
            $statut = StatutServiceIA::Indisponible;
        }

        return EchangeChatbotClient::query()->create([
            'client_id' => $client->id,
            'question_client' => $question,
            'intention_detectee' => $intention,
            'reponse_ia' => $reponseIA,
            'statut' => $statut,
            'date_echange' => now(),
        ]);
    }

    /**
     * Forecast the farmer's demand for the coming days and raise stock / unsold alerts.
     *
     * @return array{statut: string, source: string, horizon_jours: int, methode: string, produits: array<int, array<string, mixed>>, nombre_alertes: int}
     */
    public function previsionDemande(User $agriculteur, int $horizonJours = 7, int $historiqueJours = 56): array
    {
        $articles = ArticleVendable::query()
            ->where('agriculteur_id', $agriculteur->id)
            ->where('type', TypeArticle::Produit->value)
            ->orderBy('nom')
            ->get(['id', 'nom', 'unite', 'stock_disponible']);

        $depuis = now()->subDays($historiqueJours)->startOfDay();

        $ventes = LigneCommande::query()
            ->join('commandes', 'commandes.id', '=', 'ligne_commandes.commande_id')
            ->whereIn('ligne_commandes.article_vendable_id', $articles->pluck('id'))
            ->where('commandes.statut', '!=', StatutCommande::Annulee->value)
            ->where('commandes.date_commande', '>=', $depuis)
            ->get(['ligne_commandes.article_vendable_id', 'ligne_commandes.quantite', 'commandes.date_commande'])
            ->groupBy('article_vendable_id');

        $recoltes = Recolte::query()
            ->whereIn('produit_id', $articles->pluck('id'))
            ->where('quantite_restante', '>', 0)
            ->whereNotNull('date_peremption')
            ->get(['id', 'produit_id', 'date_peremption', 'quantite_restante'])
            ->groupBy('produit_id');

        $produits = $articles->map(fn (ArticleVendable $article): array => [
            'id' => $article->id,
            'nom' => $article->nom,
            'unite' => $article->unite,
            'stock_disponible' => (float) $article->stock_disponible,
            'ventes' => ($ventes->get($article->id) ?? collect())
                ->groupBy(fn ($ligne): string => substr((string) $ligne->date_commande, 0, 10))
                ->map(fn ($lignes, string $jour): array => [
                    'date' => $jour,
                    'quantite' => round((float) $lignes->sum('quantite'), 3),
                ])
                ->values()
                ->all(),
            'recoltes' => ($recoltes->get($article->id) ?? collect())
                ->map(fn (Recolte $recolte): array => [
                    'id' => $recolte->id,
                    'date_peremption' => $recolte->date_peremption?->toDateString(),
                    'quantite_restante' => (float) $recolte->quantite_restante,
                ])
                ->values()
                ->all(),
        ])->values()->all();

        if ($produits === []) {
            return [
                'statut' => StatutServiceIA::Termine->value,
                'source' => 'aucun_produit',
                'horizon_jours' => $horizonJours,
                'methode' => 'aucune',
                'produits' => [],
                'nombre_alertes' => 0,
            ];
        }

        try {
            $response = Http::connectTimeout((int) config('fellahlink.ai_service.connect_timeout', 2))
                ->timeout((int) config('fellahlink.ai_service.timeout', 5))
                ->post(config('fellahlink.ai_service.url').'/api/v1/prevision-demande', [
                    'horizon_jours' => $horizonJours,
                    'historique_jours' => $historiqueJours,
                    'date_reference' => now()->toDateString(),
                    'produits' => $produits,
                ]);

            if ($response->successful()) {
                $data = $response->json();

                return [
                    'statut' => StatutServiceIA::Termine->value,
                    'source' => 'service_ia',
                    'horizon_jours' => (int) ($data['horizon_jours'] ?? $horizonJours),
                    'methode' => (string) ($data['methode'] ?? 'inconnue'),
                    'produits' => $data['produits'] ?? [],
                    'nombre_alertes' => (int) ($data['nombre_alertes'] ?? 0),
                ];
            }
        } catch (Throwable) {
            // Le service IA est hors ligne : on bascule sur l'estimation locale ci-dessous.
        }

        return $this->previsionLocale($produits, $horizonJours, $historiqueJours);
    }

    /**
     * Simple moving-average forecast used when the FastAPI service is unreachable.
     *
     * @param  array<int, array<string, mixed>>  $produits
     * @return array{statut: string, source: string, horizon_jours: int, methode: string, produits: array<int, array<string, mixed>>, nombre_alertes: int}
     */
    private function previsionLocale(array $produits, int $horizonJours, int $historiqueJours): array
    {
        $resultats = array_map(function (array $produit) use ($horizonJours, $historiqueJours): array {
            $totalVendu = array_sum(array_column($produit['ventes'], 'quantite'));
            $moyenneJournaliere = $totalVendu / max(1, $historiqueJours);
            $demandePrevue = round($moyenneJournaliere * $horizonJours, 2);
            $stock = (float) $produit['stock_disponible'];
            $alertes = [];

            if ($stock <= 0) {
                $alertes[] = ['type' => 'RUPTURE', 'niveau' => 'critique', 'message' => 'Produit en rupture de stock.'];
            } elseif ($demandePrevue > 0 && $stock < $demandePrevue) {
                $alertes[] = ['type' => 'STOCK_FAIBLE', 'niveau' => 'attention', 'message' => "Stock insuffisant pour les {$horizonJours} prochains jours."];
            }

            foreach ($produit['recoltes'] as $lot) {
                if ($lot['date_peremption'] !== null && $lot['date_peremption'] < now()->toDateString()) {
                    $alertes[] = [
                        'type' => 'INVENDU',
                        'niveau' => 'critique',
                        'message' => "Lot périmé le {$lot['date_peremption']} avec {$lot['quantite_restante']} {$produit['unite']} non vendus.",
                        'recolte_id' => $lot['id'],
                    ];
                }
            }

            return [
                'produit_id' => $produit['id'],
                'nom' => $produit['nom'],
                'unite' => $produit['unite'],
                'stock_disponible' => $stock,
                'demande_prevue' => $demandePrevue,
                'prevision_journaliere' => [],
                'jours_couverture' => $moyenneJournaliere > 0 ? round($stock / $moyenneJournaliere, 1) : null,
                'ventes_historique' => round($totalVendu, 2),
                'indice_confiance' => 0.3,
                'alertes' => $alertes,
            ];
        }, $produits);

        return [
            'statut' => StatutServiceIA::Indisponible->value,
            'source' => 'estimation_locale',
            'horizon_jours' => $horizonJours,
            'methode' => 'moyenne-mobile-locale',
            'produits' => $resultats,
            'nombre_alertes' => array_sum(array_map(fn (array $r): int => count($r['alertes']), $resultats)),
        ];
    }

    /**
     * Catalogue snapshot sent to the shopping assistant so it can answer with real data.
     *
     * @return array{produits: array<int, array<string, mixed>>, paniers: array<int, array<string, mixed>>, agriculteurs: array<int, array<string, mixed>>, meilleures_ventes: array<int, array<string, mixed>>}
     */
    private function construireContexteCatalogue(): array
    {
        $articles = ArticleVendable::query()
            ->actif()
            ->enStock()
            ->whereHas('agriculteur', fn ($q) => $q->where('actif', true))
            ->whereHas('agriculteur.profilAgriculteur', fn ($q) => $q->where('badge_verifie', true))
            ->with('agriculteur.profilAgriculteur')
            ->limit(60)
            ->get();

        $resumer = fn (ArticleVendable $article): array => [
            'id' => $article->id,
            'nom' => $article->nom,
            'prix' => (float) $article->prix_unitaire,
            'unite' => $article->unite,
            'stock' => (float) $article->stock_disponible,
            'region' => $article->origine_region ?: $article->agriculteur?->profilAgriculteur?->gouvernorat,
            'agriculteur' => $article->agriculteur?->profilAgriculteur?->nom_exploitation ?? $article->agriculteur?->name,
        ];

        $meilleuresIds = LigneCommande::query()
            ->join('commandes', 'commandes.id', '=', 'ligne_commandes.commande_id')
            ->where('commandes.statut', '!=', StatutCommande::Annulee->value)
            ->whereIn('ligne_commandes.article_vendable_id', $articles->pluck('id'))
            ->selectRaw('ligne_commandes.article_vendable_id, SUM(ligne_commandes.quantite) as total')
            ->groupBy('ligne_commandes.article_vendable_id')
            ->orderByDesc('total')
            ->limit(5)
            ->pluck('article_vendable_id');

        $agriculteurs = User::query()
            ->where('role', UserRole::Agriculteur->value)
            ->where('actif', true)
            ->whereHas('profilAgriculteur', fn ($q) => $q->where('badge_verifie', true))
            ->with('profilAgriculteur')
            ->limit(30)
            ->get();

        return [
            'produits' => $articles->filter(fn (ArticleVendable $a): bool => $a->isProduit())->map($resumer)->values()->all(),
            'paniers' => $articles->filter(fn (ArticleVendable $a): bool => $a->isPanierSaisonnier())->map($resumer)->values()->all(),
            'agriculteurs' => $agriculteurs->map(fn (User $u): array => [
                'nom' => trim($u->prenom.' '.$u->nom) ?: $u->name,
                'exploitation' => $u->profilAgriculteur?->nom_exploitation,
                'gouvernorat' => $u->profilAgriculteur?->gouvernorat,
            ])->values()->all(),
            'meilleures_ventes' => $meilleuresIds
                ->map(fn ($id) => $articles->firstWhere('id', $id))
                ->filter()
                ->map($resumer)
                ->values()
                ->all(),
        ];
    }

    private function detectLocalIntention(string $question): TypeIntentionChatbot
    {
        $lower = mb_strtolower($question);

        if (str_contains($lower, 'panier') || str_contains($lower, 'saisonnier')) {
            return TypeIntentionChatbot::PaniersSaisonniers;
        }
        if (str_contains($lower, 'agriculteur') || str_contains($lower, 'vérifi') || str_contains($lower, 'verifi')) {
            return TypeIntentionChatbot::AgriculteursVerifies;
        }
        if (str_contains($lower, 'meilleur') || str_contains($lower, 'populaire')) {
            return TypeIntentionChatbot::MeilleuresVentes;
        }
        if (str_contains($lower, 'produit') || str_contains($lower, 'prix') || str_contains($lower, 'disponible')) {
            return TypeIntentionChatbot::ProduitsDisponibles;
        }

        return TypeIntentionChatbot::Autre;
    }

    private function buildFallbackResponse(TypeIntentionChatbot $intention): string
    {
        $activeCount = ArticleVendable::query()->actif()->enStock()->count();

        return match ($intention) {
            TypeIntentionChatbot::PaniersSaisonniers => "Le service IA est actuellement hors ligne. Consultez nos paniers saisonniers directement dans le catalogue (total d'articles disponibles : {$activeCount}).",
            TypeIntentionChatbot::AgriculteursVerifies => 'Le service IA est actuellement hors ligne. Vous pouvez filtrer les producteurs vérifiés via la liste des agriculteurs.',
            TypeIntentionChatbot::ProduitsDisponibles => "Le service IA est actuellement hors ligne. Nous avons actuellement {$activeCount} articles en stock dans le catalogue.",
            default => "L'assistant IA FastAPI est temporairement indisponible. Vous pouvez parcourir le catalogue et filtrer par région.",
        };
    }
}
