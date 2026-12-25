<script setup>
import { onMounted, ref, watch } from 'vue';
import { api } from '../api.js';
import { adalahAdmin } from '../auth.js';
import BadgeStatus from '../components/BadgeStatus.vue';
import { DAFTAR_STATUS, LABEL_STATUS, formatRupiah, formatTanggal } from '../utils/format.js';

const daftar = ref([]);
const filterStatus = ref('');
const memuat = ref(true);
const error = ref(null);
const pesanAksi = ref(null);
const memprosesId = ref(null);

async function muat() {
  memuat.value = true;
  error.value = null;
  try {
    const query = filterStatus.value ? `?status=${filterStatus.value}` : '';
    const hasil = await api('/penyewaan' + query);
    daftar.value = hasil.data;
  } catch (e) {
    error.value = e;
  } finally {
    memuat.value = false;
  }
}

async function batalkan(id) {
  if (!confirm('Batalkan penyewaan ini? Stok alat akan dikembalikan otomatis.')) return;
  pesanAksi.value = null;
  memprosesId.value = id;
  try {
    await api(`/penyewaan/${id}/status`, {
      method: 'PATCH',
      body: { status: 'dibatalkan' },
    });
    await muat();
  } catch (e) {
    pesanAksi.value = e.message;
  } finally {
    memprosesId.value = null;
  }
}

watch(filterStatus, muat);
onMounted(muat);
</script>

<template>
  <div class="baris-judul">
    <div>
      <h1>{{ adalahAdmin ? 'Riwayat Penyewaan' : 'Penyewaan Saya' }}</h1>
      <p class="teks-redup">Pantau status booking dan detail perlengkapan yang disewa.</p>
    </div>
    <RouterLink to="/sewa/buat" class="btn btn-utama">+ Buat Penyewaan</RouterLink>
  </div>

  <div class="filter-status">
    <button
      type="button"
      class="chip"
      :class="{ aktif: filterStatus === '' }"
      @click="filterStatus = ''"
    >
      Semua
    </button>
    <button
      v-for="s in DAFTAR_STATUS"
      :key="s"
      type="button"
      class="chip"
      :class="{ aktif: filterStatus === s }"
      @click="filterStatus = s"
    >
      {{ LABEL_STATUS[s] }}
    </button>
  </div>

  <p v-if="pesanAksi" class="pesan-error">{{ pesanAksi }}</p>

  <div v-if="memuat" class="kotak-info">Memuat daftar penyewaan...</div>

  <div v-else-if="error" class="pesan-error">
    <p>{{ error.message }}</p>
    <button type="button" class="btn btn-kecil" @click="muat">Coba lagi</button>
  </div>

  <div v-else-if="daftar.length === 0" class="kotak-info">
    <p>Belum ada data penyewaan{{ filterStatus ? ` dengan status "${LABEL_STATUS[filterStatus]}"` : '' }}.</p>
    <RouterLink to="/sewa/buat" class="btn btn-utama btn-kecil">Mulai Sewa Perlengkapan</RouterLink>
  </div>

  <div v-else class="daftar-kartu">
    <article v-for="p in daftar" :key="p.id" class="panel kartu-sewa">
      <div class="atas">
        <div>
          <strong class="kode">{{ p.kodeBooking }}</strong>
          <span class="teks-redup">
            &bull; {{ formatTanggal(p.tanggalMulai) }} s.d. {{ formatTanggal(p.tanggalSelesai) }}
            ({{ p.lamaHari }} hari)
          </span>
        </div>
        <BadgeStatus :status="p.status" />
      </div>

      <ul class="ringkas-item">
        <li v-for="d in p.detailPenyewaan" :key="d.id">
          {{ d.alat?.nama }} &times; {{ d.jumlah }} unit
        </li>
      </ul>

      <div class="bawah">
        <strong class="total">{{ formatRupiah(p.totalHarga) }}</strong>
        <div class="aksi">
          <RouterLink :to="`/penyewaan/${p.id}`" class="btn btn-kecil">Detail</RouterLink>
          <button
            v-if="p.status === 'menunggu'"
            type="button"
            class="btn btn-bahaya btn-kecil"
            :disabled="memprosesId === p.id"
            @click="batalkan(p.id)"
          >
            {{ memprosesId === p.id ? 'Membatalkan...' : 'Batalkan' }}
          </button>
        </div>
      </div>
    </article>
  </div>
</template>

<style scoped>
.filter-status {
  display: flex;
  flex-wrap: wrap;
  gap: 8px;
  margin-bottom: 18px;
}

.chip {
  padding: 6px 12px;
  border-radius: 9999px;
  border: 1px solid var(--garis);
  background: #fff;
  color: var(--teks);
  font-size: 0.85rem;
  font-weight: 600;
  cursor: pointer;
}

.chip.aktif {
  background: var(--utama);
  border-color: var(--utama);
  color: #fff;
}

.daftar-kartu {
  display: grid;
  gap: 14px;
}

.kartu-sewa {
  display: grid;
  gap: 10px;
}

.atas {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 10px;
  flex-wrap: wrap;
}

.kode {
  font-size: 1rem;
  color: #0f172a;
}

.ringkas-item {
  margin: 0;
  padding-left: 18px;
  color: var(--teks-sekunder);
  font-size: 0.9rem;
}

.bawah {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 10px;
  flex-wrap: wrap;
  padding-top: 10px;
  border-top: 1px solid #f1f5f9;
}

.total {
  font-size: 1.08rem;
  color: var(--utama-gelap);
}

.aksi {
  display: flex;
  gap: 8px;
}
</style>
