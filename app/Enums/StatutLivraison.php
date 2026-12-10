<?php

namespace App\Enums;

enum StatutLivraison: string
{
    case Planifiee = 'PLANIFIEE';
    case EnCours = 'EN_COURS';
    case Livree = 'LIVREE';
    case Echec = 'ECHEC';
}
