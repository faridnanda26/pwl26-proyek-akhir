<script setup>
import { computed, onMounted, ref } from 'vue';
import { useRoute, useRouter } from 'vue-router';
import { api } from '../api.js';
import GambarAlat from '../components/GambarAlat.vue';
import { formatRupiah } from '../utils/format.js';

const route = useRoute();
const router = useRouter();

function tanggalOffset(hari) {
  const d = new Date();
  d.setDate(d.getDate() + hari);
  const y = d.getFullYear();
  const m = String(d.getMonth() + 1).padStart(2, '0');
  const day = String(d.getDate()).padStart(2, '0');
  return `${y}-${m}-${day}`;
}

const alatTersedia = ref([]);
const memuat = ref(true);
const errorMuat = ref(null);

const tanggalMulai = ref(tanggalOffset(0));
const tanggalSelesai = ref(tanggalOffset(2));
const catatan = ref('');
const items = ref([]);

const errorField = ref({});
const errorServer = ref(null);
const mengirim = ref(false);

const petaAlat = computed(() => {
  const map = new Map();
  for (const a of alatTersedia.value) map.set(a.id, a);
  return map;
});

const lamaHari = computed(() => {
  if (!tanggalMulai.value || !tanggalSelesai.value) return 0;
  const mulai = new Date(tanggalMulai.value);
  const selesai = new Date(tanggalSelesai.value);
  const selisih = Math.ceil((selesai.getTime() - mulai.getTime()) / (1000 * 60 * 60 * 24));
  return Number.isFinite(selisih) ? selisih : 0;
});

const estimasiTotal = computed(() => {
  if (lamaHari.value < 1) return 0;
  return items.value.reduce((total, item) => {
    const alat = petaAlat.value.get(Number(item.alatId));
    if (!alat || !item.jumlah || item.jumlah < 1) return total;
    return total + alat.hargaPerHari * item.jumlah * lamaHari.value;
  }, 0);
});

function subtotalItem(item) {
  const alat = petaAlat.value.get(Number(item.alatId));
  if (!alat || lamaHari.value < 1 || !item.jumlah) return 0;
  return alat.hargaPerHari * item.jumlah * lamaHari.value;
}

function stokMaks(alatId) {
  return petaAlat.value.get(Number(alatId))?.stokTersedia ?? 1;
}

function gambarAlat(alatId) {
  return petaAlat.value.get(Number(alatId))?.gambarUrl ?? '';
}

function namaAlat(alatId) {
  return petaAlat.value.get(Number(alatId))?.nama ?? 'Perlengkapan';
}

function tambahBaris() {
  const sudahDipilih = new Set(items.value.map((i) => Number(i.alatId)));
  const kandidat = alatTersedia.value.find((a) => !sudahDipilih.has(a.id));
  items.value.push({
    alatId: kandidat ? kandidat.id : '',
    jumlah: 1,
  });
}

function hapusBaris(index) {
  if (items.value.length <= 1) return;
  items.value.splice(index, 1);
}

async function muatAlat() {
  memuat.value = true;
  errorMuat.value = null;
  try {
    const hasil = await api('/alat?tersedia=true&ukuran=100');
    alatTersedia.value = hasil.data;

    if (items.value.length === 0 && alatTersedia.value.length > 0) {
      const idQuery = Number(route.query.alatId);
      const cocok = alatTersedia.value.find((a) => a.id === idQuery);
      items.value.push({
        alatId: cocok ? cocok.id : alatTersedia.value[0].id,
        jumlah: 1,
      });
    }
  } catch (e) {
    errorMuat.value = e;
  } finally {
    memuat.value = false;
  }
}

