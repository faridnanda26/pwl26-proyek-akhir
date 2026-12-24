<script setup>
import { reactive, ref } from 'vue';
import { useRouter } from 'vue-router';
import { register } from '../auth.js';

const router = useRouter();

const form = reactive({
  nama: '',
  email: '',
  noHp: '',
  password: '',
  konfirmasiPassword: '',
});

const errorField = ref({});
const errorServer = ref(null);
const mengirim = ref(false);

function validasi() {
  const e = {};
  if (form.nama.trim().length < 3) e.nama = 'Nama lengkap minimal 3 karakter';
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(form.email.trim())) {
    e.email = 'Format email tidak valid';
  }
  if (form.noHp.trim() && form.noHp.trim().length < 9) {
    e.noHp = 'Nomor HP minimal 9 digit';
  }
  if (form.password.length < 8) e.password = 'Password minimal 8 karakter';
  if (form.konfirmasiPassword !== form.password) {
    e.konfirmasiPassword = 'Konfirmasi password tidak cocok';
  }
  return e;
}

async function kirim() {
  errorServer.value = null;
  errorField.value = validasi();
  if (Object.keys(errorField.value).length > 0) return;

  mengirim.value = true;
  try {
    await register({
      nama: form.nama.trim(),
      email: form.email.trim(),
      noHp: form.noHp.trim(),
      password: form.password,
    });
    router.push({ path: '/login', query: { terdaftar: '1' } });
  } catch (e) {
    errorServer.value = e.message;
  } finally {
    mengirim.value = false;
  }
}
</script>

<template>
  <section class="panel kotak-auth">
    <h1>Daftar Akun Penyewa</h1>
    <p class="teks-redup subjudul">Buat akun gratis untuk mulai menyewa perlengkapan camping.</p>

    <p v-if="errorServer" class="pesan-error">{{ errorServer }}</p>

    <form @submit.prevent="kirim" novalidate>
      <div class="grup-form">
        <label for="reg-nama">Nama Lengkap</label>
        <input id="reg-nama" v-model.trim="form.nama" placeholder="Contoh: Raka Pratama" />
        <small v-if="errorField.nama" class="teks-salah">{{ errorField.nama }}</small>
      </div>

      <div class="grup-form">
        <label for="reg-email">Email</label>
        <input
          id="reg-email"
          v-model.trim="form.email"
          type="email"
          autocomplete="email"
          placeholder="raka@email.com"
        />
        <small v-if="errorField.email" class="teks-salah">{{ errorField.email }}</small>
      </div>

      <div class="grup-form">
        <label for="reg-hp">Nomor HP / WhatsApp (opsional)</label>
        <input id="reg-hp" v-model.trim="form.noHp" type="tel" placeholder="081234567890" />
        <small v-if="errorField.noHp" class="teks-salah">{{ errorField.noHp }}</small>
      </div>

      <div class="grup-form">
        <label for="reg-pass">Password</label>
        <input
          id="reg-pass"
          v-model="form.password"
          type="password"
          autocomplete="new-password"
          placeholder="Minimal 8 karakter"
        />
        <small v-if="errorField.password" class="teks-salah">{{ errorField.password }}</small>
      </div>

      <div class="grup-form">
        <label for="reg-konfirmasi">Konfirmasi Password</label>
        <input
          id="reg-konfirmasi"
          v-model="form.konfirmasiPassword"
          type="password"
          autocomplete="new-password"
          placeholder="Ulangi password"
        />
        <small v-if="errorField.konfirmasiPassword" class="teks-salah">
          {{ errorField.konfirmasiPassword }}
        </small>
      </div>

      <button type="submit" class="btn btn-utama tombol-penuh" :disabled="mengirim">
        {{ mengirim ? 'Mendaftar...' : 'Daftar Sekarang' }}
      </button>
    </form>

    <p class="tautan-bawah teks-redup">
      Sudah punya akun?
      <RouterLink to="/login">Masuk di sini</RouterLink>
    </p>
  </section>
</template>

<style scoped>
.kotak-auth {
  max-width: 460px;
  margin: 20px auto;
}

.subjudul {
  margin: -6px 0 18px;
}

.tombol-penuh {
  width: 100%;
  margin-top: 4px;
}

.tautan-bawah {
  text-align: center;
  margin: 16px 0 0;
}
</style>
