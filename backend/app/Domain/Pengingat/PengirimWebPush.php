<?php

namespace App\Domain\Pengingat;

use App\Models\LanggananNotifikasi;
use Illuminate\Support\Facades\Log;
use Minishlink\WebPush\Subscription;
use Minishlink\WebPush\WebPush;

/** Pengirim web push sungguhan (minishlink/web-push) dengan kunci VAPID dari config/tani_muda.php. */
final class PengirimWebPush implements PengirimPush
{
    public function siap(): bool
    {
        return filled(config('tani_muda.push.kunci_publik')) && filled(config('tani_muda.push.kunci_privat'));
    }

    public function kirim(iterable $langganan, array $pesan): int
    {
        if (! $this->siap()) {
            return 0;
        }
        $webPush = new WebPush(['VAPID' => [
            'subject' => (string) config('tani_muda.push.subjek'),
            'publicKey' => (string) config('tani_muda.push.kunci_publik'),
            'privateKey' => (string) config('tani_muda.push.kunci_privat'),
        ]], ['TTL' => 6 * 3600, 'urgency' => 'normal']);

        $payload = json_encode($pesan, JSON_UNESCAPED_UNICODE | JSON_UNESCAPED_SLASHES | JSON_THROW_ON_ERROR);
        foreach ($langganan as $l) {
            $webPush->queueNotification(Subscription::create([
                'endpoint' => $l->endpoint,
                'publicKey' => $l->public_key,
                'authToken' => $l->auth_token,
                'contentEncoding' => $l->content_encoding ?: 'aes128gcm',
            ]), $payload);
        }

        $terkirim = 0;
        foreach ($webPush->flush() as $laporan) {
            if ($laporan->isSuccess()) {
                $terkirim++;
            } elseif ($laporan->isSubscriptionExpired()) {
                LanggananNotifikasi::where('endpoint', $laporan->getEndpoint())->delete();
            } else {
                Log::warning('Push gagal terkirim', ['alasan' => $laporan->getReason()]);
            }
        }

        return $terkirim;
    }
}