function validasi() {
  const e = {};

  if (!tanggalMulai.value) e.tanggalMulai = 'Tanggal mulai wajib diisi';
  if (!tanggalSelesai.value) e.tanggalSelesai = 'Tanggal selesai wajib diisi';
  if (tanggalMulai.value && tanggalSelesai.value) {
    if (lamaHari.value < 1) {
      e.tanggalSelesai = 'Tanggal selesai harus setelah tanggal mulai (minimal 1 hari)';
    } else if (lamaHari.value > 30) {
      e.tanggalSelesai = 'Maksimal durasi penyewaan adalah 30 hari';
    }
  }

  if (items.value.length === 0) {
    e.items = 'Minimal pilih 1 alat untuk disewa';
  } else {
    const terpakai = new Set();
    for (let i = 0; i < items.value.length; i++) {
      const item = items.value[i];
      const alat = petaAlat.value.get(Number(item.alatId));

      if (!alat) {
        e.items = `Baris #${i + 1}: silakan pilih alat`;
        break;
      }
      if (terpakai.has(alat.id)) {
        e.items = `Alat "${alat.nama}" dipilih lebih dari satu kali. Gabungkan jumlahnya di satu baris.`;
        break;
      }
      terpakai.add(alat.id);

      if (!Number.isInteger(Number(item.jumlah)) || Number(item.jumlah) < 1) {
        e.items = `Jumlah untuk "${alat.nama}" minimal 1 unit`;
        break;
      }
      if (Number(item.jumlah) > alat.stokTersedia) {
        e.items = `Jumlah "${alat.nama}" melebihi stok tersedia (${alat.stokTersedia} unit)`;
        break;
      }
    }
  }

  return e;
}

async function kirim() {
  errorServer.value = null;
  errorField.value = validasi();
  if (Object.keys(errorField.value).length > 0) return;

  mengirim.value = true;
  try {
    const hasil = await api('/penyewaan', {
      method: 'POST',
      body: {
        tanggalMulai: tanggalMulai.value,
        tanggalSelesai: tanggalSelesai.value,
        catatan: catatan.value.trim(),
        items: items.value.map((i) => ({
          alatId: Number(i.alatId),
          jumlah: Number(i.jumlah),
        })),
      },
    });

    router.push(`/penyewaan/${hasil.data.id}`);
  } catch (e) {
    errorServer.value = e.message;
  } finally {
    mengirim.value = false;
  }
}

onMounted(muatAlat);
</script>

<template>
  <div class="baris-judul">
    <div>
      <h1>Buat Penyewaan Baru</h1>
      <p class="teks-redup">Pilih tanggal sewa dan beberapa perlengkapan sekaligus dalam satu booking.</p>
    </div>
    <RouterLink to="/penyewaan" class="btn btn-kecil">Lihat Penyewaan Saya</RouterLink>
  </div>

  <div v-if="memuat" class="kotak-info">Memuat daftar alat yang tersedia...</div>

  <div v-else-if="errorMuat" class="pesan-error">
    <p>{{ errorMuat.message }}</p>
    <button type="button" class="btn btn-kecil" @click="muatAlat">Coba lagi</button>
  </div>

  <div v-else-if="alatTersedia.length === 0" class="kotak-info">
    <p>Saat ini belum ada alat yang tersedia untuk disewa.</p>
    <RouterLink to="/" class="btn btn-kecil">Kembali ke Katalog</RouterLink>
  </div>

  <form v-else class="panel form-sewa" @submit.prevent="kirim" novalidate>
    <p v-if="errorServer" class="pesan-error">{{ errorServer }}</p>

    <div class="grid-tanggal">
      <div class="grup-form">
        <label for="tgl-mulai">Tanggal Mulai</label>
        <input id="tgl-mulai" v-model="tanggalMulai" type="date" />
        <small v-if="errorField.tanggalMulai" class="teks-salah">{{ errorField.tanggalMulai }}</small>
      </div>

      <div class="grup-form">
        <label for="tgl-selesai">Tanggal Selesai</label>
        <input id="tgl-selesai" v-model="tanggalSelesai" type="date" />
        <small v-if="errorField.tanggalSelesai" class="teks-salah">
          {{ errorField.tanggalSelesai }}
        </small>
      </div>

      <div class="info-durasi">
        <span>Durasi Sewa</span>
        <strong>{{ lamaHari > 0 ? `${lamaHari} hari` : '-' }}</strong>
      </div>
    </div>

    <div class="kepala-item">
      <h3>Daftar Perlengkapan</h3>
      <button
        type="button"
        class="btn btn-kecil"
        :disabled="items.length >= alatTersedia.length"
        @click="tambahBaris"
      >
        + Tambah Alat
      </button>
    </div>

    <p v-if="errorField.items" class="pesan-error">{{ errorField.items }}</p>

    <div class="daftar-item">
      <div v-for="(item, idx) in items" :key="idx" class="baris-item">
        <div class="kolom-thumb">
          <GambarAlat :src="gambarAlat(item.alatId)" :alt="namaAlat(item.alatId)" ukuran="thumbnail" />
        </div>

        <div class="kolom-alat">
          <label :for="`alat-${idx}`">Perlengkapan #{{ idx + 1 }}</label>
          <select :id="`alat-${idx}`" v-model.number="item.alatId">
            <option value="" disabled>-- Pilih alat --</option>
            <option v-for="a in alatTersedia" :key="a.id" :value="a.id">
              {{ a.kode }} — {{ a.nama }} ({{ formatRupiah(a.hargaPerHari) }}/hari, stok {{ a.stokTersedia }})
            </option>
          </select>
        </div>

        <div class="kolom-jumlah">
          <label :for="`jumlah-${idx}`">Jumlah</label>
          <input
            :id="`jumlah-${idx}`"
            v-model.number="item.jumlah"
            type="number"
            min="1"
            :max="stokMaks(item.alatId)"
          />
        </div>

        <div class="kolom-subtotal">
          <span class="label-kecil">Subtotal</span>
          <strong>{{ formatRupiah(subtotalItem(item)) }}</strong>
        </div>

        <div class="kolom-hapus">
          <button
            type="button"
            class="btn btn-kecil"
            :disabled="items.length <= 1"
            @click="hapusBaris(idx)"
          >
            Hapus
          </button>
        </div>
      </div>
    </div>

    <div class="grup-form catatan">
      <label for="catatan-sewa">Catatan (opsional)</label>
      <textarea
        id="catatan-sewa"
        v-model.trim="catatan"
        rows="2"
        placeholder="Misal: jam pengambilan barang, tujuan pendakian..."
      ></textarea>
    </div>

    <div class="ringkasan-total">
      <div>
        <span class="teks-redup">Estimasi Total Biaya ({{ lamaHari > 0 ? lamaHari : 0 }} hari)</span>
        <div class="angka-total">{{ formatRupiah(estimasiTotal) }}</div>
      </div>
      <button type="submit" class="btn btn-utama" :disabled="mengirim">
        {{ mengirim ? 'Memproses Booking...' : 'Ajukan Penyewaan' }}
      </button>
    </div>
  </form>
