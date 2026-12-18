/**
 * Pilih jam "HH:MM" dengan dua pilihan bertema Tani Muda (Jam dan Menit), menggantikan
 * <input type="time"> yang di HP memakai pemilih bawaan sistem dan tidak mengikuti tema.
 * Jam dibatasi `min`–`maks`; menit berkelipatan `langkahMenit`.
 */
import { PesanKolom } from './kolom-isian';
import { PilihanDropdown } from './pilihan-dropdown';

const duaAngka = (n: number) => String(n).padStart(2, '0');

export function PilihJam({
  label,
  nilai,
  onUbah,
  min = '00:00',
  maks = '23:59',
  langkahMenit = 5,
  galat,
  className,
}: {
  /** Nama kolom untuk pembaca layar, mis. "Jam pengingat pagi, ketik sendiri". */
  label: string;
  nilai: string;
  onUbah: (jam: string) => void;
  min?: string;
  maks?: string;
  langkahMenit?: number;
  galat?: string | null;
  className?: string;
}) {
  const [jam = '07', menit = '00'] = nilai.split(':');
  const jamMin = Number(min.slice(0, 2));
  const jamMaks = Number(maks.slice(0, 2));
  const daftarJam = Array.from({ length: jamMaks - jamMin + 1 }, (_, i) => duaAngka(jamMin + i));
  if (!daftarJam.includes(jam)) daftarJam.push(jam);
  const daftarMenit = Array.from({ length: Math.ceil(60 / langkahMenit) }, (_, i) =>
    duaAngka(i * langkahMenit),
  );
  if (!daftarMenit.includes(menit)) daftarMenit.push(menit);
  daftarJam.sort();
  daftarMenit.sort();

  return (
    <div className={className}>
      <div role="group" aria-label={label} className="grid max-w-xs grid-cols-2 gap-3">
        <PilihanDropdown
          label="Jam"
          nilai={jam}
          onChange={(j) => onUbah(`${j}:${menit}`)}
          pilihan={daftarJam.map((j) => ({ nilai: j, label: j }))}
        />
        <PilihanDropdown
          label="Menit"
          nilai={menit}
          onChange={(m) => onUbah(`${jam}:${m}`)}
          pilihan={daftarMenit.map((m) => ({ nilai: m, label: m }))}
        />
      </div>
      {galat ? <PesanKolom id={`galat-${label}`} galat={galat} /> : null}
    </div>
  );
}
