<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::create('composition_paniers', function (Blueprint $table) {
            $table->id();
            $table->foreignId('panier_saisonnier_id')->constrained('articles_vendables')->cascadeOnDelete();
            $table->foreignId('produit_id')->constrained('articles_vendables')->cascadeOnDelete();
            $table->decimal('quantite_incluse', 10, 2);
            $table->timestamps();

            $table->unique(['panier_saisonnier_id', 'produit_id']);
        });
    }

    public function down(): void
    {
        Schema::dropIfExists('composition_paniers');
    }
};
