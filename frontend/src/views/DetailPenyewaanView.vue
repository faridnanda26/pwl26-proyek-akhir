<script setup>
import { ref, watch } from 'vue';
import { useRoute } from 'vue-router';
import { api } from '../api.js';
import { adalahAdmin } from '../auth.js';
import BadgeStatus from '../components/BadgeStatus.vue';
import GambarAlat from '../components/GambarAlat.vue';
import { LABEL_STATUS, formatRupiah, formatTanggal } from '../utils/format.js';

const route = useRoute();
const penyewaan = ref(null);
const memuat = ref(true);
const error = ref(null);
const pesanSukses = ref(null);
const pesanError = ref(null);
const memproses = ref(false);

async function muat(id) {
  memuat.value = true;
  error.value = null;
  try {
    const hasil = await api(`/penyewaan/${id}`);
    penyewaan.value = hasil.data;
  } catch (e) {
    error.value = e;
  } finally {
    memuat.value = false;
  }
}

async function ubahStatus(statusBaru) {
  const catatanStok =
    statusBaru === 'selesai' || statusBaru === 'dibatalkan'
      ? ' Stok alat akan otomatis dikembalikan.'
      : '';

  if (!confirm(`Ubah status penyewaan menjadi "${LABEL_STATUS[statusBaru]}"?${catatanStok}`)) {
    return;
  }

  pesanSukses.value = null;
  pesanError.value = null;
  memproses.value = true;

  try {
    const hasil = await api(`/penyewaan/${penyewaan.value.id}/status`, {
      method: 'PATCH',
      body: { status: statusBaru },
    });
    penyewaan.value = hasil.data;
    pesanSukses.value = `Status berhasil diperbarui menjadi "${LABEL_STATUS[statusBaru]}".`;
  } catch (e) {
    pesanError.value = e.message;
  } finally {
    memproses.value = false;
  }
}

watch(() => route.params.id, muat, { immediate: true });
</script>

