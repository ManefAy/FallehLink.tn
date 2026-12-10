<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::create('zones_livraison', function (Blueprint $table) {
            $table->id();
            $table->string('nom_zone');
            $table->string('gouvernorat', 100);
            $table->decimal('frais_client', 10, 2);
            $table->decimal('cout_estime', 10, 2);
            $table->unsignedInteger('delai_estime_jours')->default(1);
            $table->boolean('est_active')->default(true);
            $table->timestamps();

            $table->index(['gouvernorat', 'est_active']);
        });
    }

    public function down(): void
    {
        Schema::dropIfExists('zones_livraison');
    }
};
