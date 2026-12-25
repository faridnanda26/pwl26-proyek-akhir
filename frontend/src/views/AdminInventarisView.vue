<script setup>
import { onMounted, ref } from 'vue';
import { api } from '../api.js';
import FormAlat from '../components/FormAlat.vue';
import FormKategori from '../components/FormKategori.vue';
import GambarAlat from '../components/GambarAlat.vue';
import { formatRupiah } from '../utils/format.js';

const tabAktif = ref('alat');

const alatList = ref([]);
const kategoriList = ref([]);
const memuat = ref(true);
const errorMuat = ref(null);

const pesanSukses = ref(null);
const pesanError = ref(null);

// State form alat
const tampilFormAlat = ref(false);
const alatDiedit = ref(null);
const mengirimAlat = ref(false);
const errorFormAlat = ref(null);

// State form kategori
const kategoriDiedit = ref(null);
const mengirimKategori = ref(false);
const errorFormKategori = ref(null);

async function muatSemua() {
  memuat.value = true;
  errorMuat.value = null;
  try {
    const [resAlat, resKategori] = await Promise.all([
      api('/alat?ukuran=100&urutkan=kode&arah=asc'),
      api('/kategori'),
    ]);
    alatList.value = resAlat.data;
    kategoriList.value = resKategori.data;
  } catch (e) {
    errorMuat.value = e;
  } finally {
    memuat.value = false;
  }
}

function bukaTambahAlat() {
  alatDiedit.value = null;
  errorFormAlat.value = null;
  tampilFormAlat.value = true;
}

function bukaEditAlat(alat) {
  alatDiedit.value = alat;
  errorFormAlat.value = null;
  tampilFormAlat.value = true;
  window.scrollTo({ top: 0, behavior: 'smooth' });
}

function tutupFormAlat() {
  tampilFormAlat.value = false;
  alatDiedit.value = null;
  errorFormAlat.value = null;
}

async function simpanAlat(payload) {
  mengirimAlat.value = true;
  errorFormAlat.value = null;
  pesanSukses.value = null;
  pesanError.value = null;

  try {
    if (alatDiedit.value) {
      await api(`/alat/${alatDiedit.value.id}`, { method: 'PUT', body: payload });
      pesanSukses.value = `Alat "${payload.nama}" berhasil diperbarui.`;
    } else {
      await api('/alat', { method: 'POST', body: payload });
      pesanSukses.value = `Alat "${payload.nama}" berhasil ditambahkan.`;
    }
    tutupFormAlat();
    await muatSemua();
  } catch (e) {
    errorFormAlat.value = e.message;
  } finally {
    mengirimAlat.value = false;
  }
}

async function hapusAlat(alat) {
  if (!confirm(`Hapus alat "${alat.nama}" (${alat.kode})?`)) return;
  pesanSukses.value = null;
  pesanError.value = null;
  try {
    await api(`/alat/${alat.id}`, { method: 'DELETE' });
    pesanSukses.value = `Alat "${alat.nama}" berhasil dihapus.`;
    await muatSemua();
  } catch (e) {
    pesanError.value = e.message;
  }
}

async function simpanKategori(payload) {
  mengirimKategori.value = true;
  errorFormKategori.value = null;
  pesanSukses.value = null;
  pesanError.value = null;

  try {
    if (kategoriDiedit.value) {
      await api(`/kategori/${kategoriDiedit.value.id}`, { method: 'PUT', body: payload });
      pesanSukses.value = `Kategori "${payload.nama}" berhasil diperbarui.`;
      kategoriDiedit.value = null;
    } else {
      await api('/kategori', { method: 'POST', body: payload });
      pesanSukses.value = `Kategori "${payload.nama}" berhasil ditambahkan.`;
    }
    await muatSemua();
  } catch (e) {
    errorFormKategori.value = e.message;
  } finally {
    mengirimKategori.value = false;
  }
}

async function hapusKategori(kategori) {
  if (!confirm(`Hapus kategori "${kategori.nama}"?`)) return;
  pesanSukses.value = null;
  pesanError.value = null;
  try {
    await api(`/kategori/${kategori.id}`, { method: 'DELETE' });
    pesanSukses.value = `Kategori "${kategori.nama}" berhasil dihapus.`;
    if (kategoriDiedit.value?.id === kategori.id) kategoriDiedit.value = null;
    await muatSemua();
  } catch (e) {
    pesanError.value = e.message;
  }
}

onMounted(muatSemua);
</script>

