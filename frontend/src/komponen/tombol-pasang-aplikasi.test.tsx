import { act, render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { describe, expect, it, vi } from 'vitest';
import { TombolPasangAplikasi } from './tombol-pasang-aplikasi';

describe('TombolPasangAplikasi', () => {
  it('tersembunyi sampai peramban menawarkan pemasangan, lalu membuka dialog pasang bawaan', async () => {
    render(<TombolPasangAplikasi />);
    expect(screen.queryByRole('button', { name: 'Pasang aplikasi di HP' })).toBeNull();

    const prompt = vi.fn(async () => {});
    const peristiwa = Object.assign(new Event('beforeinstallprompt', { cancelable: true }), {
      prompt,
      userChoice: Promise.resolve({ outcome: 'accepted' as const }),
    });
    act(() => {
      window.dispatchEvent(peristiwa);
    });
    expect(peristiwa.defaultPrevented).toBe(true);

    await userEvent.click(screen.getByRole('button', { name: 'Pasang aplikasi di HP' }));
    expect(prompt).toHaveBeenCalledOnce();

    act(() => {
      window.dispatchEvent(new Event('appinstalled'));
    });
    expect(screen.queryByRole('button', { name: 'Pasang aplikasi di HP' })).toBeNull();
  });
});
