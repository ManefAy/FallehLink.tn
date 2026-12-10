<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Attributes\Fillable;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;

#[Fillable([
    'panier_id',
    'article_vendable_id',
    'quantite',
])]
class LignePanier extends Model
{
    protected $table = 'ligne_paniers';

    /**
     * @return array<string, string>
     */
    protected function casts(): array
    {
        return [
            'quantite' => 'decimal:2',
        ];
    }

    public function calculerSousTotal(): float
    {
        return round((float) $this->quantite * (float) $this->articleVendable->prix_unitaire, 2);
    }

    public function panier(): BelongsTo
    {
        return $this->belongsTo(Panier::class, 'panier_id');
    }

    public function articleVendable(): BelongsTo
    {
        return $this->belongsTo(ArticleVendable::class, 'article_vendable_id');
    }
}
