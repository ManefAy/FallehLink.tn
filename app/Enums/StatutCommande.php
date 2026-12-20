<?php

namespace App\Enums;

enum StatutCommande: string
{
    case EnAttente = 'EN_ATTENTE';
    case Confirmee = 'CONFIRMEE';
    case EnPreparation = 'EN_PREPARATION';
    case EnLivraison = 'EN_LIVRAISON';
    case Livree = 'LIVREE';
    case Annulee = 'ANNULEE';

    /**
     * Statuses an order may move to from this one.
     * A pickup order skips "EN_LIVRAISON"; cancellation is allowed until the order leaves the farm.
     *
     * @return list<self>
     */
    public function transitionsAutorisees(bool $avecLivraison): array
    {
        return match ($this) {
            self::EnAttente => [self::Confirmee, self::Annulee],
            self::Confirmee => [self::EnPreparation, self::Annulee],
            self::EnPreparation => $avecLivraison ? [self::EnLivraison, self::Annulee] : [self::Livree, self::Annulee],
            self::EnLivraison => [self::Livree],
            self::Livree, self::Annulee => [],
        };
    }

    public function peutPasserA(self $nouveauStatut, bool $avecLivraison): bool
    {
        return in_array($nouveauStatut, $this->transitionsAutorisees($avecLivraison), true);
    }

    public function estCloture(): bool
    {
        return $this === self::Livree || $this === self::Annulee;
    }
}
