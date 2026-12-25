<script setup>
import { nextTick, onBeforeUnmount, onMounted, ref, watch } from 'vue';
import { api } from '../api.js';
import { sudahLogin } from '../auth.js';
import KartuAlat from '../components/KartuAlat.vue';

const alatList = ref([]);
const kategoriList = ref([]);
const meta = ref({ halaman: 1, ukuran: 9, total: 0, totalHalaman: 1 });

const kategoriAktif = ref(null);
const kataCari = ref('');
const hanyaTersedia = ref(false);
const urutan = ref('nama:asc');
const halaman = ref(1);

const memuat = ref(true);
const error = ref(null);

let timerCari = null;
let pengontrolRequest = null;
let sedangReset = false;

async function muatKategori() {
  try {
    const hasil = await api('/kategori');
    kategoriList.value = hasil.data;
  } catch {
    // Jika kategori gagal dimuat, katalog tetap bisa tampil
  }
}

async function muatAlat() {
  if (pengontrolRequest) pengontrolRequest.abort();
  const pengontrol = new AbortController();
  pengontrolRequest = pengontrol;

  memuat.value = true;
  error.value = null;

  try {
    const [urutkan, arah] = urutan.value.split(':');
    const params = new URLSearchParams({
      halaman: String(halaman.value),
      ukuran: '9',
      urutkan,
      arah,
    });

    if (kategoriAktif.value !== null) params.set('kategoriId', String(kategoriAktif.value));
    if (kataCari.value.trim()) params.set('cari', kataCari.value.trim());
    if (hanyaTersedia.value) params.set('tersedia', 'true');

    const hasil = await api(`/alat?${params.toString()}`, { signal: pengontrol.signal });
    alatList.value = hasil.data;
    meta.value = hasil.meta;
  } catch (e) {
    if (e.name === 'AbortError') return;
    error.value = e;
  } finally {
    if (pengontrolRequest === pengontrol) {
      memuat.value = false;
    }
  }
}

function muatDariHalamanAwal() {
  if (halaman.value !== 1) {
    halaman.value = 1;
  } else {
    muatAlat();
  }
}

async function resetFilter() {
  sedangReset = true;
  clearTimeout(timerCari);
  kategoriAktif.value = null;
  kataCari.value = '';
  hanyaTersedia.value = false;
  urutan.value = 'nama:asc';
  halaman.value = 1;
  await nextTick();
  sedangReset = false;
  muatAlat();
}

watch([kategoriAktif, hanyaTersedia, urutan], () => {
  if (sedangReset) return;
  clearTimeout(timerCari);
  muatDariHalamanAwal();
});

watch(kataCari, () => {
  if (sedangReset) return;
  clearTimeout(timerCari);
  timerCari = setTimeout(muatDariHalamanAwal, 300);
});

watch(halaman, () => {
  if (sedangReset) return;
  muatAlat();
});

onMounted(() => {
  muatKategori();
  muatAlat();
});

onBeforeUnmount(() => {
  clearTimeout(timerCari);
  if (pengontrolRequest) pengontrolRequest.abort();
});
</script>

