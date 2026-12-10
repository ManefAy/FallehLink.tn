<?php

use App\Enums\TypeArticle;
use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::create('articles_vendables', function (Blueprint $table) {
            $table->id();
            $table->foreignId('agriculteur_id')->constrained('users')->cascadeOnDelete();
            $table->foreignId('categorie_id')->nullable()->constrained('categories')->nullOnDelete();
            $table->string('type', 30)->default(TypeArticle::Produit->value);
            $table->string('nom');
            $table->text('description')->nullable();
            $table->decimal('prix_unitaire', 10, 2);
            $table->string('unite', 40);
            $table->decimal('stock_disponible', 10, 2)->default(0);
            $table->string('image_url')->nullable();
            $table->boolean('est_actif')->default(true);
            $table->timestamp('date_publication')->useCurrent();

            // Produit specific fields
            $table->string('origine_region', 100)->nullable();
            $table->boolean('est_perissable')->default(false);

            // PanierSaisonnier specific fields
            $table->string('saison', 60)->nullable();
            $table->date('date_debut_disponibilite')->nullable();
            $table->date('date_fin_disponibilite')->nullable();

            $table->timestamps();

            $table->index(['est_actif', 'type']);
            $table->index(['agriculteur_id', 'est_actif']);
            $table->index('origine_region');
        });
    }

    public function down(): void
    {
        Schema::dropIfExists('articles_vendables');
    }
};
