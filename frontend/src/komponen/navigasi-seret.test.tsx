import { fireEvent, render, screen } from '@testing-library/react';
import { createMemoryRouter, RouterProvider } from 'react-router-dom';
import { describe, expect, it, vi } from 'vitest';
import { NavigasiBawah } from './navigasi';

function buka() {
  const router = createMemoryRouter([{ path: '*', element: <NavigasiBawah /> }], {
    initialEntries: ['/beranda'],
  });
  render(<RouterProvider router={router} />);
  const nav = screen.getByRole('navigation');
  // jsdom tidak punya tata letak: navigasi selebar 400 px mulai dari x = 0.
  vi.spyOn(nav, 'getBoundingClientRect').mockReturnValue({
    left: 0,
    width: 400,
    top: 0,
    height: 70,
  } as DOMRect);
  return { router, nav };
}

describe('navigasi bawah HP: penanda kaca bisa diseret', () => {
  it('menyeret ke ujung kanan membuka Chat (menu kelima); klik susulan tidak membuka Beranda', () => {
    const { router, nav } = buka();
    fireEvent.pointerDown(nav, { pointerId: 1, clientX: 50, pointerType: 'touch' });
    fireEvent.pointerMove(nav, { pointerId: 1, clientX: 200, pointerType: 'touch' });
    // Selama diseret, menu di bawah penanda ikut menyala.
    expect(screen.getByRole('link', { name: /Pesanan/ })).toHaveClass('font-semibold');
    fireEvent.pointerMove(nav, { pointerId: 1, clientX: 380, pointerType: 'touch' });
    fireEvent.pointerUp(nav, { pointerId: 1, clientX: 380, pointerType: 'touch' });
    fireEvent.click(screen.getByRole('link', { name: /Beranda/ }));
    expect(router.state.location.pathname).toBe('/chat');
  });

  it('geser kecil tetap dianggap ketukan biasa', () => {
    const { router, nav } = buka();
    fireEvent.pointerDown(nav, { pointerId: 2, clientX: 250, pointerType: 'touch' });
    fireEvent.pointerMove(nav, { pointerId: 2, clientX: 254, pointerType: 'touch' });
    fireEvent.pointerUp(nav, { pointerId: 2, clientX: 254, pointerType: 'touch' });
    expect(router.state.location.pathname).toBe('/beranda');
    fireEvent.click(screen.getByRole('link', { name: /Pesanan/ }));
    expect(router.state.location.pathname).toBe('/pesanan');
  });
});

describe('navigasi bawah HP petani: lima menu', () => {
  it('Chat menjadi menu kelima dengan lencana pesan belum dibaca', () => {
    const router = createMemoryRouter([{ path: '*', element: <NavigasiBawah lencanaChat={3} /> }], {
      initialEntries: ['/chat'],
    });
    render(<RouterProvider router={router} />);
    const tautan = screen.getAllByRole('link');
    expect(tautan.map((t) => t.getAttribute('href'))).toEqual([
      '/beranda',
      '/kebun',
      '/pesanan',
      '/belajar',
      '/chat',
    ]);
    expect(tautan[4]).toHaveAttribute('aria-current', 'page');
    expect(tautan[4]).toHaveTextContent('3');
  });
});
