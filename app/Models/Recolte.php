<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Attributes\Fillable;
use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;

#[Fillable([
    'produit_id',
    'date_recolte',
    'date_peremption',
    'quantite_recoltee',
    'quantite_restante',
    'quantite_invendue',
    'unite',
    'notes',
])]
class Recolte extends Model
{
    use HasFactory;

    /**
     * @return array<string, string>
     */
    protected function casts(): array
    {
        return [
            'date_recolte' => 'date',
            'date_peremption' => 'date',
            'quantite_recoltee' => 'decimal:2',
            'quantite_restante' => 'decimal:2',
            'quantite_invendue' => 'decimal:2',
        ];
    }

    public function declarerInvendu(float $qte): void
    {
        if ($qte <= 0 || $qte > (float) $this->quantite_restante) {
            throw new \DomainException('Quantité invendue invalide par rapport à la quantité restante.');
        }

        $this->quantite_restante = round((float) $this->quantite_restante - $qte, 2);
        $this->quantite_invendue = round((float) $this->quantite_invendue + $qte, 2);
        $this->save();
    }

    public function produit(): BelongsTo
    {
        return $this->belongsTo(ArticleVendable::class, 'produit_id');
    }
}
