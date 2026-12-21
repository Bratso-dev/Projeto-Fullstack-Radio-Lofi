<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Models\User;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\RedirectResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Hash;
use Illuminate\Support\Facades\Log;
use Illuminate\Support\Facades\URL;
use Laravel\Socialite\Facades\Socialite;

class AuthController extends Controller
{
    public function redirectToGoogle(Request $request): RedirectResponse|JsonResponse
    {
        if ($missing = $this->missingGoogleConfig()) {
            Log::error('Login com Google desabilitado: variáveis de ambiente ausentes.', ['missing' => $missing]);

            return response()->json([
                'success' => false,
                'message' => 'Login com Google indisponível: configuração ausente (' . implode(', ', $missing) . ').',
            ], 503);
        }

        // App nativo (Expo) informa para onde voltar, ex: lofiradio://auth/callback
        $redirect = (string) $request->query('redirect', '');
        if ($redirect !== '' && $this->isAllowedRedirect($redirect)) {
            $request->session()->put('auth_redirect', $redirect);
        } else {
            $request->session()->forget('auth_redirect');
        }

        return Socialite::driver('google')->redirect();
    }

    /**
     * Em produção, sem FRONTEND_URL/GOOGLE_REDIRECT_URI o login cairia em localhost.
     *
     * @return list<string>
     */
    private function missingGoogleConfig(): array
    {
        if (! app()->environment('production')) {
            return [];
        }

        $missing = [];
        if (blank(env('FRONTEND_URL'))) {
            $missing[] = 'FRONTEND_URL';
        }
        if (blank(config('services.google.redirect'))) {
            $missing[] = 'GOOGLE_REDIRECT_URI';
        }
        if (blank(config('services.google.client_id')) || blank(config('services.google.client_secret'))) {
            $missing[] = 'GOOGLE_CLIENT_ID/GOOGLE_CLIENT_SECRET';
        }

        return $missing;
    }

    private function isAllowedRedirect(string $url): bool
    {
        $allowed = array_filter(array_map('trim', explode(',', env('APP_REDIRECT_SCHEMES', 'lofiradio://,exp://'))));
        foreach ($allowed as $prefix) {
            if (str_starts_with($url, $prefix)) {
                return true;
            }
        }

        return false;
    }

    private function callbackBase(): string
    {
        $redirect = session()->pull('auth_redirect');

        return $redirect ?: rtrim(env('FRONTEND_URL', 'http://localhost:5173'), '/') . '/auth/callback';
    }

    public function handleGoogleCallback(): RedirectResponse
    {
        try {
            $googleUser = Socialite::driver('google')->user();
        } catch (\Throwable $th) {
            return redirect($this->callbackBase() . '?error=google_auth_failed');
        }

        $user = User::query()->firstOrCreate(
            ['email' => $googleUser->getEmail()],
            [
                'name' => $googleUser->getName() ?: 'Google User',
                'password' => Hash::make(bin2hex(random_bytes(16))),
                'avatar' => $googleUser->getAvatar(),
                'provider' => 'google',
                'provider_id' => $googleUser->getId(),
            ]
        );

        $token = $user->createToken('auth-token')->plainTextToken;

        return redirect($this->callbackBase() . '#token=' . urlencode($token));
    }

    public function me(Request $request): JsonResponse
    {
        return response()->json([
            'success' => true,
            'data' => [
                'id' => $request->user()->id,
                'name' => $request->user()->name,
                'email' => $request->user()->email,
                'avatar' => $request->user()->avatar,
            ],
        ]);
    }

    public function logout(Request $request): JsonResponse
    {
        $request->user()->currentAccessToken()->delete();

        return response()->json([
            'success' => true,
            'message' => 'Logout realizado com sucesso.',
        ]);
    }
}
