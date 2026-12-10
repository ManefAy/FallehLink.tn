<?php

use App\Enums\StatutServiceIA;
use App\Enums\TypeIntentionChatbot;
use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::create('echanges_chatbot_clients', function (Blueprint $table) {
            $table->id();
            $table->foreignId('client_id')->constrained('users')->cascadeOnDelete();
            $table->text('question_client');
            $table->string('intention_detectee', 50)->default(TypeIntentionChatbot::Autre->value);
            $table->text('reponse_ia')->nullable();
            $table->string('statut', 30)->default(StatutServiceIA::Indisponible->value);
            $table->timestamp('date_echange')->useCurrent();
            $table->timestamps();

            $table->index(['client_id', 'date_echange']);
        });
    }

    public function down(): void
    {
        Schema::dropIfExists('echanges_chatbot_clients');
    }
};
