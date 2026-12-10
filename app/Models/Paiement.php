<?php

namespace App\Models;

use App\Enums\StatutPaiement;
use Illuminate\Database\Eloquent\Attributes\Fillable;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;
use Illuminate\Support\Str;

#[Fillable([
    'commande_id',
    'montant',
    'methode',
    'statut',
    'est_simule',
    'reference_transaction',
    'date_paiement',
])]
class Paiement extends Model
{
    /**
     * @return array<string, string>
     */
    protected function casts(): array
    {
        return [
            'montant' => 'decimal:2',
            'statut' => StatutPaiement::class,
            'est_simule' => 'boolean',
            'date_paiement' => 'datetime',
        ];
    }

    public function simulerValidation(bool $succeed = true): bool
    {
        $this->est_simule = true;
        $this->reference_transaction = 'SIM-'.strtoupper(Str::random(10));
        $this->date_paiement = now();
        $this->statut = $succeed ? StatutPaiement::SimuleValide : StatutPaiement::Echoue;
        $this->save();

        return $succeed;
    }

    public function commande(): BelongsTo
    {
        return $this->belongsTo(Commande::class, 'commande_id');
    }
}
