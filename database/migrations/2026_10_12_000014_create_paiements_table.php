<?php

use App\Enums\StatutPaiement;
use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::create('paiements', function (Blueprint $table) {
            $table->id();
            $table->foreignId('commande_id')->unique()->constrained('commandes')->cascadeOnDelete();
            $table->decimal('montant', 10, 2);
            $table->string('methode', 60);
            $table->string('statut', 30)->default(StatutPaiement::EnAttente->value);
            $table->boolean('est_simule')->default(true);
            $table->string('reference_transaction', 100)->nullable();
            $table->timestamp('date_paiement')->nullable();
            $table->timestamps();
        });
    }

    public function down(): void
    {
        Schema::dropIfExists('paiements');
    }
};
