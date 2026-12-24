<script setup>
import { reactive, ref, watch } from 'vue';
import GambarAlat from './GambarAlat.vue';

const props = defineProps({
  kategoriList: {
    type: Array,
    default: () => [],
  },
  alatAwal: {
    type: Object,
    default: null,
  },
  mengirim: Boolean,
  errorServer: String,
});

const emit = defineEmits(['simpan', 'batal']);

const form = reactive({
  kode: '',
  nama: '',
  kategoriId: '',
  gambarUrl: '',
  hargaPerHari: 25000,
  stokTotal: 1,
  stokTersedia: 1,
  kondisi: 'baik',
  deskripsi: '',
});

const error = ref({});

watch(
  () => props.alatAwal,
  (awal) => {
    error.value = {};
    if (awal) {
      form.kode = awal.kode;
      form.nama = awal.nama;
      form.kategoriId = awal.kategoriId;
      form.gambarUrl = awal.gambarUrl ?? '';
      form.hargaPerHari = awal.hargaPerHari;
      form.stokTotal = awal.stokTotal;
      form.stokTersedia = awal.stokTersedia;
      form.kondisi = awal.kondisi;
      form.deskripsi = awal.deskripsi ?? '';
    } else {
      form.kode = '';
      form.nama = '';
      form.kategoriId = props.kategoriList[0]?.id ?? '';
      form.gambarUrl = '';
      form.hargaPerHari = 25000;
      form.stokTotal = 1;
      form.stokTersedia = 1;
      form.kondisi = 'baik';
      form.deskripsi = '';
    }
  },
  { immediate: true },
);

function urlValid(nilai) {
  try {
    const parsed = new URL(nilai);
    return parsed.protocol === 'http:' || parsed.protocol === 'https:';
  } catch {
    return false;
  }
}

function validasi() {
  const e = {};
  if (form.kode.trim().length < 3 || form.kode.trim().length > 20) {
    e.kode = 'Kode alat harus 3 sampai 20 karakter (mis. TND-004)';
  }
  if (form.nama.trim().length < 3) {
    e.nama = 'Nama alat minimal 3 karakter';
  }
  if (!Number.isInteger(Number(form.kategoriId)) || Number(form.kategoriId) <= 0) {
    e.kategoriId = 'Pilih kategori alat';
  }
  if (form.gambarUrl.trim()) {
    if (form.gambarUrl.trim().length > 500) {
      e.gambarUrl = 'URL gambar maksimal 500 karakter';
    } else if (!urlValid(form.gambarUrl.trim())) {
      e.gambarUrl = 'URL gambar harus diawali http:// atau https://';
    }
  }
  if (!Number.isInteger(Number(form.hargaPerHari)) || Number(form.hargaPerHari) < 1000) {
    e.hargaPerHari = 'Harga sewa minimal Rp 1.000 per hari';
  }
  if (!Number.isInteger(Number(form.stokTotal)) || Number(form.stokTotal) < 0) {
    e.stokTotal = 'Stok total harus bilangan bulat minimal 0';
  }
  if (!Number.isInteger(Number(form.stokTersedia)) || Number(form.stokTersedia) < 0) {
    e.stokTersedia = 'Stok tersedia harus bilangan bulat minimal 0';
  } else if (Number(form.stokTersedia) > Number(form.stokTotal)) {
    e.stokTersedia = 'Stok tersedia tidak boleh melebihi stok total';
  }
  return e;
}

function kirim() {
  error.value = validasi();
  if (Object.keys(error.value).length > 0) return;

  emit('simpan', {
    kode: form.kode.trim().toUpperCase(),
    nama: form.nama.trim(),
    kategoriId: Number(form.kategoriId),
    gambarUrl: form.gambarUrl.trim(),
    hargaPerHari: Number(form.hargaPerHari),
    stokTotal: Number(form.stokTotal),
    stokTersedia: Number(form.stokTersedia),
    kondisi: form.kondisi,
    deskripsi: form.deskripsi.trim(),
  });
}
</script>

