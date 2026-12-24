<script setup>
import { reactive, ref, watch } from 'vue';

const props = defineProps({
  kategoriAwal: {
    type: Object,
    default: null,
  },
  mengirim: Boolean,
  errorServer: String,
});

const emit = defineEmits(['simpan', 'batal']);

const form = reactive({
  nama: '',
  deskripsi: '',
});

const error = ref({});

watch(
  () => props.kategoriAwal,
  (awal) => {
    error.value = {};
    form.nama = awal?.nama ?? '';
    form.deskripsi = awal?.deskripsi ?? '';
  },
  { immediate: true },
);

function kirim() {
  const e = {};
  if (form.nama.trim().length < 2 || form.nama.trim().length > 60) {
    e.nama = 'Nama kategori harus 2 sampai 60 karakter';
  }
  error.value = e;
  if (Object.keys(e).length > 0) return;

  emit('simpan', {
    nama: form.nama.trim(),
    deskripsi: form.deskripsi.trim(),
  });
}
</script>

<template>
  <form class="panel form-kategori" @submit.prevent="kirim" novalidate>
    <h3>{{ kategoriAwal ? 'Edit Kategori' : 'Tambah Kategori Baru' }}</h3>

    <p v-if="errorServer" class="pesan-error">{{ errorServer }}</p>

    <div class="grup-form">
      <label for="nama-kategori">Nama Kategori</label>
      <input id="nama-kategori" v-model.trim="form.nama" placeholder="Contoh: Tenda" />
      <small v-if="error.nama" class="teks-salah">{{ error.nama }}</small>
    </div>

    <div class="grup-form">
      <label for="deskripsi-kategori">Deskripsi</label>
      <input
        id="deskripsi-kategori"
        v-model.trim="form.deskripsi"
        placeholder="Keterangan singkat kategori (opsional)"
      />
    </div>

    <div class="aksi-form">
      <button type="submit" class="btn btn-utama" :disabled="mengirim">
        {{ mengirim ? 'Menyimpan...' : kategoriAwal ? 'Simpan Perubahan' : 'Tambah Kategori' }}
      </button>
      <button v-if="kategoriAwal" type="button" class="btn" :disabled="mengirim" @click="emit('batal')">
        Batal Edit
      </button>
    </div>
  </form>
</template>

<style scoped>
.form-kategori {
  margin-bottom: 20px;
}

.aksi-form {
  display: flex;
  gap: 10px;
}
</style>
