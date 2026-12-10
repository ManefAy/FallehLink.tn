<?php

namespace App\Models;

use App\Enums\StatutVerification;
use Illuminate\Database\Eloquent\Attributes\Fillable;
use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;
use Illuminate\Support\Facades\Storage;

#[Fillable([
    'agriculteur_id',
    'administrateur_id',
    'type_document',
    'chemin_fichier',
    'statut',
    'motif_refus',
    'date_soumission',
    'date_decision',
])]
class DocumentVerification extends Model
{
    use HasFactory;

    protected $table = 'documents_verification';

    /**
     * @return array<string, string>
     */
    protected function casts(): array
    {
        return [
            'statut' => StatutVerification::class,
            'date_soumission' => 'datetime',
            'date_decision' => 'datetime',
        ];
    }

    public function supprimerCopiePhysique(): void
    {
        if ($this->chemin_fichier && Storage::disk('local')->exists($this->chemin_fichier)) {
            Storage::disk('local')->delete($this->chemin_fichier);
        }

        $this->forceFill(['chemin_fichier' => null])->save();
    }

    public function agriculteur(): BelongsTo
    {
        return $this->belongsTo(User::class, 'agriculteur_id');
    }

    public function administrateur(): BelongsTo
    {
        return $this->belongsTo(User::class, 'administrateur_id');
    }
}
