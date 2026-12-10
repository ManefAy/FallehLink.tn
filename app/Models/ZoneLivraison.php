<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Attributes\Fillable;
use Illuminate\Database\Eloquent\Attributes\Scope;
use Illuminate\Database\Eloquent\Builder;
use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\HasMany;

#[Fillable([
    'nom_zone',
    'gouvernorat',
    'frais_client',
    'cout_estime',
    'delai_estime_jours',
    'est_active',
])]
class ZoneLivraison extends Model
{
    use HasFactory;

    protected $table = 'zones_livraison';

    /**
     * @return array<string, string>
     */
    protected function casts(): array
    {
        return [
            'frais_client' => 'decimal:2',
            'cout_estime' => 'decimal:2',
            'delai_estime_jours' => 'integer',
            'est_active' => 'boolean',
        ];
    }

    #[Scope]
    protected function active(Builder $query): Builder
    {
        return $query->where('est_active', true);
    }

    public function commandes(): HasMany
    {
        return $this->hasMany(Commande::class, 'zone_livraison_id');
    }

    public function livraisons(): HasMany
    {
        return $this->hasMany(Livraison::class, 'zone_livraison_id');
    }
}
