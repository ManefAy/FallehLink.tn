<?php

use App\Models\User;
use Illuminate\Auth\Notifications\ResetPassword;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Illuminate\Support\Facades\Notification;

uses(RefreshDatabase::class);

it('sends a reset link pointing to the frontend and resets the password', function (): void {
    Notification::fake();
    $user = User::factory()->client()->create(['email' => 'salma@test.tn']);
    $ancienToken = $user->createApiToken();

    $this->postJson('/api/v1/auth/mot-de-passe/oublie', ['email' => 'salma@test.tn'])->assertOk();

    $jeton = null;
    Notification::assertSentTo($user, ResetPassword::class, function (ResetPassword $notification) use (&$jeton, $user): bool {
        $jeton = $notification->token;

        return str_contains($notification->toMail($user)->actionUrl, '/reinitialiser-mot-de-passe?token=');
    });

    $this->postJson('/api/v1/auth/mot-de-passe/reinitialiser', [
        'token' => 'mauvais-jeton',
        'email' => 'salma@test.tn',
        'password' => 'nouveau-mdp-123',
        'password_confirmation' => 'nouveau-mdp-123',
    ])->assertUnprocessable();

    $this->postJson('/api/v1/auth/mot-de-passe/reinitialiser', [
        'token' => $jeton,
        'email' => 'salma@test.tn',
        'password' => 'nouveau-mdp-123',
        'password_confirmation' => 'nouveau-mdp-123',
    ])->assertOk();

    expect($user->apiTokens()->count())->toBe(0);
    $this->postJson('/api/v1/auth/login', ['email' => 'salma@test.tn', 'password' => 'nouveau-mdp-123'])->assertOk();
    expect($ancienToken)->not->toBeEmpty();
});

it('does not reveal whether an email exists', function (): void {
    $this->postJson('/api/v1/auth/mot-de-passe/oublie', ['email' => 'inconnu@test.tn'])->assertOk();
});
