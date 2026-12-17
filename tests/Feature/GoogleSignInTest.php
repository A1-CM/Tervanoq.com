<?php

namespace Tests\Feature;

use App\Models\User;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Laravel\Socialite\Contracts\Provider;
use Laravel\Socialite\Facades\Socialite;
use Laravel\Socialite\Two\User as GoogleUser;
use Mockery;
use Tests\TestCase;

class GoogleSignInTest extends TestCase
{
    use RefreshDatabase;

    public function test_google_sign_in_shows_a_friendly_message_when_credentials_are_missing(): void
    {
        config([
            'services.google.client_id' => null,
            'services.google.client_secret' => null,
        ]);

        $this->get(route('auth.google.redirect'))
            ->assertRedirect(route('login'))
            ->assertSessionHasErrors('google');
    }

    public function test_google_callback_creates_an_account_for_a_verified_email(): void
    {
        $googleUser = GoogleUser::fake([
            'id' => 'google-sub-123',
            'name' => 'Alex Rivera',
            'email' => 'Alex@Example.com',
            'email_verified' => true,
        ]);
        $provider = Mockery::mock(Provider::class);
        $provider->shouldReceive('user')->once()->andReturn($googleUser);
        Socialite::shouldReceive('driver')->once()->with('google')->andReturn($provider);

        $this->get(route('auth.google.callback'))
            ->assertRedirect(route('home'));
        $this->assertAuthenticated();

        $this->assertDatabaseHas('users', [
            'name' => 'Alex Rivera',
            'email' => 'alex@example.com',
            'google_id' => 'google-sub-123',
        ]);
    }

    public function test_google_callback_does_not_link_to_an_existing_email_automatically(): void
    {
        $existingUser = User::create([
            'name' => 'Existing User',
            'email' => 'alex@example.com',
            'password' => 'StrongPassword123',
        ]);
        $googleUser = GoogleUser::fake([
            'id' => 'google-sub-123',
            'name' => 'Alex Rivera',
            'email' => 'alex@example.com',
            'email_verified' => true,
        ]);
        $provider = Mockery::mock(Provider::class);
        $provider->shouldReceive('user')->once()->andReturn($googleUser);
        Socialite::shouldReceive('driver')->once()->with('google')->andReturn($provider);

        $this->get(route('auth.google.callback'))
            ->assertRedirect(route('login'))
            ->assertSessionHasErrors('google');
        $this->assertGuest();

        $this->assertDatabaseHas('users', [
            'id' => $existingUser->id,
            'google_id' => null,
        ]);
    }

    public function test_google_callback_rejects_unverified_emails(): void
    {
        $googleUser = GoogleUser::fake([
            'id' => 'google-sub-123',
            'name' => 'Alex Rivera',
            'email' => 'alex@example.com',
            'email_verified' => false,
        ]);
        $provider = Mockery::mock(Provider::class);
        $provider->shouldReceive('user')->once()->andReturn($googleUser);
        Socialite::shouldReceive('driver')->once()->with('google')->andReturn($provider);

        $this->get(route('auth.google.callback'))
            ->assertRedirect(route('login'))
            ->assertSessionHasErrors('google');
        $this->assertGuest();

        $this->assertDatabaseCount('users', 0);
    }
}
