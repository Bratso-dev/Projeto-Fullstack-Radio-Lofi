<?php

namespace Tests\Feature;

use Tests\TestCase;

class GoogleAuthConfigTest extends TestCase
{
    public function test_production_without_google_config_returns_503(): void
    {
        $this->app['env'] = 'production';
        putenv('FRONTEND_URL=');
        config(['services.google.redirect' => null]);

        $this->getJson('/api/auth/google')
            ->assertStatus(503)
            ->assertJsonPath('success', false);
    }

    public function test_non_production_still_redirects_to_google(): void
    {
        config([
            'services.google.client_id' => 'id',
            'services.google.client_secret' => 'secret',
            'services.google.redirect' => 'http://localhost/api/auth/google/callback',
        ]);

        $this->get('/api/auth/google')->assertRedirect();
    }
}
