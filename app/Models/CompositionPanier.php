<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Attributes\Fillable;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;

#[Fillable([
    'panier_saisonnier_id',
    'produit_id',
    'quantite_incluse',
])]
class CompositionPanier extends Model
{
    protected $table = 'composition_paniers';

    /**
     * @return array<string, string>
     */
    protected function casts(): array
    {
        return [
            'quantite_incluse' => 'decimal:2',
        ];
    }

    public function panierSaisonnier(): BelongsTo
    {
        return $this->belongsTo(ArticleVendable::class, 'panier_saisonnier_id');
    }

    public function produit(): BelongsTo
    {
        return $this->belongsTo(ArticleVendable::class, 'produit_id');
    }
}