</template>

<style scoped>
.form-sewa {
  max-width: 860px;
}

.grid-tanggal {
  display: grid;
  grid-template-columns: 1fr 1fr 160px;
  gap: 12px;
  align-items: start;
  margin-bottom: 10px;
}

.info-durasi {
  background: var(--utama-muda);
  border-radius: 8px;
  padding: 10px 14px;
  display: grid;
  gap: 2px;
  margin-top: 22px;
}

.info-durasi span {
  font-size: 0.78rem;
  color: var(--utama-gelap);
}

.info-durasi strong {
  font-size: 1.05rem;
  color: var(--utama-gelap);
}

.kepala-item {
  display: flex;
  align-items: center;
  justify-content: space-between;
  margin: 14px 0 10px;
}

.kepala-item h3 {
  margin: 0;
}

.daftar-item {
  display: grid;
  gap: 10px;
  margin-bottom: 16px;
}

.baris-item {
  display: grid;
  grid-template-columns: auto 1fr 95px 140px auto;
  gap: 10px;
  align-items: end;
  background: var(--latar);
  border: 1px solid var(--garis);
  border-radius: 8px;
  padding: 12px;
}

.kolom-thumb {
  display: flex;
  align-items: center;
  padding-bottom: 2px;
}

.baris-item label,
.label-kecil {
  display: block;
  font-size: 0.8rem;
  font-weight: 600;
  color: var(--teks-sekunder);
  margin-bottom: 4px;
}

.kolom-subtotal strong {
  display: inline-block;
  padding: 8px 0;
  color: var(--utama-gelap);
}

.catatan {
  margin-top: 12px;
}

.ringkasan-total {
  margin-top: 18px;
  padding-top: 16px;
  border-top: 1px solid var(--garis);
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 16px;
  flex-wrap: wrap;
}

.angka-total {
  font-size: 1.4rem;
  font-weight: 800;
  color: var(--utama-gelap);
}

@media (max-width: 720px) {
  .grid-tanggal {
    grid-template-columns: 1fr;
  }

  .info-durasi {
    margin-top: 0;
  }

  .baris-item {
    grid-template-columns: 1fr 1fr;
  }

  .kolom-thumb {
    display: none;
  }

  .kolom-alat {
    grid-column: 1 / -1;
  }

  .kolom-hapus {
    grid-column: 1 / -1;
  }
}
</style>
