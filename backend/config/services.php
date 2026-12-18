<?php

return [

    /*
    |--------------------------------------------------------------------------
    | Third Party Services
    |--------------------------------------------------------------------------
    |
    | This file is for storing the credentials for third party services such
    | as Resend, Postmark, AWS, and more. This file provides the de facto
    | location for this type of information, allowing packages to have
    | a conventional file to locate the various service credentials.
    |
    */

    // Pengirim kode OTP: `log` (lokal saja; arsitektur-backend.md bagian 5). Penyedia SMS menyusul.
    'otp' => [
        // log (lokal: kode di log dan panel Kode uji) atau email (produksi: MAIL_* di .env).
        'driver' => env('OTP_DRIVER', 'log'),
    ],

    // Email kode OTP lewat API HTTPS Brevo (bila diisi), karena port SMTP diblokir di Railway Hobby.
    'brevo' => [
        'key' => env('BREVO_API_KEY', ''),
    ],

    // Sandi semua akun data contoh saat seeder data contoh dijalankan (akun uji masuk tanpa OTP).
    'akun_demo' => [
        'sandi' => env('SANDI_AKUN_DEMO', 'tanimuda123'),
    ],

    // Penyedia pembayaran: `tiruan` (mode uji coba, D-10). Payment gateway sungguhan menyusul.
    'pembayaran' => [
        'driver' => env('PEMBAYARAN_DRIVER', 'tiruan'),
    ],

    // Penyedia berita harga panen: `tiruan`, `gnews`, atau `google` (F-10).
    'berita' => [
        'driver' => env('BERITA_DRIVER', 'tiruan'),
        'base_url' => env('GNEWS_BASE_URL', 'https://gnews.io/api/v4/search'),
        'key' => env('BERITA_API_KEY', ''),
        'cx' => env('GOOGLE_SEARCH_CX', ''),
    ],

    // Penyedia cuaca Open-Meteo (F-06): publik gratis tanpa kunci, atau komersial via OPEN_METEO_API_KEY.
    'openmeteo' => [
        'base_url' => env('OPEN_METEO_BASE_URL', 'https://api.open-meteo.com/v1/forecast'),
        'api_key' => env('OPEN_METEO_API_KEY', ''),
    ],

    'postmark' => [
        'key' => env('POSTMARK_API_KEY'),
    ],

    'resend' => [
        'key' => env('RESEND_API_KEY'),
    ],

    'ses' => [
        'key' => env('AWS_ACCESS_KEY_ID'),
        'secret' => env('AWS_SECRET_ACCESS_KEY'),
        'region' => env('AWS_DEFAULT_REGION', 'us-east-1'),
    ],

    'slack' => [
        'notifications' => [
            'bot_user_oauth_token' => env('SLACK_BOT_USER_OAUTH_TOKEN'),
            'channel' => env('SLACK_BOT_USER_DEFAULT_CHANNEL'),
        ],
    ],

];
