# Deploy versi prod (Railway + Vercel)

Dua link lomba dari satu repo:

| | Demo | Prod |
| --- | --- | --- |
| Alamat | `tani-muda.vercel.app` | `tani-muda-app.vercel.app` (proyek Vercel kedua) |
| Data | tiruan di peramban, tombol akun demo | backend Laravel + MySQL di Railway |
| Masuk | akun demo atau daftar (kode tampil di layar) | username/email + sandi, lalu kode OTP ke email; akun data contoh langsung masuk |

Frontend prod memanggil `/api/v1/…` dan `/sanctum/…` di alamatnya sendiri; Vercel meneruskannya ke
Railway (`frontend/vercel.json`). Bagi peramban semuanya satu situs, jadi cookie sesi aman dipakai,
termasuk di iPhone.

## 1. Railway: MySQL

1. railway.app → New Project → Deploy from GitHub repo → pilih repo Tani Muda.
2. Di proyek yang sama: New → Database → MySQL.

## 2. Railway: layanan backend

Di layanan dari repo GitHub:

- **Settings → Source**: Root Directory **dikosongkan** (akar repo), Branch `prod`.
- **Settings → Networking → Generate Domain**, lalu ubah namanya menjadi **`tani-muda-api`**, sehingga
  alamatnya `https://tani-muda-production.up.railway.app`. Alamat ini sudah tertulis di
  `frontend/vercel.json`; bila nama itu tidak tersedia, kabari supaya alamat di `vercel.json` diganti.
- **Volumes → New Volume**, mount path `/app/backend/storage/app` (foto unggahan tidak hilang saat
  deploy ulang).
- **Variables** (isi sendiri, jangan ditempel di chat):

| Variabel | Nilai |
| --- | --- |
| `RAILWAY_DOCKERFILE_PATH` | `backend/Dockerfile` |
| `APP_NAME` | `Tani Muda` |
| `APP_ENV` | `production` |
| `APP_DEBUG` | `false` |
| `APP_KEY` | hasil `php artisan key:generate --show` di laptop |
| `APP_URL` | `https://tani-muda-app.vercel.app` |
| `FRONTEND_URL` | `https://tani-muda-app.vercel.app` |
| `DB_CONNECTION` | `mysql` |
| `DB_HOST` | `${{MySQL.MYSQLHOST}}` |
| `DB_PORT` | `${{MySQL.MYSQLPORT}}` |
| `DB_DATABASE` | `${{MySQL.MYSQLDATABASE}}` |
| `DB_USERNAME` | `${{MySQL.MYSQLUSER}}` |
| `DB_PASSWORD` | `${{MySQL.MYSQLPASSWORD}}` |
| `SESSION_DRIVER` | `database` |
| `SESSION_DOMAIN` | kosongkan |
| `SESSION_SECURE_COOKIE` | `true` |
| `SANCTUM_STATEFUL_DOMAINS` | `tani-muda-app.vercel.app` |
| `CACHE_STORE` | `database` |
| `QUEUE_CONNECTION` | `sync` |
| `LOG_CHANNEL` | `stderr` |
| `OTP_DRIVER` | `email` |
| `MAIL_MAILER` | `smtp` |
| `MAIL_HOST` | `smtp.gmail.com` |
| `MAIL_PORT` | `587` |
| `MAIL_USERNAME` | alamat Gmail pengirim |
| `MAIL_PASSWORD` | App Password Gmail (16 huruf, bukan sandi akun) |
| `MAIL_FROM_ADDRESS` | alamat Gmail pengirim yang sama |
| `MAIL_FROM_NAME` | `Tani Muda` |
| `SANDI_AKUN_DEMO` | sandi akun demo untuk juri (jangan dipakai di tempat lain) |
| `SEED_DATA_CONTOH` | `1` (isi wilayah dan data demo sekali saat tabel pengguna masih kosong) |
| `TAMPILKAN_RESEP_CONTOH` | `true` |
| `WILAYAH_PROVINSI_AKTIF` | `33` |
| `AI_DRIVER` | `openai` |
| `AI_BASE_URL` | `https://api.dattioai.com/v1` |
| `OPENAI_API_KEY` | key Dattio |
| `AI_MODEL_TEKS` | `glm-5.3` |
| `AI_MODEL_GAMBAR` | `deepseek-v4-flash-vision-exp` |
| `BERITA_API_KEY` | key berita (bila dipakai) |
| `VAPID_PUBLIC_KEY`, `VAPID_PRIVATE_KEY` | sama dengan `backend/.env` lokal (pengingat HP) |

**Email lewat Brevo (wajib di Railway Trial/Hobby).** Railway paket Trial dan Hobby memblokir port
SMTP, jadi Gmail SMTP tidak bisa dipakai di sana. Kirim lewat API HTTPS Brevo (gratis 300 email/hari):

1. Daftar di brevo.com.
2. Senders, Domains & Dedicated IPs → Senders → Add a sender: isi nama `Tani Muda` dan alamat email
   pengirim (boleh Gmail), lalu klik tautan verifikasi yang dikirim ke email itu.
3. SMTP & API → API Keys → Generate a new API key → salin.
4. Variabel Railway: `BREVO_API_KEY` = key tadi, `MAIL_FROM_ADDRESS` = email pengirim yang sudah
   diverifikasi, `MAIL_FROM_NAME` = `Tani Muda`. Variabel `MAIL_HOST`, `MAIL_USERNAME`,
   `MAIL_PASSWORD` tidak dipakai bila `BREVO_API_KEY` terisi.

App Password Gmail (hanya untuk SMTP di luar Railway Hobby): myaccount.google.com → Keamanan →
Verifikasi 2 Langkah (aktifkan) → myaccount.google.com/apppasswords → buat untuk "Tani Muda".

Setelah deploy pertama selesai, cek `https://tani-muda-production.up.railway.app/api/v1/kesehatan`.

## 3. Vercel: proyek prod

1. vercel.com → Add New → Project → repo yang sama.
2. Project Name `tani-muda-app`, Root Directory `frontend`, Framework Vite.
3. Build Command `npm run build`, Output Directory `dist`.
4. Settings → Git → Production Branch `prod`.
5. Environment Variables (Production):

| Variabel | Nilai |
| --- | --- |
| `VITE_SUMBER_DATA` | `http` |
| `VITE_VAPID_PUBLIC_KEY` | sama dengan `VAPID_PUBLIC_KEY` backend |
| `VITE_TAMPILKAN_RESEP_CONTOH` | `true` |

Proyek demo `tani-muda` tidak berubah: tetap dari branch `master` dengan data tiruan.

## 4. Akun untuk juri

Akun data contoh (mis. `petani-arif`, `pembeli-ratna`, `mentor-rahmat`, `admin-tani`) masuk dengan
`SANDI_AKUN_DEMO` tanpa kode OTP. Alur OTP email bisa ditunjukkan lewat Daftar akun baru dengan email
sungguhan.

## 5. Dari laptop ke MySQL Railway (opsional)

Variabel MySQL Railway → tab Connect → alamat publik (`…proxy.rlwy.net`, port tertentu). Isi di
`backend/.env` lokal (`DB_HOST`, `DB_PORT`, `DB_DATABASE`, `DB_USERNAME`, `DB_PASSWORD`). Tes backend
tetap ke MariaDB lokal (`phpunit.xml` memaksa `127.0.0.1:3306`), jadi data Railway tidak terhapus.
