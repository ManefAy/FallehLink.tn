<?php

namespace App\Policies;

use App\Models\Recolte;
use App\Models\User;

class RecoltePolicy
{
    public function view(User $user, Recolte $recolte): bool
    {
        return $user->isAdministrateur()
            || ((int) $recolte->produit->agriculteur_id === (int) $user->id);
    }

    public function update(User $user, Recolte $recolte): bool
    {
        return $user->isAgriculteur()
            && (int) $recolte->produit->agriculteur_id === (int) $user->id;
    }

    public function delete(User $user, Recolte $recolte): bool
    {
        return $this->update($user, $recolte);
    }
}
