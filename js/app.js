const $ = (sel) => document.querySelector(sel);
const $$ = (sel) => document.querySelectorAll(sel);

const STORAGE_KEY = 'bkk_lamarans';

let supabase = null;
let vacancies = LOWONGAN_DATA;
let usingRemoteData = false;

function getLamarans() {
  try {
    return JSON.parse(localStorage.getItem(STORAGE_KEY)) || [];
  } catch {
    return [];
  }
}

function saveLamaran(data) {
  const lamarans = getLamarans();
  lamarans.unshift(data);
  localStorage.setItem(STORAGE_KEY, JSON.stringify(lamarans));
}

function formatDate(iso) {
  return new Date(iso).toLocaleDateString('id-ID', { day: 'numeric', month: 'long', year: 'numeric' });
}

function lowonganById(id) {
  return vacancies.find((l) => String(l.id) === String(id));
}

function initSupabase() {
  const cfg = window.BKK_CONFIG;
  if (!cfg || !cfg.supabaseUrl || !cfg.supabaseKey || typeof supabaseJs === 'undefined') {
    return null;
  }
  return supabaseJs.createClient(cfg.supabaseUrl, cfg.supabaseKey);
}

async function fetchVacancies() {
  if (!supabase) return;
  const { data, error } = await supabase
    .from('vacancies')
    .select('*, companies(nama, bidang)')
    .eq('aktif', true)
    .order('created_at', { ascending: false });
  if (error || !data || !data.length) return;
  vacancies = data.map((row) => ({
    id: row.id,
    judul: row.judul,
    perusahaan: row.companies ? row.companies.nama : 'Perusahaan mitra',
    lokasi: row.lokasi,
    bidang: row.bidang || (row.companies && row.companies.bidang) || 'Lainnya',
    tipe: row.tipe,
    gaji: row.gaji || 'Hubungi perusahaan',
    deskripsi: row.deskripsi || '',
    persyaratan: Array.isArray(row.persyaratan) ? row.persyaratan : [],
    postedAt: row.created_at
  }));
  usingRemoteData = true;
}

function renderStats() {
  const companies = new Set(vacancies.map((l) => l.perusahaan)).size;
  $('#statLowongan').textContent = vacancies.length;
  $('#statPerusahaan').textContent = companies;
  $('#statLamaran').textContent = getLamarans().length;
}

function cardTemplate(l) {
  return `
    <article class="card">
      <div class="card-top">
        <div class="logo-badge">${l.perusahaan.charAt(0)}</div>
        <span class="tag">${l.bidang}</span>
      </div>
      <h3>${l.judul}</h3>
      <p class="company">${l.perusahaan}</p>
      <div class="meta">
        <span>${l.lokasi}</span>
        <span>${l.tipe}</span>
      </div>
      <p class="salary">${l.gaji}</p>
      <button class="btn btn-outline detail-btn" data-id="${l.id}">Detail &amp; Lamar</button>
    </article>
  `;
}

function renderLowongan(list = vacancies) {
  const grid = $('#lowonganGrid');
  if (!list.length) {
    grid.innerHTML = '<p class="empty">Lowongan tidak ditemukan. Coba kata kunci lain.</p>';
    return;
  }
  grid.innerHTML = list.map(cardTemplate).join('');
  $$('.detail-btn').forEach((btn) => {
    btn.addEventListener('click', () => openModal(btn.dataset.id));
  });
}

function renderFilterBidang() {
  const bidangList = [...new Set(vacancies.map((l) => l.bidang))];
  $('#filterBidang').innerHTML = '<option value="">Semua bidang</option>' + bidangList.map(
    (b) => `<option value="${b}">${b}</option>`
  ).join('');
}

function renderLowonganOptions() {
  $('#lamaranLowongan').innerHTML = '<option value="">Pilih lowongan</option>' + vacancies.map(
    (l) => `<option value="${l.id}">${l.judul} — ${l.perusahaan}</option>`
  ).join('');
}