<template>
  <p class="kembali">
    <RouterLink :to="adalahAdmin ? '/admin/penyewaan' : '/penyewaan'">
      &larr; Kembali ke Daftar Penyewaan
    </RouterLink>
  </p>

  <div v-if="memuat" class="kotak-info">Memuat detail penyewaan...</div>

  <div v-else-if="error" class="pesan-error">
    <p>{{ error.message }}</p>
    <button type="button" class="btn btn-kecil" @click="muat(route.params.id)">Coba lagi</button>
  </div>

  <div v-else-if="penyewaan" class="detail-bungkus">
    <p v-if="pesanSukses" class="pesan-sukses">{{ pesanSukses }}</p>
    <p v-if="pesanError" class="pesan-error">{{ pesanError }}</p>

    <section class="panel">
      <div class="kepala">
        <div>
          <span class="teks-redup">Kode Booking</span>
          <h1>{{ penyewaan.kodeBooking }}</h1>
        </div>
        <BadgeStatus :status="penyewaan.status" />
      </div>

      <div class="grid-info">
        <div>
          <span class="label">Penyewa</span>
          <strong>{{ penyewaan.user?.nama }}</strong>
          <div class="teks-redup">{{ penyewaan.user?.email }}</div>
          <div v-if="penyewaan.user?.noHp" class="teks-redup">HP: {{ penyewaan.user.noHp }}</div>
        </div>

        <div>
          <span class="label">Jadwal Sewa</span>
          <strong>
            {{ formatTanggal(penyewaan.tanggalMulai) }} s.d.
            {{ formatTanggal(penyewaan.tanggalSelesai) }}
          </strong>
          <div class="teks-redup">Durasi: {{ penyewaan.lamaHari }} hari</div>
        </div>

        <div>
          <span class="label">Total Biaya</span>
          <strong class="total">{{ formatRupiah(penyewaan.totalHarga) }}</strong>
          <div class="teks-redup">Dibuat: {{ formatTanggal(penyewaan.createdAt) }}</div>
        </div>
      </div>

      <p v-if="penyewaan.catatan" class="catatan">
        <strong>Catatan:</strong> {{ penyewaan.catatan }}
      </p>

      <div class="aksi-status">
        <template v-if="adalahAdmin">
          <button
            v-if="penyewaan.status === 'menunggu'"
            type="button"
            class="btn btn-utama"
            :disabled="memproses"
            @click="ubahStatus('disetujui')"
          >
            Setujui Penyewaan
          </button>
          <button
            v-if="penyewaan.status === 'disetujui'"
            type="button"
            class="btn btn-utama"
            :disabled="memproses"
            @click="ubahStatus('dipinjam')"
          >
            Tandai Sedang Dipinjam
          </button>
          <button
            v-if="penyewaan.status === 'dipinjam'"
            type="button"
            class="btn btn-utama"
            :disabled="memproses"
            @click="ubahStatus('selesai')"
          >
            Tandai Selesai &amp; Kembalikan Stok
          </button>
          <button
            v-if="penyewaan.status === 'menunggu' || penyewaan.status === 'disetujui'"
            type="button"
            class="btn btn-bahaya"
            :disabled="memproses"
            @click="ubahStatus('dibatalkan')"
          >
            Batalkan Penyewaan
          </button>
        </template>

        <template v-else>
          <button
            v-if="penyewaan.status === 'menunggu'"
            type="button"
            class="btn btn-bahaya"
            :disabled="memproses"
            @click="ubahStatus('dibatalkan')"
          >
            Batalkan Penyewaan
          </button>
        </template>
      </div>
    </section>

    <section>
      <h2>Rincian Alat Disewa</h2>
      <div class="tabel-bungkus">
        <table class="tabel">
          <thead>
            <tr>
              <th>Kode</th>
              <th>Nama Alat</th>
              <th>Kategori</th>
              <th>Harga / Hari</th>
              <th>Jumlah</th>
              <th>Durasi</th>
              <th>Subtotal</th>
            </tr>
          </thead>
          <tbody>
            <tr v-for="d in penyewaan.detailPenyewaan" :key="d.id">
              <td>{{ d.alat?.kode }}</td>
              <td>
                <div class="sel-alat">
                  <GambarAlat :src="d.alat?.gambarUrl" :alt="d.alat?.nama || 'Alat'" ukuran="thumbnail" />
                  <RouterLink :to="`/alat/${d.alatId}`">{{ d.alat?.nama }}</RouterLink>
                </div>
              </td>
              <td>{{ d.alat?.kategori?.nama ?? '-' }}</td>
              <td>{{ formatRupiah(d.hargaSatuan) }}</td>
              <td>{{ d.jumlah }} unit</td>
              <td>{{ penyewaan.lamaHari }} hari</td>
              <td><strong>{{ formatRupiah(d.subtotal) }}</strong></td>
            </tr>
          </tbody>
          <tfoot>
            <tr>
              <td colspan="6" class="kanan"><strong>Total Keseluruhan</strong></td>
              <td><strong class="total">{{ formatRupiah(penyewaan.totalHarga) }}</strong></td>
            </tr>
          </tfoot>
        </table>
      </div>
    </section>
  </div>
</template>

<style scoped>
.kembali {
  margin: 0 0 14px;
}

.detail-bungkus {
  display: grid;
  gap: 20px;
}

.kepala {
  display: flex;
  align-items: flex-start;
  justify-content: space-between;
  gap: 12px;
  flex-wrap: wrap;
  margin-bottom: 16px;
}

.kepala h1 {
  margin: 2px 0 0;
  font-size: 1.5rem;
}

.grid-info {
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(210px, 1fr));
  gap: 16px;
  padding: 14px 0;
  border-top: 1px solid var(--garis);
  border-bottom: 1px solid var(--garis);
}

.label {
  display: block;
  font-size: 0.8rem;
  color: var(--teks-sekunder);
  margin-bottom: 4px;
}

.total {
  color: var(--utama-gelap);
  font-size: 1.15rem;
}

.catatan {
  margin: 14px 0 0;
  background: var(--latar);
  padding: 10px 12px;
  border-radius: 8px;
  font-size: 0.92rem;
}

.aksi-status {
  margin-top: 16px;
  display: flex;
  flex-wrap: wrap;
  gap: 10px;
}

.kanan {
  text-align: right;
}

.sel-alat {
  display: flex;
  align-items: center;
  gap: 10px;
}
</style>
