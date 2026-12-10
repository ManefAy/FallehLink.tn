<?php

namespace App\Enums;

enum StatutPaiement: string
{
    case EnAttente = 'EN_ATTENTE';
    case SimuleValide = 'SIMULE_VALIDE';
    case Echoue = 'ECHOUE';
    case Rembourse = 'REMBOURSE';
}
