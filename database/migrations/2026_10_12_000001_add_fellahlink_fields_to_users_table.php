<?php

use App\Enums\UserRole;
use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::table('users', function (Blueprint $table) {
            $table->string('nom')->default('')->after('id');
            $table->string('prenom')->default('')->after('nom');
            $table->string('telephone', 30)->nullable()->after('email');
            $table->string('gouvernorat', 100)->nullable()->after('telephone');
            $table->string('role', 30)->default(UserRole::Client->value)->after('gouvernorat');
            $table->boolean('actif')->default(true)->after('role');
            $table->string('adresse_par_defaut')->nullable()->after('actif');
            $table->timestamp('date_inscription')->useCurrent()->after('adresse_par_defaut');

            $table->index(['role', 'actif']);
        });
    }

    public function down(): void
    {
        Schema::table('users', function (Blueprint $table) {
            $table->dropIndex(['role', 'actif']);
            $table->dropColumn([
                'nom',
                'prenom',
                'telephone',
                'gouvernorat',
                'role',
                'actif',
                'adresse_par_defaut',
                'date_inscription',
            ]);
        });
    }
};
