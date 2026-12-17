/**
 * Benar mulai titik patah `lg` (1024px, D-16). Dipakai bila isi yang sama harus pindah tempat antara
 * HP dan desktop (mis. formulir ukuran di kolom isi vs panel samping) tanpa dirender dua kali.
 */
import { useEffect, useState } from 'react';

const KUERI = '(min-width: 1024px)';
/** Titik patah `xl` (1280px): Beranda tiga kolom. */
export const KUERI_XL = '(min-width: 1280px)';

export function useLayarLebar(kueri: string = KUERI): boolean {
  const [lebar, setLebar] = useState(
    () => typeof window !== 'undefined' && !!window.matchMedia?.(kueri).matches,
  );
  useEffect(() => {
    const m = window.matchMedia?.(kueri);
    if (!m) return;
    const ubah = () => setLebar(m.matches);
    m.addEventListener('change', ubah);
    return () => m.removeEventListener('change', ubah);
  }, [kueri]);
  return lebar;
}
