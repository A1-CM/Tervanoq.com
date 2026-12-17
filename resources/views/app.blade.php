<!doctype html>
<html lang="en">
<head>
    <meta charset="utf-8">
    <meta name="viewport" content="width=device-width, initial-scale=1">
    <meta name="csrf-token" content="{{ csrf_token() }}">
    <title>{{ config('app.name', 'Tervanoq') }}</title>
    <script>
        window.TERVANOQ_AUTH = @js([
            'user' => auth()->user()?->only(['name', 'email']),
            'errors' => $errors->getMessages(),
            'old' => [
                'name' => old('name'),
                'email' => old('email'),
                'company' => old('company'),
                'topic' => old('topic'),
                'message' => old('message'),
            ],
            'csrf' => csrf_token(),
            'contactSubmitted' => session('contact_submitted', false),
            'turnstileSiteKey' => config('services.turnstile.site_key'),
        ]);
    </script>
    <link rel="preconnect" href="https://fonts.googleapis.com">
    <link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
    <link href="https://fonts.googleapis.com/css2?family=Mona+Sans:wght@500;600;700&amp;display=swap" rel="stylesheet">
    <link href="https://fonts.googleapis.com/css2?family=Commissioner:wght@400;500;600;700&amp;display=swap" rel="stylesheet">
    <link href="https://fonts.googleapis.com/css2?family=Red+Hat+Mono:wght@400;500;600&amp;display=swap" rel="stylesheet">
    <link href="https://fonts.googleapis.com/css2?family=Material+Symbols+Outlined:wght,FILL@100..700,0..1&amp;display=block" rel="stylesheet">
    @viteReactRefresh
    @vite(['resources/css/app.css', 'resources/js/app.jsx'])
</head>
<body>
    <div id="app"></div>
</body>
</html>
