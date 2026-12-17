<?php

return [
    // Resep contoh (status draf, `contoh = true`) boleh terlihat petani di demo dan uji coba (D-12).
    // Produksi: false, sehingga hanya resep yang divalidasi penyuluh yang terlihat.
    'tampilkan_resep_contoh' => (bool) env('TAMPILKAN_RESEP_CONTOH', false),

    // Wilayah provinsi aktif untuk pemilihan wilayah (D-67, AG-41).
    // Default '33' (Jawa Tengah) untuk Jambore Pemuda Provinsi Jawa Tengah.
    'wilayah_provinsi_aktif' => env('WILAYAH_PROVINSI_AKTIF', '33'),

    // Web push pengingat harian ([AG-59], P0-13). Buat pasangan kunci dengan
    // `php artisan pengingat:kunci-vapid`; kunci privat hanya di backend/.env, kunci publik juga
    // dipasang di frontend sebagai VITE_VAPID_PUBLIC_KEY.
    'push' => [
        'subjek' => env('VAPID_SUBJECT', 'mailto:tim@tanimuda.id'),
        'kunci_publik' => env('VAPID_PUBLIC_KEY'),
        'kunci_privat' => env('VAPID_PRIVATE_KEY'),
    ],
];
