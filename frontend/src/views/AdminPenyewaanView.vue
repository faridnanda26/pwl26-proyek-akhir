<script setup>
import { computed, onMounted, ref, watch } from 'vue';
import { api } from '../api.js';
import BadgeStatus from '../components/BadgeStatus.vue';
import { DAFTAR_STATUS, LABEL_STATUS, formatRupiah, formatTanggal } from '../utils/format.js';

const tabAktif = ref('penyewaan');

const penyewaanList = ref([]);
const filterStatus = ref('');
const memuatSewa = ref(true);
const errorSewa = ref(null);
const memprosesId = ref(null);

const penggunaList = ref([]);
const memuatUser = ref(false);
const errorUser = ref(null);

const pesanSukses = ref(null);
const pesanError = ref(null);

const ringkasan = computed(() => {
  const hitung = { menunggu: 0, disetujui: 0, dipinjam: 0, selesai: 0 };
  for (const p of penyewaanList.value) {
    if (p.status in hitung) hitung[p.status]++;
  }
  return hitung;
});

async function muatPenyewaan() {
  memuatSewa.value = true;
  errorSewa.value = null;
  try {
    const query = filterStatus.value ? `?status=${filterStatus.value}` : '';
    const hasil = await api('/penyewaan' + query);
    penyewaanList.value = hasil.data;
  } catch (e) {
    errorSewa.value = e;
  } finally {
    memuatSewa.value = false;
  }
}

async function muatPengguna() {
  memuatUser.value = true;
  errorUser.value = null;
  try {
    const hasil = await api('/users');
    penggunaList.value = hasil.data;
  } catch (e) {
    errorUser.value = e;
  } finally {
    memuatUser.value = false;
  }
}

async function ubahStatus(p, statusBaru) {
  const catatanStok =
    statusBaru === 'selesai' || statusBaru === 'dibatalkan'
      ? ' Stok alat akan dikembalikan secara otomatis.'
      : '';

  if (!confirm(`Ubah booking ${p.kodeBooking} menjadi "${LABEL_STATUS[statusBaru]}"?${catatanStok}`)) {
    return;
  }

  pesanSukses.value = null;
  pesanError.value = null;
  memprosesId.value = p.id;

  try {
    await api(`/penyewaan/${p.id}/status`, {
      method: 'PATCH',
      body: { status: statusBaru },
    });
    pesanSukses.value = `Booking ${p.kodeBooking} diperbarui menjadi "${LABEL_STATUS[statusBaru]}".`;
    await muatPenyewaan();
  } catch (e) {
    pesanError.value = e.message;
  } finally {
    memprosesId.value = null;
  }
}

watch(filterStatus, muatPenyewaan);

watch(tabAktif, (tab) => {
  if (tab === 'pengguna' && penggunaList.value.length === 0) {
    muatPengguna();
  }
});

onMounted(muatPenyewaan);
</script>

