<?php

use App\Enums\StatutLivraison;
use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::create('livraisons', function (Blueprint $table) {
            $table->id();
            $table->foreignId('commande_id')->unique()->constrained('commandes')->cascadeOnDelete();
            $table->foreignId('zone_livraison_id')->constrained('zones_livraison')->restrictOnDelete();
            $table->string('adresse_livraison');
            $table->string('statut', 30)->default(StatutLivraison::Planifiee->value);
            $table->date('date_prevue')->nullable();
            $table->timestamp('date_livraison_reelle')->nullable();
            $table->text('notes_livraison')->nullable();
            $table->timestamps();
        });
    }

    public function down(): void
    {
        Schema::dropIfExists('livraisons');
    }
};
