create table if not exists profiles (
  id uuid references auth.users primary key,
  nama text not null,
  peran text not null default 'pencari_kerja' check (peran in ('admin', 'perusahaan', 'pencari_kerja')),
  created_at timestamptz default now()
);

create table if not exists companies (
  id uuid primary key default gen_random_uuid(),
  nama text not null,
  bidang text,
  created_at timestamptz default now()
);

create table if not exists vacancies (
  id uuid primary key default gen_random_uuid(),
  company_id uuid references companies(id),
  judul text not null,
  lokasi text not null,
  tipe text not null,
  gaji text,
  deskripsi text,
  bidang text,
  persyaratan jsonb default '[]'::jsonb,
  aktif boolean default true,
  created_at timestamptz default now()
);

alter table vacancies add column if not exists bidang text;
alter table vacancies add column if not exists persyaratan jsonb default '[]'::jsonb;

create table if not exists applications (
  id uuid primary key default gen_random_uuid(),
  vacancy_id uuid references vacancies(id),
  applicant_id uuid references profiles(id),
  pesan text,
  status text not null default 'Meninjau' check (status in ('Meninjau', 'Diterima', 'Ditolak')),
  created_at timestamptz default now()
);

alter table companies enable row level security;
drop policy if exists "companies_public_read" on companies;
create policy "companies_public_read" on companies for select using (true);

alter table vacancies enable row level security;
drop policy if exists "vacancies_public_read" on vacancies;
create policy "vacancies_public_read" on vacancies for select using (aktif = true);

alter table applications enable row level security;
drop policy if exists "applications_public_insert" on applications;
create policy "applications_public_insert" on applications for insert with check (true);

alter table profiles enable row level security;

insert into companies (nama, bidang)
select * from (values
  ('PT Teknologi Nusantara', 'Teknologi'),
  ('CV Kreatif Mandiri', 'Kreatif'),
  ('PT Sumber Alfaria', 'Bisnis'),
  ('PT Infra Prima', 'Teknik'),
  ('Studio Visual Nusa', 'Kreatif'),
  ('PT Analytics Insight', 'Teknologi')
) as v(nama, bidang)
where not exists (select 1 from companies);

insert into vacancies (company_id, judul, lokasi, tipe, gaji, deskripsi, bidang, persyaratan)
select c.id, v.judul, v.lokasi, v.tipe, v.gaji, v.deskripsi, v.bidang, v.persyaratan::jsonb
from (values
  ('PT Teknologi Nusantara', 'Frontend Developer', 'Jakarta', 'Full-time', 'Rp8.000.000 - 15.000.000', 'Kami mencari Frontend Developer yang berpengalaman membangun antarmuka web modern dengan JavaScript dan framework populer. Anda akan bekerja dalam tim produk yang kolaboratif.', 'Teknologi', '["Menguasai HTML, CSS, dan JavaScript", "Familiar dengan React/Vue", "Pengalaman minimal 1 tahun"]'),
  ('CV Kreatif Mandiri', 'Digital Marketing Specialist', 'Bandung', 'Contract', 'Rp5.000.000 - 9.000.000', 'Bertanggung jawab mengelola kampanye pemasaran digital, konten media sosial, dan analisis performa iklan untuk berbagai klien.', 'Kreatif', '["Pengalaman digital marketing", "Mampu menganalisis data kampanye", "Kreatif dan komunikatif"]'),
  ('PT Sumber Alfaria', 'Staff Administrasi', 'Surabaya', 'Full-time', 'Rp4.500.000 - 7.000.000', 'Membantu operasional kantor, pengelolaan dokumen, dan koordinasi antar divisi di lingkungan perusahaan ritel.', 'Bisnis', '["Teliti dan rapi", "Menguasai Microsoft Office", "Fresh graduate dipersilakan"]'),
  ('PT Infra Prima', 'Teknisi Jaringan', 'Semarang', 'Full-time', 'Rp6.000.000 - 10.000.000', 'Instalasi dan pemeliharaan jaringan komputer serta infrastruktur IT di area operasional klien korporat.', 'Teknik', '["Latar belakang teknik informatika/jaringan", "Menguasai konfigurasi router dan switch", "Siap ditugaskan ke lapangan"]'),
  ('Studio Visual Nusa', 'Graphic Designer (Internship)', 'Yogyakarta', 'Internship', 'Uang saku + mentoring', 'Program magang untuk desainer grafis pemula. Anda akan dibimbing langsung oleh desainer senior dan terlibat dalam proyek branding klien.', 'Kreatif', '["Menguasai tools desain (Illustrator/Figma)", "Portofolio desain", "Semangat belajar tinggi"]'),
  ('PT Analytics Insight', 'Data Analyst', 'Jakarta', 'Contract', 'Rp9.000.000 - 16.000.000', 'Mengolah dan menganalisis data bisnis untuk menghasilkan insight yang mendukung pengambilan keputusan perusahaan.', 'Teknologi', '["Menguasai SQL dan Excel", "Familiar dengan Python/R", "Kemampuan visualisasi data"]')
) as v(perusahaan, judul, lokasi, tipe, gaji, deskripsi, bidang, persyaratan)
join companies c on c.nama = v.perusahaan
where not exists (select 1 from vacancies);
