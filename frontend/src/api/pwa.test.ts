import { afterEach, describe, expect, it, vi } from 'vitest';
import { keLanggananPush, kunciKeByte, perluPasangKeLayarUtama } from './pwa';

afterEach(() => vi.unstubAllGlobals());

const nav = (userAgent: string, maxTouchPoints = 0, standalone?: boolean) =>
  ({ userAgent, maxTouchPoints, standalone }) as unknown as Navigator;

describe('PWA dan web push ([AG-59])', () => {
  it('kunci VAPID base64url menjadi byte', () => {
    expect(Array.from(kunciKeByte('AQID_-8'))).toEqual([1, 2, 3, 255, 239]);
  });

  it('iPhone di Safari biasa perlu dipasang ke Layar Utama dulu; Android tidak', () => {
    vi.stubGlobal('matchMedia', () => ({ matches: false }));
    expect(
      perluPasangKeLayarUtama(nav('Mozilla/5.0 (iPhone; CPU iPhone OS 17_4 like Mac OS X)')),
    ).toBe(true);
    expect(perluPasangKeLayarUtama(nav('Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7)', 5))).toBe(
      true,
    );
    expect(perluPasangKeLayarUtama(nav('Mozilla/5.0 (Linux; Android 14; Pixel 8)'))).toBe(false);
  });

  it('iPhone yang sudah dipasang tidak perlu petunjuk', () => {
    vi.stubGlobal('matchMedia', () => ({ matches: true }));
    expect(
      perluPasangKeLayarUtama(nav('Mozilla/5.0 (iPhone; CPU iPhone OS 17_4 like Mac OS X)')),
    ).toBe(false);
  });

  it('langganan peramban menjadi bentuk kontrak LanggananPush', () => {
    const s = {
      endpoint: 'https://push.contoh.test/abc',
      toJSON: () => ({
        endpoint: 'https://push.contoh.test/abc',
        keys: { p256dh: 'p', auth: 'a' },
      }),
    } as unknown as PushSubscription;
    expect(keLanggananPush(s)).toEqual({
      endpoint: 'https://push.contoh.test/abc',
      keys: { p256dh: 'p', auth: 'a' },
    });
  });
});
