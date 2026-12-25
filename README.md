# BKKku — Bursa Kerja Khusus

Aplikasi web statis untuk Bursa Kerja Khusus. Pencari kerja dapat melihat lowongan dari database Supabase, mencari dan memfilter lowongan, serta mengirim lamaran yang tersimpan ke Supabase. Dibangun dengan HTML, CSS, dan JavaScript murni tanpa framework, sehingga bisa di-host gratis di Netlify.

## Fitur

- Daftar lowongan dari Supabase (fallback ke data contoh jika database belum terhubung)
- Pencarian dan filter berdasarkan bidang
- Detail lowongan dalam modal
- Formulir lamaran: tersimpan di localStorage (riwayat) dan Supabase (tabel `applications`)
- Desain responsif untuk mobile dan desktop

## Struktur Proyek

```
bkk-app/
├── index.html
├── css/
│   └── style.css
├── js/
│   ├── config.js    # Konfigurasi Supabase (URL + publishable key)
│   ├── data.js      # Data contoh sebagai fallback
│   └── app.js       # Logika aplikasi
└── supabase/
    └── schema.sql   # Setup tabel, RLS policy, dan data seed
```

## Menjalankan Lokal

Buka `index.html` langsung di browser, atau jalankan server statis:

```
npx serve .
```

## Setup Database Supabase

1. Buat project di [supabase.com](https://supabase.com)
2. Buka **SQL Editor → New query**, paste seluruh isi `supabase/schema.sql`, lalu klik **Run**. Script ini bersifat idempotent: aman dijalankan berulang, membuat tabel jika belum ada, menyiapkan Row Level Security, dan mengisi data contoh (6 perusahaan + 6 lowongan) hanya jika tabel masih kosong.
3. Masukkan **Project URL** dan **publishable key** (Project Settings → API) ke `js/config.js`. Publishable key aman dipakai di browser karena dilindungi RLS. Jangan pernah memasukkan *secret/service key* ke kode frontend.

Tabel yang dibuat: `profiles`, `companies`, `vacancies`, `applications`. Policy yang disiapkan: lowongan aktif dan perusahaan bisa dibaca publik, lamaran hanya bisa dibuat (insert) tanpa bisa dibaca publik. Untuk production, tambahkan autentikasi agar riwayat lamaran bisa dibaca pemiliknya dan admin.

## Deploy ke Netlify

1. Push kode ke repository GitHub
2. Di Netlify: **Add new site → Import from Git**, pilih repository ini
3. Build command dikosongkan, publish directory diisi `.` (root)
4. Atau cukup drag & drop folder proyek ke [app.netlify.com/drop](https://app.netlify.com/drop)
5. Setiap push ke branch yang di-deploy akan memicu redeploy otomatis
