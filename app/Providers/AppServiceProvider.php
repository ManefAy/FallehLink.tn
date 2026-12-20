<?php

namespace App\Providers;

use App\Models\ApiToken;
use App\Models\User;
use Illuminate\Auth\Notifications\ResetPassword;
use Illuminate\Cache\RateLimiting\Limit;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Auth;
use Illuminate\Support\Facades\RateLimiter;
use Illuminate\Support\ServiceProvider;
use Illuminate\Support\Str;

class AppServiceProvider extends ServiceProvider
{
    /**
     * Register any application services.
     */
    public function register(): void
    {
        //
    }

    /**
     * Bootstrap any application services.
     */
    public function boot(): void
    {
        Model::preventLazyLoading(! app()->isProduction());

        RateLimiter::for('login', function (Request $request): Limit {
            return Limit::perMinute(10)->by(
                Str::transliterate(Str::lower($request->string('email')->toString()).'|'.$request->ip())
            );
        });

        Auth::viaRequest('api-token', function (Request $request): ?User {
            $plainTextToken = $request->bearerToken();

            if (! $plainTextToken) {
                return null;
            }

            $tokenRecord = ApiToken::query()
                ->with('user')
                ->where('token', hash('sha256', $plainTextToken))
                ->where(function ($query): void {
                    $query->whereNull('expires_at')
                        ->orWhere('expires_at', '>', now());
                })
                ->first();

            if (! $tokenRecord || ! $tokenRecord->user || ! $tokenRecord->user->actif) {
                return null;
            }

            $tokenRecord->forceFill(['last_used_at' => now()])->saveQuietly();
            $request->attributes->set('current_api_token', $tokenRecord);

            return $tokenRecord->user;
        });

        ResetPassword::createUrlUsing(function (User $user, string $token): string {
            return config('fellahlink.frontend_url').'/reinitialiser-mot-de-passe?'.http_build_query([
                'token' => $token,
                'email' => $user->getEmailForPasswordReset(),
            ]);
        });
    }
}
