<?php

use App\Enums\StatutVerification;
use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::create('documents_verification', function (Blueprint $table) {
            $table->id();
            $table->foreignId('agriculteur_id')->constrained('users')->cascadeOnDelete();
            $table->foreignId('administrateur_id')->nullable()->constrained('users')->nullOnDelete();
            $table->string('type_document', 100);
            $table->string('chemin_fichier')->nullable();
            $table->string('statut', 30)->default(StatutVerification::EnAttente->value);
            $table->text('motif_refus')->nullable();
            $table->timestamp('date_soumission')->useCurrent();
            $table->timestamp('date_decision')->nullable();
            $table->timestamps();

            $table->index(['statut', 'date_soumission']);
        });
    }

    public function down(): void
    {
        Schema::dropIfExists('documents_verification');
    }
};
