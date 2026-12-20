<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

/**
 * The Tunisian dinar has 1000 millimes, so every amount is stored with 3 decimals.
 */
return new class extends Migration
{
    /**
     * @var array<string, list<string>>
     */
    private array $columns = [
        'articles_vendables' => ['prix_unitaire'],
        'zones_livraison' => ['frais_client', 'cout_estime'],
        'ligne_commandes' => ['prix_unitaire_fige', 'sous_total_ligne'],
        'commandes' => [
            'sous_total_produits',
            'montant_commission',
            'montant_net_agriculteur',
            'frais_livraison',
            'cout_livraison',
            'montant_total',
            'contribution_plateforme',
        ],
        'paiements' => ['montant'],
    ];

    public function up(): void
    {
        $this->resize(3);
    }

    public function down(): void
    {
        $this->resize(2);
    }

    private function resize(int $scale): void
    {
        foreach ($this->columns as $table => $columns) {
            Schema::table($table, function (Blueprint $blueprint) use ($columns, $scale): void {
                foreach ($columns as $column) {
                    $blueprint->decimal($column, 10, $scale)->default(0)->change();
                }
            });
        }
    }
};
