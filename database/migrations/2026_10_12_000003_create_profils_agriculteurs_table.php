<?php

use App\Enums\StatutVerification;
use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::create('profils_agriculteurs', function (Blueprint $table) {
            $table->id();
            $table->foreignId('agriculteur_id')->unique()->constrained('users')->cascadeOnDelete();
            $table->string('nom_exploitation');
            $table->string('gouvernorat', 100);
            $table->string('delegation', 100);
            $table->string('adresse_exploitation');
            $table->text('description')->nullable();
            $table->string('statut_verification', 30)->default(StatutVerification::EnAttente->value);
            $table->boolean('badge_verifie')->default(false);
            $table->timestamp('date_verification')->nullable();
            $table->timestamps();

            $table->index(['gouvernorat', 'badge_verifie']);
        });
    }

    public function down(): void
    {
        Schema::dropIfExists('profils_agriculteurs');
    }
};
