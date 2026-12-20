<?php

namespace App\Models;

use App\Enums\StatutVerification;
use App\Enums\UserRole;
use Database\Factories\UserFactory;
use Illuminate\Database\Eloquent\Attributes\Fillable;
use Illuminate\Database\Eloquent\Attributes\Hidden;
use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Relations\HasMany;
use Illuminate\Database\Eloquent\Relations\HasOne;
use Illuminate\Foundation\Auth\User as Authenticatable;
use Illuminate\Notifications\Notifiable;
use Illuminate\Support\Str;

#[Fillable([
    'name',
    'nom',
    'prenom',
    'email',
    'password',
    'telephone',
    'gouvernorat',
    'role',
    'actif',
    'motif_suspension',
    'date_suspension',
    'adresse_par_defaut',
    'date_inscription',
])]
#[Hidden(['password', 'remember_token'])]
class User extends Authenticatable
{
    /** @use HasFactory<UserFactory> */
    use HasFactory, Notifiable;

    /**
     * Get the attributes that should be cast.
     *
     * @return array<string, string>
     */
    protected function casts(): array
    {
        return [
            'email_verified_at' => 'datetime',
            'date_inscription' => 'datetime',
            'password' => 'hashed',
            'actif' => 'boolean',
            'date_suspension' => 'datetime',
            'role' => UserRole::class,
        ];
    }

    public function isClient(): bool
    {
        return $this->role === UserRole::Client;
    }

    public function isAgriculteur(): bool
    {
        return $this->role === UserRole::Agriculteur;
    }

    public function isAdministrateur(): bool
    {
        return $this->role === UserRole::Administrateur;
    }

    public function estVerifie(): bool
    {
        if (! $this->isAgriculteur()) {
            return false;
        }

        return $this->profilAgriculteur?->peutPublier() ?? false;
    }

    /**
     * Create a new API bearer token for the user and return the plain-text token.
     */
    public function createApiToken(string $name = 'api-token'): string
    {
        $plainTextToken = Str::random(64);

        $this->apiTokens()->create([
            'name' => $name,
            'token' => hash('sha256', $plainTextToken),
        ]);

        return $plainTextToken;
    }

    public function apiTokens(): HasMany
    {
        return $this->hasMany(ApiToken::class);
    }

    public function profilAgriculteur(): HasOne
    {
        return $this->hasOne(ProfilAgriculteur::class, 'agriculteur_id');
    }

    public function documentsVerification(): HasMany
    {
        return $this->hasMany(DocumentVerification::class, 'agriculteur_id');
    }

    public function documentsVerifiesParAdmin(): HasMany
    {
        return $this->hasMany(DocumentVerification::class, 'administrateur_id');
    }

    public function articlesVendables(): HasMany
    {
        return $this->hasMany(ArticleVendable::class, 'agriculteur_id');
    }

    public function panier(): HasOne
    {
        return $this->hasOne(Panier::class, 'client_id');
    }

    public function commandesClient(): HasMany
    {
        return $this->hasMany(Commande::class, 'client_id');
    }

    public function commandesRecues(): HasMany
    {
        return $this->hasMany(Commande::class, 'agriculteur_id');
    }

    public function diagnosticsPlantes(): HasMany
    {
        return $this->hasMany(DiagnosticPlante::class, 'agriculteur_id');
    }

    public function echangesChatbot(): HasMany
    {
        return $this->hasMany(EchangeChatbotClient::class, 'client_id');
    }

    public function hasVerifiedBadge(): bool
    {
        return $this->profilAgriculteur?->statut_verification === StatutVerification::Verifie
            && $this->profilAgriculteur->badge_verifie;
    }
}