<template>
  <div class="baris-judul">
    <div>
      <h1>Admin — Kelola Inventaris</h1>
      <p class="teks-redup">Tambah, ubah, dan pantau ketersediaan perlengkapan serta kategori.</p>
    </div>
    <button
      v-if="tabAktif === 'alat' && !tampilFormAlat"
      type="button"
      class="btn btn-utama"
      :disabled="kategoriList.length === 0"
      @click="bukaTambahAlat"
    >
      + Tambah Alat
    </button>
  </div>

  <div class="tabs">
    <button
      type="button"
      class="tab"
      :class="{ aktif: tabAktif === 'alat' }"
      @click="tabAktif = 'alat'"
    >
      Perlengkapan ({{ alatList.length }})
    </button>
    <button
      type="button"
      class="tab"
      :class="{ aktif: tabAktif === 'kategori' }"
      @click="tabAktif = 'kategori'"
    >
      Kategori ({{ kategoriList.length }})
    </button>
  </div>

  <p v-if="pesanSukses" class="pesan-sukses">{{ pesanSukses }}</p>
  <p v-if="pesanError" class="pesan-error">{{ pesanError }}</p>

  <div v-if="memuat" class="kotak-info">Memuat data inventaris...</div>

  <div v-else-if="errorMuat" class="pesan-error">
    <p>{{ errorMuat.message }}</p>
    <button type="button" class="btn btn-kecil" @click="muatSemua">Coba lagi</button>
  </div>

  <template v-else-if="tabAktif === 'alat'">
    <FormAlat
      v-if="tampilFormAlat"
      :kategori-list="kategoriList"
      :alat-awal="alatDiedit"
      :mengirim="mengirimAlat"
      :error-server="errorFormAlat"
      @simpan="simpanAlat"
      @batal="tutupFormAlat"
    />

    <div v-if="alatList.length === 0" class="kotak-info">
      <p>Belum ada data alat. Tambahkan kategori dulu bila perlu, lalu klik "+ Tambah Alat".</p>
    </div>

    <div v-else class="tabel-bungkus">
      <table class="tabel">
        <thead>
          <tr>
            <th>Gambar</th>
            <th>Kode</th>
            <th>Nama Alat</th>
            <th>Kategori</th>
            <th>Harga / Hari</th>
            <th>Stok</th>
            <th>Kondisi</th>
            <th>Aksi</th>
          </tr>
        </thead>
        <tbody>
          <tr v-for="a in alatList" :key="a.id">
            <td><GambarAlat :src="a.gambarUrl" :alt="a.nama" ukuran="thumbnail" /></td>
            <td><strong>{{ a.kode }}</strong></td>
            <td>{{ a.nama }}</td>
            <td>{{ a.kategori?.nama ?? '-' }}</td>
            <td>{{ formatRupiah(a.hargaPerHari) }}</td>
            <td>{{ a.stokTersedia }} / {{ a.stokTotal }}</td>
            <td>
              <span class="badge" :class="a.kondisi === 'baik' ? 'badge-hijau' : 'badge-kuning'">
                {{ a.kondisi }}
              </span>
            </td>
            <td class="kolom-aksi">
              <button type="button" class="btn btn-kecil" @click="bukaEditAlat(a)">Edit</button>
              <button type="button" class="btn btn-bahaya btn-kecil" @click="hapusAlat(a)">
                Hapus
              </button>
            </td>
          </tr>
        </tbody>
      </table>
    </div>
  </template>

  <template v-else>
    <FormKategori
      :kategori-awal="kategoriDiedit"
      :mengirim="mengirimKategori"
      :error-server="errorFormKategori"
      @simpan="simpanKategori"
      @batal="kategoriDiedit = null"
    />

    <div v-if="kategoriList.length === 0" class="kotak-info">
      Belum ada kategori yang tersimpan.
    </div>

    <div v-else class="tabel-bungkus">
      <table class="tabel">
        <thead>
          <tr>
            <th>Nama Kategori</th>
            <th>Deskripsi</th>
            <th>Jumlah Alat</th>
            <th>Aksi</th>
          </tr>
        </thead>
        <tbody>
          <tr v-for="k in kategoriList" :key="k.id">
            <td><strong>{{ k.nama }}</strong></td>
            <td>{{ k.deskripsi || '-' }}</td>
            <td>{{ k._count?.alat ?? 0 }} alat</td>
            <td class="kolom-aksi">
              <button
                type="button"
                class="btn btn-kecil"
                @click="kategoriDiedit = k"
              >
                Edit
              </button>
              <button
                type="button"
                class="btn btn-bahaya btn-kecil"
                @click="hapusKategori(k)"
              >
                Hapus
              </button>
            </td>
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

.kolom-aksi {
  display: flex;
  gap: 6px;
  flex-wrap: wrap;
}
</style>
