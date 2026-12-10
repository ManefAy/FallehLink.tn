<?php

use App\Enums\ModeRecuperation;
use App\Enums\StatutCommande;
use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::create('commandes', function (Blueprint $table) {
            $table->id();
            $table->string('numero_commande', 50)->unique();
            $table->foreignId('client_id')->constrained('users')->restrictOnDelete();
            $table->foreignId('agriculteur_id')->constrained('users')->restrictOnDelete();
            $table->foreignId('zone_livraison_id')->nullable()->constrained('zones_livraison')->nullOnDelete();
            $table->timestamp('date_commande')->useCurrent();
            $table->string('statut', 30)->default(StatutCommande::EnAttente->value);
            $table->string('mode_recuperation', 30)->default(ModeRecuperation::Livraison->value);
            $table->decimal('sous_total_produits', 10, 2)->default(0);
            $table->decimal('taux_commission', 5, 4)->default(0.0600);
            $table->decimal('montant_commission', 10, 2)->default(0);
            $table->decimal('montant_net_agriculteur', 10, 2)->default(0);
            $table->decimal('frais_livraison', 10, 2)->default(0);
            $table->decimal('cout_livraison', 10, 2)->default(0);
            $table->decimal('montant_total', 10, 2)->default(0);
            $table->decimal('contribution_plateforme', 10, 2)->default(0);
            $table->timestamps();

            $table->index(['client_id', 'date_commande']);
            $table->index(['agriculteur_id', 'statut']);
        });
    }

    public function down(): void
    {
        Schema::dropIfExists('commandes');
    }
};
