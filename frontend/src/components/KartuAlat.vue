<script setup>
import { computed } from 'vue';
import { formatRupiah } from '../utils/format.js';
import GambarAlat from './GambarAlat.vue';

const props = defineProps({
  alat: {
    type: Object,
    required: true,
  },
});

const siapDisewa = computed(
  () => props.alat.kondisi === 'baik' && props.alat.stokTersedia > 0,
);
</script>

<template>
  <article class="kartu-alat">
    <RouterLink :to="`/alat/${alat.id}`" class="tautan-gambar">
      <GambarAlat :src="alat.gambarUrl" :alt="alat.nama" ukuran="kartu" />
    </RouterLink>

    <div class="isi-kartu">
      <div class="kartu-atas">
        <span class="kode">{{ alat.kode }}</span>
        <span class="badge badge-abu">{{ alat.kategori?.nama ?? 'Umum' }}</span>
      </div>

      <h3 class="nama">
        <RouterLink :to="`/alat/${alat.id}`" class="tautan-judul">{{ alat.nama }}</RouterLink>
      </h3>
      <p class="deskripsi">{{ alat.deskripsi || 'Perlengkapan outdoor siap pakai.' }}</p>

      <div class="meta">
        <strong class="harga">{{ formatRupiah(alat.hargaPerHari) }} <span>/ hari</span></strong>
        <span class="badge" :class="siapDisewa ? 'badge-hijau' : 'badge-merah'">
          <template v-if="alat.kondisi !== 'baik'">Perawatan</template>
          <template v-else-if="alat.stokTersedia > 0">
            Tersedia {{ alat.stokTersedia }}/{{ alat.stokTotal }}
          </template>
          <template v-else>Stok Habis</template>
        </span>
      </div>

      <div class="aksi">
        <RouterLink :to="`/alat/${alat.id}`" class="btn btn-kecil">Detail</RouterLink>
        <RouterLink
          v-if="siapDisewa"
          :to="{ path: '/sewa/buat', query: { alatId: alat.id } }"
          class="btn btn-utama btn-kecil"
        >
          Sewa
        </RouterLink>
      </div>
    </div>
  </article>
</template>

<style scoped>
.kartu-alat {
  background: #fff;
  border: 1px solid var(--garis);
  border-radius: var(--radius);
  overflow: hidden;
  display: flex;
  flex-direction: column;
  box-shadow: 0 1px 2px rgba(15, 23, 42, 0.04);
  transition: transform 0.15s ease, box-shadow 0.15s ease;
}

.kartu-alat:hover {
  transform: translateY(-2px);
  box-shadow: 0 6px 16px rgba(15, 23, 42, 0.08);
}

.tautan-gambar {
  display: block;
}

.isi-kartu {
  padding: 14px 16px 16px;
  display: flex;
  flex-direction: column;
  gap: 10px;
  flex: 1;
}

.kartu-atas {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 8px;
}

.kode {
  font-size: 0.78rem;
  font-weight: 700;
  color: var(--teks-sekunder);
  letter-spacing: 0.04em;
}

.nama {
  margin: 0;
  font-size: 1.04rem;
  line-height: 1.35;
}

.tautan-judul {
  color: #0f172a;
  text-decoration: none;
}

.tautan-judul:hover {
  color: var(--utama);
}

.deskripsi {
  margin: 0;
  color: var(--teks-sekunder);
  font-size: 0.88rem;
  display: -webkit-box;
  -webkit-line-clamp: 2;
  -webkit-box-orient: vertical;
  overflow: hidden;
  flex: 1;
}

.meta {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 8px;
  flex-wrap: wrap;
  padding-top: 6px;
  border-top: 1px solid #f1f5f9;
}

.harga {
  color: var(--utama-gelap);
  font-size: 1rem;
}

.harga span {
  font-weight: 400;
  font-size: 0.82rem;
  color: var(--teks-sekunder);
}

.aksi {
  display: flex;
  gap: 8px;
  margin-top: 2px;
}

.aksi .btn {
  flex: 1;
}
</style>
