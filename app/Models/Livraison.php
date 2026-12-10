<?php

namespace App\Models;

use App\Enums\StatutLivraison;
use Illuminate\Database\Eloquent\Attributes\Fillable;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;

#[Fillable([
    'commande_id',
    'zone_livraison_id',
    'adresse_livraison',
    'statut',
    'date_prevue',
    'date_livraison_reelle',
    'notes_livraison',
])]
class Livraison extends Model
{
    /**
     * @return array<string, string>
     */
    protected function casts(): array
    {
        return [
            'statut' => StatutLivraison::class,
            'date_prevue' => 'date',
            'date_livraison_reelle' => 'datetime',
        ];
    }

    public function commande(): BelongsTo
    {
        return $this->belongsTo(Commande::class, 'commande_id');
    }

    public function zoneLivraison(): BelongsTo
    {
        return $this->belongsTo(ZoneLivraison::class, 'zone_livraison_id');
    }
}