<template>
  <section class="hero">
    <div>
      <h1>Sewa Perlengkapan Outdoor &amp; Camping</h1>
      <p>
        Tenda, carrier, sleeping bag, hingga alat masak gunung siap pakai. Cek ketersediaan stok
        secara real-time dan ajukan penyewaan langsung dari sini.
      </p>
    </div>
    <div class="hero-aksi">
      <RouterLink :to="sudahLogin ? '/sewa/buat' : '/login'" class="btn btn-utama">
        {{ sudahLogin ? '+ Buat Penyewaan' : 'Login untuk Menyewa' }}
      </RouterLink>
    </div>
  </section>

  <section class="panel kontrol">
    <div class="baris-cari">
      <input
        v-model="kataCari"
        type="search"
        aria-label="Cari perlengkapan"
        placeholder="Ketik nama atau kode alat (mis. tenda, CRR-001)..."
      />
      <button v-if="kataCari" type="button" class="btn" @click="kataCari = ''">
        Bersihkan
      </button>
    </div>

    <div class="baris-filter">
      <div class="chip-kategori">
        <button
          type="button"
          class="chip"
          :class="{ aktif: kategoriAktif === null }"
          @click="kategoriAktif = null"
        >
          Semua
        </button>
        <button
          v-for="k in kategoriList"
          :key="k.id"
          type="button"
          class="chip"
          :class="{ aktif: kategoriAktif === k.id }"
          @click="kategoriAktif = k.id"
        >
          {{ k.nama }} ({{ k._count?.alat ?? 0 }})
        </button>
      </div>

      <div class="filter-kanan">
        <label class="cek-tersedia">
          <input v-model="hanyaTersedia" type="checkbox" />
          <span>Hanya siap sewa</span>
        </label>

        <select v-model="urutan" aria-label="Urutkan alat" class="pilih-urut">
          <option value="nama:asc">Nama (A-Z)</option>
          <option value="hargaPerHari:asc">Harga Termurah</option>
          <option value="hargaPerHari:desc">Harga Termahal</option>
          <option value="stokTersedia:desc">Stok Terbanyak</option>
        </select>
      </div>
    </div>
  </section>

  <div v-if="memuat" class="kotak-info">Memuat katalog perlengkapan...</div>

  <div v-else-if="error" class="pesan-error">
    <p>{{ error.message }}</p>
    <button type="button" class="btn btn-kecil" @click="muatAlat">Coba lagi</button>
  </div>

  <div v-else-if="alatList.length === 0" class="kotak-info">
    <p>Tidak ada perlengkapan yang cocok dengan filter saat ini.</p>
    <button type="button" class="btn btn-kecil" @click="resetFilter">Reset Filter</button>
  </div>

  <template v-else>
    <p class="teks-redup ringkasan">
      Menampilkan {{ alatList.length }} dari {{ meta.total }} alat (Halaman {{ meta.halaman }} dari
      {{ meta.totalHalaman }})
    </p>

    <div class="grid-katalog">
      <KartuAlat v-for="alat in alatList" :key="alat.id" :alat="alat" />
    </div>

    <div v-if="meta.totalHalaman > 1" class="paginasi">
      <button
        type="button"
        class="btn btn-kecil"
        :disabled="halaman <= 1"
        @click="halaman--"
      >
        &larr; Sebelumnya
      </button>
      <span class="teks-redup">Halaman {{ meta.halaman }} / {{ meta.totalHalaman }}</span>
      <button
        type="button"
        class="btn btn-kecil"
        :disabled="halaman >= meta.totalHalaman"
        @click="halaman++"
      >
        Berikutnya &rarr;
      </button>
    </div>
  </template>
</template>

<style scoped>
.hero {
  background: linear-gradient(135deg, #14532d 0%, #15803d 100%);
  color: #ffffff;
  border-radius: 14px;
  padding: 26px 24px;
  margin-bottom: 20px;
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 20px;
  flex-wrap: wrap;
}

.hero h1 {
  color: #ffffff;
  margin: 0 0 6px;
  font-size: 1.6rem;
}

.hero p {
  margin: 0;
  color: #dcfce7;
  max-width: 620px;
  font-size: 0.95rem;
}

.hero-aksi .btn-utama {
  background: #ffffff;
  color: #14532d;
  border-color: #ffffff;
}

.hero-aksi .btn-utama:hover {
  background: #f0fdf4;
}

.kontrol {
  margin-bottom: 18px;
  display: grid;
  gap: 14px;
}

.baris-cari {
  display: flex;
  gap: 8px;
}

.baris-cari input {
  flex: 1;
}

.baris-filter {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  justify-content: space-between;
  gap: 12px;
}

.chip-kategori {
  display: flex;
  flex-wrap: wrap;
  gap: 6px;
}

.chip {
  padding: 6px 12px;
  border-radius: 9999px;
  border: 1px solid var(--garis);
  background: #fff;
  color: var(--teks);
  font-size: 0.84rem;
  font-weight: 600;
  cursor: pointer;
}

.chip.aktif {
  background: var(--utama);
  border-color: var(--utama);
  color: #fff;
}

.filter-kanan {
  display: flex;
  align-items: center;
  gap: 12px;
  flex-wrap: wrap;
}

.cek-tersedia {
  display: inline-flex;
  align-items: center;
  gap: 6px;
  font-size: 0.88rem;
  white-space: nowrap;
  cursor: pointer;
}

.cek-tersedia input {
  width: auto;
}

.pilih-urut {
  width: auto;
  min-width: 165px;
}

.ringkasan {
  margin: 0 0 12px;
}

.grid-katalog {
  display: grid;
  grid-template-columns: repeat(auto-fill, minmax(280px, 1fr));
  gap: 16px;
}

.paginasi {
  margin-top: 22px;
  display: flex;
  align-items: center;
  justify-content: center;
  gap: 14px;
}

@media (max-width: 600px) {
  .hero {
    padding: 20px 16px;
  }

  .hero h1 {
    font-size: 1.35rem;
  }

  .baris-cari {
    flex-direction: column;
  }
}
</style>
