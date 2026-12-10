<?php

namespace App\Policies;

use App\Models\DocumentVerification;
use App\Models\User;

class DocumentVerificationPolicy
{
    public function view(User $user, DocumentVerification $document): bool
    {
        if ($user->isAdministrateur()) {
            return true;
        }

        return (int) $document->agriculteur_id === (int) $user->id;
    }

    public function download(User $user, DocumentVerification $document): bool
    {
        return $user->isAdministrateur();
    }

    public function review(User $user): bool
    {
        return $user->isAdministrateur();
    }
}
