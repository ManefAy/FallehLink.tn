<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::table('users', function (Blueprint $table): void {
            $table->string('motif_suspension', 500)->nullable()->after('actif');
            $table->timestamp('date_suspension')->nullable()->after('motif_suspension');
        });

        Schema::table('articles_vendables', function (Blueprint $table): void {
            $table->boolean('masque_par_admin')->default(false)->after('est_actif');
            $table->string('motif_moderation', 500)->nullable()->after('masque_par_admin');
        });
    }

    public function down(): void
    {
        Schema::table('users', function (Blueprint $table): void {
            $table->dropColumn(['motif_suspension', 'date_suspension']);
        });

        Schema::table('articles_vendables', function (Blueprint $table): void {
            $table->dropColumn(['masque_par_admin', 'motif_moderation']);
        });
    }
};
