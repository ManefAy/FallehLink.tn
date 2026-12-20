<?php

namespace App\Http\Controllers\Api\V1;

use App\Enums\StatutVerification;
use App\Enums\UserRole;
use App\Http\Controllers\Controller;
use App\Http\Requests\Api\V1\LoginRequest;
use App\Http\Requests\Api\V1\RegisterRequest;
use App\Http\Resources\UserResource;
use App\Models\ApiToken;
use App\Models\ProfilAgriculteur;
use App\Models\User;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Auth;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Hash;
use Illuminate\Support\Facades\Password;

class AuthController extends Controller
{
    public function register(RegisterRequest $request): JsonResponse
    {
        $validated = $request->validated();
        $role = UserRole::from($validated['role']);

        $user = DB::transaction(function () use ($validated, $role): User {
            $user = User::query()->create([
                'name' => trim("{$validated['prenom']} {$validated['nom']}"),
                'nom' => $validated['nom'],
                'prenom' => $validated['prenom'],
                'email' => $validated['email'],
                'password' => $validated['password'],
                'telephone' => $validated['telephone'] ?? null,
                'gouvernorat' => $validated['gouvernorat'],
                'role' => $role,
                'actif' => true,
                'adresse_par_defaut' => $validated['adresse_par_defaut'] ?? null,
                'date_inscription' => now(),
            ]);

            if ($role === UserRole::Agriculteur) {
                ProfilAgriculteur::query()->create([
                    'agriculteur_id' => $user->id,
                    'nom_exploitation' => $validated['nom_exploitation'],
                    'gouvernorat' => $validated['gouvernorat'],
                    'delegation' => $validated['delegation'],
                    'adresse_exploitation' => $validated['adresse_exploitation'],
                    'description' => $validated['description'] ?? null,
                    'statut_verification' => StatutVerification::EnAttente,
                    'badge_verifie' => false,
                ]);
            }

            return $user;
        });

        $token = $user->createApiToken('auth');
        $user->load('profilAgriculteur');

        return response()->json([
            'message' => 'Inscription réussie.',
            'token' => $token,
            'token_type' => 'Bearer',
            'user' => new UserResource($user),
        ], 201);
    }

    public function login(LoginRequest $request): JsonResponse
    {
        $validated = $request->validated();

        $user = User::query()
            ->with('profilAgriculteur')
            ->where('email', $validated['email'])
            ->first();

        if (! $user || ! Hash::check($validated['password'], $user->password)) {
            return response()->json([
                'message' => 'Identifiants invalides.',
            ], 401);
        }

        if (! $user->actif) {
            return response()->json([
                'message' => $user->motif_suspension
                    ? "Ce compte est suspendu : {$user->motif_suspension}"
                    : 'Ce compte est désactivé.',
            ], 403);
        }

        $token = $user->createApiToken('auth');

        return response()->json([
            'message' => 'Connexion réussie.',
            'token' => $token,
            'token_type' => 'Bearer',
            'user' => new UserResource($user),
        ]);
    }

    public function logout(Request $request): JsonResponse
    {
        $plainTextToken = $request->bearerToken();

        if ($plainTextToken) {
            $request->user()
                ->apiTokens()
                ->where('token', hash('sha256', $plainTextToken))
                ->delete();
        } else {
            /** @var ApiToken|null $tokenRecord */
            $tokenRecord = $request->attributes->get('current_api_token');
            $tokenRecord?->delete();
        }

        Auth::forgetGuards();

        return response()->json([
            'message' => 'Déconnexion réussie.',
        ]);
    }

    public function me(Request $request): JsonResponse
    {
        $user = $request->user()->load('profilAgriculteur');

        return response()->json([
            'user' => new UserResource($user),
        ]);
    }

    public function updateProfile(Request $request): JsonResponse
    {
        $validated = $request->validate([
            'nom' => ['sometimes', 'string', 'max:100'],
            'prenom' => ['sometimes', 'string', 'max:100'],
            'telephone' => ['sometimes', 'nullable', 'string', 'max:30'],
            'gouvernorat' => ['sometimes', 'string', 'max:100'],
            'adresse_par_defaut' => ['sometimes', 'nullable', 'string', 'max:255'],
        ]);

        $user = $request->user();
        $user->fill($validated);
        $user->name = trim("{$user->prenom} {$user->nom}");
        $user->save();

        return response()->json([
            'message' => 'Profil mis à jour.',
            'user' => new UserResource($user->load('profilAgriculteur')),
        ]);
    }

    /**
     * Send a password reset link (the mail goes to the log mailer in development).
     */
    public function motDePasseOublie(Request $request): JsonResponse
    {
        $validated = $request->validate([
            'email' => ['required', 'email'],
        ]);

        Password::sendResetLink(['email' => $validated['email']]);

        return response()->json([
            'message' => 'Si un compte existe pour cette adresse, un lien de réinitialisation vient d\'être envoyé.',
        ]);
    }

    public function reinitialiserMotDePasse(Request $request): JsonResponse
    {
        $validated = $request->validate([
            'token' => ['required', 'string'],
            'email' => ['required', 'email'],
            'password' => ['required', 'string', 'min:8', 'confirmed'],
        ]);

        $statut = Password::reset(
            $validated,
            function (User $user, string $password): void {
                $user->forceFill(['password' => $password])->save();
                $user->apiTokens()->delete();
            }
        );

        if ($statut !== Password::PasswordReset) {
            return response()->json([
                'message' => 'Lien de réinitialisation invalide ou expiré.',
            ], 422);
        }

        return response()->json([
            'message' => 'Mot de passe réinitialisé. Vous pouvez vous connecter.',
        ]);
    }
}
