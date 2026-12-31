# Empat Saudara Farma

Kode website apotek online [empatsaudarafarma.com](https://empatsaudarafarma.com): katalog, keranjang, checkout, dan admin panel untuk mengelola produk dan pesanan.

Data toko dan gambar selain logo di repo ini hanya contoh; yang asli dipasang saat deploy. Tampilan toko mengikuti situs referensi yang diminta klien.

**Stack:** Next.js 16 (App Router, Server Actions) · React 19 · Tailwind CSS 4 · PostgreSQL · Prisma 7

## Fitur

**Toko:** kategori, filter dan pencarian dengan saran otomatis, detail produk, ulasan, keranjang, checkout (transfer bank / COD), unggah bukti transfer, akun pelanggan, dan pesan lewat WhatsApp.

**Admin (`/admin`):** produk (import/export CSV, stok, aksi massal), kategori bertingkat, pesanan (verifikasi bukti transfer, resi, invoice), pelanggan, ulasan, banner, ongkir, serta pengguna admin dan staf.

## Menjalankan secara lokal

```bash
pnpm install
cp .env.example .env  # isi ADMIN_EMAIL dan ADMIN_PASSWORD
pnpm db:start         # Postgres lokal lewat `prisma dev`
pnpm db:migrate
pnpm db:seed          # akun admin dan tarif ongkir awal
pnpm dev
```

Toko ada di http://localhost:3000 dan admin di http://localhost:3000/admin. Katalog awalnya kosong; isi lewat admin.

## Deploy

Push ke `main` membangun situs dan mengunggahnya ke cPanel lewat `.github/workflows/deploy.yml`. Data toko diambil dari Secret `STORE_DEFAULTS`, dan gambar asli dari folder `site-assets/` di server. Untuk mengganti gambar situs, ganti file di folder itu lalu jalankan deploy.

## Struktur

```
app/(shop)/      halaman toko
app/admin/       admin panel
app/actions/     server actions toko (admin: app/admin/actions/)
lib/             db, auth, katalog, keranjang, ongkir, CSV, penyimpanan file
components/      komponen UI
prisma/          schema, migrasi, seed
```
