<?php

namespace App\Models;

use App\Enums\TypeArticle;
use Illuminate\Database\Eloquent\Attributes\Fillable;
use Illuminate\Database\Eloquent\Attributes\Scope;
use Illuminate\Database\Eloquent\Builder;
use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;
use Illuminate\Database\Eloquent\Relations\BelongsToMany;
use Illuminate\Database\Eloquent\Relations\HasMany;

#[Fillable([
    'agriculteur_id',
    'categorie_id',
    'type',
    'nom',
    'description',
    'prix_unitaire',
    'unite',
    'stock_disponible',
    'image_url',
    'est_actif',
    'masque_par_admin',
    'motif_moderation',
    'date_publication',
    'origine_region',
    'est_perissable',
    'saison',
    'date_debut_disponibilite',
    'date_fin_disponibilite',
])]
class ArticleVendable extends Model
{
    use HasFactory;

    protected $table = 'articles_vendables';

    /**
     * @return array<string, string>
     */
    protected function casts(): array
    {
        return [
            'type' => TypeArticle::class,
            'prix_unitaire' => 'decimal:3',
            'stock_disponible' => 'decimal:2',
            'est_actif' => 'boolean',
            'masque_par_admin' => 'boolean',
            'est_perissable' => 'boolean',
            'date_publication' => 'datetime',
            'date_debut_disponibilite' => 'date',
            'date_fin_disponibilite' => 'date',
        ];
    }

    public function verifierStock(float $qte): bool
    {
        return $qte > 0 && (float) $this->stock_disponible >= $qte;
    }

    public function decrementerStock(float $qte): void
    {
        if (! $this->verifierStock($qte)) {
            throw new \DomainException("Stock insuffisant pour l'article {$this->nom}.");
        }

        $this->stock_disponible = round((float) $this->stock_disponible - $qte, 2);
        $this->save();
    }

    public function isProduit(): bool
    {
        return $this->type === TypeArticle::Produit;
    }

    public function isPanierSaisonnier(): bool
    {
        return $this->type === TypeArticle::PanierSaisonnier;
    }

    /**
     * Verify all products inside a seasonal basket belong to the basket's farmer.
     */
    public function verifierUniciteAgriculteur(): bool
    {
        if (! $this->isPanierSaisonnier()) {
            return true;
        }

        return ! $this->produitsInclus()
            ->where('articles_vendables.agriculteur_id', '!=', $this->agriculteur_id)
            ->exists();
    }

    public function calculerQuantiteInvendue(): float
    {
        return (float) $this->recoltes()->sum('quantite_invendue');
    }

    #[Scope]
    protected function actif(Builder $query): Builder
    {
        return $query->where('est_actif', true);
    }

    #[Scope]
    protected function enStock(Builder $query): Builder
    {
        return $query->where('stock_disponible', '>', 0);
    }

    #[Scope]
    protected function parRegion(Builder $query, string $region): Builder
    {
        return $query->where(function (Builder $q) use ($region): void {
            $q->where('origine_region', $region)
                ->orWhereHas('agriculteur.profilAgriculteur', function (Builder $pq) use ($region): void {
                    $pq->where('gouvernorat', $region);
                });
        });
    }

    public function agriculteur(): BelongsTo
    {
        return $this->belongsTo(User::class, 'agriculteur_id');
    }

    public function categorie(): BelongsTo
    {
        return $this->belongsTo(Categorie::class, 'categorie_id');
    }

    public function recoltes(): HasMany
    {
        return $this->hasMany(Recolte::class, 'produit_id');
    }

    public function compositionsPanier(): HasMany
    {
        return $this->hasMany(CompositionPanier::class, 'panier_saisonnier_id');
    }

    public function produitsInclus(): BelongsToMany
    {
        return $this->belongsToMany(
            ArticleVendable::class,
            'composition_paniers',
            'panier_saisonnier_id',
            'produit_id'
        )->withPivot('quantite_incluse')->withTimestamps();
    }

    public function paniersSaisonniers(): BelongsToMany
    {
        return $this->belongsToMany(
            ArticleVendable::class,
            'composition_paniers',
            'produit_id',
            'panier_saisonnier_id'
        )->withPivot('quantite_incluse')->withTimestamps();
    }

    public function lignesCommande(): HasMany
    {
        return $this->hasMany(LigneCommande::class, 'article_vendable_id');
    }
}
