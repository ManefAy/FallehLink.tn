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
}
