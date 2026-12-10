<?php

namespace App\Policies;

use App\Models\ArticleVendable;
use App\Models\User;

class ArticleVendablePolicy
{
    public function create(User $user): bool
    {
        return $user->estVerifie();
    }

    public function update(User $user, ArticleVendable $article): bool
    {
        return $user->isAgriculteur()
            && $user->estVerifie()
            && (int) $article->agriculteur_id === (int) $user->id;
    }

    public function delete(User $user, ArticleVendable $article): bool
    {
        return $user->isAgriculteur()
            && (int) $article->agriculteur_id === (int) $user->id;
    }

    public function moderate(User $user): bool
    {
        return $user->isAdministrateur();
    }
}
