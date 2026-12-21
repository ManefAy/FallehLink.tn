<?php

namespace App\Http\Controllers\Api\V1;

use App\Http\Controllers\Controller;
use App\Http\Resources\DiagnosticPlanteResource;
use App\Http\Resources\EchangeChatbotClientResource;
use App\Services\AIService;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;

class AIController extends Controller
{
    public function __construct(private readonly AIService $aiService) {}

    public function historiqueDiagnostics(Request $request): JsonResponse
    {
        $diagnostics = $request->user()
            ->diagnosticsPlantes()
            ->orderByDesc('date_analyse')
            ->orderByDesc('id')
            ->paginate($request->integer('per_page', 15));

        return DiagnosticPlanteResource::collection($diagnostics)->response();
    }

    public function demanderDiagnostic(Request $request): JsonResponse
    {
        $validated = $request->validate([
            'photo' => ['required', 'image', 'mimes:jpg,jpeg,png,webp', 'max:5120'],
            'nom_culture' => ['required', 'string', 'max:120'],
            'message_agriculteur' => ['nullable', 'string', 'max:1000'],
        ]);

        $diagnostic = $this->aiService->demanderDiagnostic(
            $request->user(),
            $request->file('photo'),
            $validated['nom_culture'],
            $validated['message_agriculteur'] ?? null
        );

        return response()->json([
            'message' => 'Analyse enregistrée.',
            'diagnostic' => new DiagnosticPlanteResource($diagnostic),
        ], 201);
    }

    public function historiqueChatbot(Request $request): JsonResponse
    {
        $echanges = $request->user()
            ->echangesChatbot()
            ->orderByDesc('date_echange')
            ->orderByDesc('id')
            ->paginate($request->integer('per_page', 15));

        return EchangeChatbotClientResource::collection($echanges)->response();
    }

    public function interrogerChatbot(Request $request): JsonResponse
    {
        $validated = $request->validate([
            'question' => ['required', 'string', 'max:1000'],
        ]);

        $echange = $this->aiService->interrogerAssistantAchat(
            $request->user(),
            $validated['question']
        );

        return response()->json([
            'message' => 'Réponse enregistrée.',
            'echange' => new EchangeChatbotClientResource($echange),
        ], 201);
    }

    public function previsionsDemande(Request $request): JsonResponse
    {
        $validated = $request->validate([
            'horizon' => ['sometimes', 'integer', 'min:1', 'max:30'],
        ]);

        return response()->json(
            $this->aiService->previsionDemande($request->user(), (int) ($validated['horizon'] ?? 7))
        );
    }
}
