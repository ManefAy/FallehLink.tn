<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Attributes\Fillable;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;

#[Fillable([
    'commande_id',
    'article_vendable_id',
    'quantite',
    'prix_unitaire_fige',
    'sous_total_ligne',
])]
class LigneCommande extends Model
{
    protected $table = 'ligne_commandes';

    /**
     * @return array<string, string>
     */
    protected function casts(): array
    {
        return [
            'quantite' => 'decimal:2',
            'prix_unitaire_fige' => 'decimal:2',
            'sous_total_ligne' => 'decimal:2',
        ];
    }

    public function calculerSousTotalLigne(): float
    {
        return round((float) $this->quantite * (float) $this->prix_unitaire_fige, 2);
    }

    public function commande(): BelongsTo
    {
        return $this->belongsTo(Commande::class, 'commande_id');
    }

    public function articleVendable(): BelongsTo
    {
        return $this->belongsTo(ArticleVendable::class, 'article_vendable_id');
    }
}
