<?php

namespace App\Enums;

enum UserRole: string
{
    case Client = 'client';
    case Agriculteur = 'agriculteur';
    case Administrateur = 'administrateur';
}