<template>
  <div class="baris-judul">
    <div>
      <h1>Admin — Penyewaan &amp; Pengguna</h1>
      <p class="teks-redup">Kelola persetujuan booking, pengembalian alat, dan daftar akun terdaftar.</p>
    </div>
  </div>

  <div class="tabs">
    <button
      type="button"
      class="tab"
      :class="{ aktif: tabAktif === 'penyewaan' }"
      @click="tabAktif = 'penyewaan'"
    >
      Semua Penyewaan
    </button>
    <button
      type="button"
      class="tab"
      :class="{ aktif: tabAktif === 'pengguna' }"
      @click="tabAktif = 'pengguna'"
    >
      Daftar Pengguna
    </button>
  </div>

  <p v-if="pesanSukses" class="pesan-sukses">{{ pesanSukses }}</p>
  <p v-if="pesanError" class="pesan-error">{{ pesanError }}</p>

  <template v-if="tabAktif === 'penyewaan'">
    <div v-if="!filterStatus && !memuatSewa && !errorSewa" class="grid-ringkas">
      <div class="panel kartu-angka">
        <span>Menunggu</span>
        <strong>{{ ringkasan.menunggu }}</strong>
      </div>
      <div class="panel kartu-angka">
        <span>Disetujui</span>
        <strong>{{ ringkasan.disetujui }}</strong>
      </div>
      <div class="panel kartu-angka">
        <span>Sedang Dipinjam</span>
        <strong>{{ ringkasan.dipinjam }}</strong>
      </div>
      <div class="panel kartu-angka">
        <span>Selesai</span>
        <strong>{{ ringkasan.selesai }}</strong>
      </div>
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

    <div v-if="memuatSewa" class="kotak-info">Memuat semua data penyewaan...</div>

    <div v-else-if="errorSewa" class="pesan-error">
      <p>{{ errorSewa.message }}</p>
      <button type="button" class="btn btn-kecil" @click="muatPenyewaan">Coba lagi</button>
    </div>

    <div v-else-if="penyewaanList.length === 0" class="kotak-info">
      Tidak ada transaksi penyewaan untuk filter ini.
    </div>

    <div v-else class="tabel-bungkus">
      <table class="tabel">
        <thead>
          <tr>
            <th>Kode Booking</th>
            <th>Penyewa</th>
            <th>Tanggal</th>
            <th>Item</th>
            <th>Total</th>
            <th>Status</th>
            <th>Aksi</th>
          </tr>
        </thead>
        <tbody>
          <tr v-for="p in penyewaanList" :key="p.id">
            <td>
              <RouterLink :to="`/penyewaan/${p.id}`">
                <strong>{{ p.kodeBooking }}</strong>
              </RouterLink>
            </td>
            <td>
              <div>{{ p.user?.nama }}</div>
              <small class="teks-redup">{{ p.user?.email }}</small>
            </td>
            <td>
              <div>{{ formatTanggal(p.tanggalMulai) }}</div>
              <small class="teks-redup">{{ p.lamaHari }} hari</small>
            </td>
            <td>{{ p.detailPenyewaan?.length ?? 0 }} jenis</td>
            <td><strong>{{ formatRupiah(p.totalHarga) }}</strong></td>
            <td><BadgeStatus :status="p.status" /></td>
            <td class="kolom-aksi">
              <button
                v-if="p.status === 'menunggu'"
                type="button"
                class="btn btn-utama btn-kecil"
                :disabled="memprosesId === p.id"
                @click="ubahStatus(p, 'disetujui')"
              >
                Setujui
              </button>
              <button
                v-if="p.status === 'disetujui'"
                type="button"
                class="btn btn-utama btn-kecil"
                :disabled="memprosesId === p.id"
                @click="ubahStatus(p, 'dipinjam')"
              >
                Dipinjam
              </button>
              <button
                v-if="p.status === 'dipinjam'"
                type="button"
                class="btn btn-utama btn-kecil"
                :disabled="memprosesId === p.id"
                @click="ubahStatus(p, 'selesai')"
              >
                Selesai
              </button>
              <button
                v-if="p.status === 'menunggu' || p.status === 'disetujui'"
                type="button"
                class="btn btn-bahaya btn-kecil"
                :disabled="memprosesId === p.id"
                @click="ubahStatus(p, 'dibatalkan')"
              >
                Batal
              </button>
              <RouterLink :to="`/penyewaan/${p.id}`" class="btn btn-kecil">Detail</RouterLink>
            </td>
          </tr>
        </tbody>
      </table>
    </div>
  </template>

  <template v-else>
    <div v-if="memuatUser" class="kotak-info">Memuat daftar pengguna...</div>

    <div v-else-if="errorUser" class="pesan-error">
      <p>{{ errorUser.message }}</p>
      <button type="button" class="btn btn-kecil" @click="muatPengguna">Coba lagi</button>
    </div>

    <div v-else-if="penggunaList.length === 0" class="kotak-info">Belum ada pengguna terdaftar.</div>

    <div v-else class="tabel-bungkus">
      <table class="tabel">
        <thead>
          <tr>
            <th>Nama</th>
            <th>Email</th>
            <th>No. HP</th>
            <th>Role</th>
            <th>Jumlah Penyewaan</th>
            <th>Terdaftar</th>
          </tr>
        </thead>
        <tbody>
          <tr v-for="u in penggunaList" :key="u.id">
            <td><strong>{{ u.nama }}</strong></td>
            <td>{{ u.email }}</td>
            <td>{{ u.noHp || '-' }}</td>
            <td>
              <span class="badge" :class="u.role === 'admin' ? 'badge-ungu' : 'badge-hijau'">
                {{ u.role }}
              </span>
            </td>
            <td>{{ u._count?.penyewaan ?? 0 }} transaksi</td>
            <td>{{ formatTanggal(u.createdAt) }}</td>
          </tr>
        </tbody>
      </table>
    </div>
  </template>
</template>

<style scoped>
.tabs {
  display: flex;
  gap: 8px;
  margin-bottom: 18px;
  border-bottom: 1px solid var(--garis);
  padding-bottom: 10px;
}

.tab {
  padding: 8px 16px;
  border-radius: 8px;
  border: 1px solid var(--garis);
  background: #fff;
  color: var(--teks);
  font-weight: 600;
  cursor: pointer;
}

.tab.aktif {
  background: var(--utama);
  border-color: var(--utama);
  color: #fff;
}

.grid-ringkas {
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(150px, 1fr));
  gap: 12px;
  margin-bottom: 16px;
}

.kartu-angka {
  padding: 14px 16px;
  display: grid;
  gap: 4px;
}

.kartu-angka span {
  font-size: 0.84rem;
  color: var(--teks-sekunder);
}

.kartu-angka strong {
  font-size: 1.5rem;
  color: var(--utama-gelap);
}

.filter-status {
  display: flex;
  flex-wrap: wrap;
  gap: 8px;
  margin-bottom: 16px;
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

.kolom-aksi {
  display: flex;
  flex-wrap: wrap;
  gap: 6px;
}
</style>
