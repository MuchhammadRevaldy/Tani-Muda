import { render, screen } from '@testing-library/react';
import { describe, expect, it, vi } from 'vitest';
import { AmbilFoto } from './ambil-foto';

const masukan = (c: HTMLElement) => [...c.querySelectorAll('input[type="file"]')];

describe('AmbilFoto', () => {
  it('tanpa labelGaleri: satu tombol kamera saja', () => {
    const { container } = render(
      <AmbilFoto label="Ambil foto" labelMemuat="Memuat" onFoto={vi.fn()} />,
    );
    expect(screen.getAllByRole('button')).toHaveLength(1);
    expect(masukan(container).map((x) => x.getAttribute('capture'))).toEqual(['environment']);
  });

  it('dengan labelGaleri: tombol galeri membuka pemilih berkas tanpa kamera', () => {
    const { container } = render(
      <AmbilFoto
        label="Ambil foto"
        labelGaleri="Pilih dari galeri"
        labelMemuat="Memuat"
        onFoto={vi.fn()}
      />,
    );
    const [kamera, galeri] = masukan(container) as HTMLInputElement[];
    expect(kamera?.getAttribute('capture')).toBe('environment');
    expect(galeri?.hasAttribute('capture')).toBe(false);
    expect(galeri?.accept).toBe('image/*');
    const klik = vi.spyOn(galeri!, 'click');
    screen.getByRole('button', { name: 'Pilih dari galeri' }).click();
    expect(klik).toHaveBeenCalled();
  });
});