function renderRiwayat() {
  const box = $('#riwayatLamaran');
  const lamarans = getLamarans();
  if (!lamarans.length) {
    box.innerHTML = '<p class="empty">Belum ada lamaran. Silakan kirim lamaran pertama Anda.</p>';
    return;
  }
  box.innerHTML = lamarans.map((item) => {
    const low = lowonganById(item.lowonganId);
    return `
      <div class="riwayat-item">
        <strong>${low ? low.judul : 'Lowongan'}${low ? ' — ' + low.perusahaan : ''}</strong>
        <small>${item.nama} · ${formatDate(item.tanggal)}</small>
        <br>
        <span class="status">${item.status}</span>
      </div>
    `;
  }).join('');
}

function openModal(id) {
  const l = lowonganById(id);
  if (!l) return;
  const persyaratanHtml = l.persyaratan && l.persyaratan.length
    ? `<p><strong>Persyaratan:</strong></p><ul>${l.persyaratan.map((p) => `<li>${p}</li>`).join('')}</ul>`
    : '';
  $('#modalBody').innerHTML = `
    <span class="tag">${l.bidang}</span>
    <h3>${l.judul}</h3>
    <p class="meta">${l.perusahaan} · ${l.lokasi} · ${l.tipe}</p>
    <p class="salary">${l.gaji}</p>
    <p>${l.deskripsi}</p>
    ${persyaratanHtml}
    <p><small>Dipublikasikan ${formatDate(l.postedAt)}</small></p>
    <button class="btn btn-primary" id="modalLamar">Lamar Sekarang</button>
  `;
  $('#modalOverlay').classList.add('open');
  $('#modalLamar').addEventListener('click', () => {
    closeModal();
    $('#lamaranLowongan').value = String(l.id);
    $('#lamaran').scrollIntoView({ behavior: 'smooth' });
  });
}

function closeModal() {
  $('#modalOverlay').classList.remove('open');
}

let toastTimer;
function showToast(message) {
  const toast = $('#toast');
  toast.textContent = message;
  toast.classList.add('show');
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => toast.classList.remove('show'), 3000);
}

function applyFilters() {
  const keyword = $('#searchLowongan').value.toLowerCase();
  const bidang = $('#filterBidang').value;
  const list = vacancies.filter((l) => {
    const matchKeyword = (l.judul + l.perusahaan + l.lokasi).toLowerCase().includes(keyword);
    const matchBidang = !bidang || l.bidang === bidang;
    return matchKeyword && matchBidang;
  });
  renderLowongan(list);
}

async function init() {
  supabase = initSupabase();
  await fetchVacancies();
  renderStats();
  renderLowongan();
  renderFilterBidang();
  renderLowonganOptions();
  renderRiwayat();

  $('#searchLowongan').addEventListener('input', applyFilters);
  $('#filterBidang').addEventListener('change', applyFilters);

  $('#formLamaran').addEventListener('submit', async (e) => {
    e.preventDefault();
    const data = {
      lowonganId: $('#lamaranLowongan').value,
      nama: $('#lamaranNama').value.trim(),
      email: $('#lamaranEmail').value.trim(),
      telepon: $('#lamaranTelepon').value.trim(),
      pesan: $('#lamaranPesan').value.trim(),
      status: 'Meninjau',
      tanggal: new Date().toISOString()
    };
    if (!data.lowonganId) {
      showToast('Silakan pilih lowongan terlebih dahulu.');
      return;
    }
    saveLamaran(data);
    if (supabase && usingRemoteData) {
      const { error } = await supabase.from('applications').insert({
        vacancy_id: data.lowonganId,
        pesan: data.pesan,
        status: data.status
      });
      if (error) console.error('Gagal menyimpan lamaran ke Supabase:', error.message);
    }
    e.target.reset();
    renderStats();
    renderRiwayat();
    showToast('Lamaran Anda berhasil dikirim!');
  });

  $('#modalOverlay').addEventListener('click', (e) => {
    if (e.target === e.currentTarget) closeModal();
  });
  $('#modalClose').addEventListener('click', closeModal);
  document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape') closeModal();
  });

  $('#navToggle').addEventListener('click', () => $('#navMenu').classList.toggle('open'));
  $$('#navMenu a').forEach((a) => a.addEventListener('click', () => $('#navMenu').classList.remove('open')));

  $('#year').textContent = new Date().getFullYear();
}

document.addEventListener('DOMContentLoaded', init);
