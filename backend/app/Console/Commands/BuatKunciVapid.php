<?php

namespace App\Console\Commands;

use Illuminate\Console\Command;
use Minishlink\WebPush\VAPID;

/** Membuat pasangan kunci VAPID untuk web push; hasilnya disalin ke .env backend dan frontend. */
class BuatKunciVapid extends Command
{
    protected $signature = 'pengingat:kunci-vapid';

    protected $description = 'Membuat pasangan kunci VAPID untuk web push pengingat';

    public function handle(): int
    {
        $kunci = VAPID::createVapidKeys();
        $this->line('Salin ke backend/.env (kunci privat jangan pernah di-commit):');
        $this->line("VAPID_PUBLIC_KEY={$kunci['publicKey']}");
        $this->line("VAPID_PRIVATE_KEY={$kunci['privateKey']}");
        $this->newLine();
        $this->line('Salin ke frontend/.env:');
        $this->line("VITE_VAPID_PUBLIC_KEY={$kunci['publicKey']}");

        return self::SUCCESS;
    }
}
