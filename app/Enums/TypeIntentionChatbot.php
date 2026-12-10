<?php

namespace App\Enums;

enum TypeIntentionChatbot: string
{
    case ProduitsDisponibles = 'PRODUITS_DISPONIBLES';
    case AgriculteursVerifies = 'AGRICULTEURS_VERIFIES';
    case MeilleuresVentes = 'MEILLEURES_VENTES';
    case PaniersSaisonniers = 'PANIERS_SAISONNIERS';
    case Autre = 'AUTRE';
}