<template>
  <form class="panel form-alat" @submit.prevent="kirim" novalidate>
    <h3>{{ alatAwal ? 'Edit Data Alat' : 'Tambah Alat Baru' }}</h3>

    <p v-if="errorServer" class="pesan-error">{{ errorServer }}</p>

    <div class="grid-dua">
      <div class="grup-form">
        <label for="kode-alat">Kode Alat</label>
        <input id="kode-alat" v-model.trim="form.kode" placeholder="Contoh: TND-004" />
        <small v-if="error.kode" class="teks-salah">{{ error.kode }}</small>
      </div>

      <div class="grup-form">
        <label for="kategori-alat">Kategori</label>
        <select id="kategori-alat" v-model.number="form.kategoriId">
          <option value="" disabled>-- Pilih kategori --</option>
          <option v-for="k in kategoriList" :key="k.id" :value="k.id">
            {{ k.nama }}
          </option>
        </select>
        <small v-if="error.kategoriId" class="teks-salah">{{ error.kategoriId }}</small>
      </div>
    </div>

    <div class="grup-form">
      <label for="nama-alat">Nama Alat</label>
      <input id="nama-alat" v-model.trim="form.nama" placeholder="Contoh: Tenda Dome 4 Orang" />
      <small v-if="error.nama" class="teks-salah">{{ error.nama }}</small>
    </div>

    <div class="baris-gambar">
      <div class="grup-form">
        <label for="gambar-alat">URL Gambar (opsional)</label>
        <input
          id="gambar-alat"
          v-model.trim="form.gambarUrl"
          type="url"
          placeholder="https://images.unsplash.com/photo-..."
        />
        <small v-if="error.gambarUrl" class="teks-salah">{{ error.gambarUrl }}</small>
        <small v-else class="teks-redup">
          Tempel link gambar langsung (http/https), pratinjau akan muncul otomatis.
        </small>
      </div>

      <div class="kotak-preview">
        <span class="label-preview">Pratinjau Gambar</span>
        <GambarAlat :src="form.gambarUrl" :alt="form.nama || 'Pratinjau alat'" ukuran="preview" />
      </div>
    </div>

    <div class="grid-tiga">
      <div class="grup-form">
        <label for="harga-alat">Harga / Hari (Rp)</label>
        <input id="harga-alat" v-model.number="form.hargaPerHari" type="number" min="1000" step="1000" />
        <small v-if="error.hargaPerHari" class="teks-salah">{{ error.hargaPerHari }}</small>
      </div>

      <div class="grup-form">
        <label for="stok-total">Stok Total</label>
        <input id="stok-total" v-model.number="form.stokTotal" type="number" min="0" />
        <small v-if="error.stokTotal" class="teks-salah">{{ error.stokTotal }}</small>
      </div>

      <div class="grup-form">
        <label for="stok-tersedia">Stok Tersedia</label>
        <input id="stok-tersedia" v-model.number="form.stokTersedia" type="number" min="0" />
        <small v-if="error.stokTersedia" class="teks-salah">{{ error.stokTersedia }}</small>
      </div>
    </div>

    <div class="grup-form">
      <label for="kondisi-alat">Kondisi</label>
      <select id="kondisi-alat" v-model="form.kondisi">
        <option value="baik">Baik (Siap Sewa)</option>
        <option value="perawatan">Perawatan (Tidak Disewakan)</option>
      </select>
    </div>

    <div class="grup-form">
      <label for="deskripsi-alat">Deskripsi</label>
      <textarea
        id="deskripsi-alat"
        v-model.trim="form.deskripsi"
        rows="3"
        placeholder="Spesifikasi singkat, kapasitas, bahan, atau kelengkapan..."
      ></textarea>
    </div>

    <div class="aksi-form">
      <button type="submit" class="btn btn-utama" :disabled="mengirim">
        {{ mengirim ? 'Menyimpan...' : alatAwal ? 'Simpan Perubahan' : 'Tambah Alat' }}
      </button>
      <button type="button" class="btn" :disabled="mengirim" @click="emit('batal')">Batal</button>
    </div>
  </form>
</template>

<style scoped>
.form-alat {
  margin-bottom: 20px;
}

.grid-dua {
  display: grid;
  grid-template-columns: repeat(2, 1fr);
  gap: 12px;
}

.grid-tiga {
  display: grid;
  grid-template-columns: repeat(3, 1fr);
  gap: 12px;
}

.baris-gambar {
  display: grid;
  grid-template-columns: 1fr auto;
  gap: 16px;
  align-items: start;
  margin-bottom: 14px;
}

.baris-gambar .grup-form {
  margin-bottom: 0;
}

.kotak-preview {
  display: grid;
  gap: 5px;
}

.label-preview {
  font-size: 0.82rem;
  font-weight: 600;
  color: #334155;
}

.aksi-form {
  display: flex;
  gap: 10px;
  margin-top: 4px;
}

@media (max-width: 680px) {
  .grid-dua,
  .grid-tiga,
  .baris-gambar {
    grid-template-columns: 1fr;
  }
}
</style>
