<?php

use App\Enums\StatutServiceIA;
use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::create('diagnostics_plantes', function (Blueprint $table) {
            $table->id();
            $table->foreignId('agriculteur_id')->constrained('users')->cascadeOnDelete();
            $table->string('chemin_photo_feuille');
            $table->string('nom_culture', 120);
            $table->text('message_agriculteur')->nullable();
            $table->string('maladie_detectee')->nullable();
            $table->decimal('indice_confiance', 5, 4)->nullable();
            $table->text('recommandations')->nullable();
            $table->string('statut', 30)->default(StatutServiceIA::Indisponible->value);
            $table->timestamp('date_analyse')->useCurrent();
            $table->timestamps();

            $table->index(['agriculteur_id', 'date_analyse']);
        });
    }

    public function down(): void
    {
        Schema::dropIfExists('diagnostics_plantes');
    }
};
