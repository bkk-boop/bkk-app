# BKKku — Bursa Kerja Khusus

Aplikasi web statis untuk Bursa Kerja Khusus. Pencari kerja dapat melihat lowongan, mencari dan memfilter lowongan, serta mengirim lamaran. Dibangun dengan HTML, CSS, dan JavaScript murni tanpa framework, sehingga bisa di-host gratis di Netlify.

## Fitur

- Daftar lowongan dengan data contoh
- Pencarian dan filter berdasarkan bidang
- Detail lowongan dalam modal
- Formulir lamaran beserta riwayat lamaran (disimpan di localStorage untuk demo)
- Desain responsif untuk mobile dan desktop

## Struktur Proyek

```
bkk-app/
├── index.html
├── css/
│   └── style.css
└── js/
    ├── data.js    # Data contoh lowongan
    └── app.js     # Logika aplikasi
```

## Menjalankan Lokal

Buka `index.html` langsung di browser, atau jalankan server statis:

```
npx serve .
```

## Deploy ke Netlify

1. Push kode ke repository GitHub
2. Di Netlify: **Add new site → Import from Git**, pilih repository ini
3. Build command dikosongkan, publish directory diisi `.` (root)
4. Atau cukup drag & drop folder proyek ke [app.netlify.com/drop](https://app.netlify.com/drop)

## Integrasi Database (Supabase)

Karena ini frontend murni, database tidak diakses langsung dari browser dengan credential MySQL (tidak aman). Gunakan Supabase (PostgreSQL) yang menyediakan anon key aman dengan Row Level Security.

### Schema SQL

```sql
create table profiles (
  id uuid references auth.users primary key,
  nama text not null,
  peran text not null default 'pencari_kerja' check (peran in ('admin', 'perusahaan', 'pencari_kerja')),
  created_at timestamptz default now()
);

create table companies (
  id uuid primary key default gen_random_uuid(),
  nama text not null,
  bidang text,
  created_at timestamptz default now()
);

create table vacancies (
  id uuid primary key default gen_random_uuid(),
  company_id uuid references companies(id),
  judul text not null,
  lokasi text not null,
  tipe text not null,
  gaji text,
  deskripsi text,
  aktif boolean default true,
  created_at timestamptz default now()
);

create table applications (
  id uuid primary key default gen_random_uuid(),
  vacancy_id uuid references vacancies(id),
  applicant_id uuid references profiles(id),
  pesan text,
  status text not null default 'Meninjau' check (status in ('Meninjau', 'Diterima', 'Ditolak')),
  created_at timestamptz default now()
);
```

Aktifkan Row Level Security pada setiap tabel dan buat policy sesuai kebutuhan (misalnya lowongan aktif bisa dibaca semua orang, lamaran hanya bisa dibaca oleh pemiliknya dan admin).

### Penggunaan dari JavaScript

```html
<script src="https://cdn.jsdelivr.net/npm/@supabase/supabase-js@2"></script>
```

```js
const supabase = supabaseJs.createClient(SUPABASE_URL, SUPABASE_ANON_KEY);

const { data } = await supabase.from('vacancies').select('*, companies(nama)');
```

Simpan `SUPABASE_URL` dan `SUPABASE_ANON_KEY` sebagai environment variable di Netlify (Site settings → Environment variables). Jangan pernah menyimpan service key di kode frontend.
