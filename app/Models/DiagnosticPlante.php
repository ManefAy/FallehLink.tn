<?php

namespace App\Models;

use App\Enums\StatutServiceIA;
use Illuminate\Database\Eloquent\Attributes\Fillable;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;

#[Fillable([
    'agriculteur_id',
    'chemin_photo_feuille',
    'nom_culture',
    'message_agriculteur',
    'maladie_detectee',
    'indice_confiance',
    'recommandations',
    'statut',
    'date_analyse',
])]
class DiagnosticPlante extends Model
{
    protected $table = 'diagnostics_plantes';

    /**
     * @return array<string, string>
     */
    protected function casts(): array
    {
        return [
            'indice_confiance' => 'decimal:4',
            'statut' => StatutServiceIA::class,
            'date_analyse' => 'datetime',
        ];
    }

    public function estFiable(?float $seuil = null): bool
    {
        $threshold = $seuil ?? (float) config('fellahlink.ai_service.confidence_threshold', 0.70);

        return $this->statut === StatutServiceIA::Termine
            && $this->indice_confiance !== null
            && (float) $this->indice_confiance >= $threshold;
    }

    public function agriculteur(): BelongsTo
    {
        return $this->belongsTo(User::class, 'agriculteur_id');
    }
}
