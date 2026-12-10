<?php

namespace App\Enums;

enum StatutVerification: string
{
    case EnAttente = 'EN_ATTENTE';
    case Verifie = 'VERIFIE';
    case Refuse = 'REFUSE';
}
