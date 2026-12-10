<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Attributes\Fillable;
use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\HasMany;

#[Fillable([
    'nom',
    'description',
])]
class Categorie extends Model
{
    use HasFactory;

    public function produits(): HasMany
    {
        return $this->hasMany(ArticleVendable::class, 'categorie_id');
    }
}
