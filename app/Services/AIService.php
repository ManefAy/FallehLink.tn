<?php

namespace App\Services;

use App\Enums\StatutServiceIA;
use App\Enums\TypeIntentionChatbot;
use App\Models\ArticleVendable;
use App\Models\DiagnosticPlante;
use App\Models\EchangeChatbotClient;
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
                ]);

            if ($response->successful()) {
                $data = $response->json();
                $intention = TypeIntentionChatbot::tryFrom((string) ($data['intention_detectee'] ?? 'AUTRE'))
                    ?? TypeIntentionChatbot::Autre;
                $reponseIA = $data['reponse_ia'] ?? '';
                $statut = StatutServiceIA::Termine;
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
