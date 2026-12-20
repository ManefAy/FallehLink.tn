<?php

use App\Enums\UserRole;
use App\Http\Controllers\Api\V1\Admin\ModerationController;
use App\Http\Controllers\Api\V1\Admin\UtilisateurController;
use App\Http\Controllers\Api\V1\Admin\VerificationController;
use App\Http\Controllers\Api\V1\Agriculteur\ArticleController as AgriculteurArticleController;
use App\Http\Controllers\Api\V1\Agriculteur\CommandeController as AgriculteurCommandeController;
use App\Http\Controllers\Api\V1\Agriculteur\DocumentVerificationController;
use App\Http\Controllers\Api\V1\Agriculteur\ProfilController as AgriculteurProfilController;
use App\Http\Controllers\Api\V1\Agriculteur\RecolteController;
use App\Http\Controllers\Api\V1\AIController;
use App\Http\Controllers\Api\V1\AuthController;
use App\Http\Controllers\Api\V1\CatalogueController;
use App\Http\Controllers\Api\V1\CommandeController;
use App\Http\Controllers\Api\V1\PanierController;
use Illuminate\Http\JsonResponse;
use Illuminate\Support\Facades\Route;

Route::prefix('v1')->group(function (): void {
    Route::get('/health', fn (): JsonResponse => response()->json([
        'status' => 'ok',
        'service' => 'fellahlink-api',
        'version' => 'v1',
    ]))->name('api.v1.health');

    // Authentification
    Route::prefix('auth')->group(function (): void {
        Route::post('/register', [AuthController::class, 'register'])->name('api.v1.auth.register');
        Route::post('/mot-de-passe/oublie', [AuthController::class, 'motDePasseOublie'])
            ->middleware('throttle:6,1')
            ->name('api.v1.auth.password.forgot');
        Route::post('/mot-de-passe/reinitialiser', [AuthController::class, 'reinitialiserMotDePasse'])
            ->middleware('throttle:6,1')
            ->name('api.v1.auth.password.reset');
        Route::post('/login', [AuthController::class, 'login'])
            ->middleware('throttle:login')
            ->name('api.v1.auth.login');

        Route::middleware('auth:api')->group(function (): void {
            Route::post('/logout', [AuthController::class, 'logout'])->name('api.v1.auth.logout');
            Route::get('/me', [AuthController::class, 'me'])->name('api.v1.auth.me');
            Route::put('/profile', [AuthController::class, 'updateProfile'])->name('api.v1.auth.profile');
        });
    });

    // Catalogue public
    Route::get('/categories', [CatalogueController::class, 'categories'])->name('api.v1.categories.index');
    Route::get('/zones-livraison', [CatalogueController::class, 'zonesLivraison'])->name('api.v1.zones.index');
    Route::get('/articles', [CatalogueController::class, 'articles'])->name('api.v1.articles.index');
    Route::get('/articles/{article}', [CatalogueController::class, 'showArticle'])->name('api.v1.articles.show');
    Route::get('/agriculteurs', [CatalogueController::class, 'agriculteurs'])->name('api.v1.agriculteurs.index');
    Route::get('/agriculteurs/{agriculteur}', [CatalogueController::class, 'showAgriculteur'])->name('api.v1.agriculteurs.show');

    // Routes authentifiées
    Route::middleware('auth:api')->group(function (): void {
        // Commandes partagées (client / agriculteur / admin avec policy)
        Route::get('/commandes', [CommandeController::class, 'index'])->name('api.v1.commandes.index');
        Route::get('/commandes/{commande}', [CommandeController::class, 'show'])->name('api.v1.commandes.show');

        // Espace Client
        Route::middleware('role:'.UserRole::Client->value)->group(function (): void {
            Route::get('/panier', [PanierController::class, 'show'])->name('api.v1.panier.show');
            Route::post('/panier/articles', [PanierController::class, 'ajouterArticle'])->name('api.v1.panier.articles.store');
            Route::patch('/panier/articles/{lignePanier}', [PanierController::class, 'mettreAJourQuantite'])->name('api.v1.panier.articles.update');
            Route::delete('/panier/articles/{lignePanier}', [PanierController::class, 'retirerArticle'])->name('api.v1.panier.articles.destroy');
            Route::delete('/panier', [PanierController::class, 'vider'])->name('api.v1.panier.vider');

            Route::post('/commandes', [CommandeController::class, 'store'])->name('api.v1.commandes.store');
            Route::post('/commandes/{commande}/paiement/simuler', [CommandeController::class, 'simulerPaiement'])
                ->name('api.v1.commandes.paiement.simuler');
            Route::post('/commandes/{commande}/annuler', [CommandeController::class, 'annuler'])
                ->name('api.v1.commandes.annuler');

            Route::get('/ai/chatbot', [AIController::class, 'historiqueChatbot'])->name('api.v1.ai.chatbot.index');
            Route::post('/ai/chatbot', [AIController::class, 'interrogerChatbot'])->name('api.v1.ai.chatbot.store');
        });

        // Espace Agriculteur
        Route::prefix('agriculteur')
            ->middleware('role:'.UserRole::Agriculteur->value)
            ->group(function (): void {
                Route::get('/profil', [AgriculteurProfilController::class, 'show'])->name('api.v1.agriculteur.profil.show');
                Route::put('/profil', [AgriculteurProfilController::class, 'update'])->name('api.v1.agriculteur.profil.update');

                Route::get('/documents', [DocumentVerificationController::class, 'index'])->name('api.v1.agriculteur.documents.index');
                Route::post('/documents', [DocumentVerificationController::class, 'store'])->name('api.v1.agriculteur.documents.store');

                Route::apiResource('recoltes', RecolteController::class)->names('api.v1.agriculteur.recoltes');
                Route::post('/recoltes/{recolte}/invendu', [RecolteController::class, 'declarerInvendu'])
                    ->name('api.v1.agriculteur.recoltes.invendu');

                Route::apiResource('articles', AgriculteurArticleController::class)->names('api.v1.agriculteur.articles');

                Route::get('/commandes', [AgriculteurCommandeController::class, 'index'])->name('api.v1.agriculteur.commandes.index');
                Route::patch('/commandes/{commande}/statut', [AgriculteurCommandeController::class, 'updateStatut'])
                    ->name('api.v1.agriculteur.commandes.statut');
                Route::get('/dashboard', [AgriculteurCommandeController::class, 'dashboard'])->name('api.v1.agriculteur.dashboard');

                Route::get('/ai/diagnostic-plante', [AIController::class, 'historiqueDiagnostics'])
                    ->name('api.v1.agriculteur.ai.diagnostic.index');
                Route::post('/ai/diagnostic-plante', [AIController::class, 'demanderDiagnostic'])
                    ->name('api.v1.agriculteur.ai.diagnostic.store');
                Route::get('/ai/previsions', [AIController::class, 'previsionsDemande'])
                    ->name('api.v1.agriculteur.ai.previsions');
            });

        // Espace Administrateur
        Route::prefix('admin')
            ->middleware('role:'.UserRole::Administrateur->value)
            ->group(function (): void {
                Route::get('/verifications', [VerificationController::class, 'index'])->name('api.v1.admin.verifications.index');
                Route::patch('/verifications/{document}', [VerificationController::class, 'decide'])->name('api.v1.admin.verifications.decide');
                Route::get('/verifications/{document}/fichier', [VerificationController::class, 'downloadFile'])
                    ->name('api.v1.admin.verifications.fichier');

                Route::patch('/articles/{article}/moderation', [ModerationController::class, 'toggleArticle'])
                    ->name('api.v1.admin.articles.moderate');

                Route::post('/categories', [ModerationController::class, 'storeCategory'])->name('api.v1.admin.categories.store');
                Route::put('/categories/{categorie}', [ModerationController::class, 'updateCategory'])->name('api.v1.admin.categories.update');
                Route::delete('/categories/{categorie}', [ModerationController::class, 'destroyCategory'])->name('api.v1.admin.categories.destroy');

                Route::get('/zones-livraison', [ModerationController::class, 'indexZones'])->name('api.v1.admin.zones.index');
                Route::post('/zones-livraison', [ModerationController::class, 'storeZone'])->name('api.v1.admin.zones.store');
                Route::put('/zones-livraison/{zone}', [ModerationController::class, 'updateZone'])->name('api.v1.admin.zones.update');
                Route::delete('/zones-livraison/{zone}', [ModerationController::class, 'destroyZone'])->name('api.v1.admin.zones.destroy');

                Route::get('/utilisateurs', [UtilisateurController::class, 'index'])->name('api.v1.admin.utilisateurs.index');
                Route::patch('/utilisateurs/{utilisateur}/suspension', [UtilisateurController::class, 'suspension'])
                    ->name('api.v1.admin.utilisateurs.suspension');

                Route::get('/dashboard', [ModerationController::class, 'dashboard'])->name('api.v1.admin.dashboard');
            });
    });
});
