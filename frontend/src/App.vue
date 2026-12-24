<script setup>
import { ref, watch } from 'vue';
import { useRoute, useRouter } from 'vue-router';
import { adalahAdmin, logout, sudahLogin, user } from './auth.js';

const router = useRouter();
const route = useRoute();
const menuTerbuka = ref(false);

// Tutup menu mobile otomatis setiap kali pindah halaman
watch(
  () => route.fullPath,
  () => {
    menuTerbuka.value = false;
  },
);

async function keluar() {
  await logout();
  router.push('/login');
}
</script>

<template>
  <div class="kerangka">
    <header class="navbar">
      <div class="navbar-dalam">
        <RouterLink to="/" class="merek">
          <span class="ikon-merek" aria-hidden="true">&#9978;</span>
          <span>CampGear</span>
        </RouterLink>

        <button
          type="button"
          class="tombol-menu"
          :aria-expanded="menuTerbuka"
          aria-label="Buka navigasi"
          @click="menuTerbuka = !menuTerbuka"
        >
          {{ menuTerbuka ? 'Tutup' : 'Menu' }}
        </button>

        <nav class="nav-tautan" :class="{ terbuka: menuTerbuka }">
          <RouterLink to="/">Katalog Alat</RouterLink>
          <RouterLink v-if="sudahLogin" to="/sewa/buat">Buat Sewa</RouterLink>
          <RouterLink v-if="sudahLogin" to="/penyewaan">Penyewaan Saya</RouterLink>
          <RouterLink v-if="adalahAdmin" to="/admin/inventaris">Admin Inventaris</RouterLink>
          <RouterLink v-if="adalahAdmin" to="/admin/penyewaan">Admin Penyewaan</RouterLink>

          <div class="nav-kanan">
            <template v-if="sudahLogin">
              <span class="info-user">
                {{ user?.nama || user?.email }}
                <span class="badge" :class="adalahAdmin ? 'badge-ungu' : 'badge-hijau'">
                  {{ user?.role }}
                </span>
              </span>
              <button type="button" class="btn btn-kecil" @click="keluar">Logout</button>
            </template>
            <template v-else>
              <RouterLink to="/login" class="btn btn-kecil">Login</RouterLink>
              <RouterLink to="/daftar" class="btn btn-utama btn-kecil">Daftar</RouterLink>
            </template>
          </div>
        </nav>
      </div>
    </header>

    <main class="kontainer utama">
      <RouterView />
    </main>

    <footer class="footer">
      <p>CampGear — Sistem Penyewaan &amp; Inventaris Perlengkapan Outdoor &copy; 2026</p>
    </footer>
  </div>
</template>

<style scoped>
.kerangka {
  min-height: 100vh;
  display: flex;
  flex-direction: column;
}

.utama {
  flex: 1;
  width: 100%;
}

.navbar {
  background: #ffffff;
  border-bottom: 1px solid var(--garis);
  position: sticky;
  top: 0;
  z-index: 20;
}

.navbar-dalam {
  max-width: 1100px;
  margin: 0 auto;
  padding: 12px 16px;
  display: flex;
  align-items: center;
  gap: 20px;
  flex-wrap: wrap;
}

.merek {
  display: inline-flex;
  align-items: center;
  gap: 8px;
  font-weight: 800;
  font-size: 1.15rem;
  color: var(--utama-gelap);
  text-decoration: none;
}

.ikon-merek {
  font-size: 1.25rem;
}

.tombol-menu {
  display: none;
  margin-left: auto;
  padding: 6px 12px;
  border: 1px solid var(--garis);
  border-radius: 8px;
  background: #fff;
  font-weight: 600;
  cursor: pointer;
}

.nav-tautan {
  flex: 1;
  display: flex;
  align-items: center;
  gap: 14px;
}

.nav-tautan > a {
  color: var(--teks-sekunder);
  text-decoration: none;
  font-weight: 600;
  font-size: 0.92rem;
  padding: 4px 6px;
  border-radius: 6px;
}

.nav-tautan > a.router-link-exact-active {
  color: var(--utama);
  background: var(--utama-muda);
}

.nav-kanan {
  margin-left: auto;
  display: flex;
  align-items: center;
  gap: 10px;
}

.info-user {
  display: inline-flex;
  align-items: center;
  gap: 6px;
  font-size: 0.88rem;
  font-weight: 600;
  color: var(--teks);
}

.footer {
  border-top: 1px solid var(--garis);
  background: #fff;
  text-align: center;
  padding: 16px;
  color: var(--teks-sekunder);
  font-size: 0.86rem;
}

.footer p {
  margin: 0;
}

@media (max-width: 820px) {
  .tombol-menu {
    display: inline-flex;
  }

  .nav-tautan {
    display: none;
    width: 100%;
    flex-direction: column;
    align-items: stretch;
    padding-top: 10px;
    border-top: 1px solid var(--garis);
  }

  .nav-tautan.terbuka {
    display: flex;
  }

  .nav-kanan {
    margin-left: 0;
    padding-top: 8px;
    border-top: 1px solid var(--garis);
    justify-content: space-between;
    flex-wrap: wrap;
  }
}
</style>
