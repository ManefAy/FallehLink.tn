<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::create('recoltes', function (Blueprint $table) {
            $table->id();
            $table->foreignId('produit_id')->constrained('articles_vendables')->cascadeOnDelete();
            $table->date('date_recolte');
            $table->date('date_peremption')->nullable();
            $table->decimal('quantite_recoltee', 10, 2);
            $table->decimal('quantite_restante', 10, 2);
            $table->decimal('quantite_invendue', 10, 2)->default(0);
            $table->string('unite', 40);
            $table->text('notes')->nullable();
            $table->timestamps();

            $table->index(['produit_id', 'date_recolte']);
        });
    }

    public function down(): void
    {
        Schema::dropIfExists('recoltes');
    }
};
