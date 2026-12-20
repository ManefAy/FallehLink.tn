<?php

namespace App\Policies;

use App\Models\Commande;
use App\Models\User;

class CommandePolicy
{
    public function view(User $user, Commande $commande): bool
    {
        if ($user->isAdministrateur()) {
            return true;
        }

        return (int) $commande->client_id === (int) $user->id
            || (int) $commande->agriculteur_id === (int) $user->id;
    }

    public function updateStatus(User $user, Commande $commande): bool
    {
        if ($user->isAdministrateur()) {
            return true;
        }

        return $user->isAgriculteur()
            && (int) $commande->agriculteur_id === (int) $user->id;
    }

    public function cancel(User $user, Commande $commande): bool
    {
        return $user->isClient() && (int) $commande->client_id === (int) $user->id;
    }

    public function simulatePayment(User $user, Commande $commande): bool
    {
        return (int) $commande->client_id === (int) $user->id;
    }
}
