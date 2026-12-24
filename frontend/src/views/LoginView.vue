<script setup>
import { computed, ref } from 'vue';
import { useRoute, useRouter } from 'vue-router';
import { login } from '../auth.js';

const route = useRoute();
const router = useRouter();

const email = ref('');
const password = ref('');
const errorField = ref({});
const errorServer = ref(null);
const mengirim = ref(false);

const baruDaftar = computed(() => route.query.terdaftar === '1');

function validasi() {
  const e = {};
  if (!email.value.includes('@')) e.email = 'Masukkan alamat email yang valid';
  if (password.value.length < 8) e.password = 'Password minimal 8 karakter';
  return e;
}

async function kirim() {
  errorServer.value = null;
  errorField.value = validasi();
  if (Object.keys(errorField.value).length > 0) return;

  mengirim.value = true;
  try {
    await login(email.value.trim(), password.value);
    const tujuan = typeof route.query.dari === 'string' ? route.query.dari : '/';
    router.push(tujuan);
  } catch (e) {
    errorServer.value = e.message;
  } finally {
    mengirim.value = false;
  }
}
</script>

<template>
  <section class="panel kotak-auth">
    <h1>Masuk ke CampGear</h1>
    <p class="teks-redup subjudul">Gunakan akun penyewa atau admin Anda untuk melanjutkan.</p>

    <p v-if="baruDaftar" class="pesan-sukses">
      Pendaftaran berhasil! Silakan login menggunakan email dan password yang baru Anda buat.
    </p>

    <p v-if="errorServer" class="pesan-error">{{ errorServer }}</p>

    <form @submit.prevent="kirim" novalidate>
      <div class="grup-form">
        <label for="login-email">Email</label>
        <input
          id="login-email"
          v-model.trim="email"
          type="email"
          autocomplete="email"
          placeholder="nama@email.com"
        />
        <small v-if="errorField.email" class="teks-salah">{{ errorField.email }}</small>
      </div>

      <div class="grup-form">
        <label for="login-password">Password</label>
        <input
          id="login-password"
          v-model="password"
          type="password"
          autocomplete="current-password"
          placeholder="Minimal 8 karakter"
        />
        <small v-if="errorField.password" class="teks-salah">{{ errorField.password }}</small>
      </div>

      <button type="submit" class="btn btn-utama tombol-penuh" :disabled="mengirim">
        {{ mengirim ? 'Memproses...' : 'Masuk' }}
      </button>
    </form>

    <p class="tautan-bawah teks-redup">
      Belum punya akun?
      <RouterLink to="/daftar">Daftar sebagai penyewa</RouterLink>
    </p>
  </section>
</template>

<style scoped>
.kotak-auth {
  max-width: 420px;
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
