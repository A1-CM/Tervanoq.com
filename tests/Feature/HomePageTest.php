<?php

namespace Tests\Feature;

use Tests\TestCase;

class HomePageTest extends TestCase
{
    public function test_homepage_is_served(): void
    {
        $this->get('/')->assertOk()->assertSee('id="app"', false);
    }
}
