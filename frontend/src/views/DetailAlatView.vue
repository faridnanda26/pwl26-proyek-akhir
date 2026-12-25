<script setup>
import { computed, ref, watch } from 'vue';
import { useRoute } from 'vue-router';
import { api } from '../api.js';
import { adalahAdmin } from '../auth.js';
import GambarAlat from '../components/GambarAlat.vue';
import { formatRupiah } from '../utils/format.js';

const route = useRoute();
const alat = ref(null);
const memuat = ref(true);
const error = ref(null);

const siapDisewa = computed(
  () => alat.value && alat.value.kondisi === 'baik' && alat.value.stokTersedia > 0,
);

async function muat(id) {
  memuat.value = true;
  error.value = null;
  try {
    const hasil = await api(`/alat/${id}`);
    alat.value = hasil.data;
  } catch (e) {
    error.value = e;
  } finally {
    memuat.value = false;
  }
}

watch(() => route.params.id, muat, { immediate: true });
</script>

<template>
  <p class="kembali">
    <RouterLink to="/">&larr; Kembali ke Katalog Alat</RouterLink>
  </p>

  <div v-if="memuat" class="kotak-info">Memuat detail perlengkapan...</div>

  <div v-else-if="error" class="pesan-error">
    <p>{{ error.message }}</p>
    <button type="button" class="btn btn-kecil" @click="muat(route.params.id)">Coba lagi</button>
  </div>

  <article v-else-if="alat" class="panel detail-kartu">
    <div class="grid-detail">
      <div class="kolom-foto">
        <GambarAlat :src="alat.gambarUrl" :alt="alat.nama" ukuran="detail" />
      </div>

      <div class="kolom-info">
        <div class="kepala">
          <div>
            <span class="kode">{{ alat.kode }}</span>
            <h1>{{ alat.nama }}</h1>
          </div>
          <span class="badge badge-abu">{{ alat.kategori?.nama ?? 'Umum' }}</span>
        </div>

        <p class="deskripsi">
          {{ alat.deskripsi || 'Belum ada deskripsi tambahan untuk alat ini.' }}
        </p>

        <div class="grid-spesifikasi">
          <div class="kotak-spec">
            <span class="label">Harga Sewa</span>
            <strong class="nilai harga">{{ formatRupiah(alat.hargaPerHari) }} / hari</strong>
          </div>

          <div class="kotak-spec">
            <span class="label">Ketersediaan Stok</span>
            <strong class="nilai">{{ alat.stokTersedia }} tersedia dari {{ alat.stokTotal }} unit</strong>
          </div>

          <div class="kotak-spec">
            <span class="label">Kondisi</span>
            <div>
              <span class="badge" :class="alat.kondisi === 'baik' ? 'badge-hijau' : 'badge-kuning'">
                {{ alat.kondisi === 'baik' ? 'Baik (Siap Sewa)' : 'Sedang Perawatan' }}
              </span>
            </div>
          </div>
        </div>

        <div class="aksi">
          <RouterLink
            v-if="siapDisewa"
            :to="{ path: '/sewa/buat', query: { alatId: alat.id } }"
            class="btn btn-utama"
          >
            Sewa Alat Ini
          </RouterLink>
          <button v-else type="button" class="btn" disabled>
            {{ alat.kondisi !== 'baik' ? 'Sedang dalam Perawatan' : 'Stok Sedang Habis' }}
          </button>

          <RouterLink v-if="adalahAdmin" to="/admin/inventaris" class="btn">
            Kelola di Admin Inventaris
          </RouterLink>
        </div>
      </div>
    </div>
  </article>
</template>

<style scoped>
.kembali {
  margin: 0 0 14px;
}

.grid-detail {
  display: grid;
  grid-template-columns: minmax(260px, 420px) 1fr;
  gap: 24px;
  align-items: start;
}

.kepala {
  display: flex;
  justify-content: space-between;
  align-items: flex-start;
  gap: 12px;
  flex-wrap: wrap;
}

.kode {
  display: inline-block;
  font-size: 0.82rem;
  font-weight: 700;
  color: var(--teks-sekunder);
  margin-bottom: 4px;
}

.kepala h1 {
  margin: 0;
  font-size: 1.5rem;
}

.deskripsi {
  margin: 14px 0 20px;
  color: var(--teks-sekunder);
  line-height: 1.65;
}

.grid-spesifikasi {
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(170px, 1fr));
  gap: 12px;
  margin-bottom: 22px;
}

.kotak-spec {
  background: var(--latar);
  border: 1px solid var(--garis);
  border-radius: 8px;
  padding: 12px 14px;
  display: grid;
  gap: 4px;
}

.kotak-spec .label {
  font-size: 0.8rem;
  color: var(--teks-sekunder);
}

.kotak-spec .nilai {
  font-size: 1rem;
}

.kotak-spec .harga {
  color: var(--utama-gelap);
}

.aksi {
  display: flex;
  flex-wrap: wrap;
  gap: 10px;
}

@media (max-width: 780px) {
  .grid-detail {
    grid-template-columns: 1fr;
  }
}
</style>
