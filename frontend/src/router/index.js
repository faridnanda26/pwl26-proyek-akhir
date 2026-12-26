import { createRouter, createWebHistory } from 'vue-router';
import { adalahAdmin, sudahLogin } from '../auth.js';
import KatalogView from '../views/KatalogView.vue';
import DetailAlatView from '../views/DetailAlatView.vue';
import LoginView from '../views/LoginView.vue';
import DaftarView from '../views/DaftarView.vue';
import BuatSewaView from '../views/BuatSewaView.vue';
import PenyewaanSayaView from '../views/PenyewaanSayaView.vue';
import DetailPenyewaanView from '../views/DetailPenyewaanView.vue';
import AdminInventarisView from '../views/AdminInventarisView.vue';
import AdminPenyewaanView from '../views/AdminPenyewaanView.vue';
import NotFoundView from '../views/NotFoundView.vue';

const router = createRouter({
    history: createWebHistory(),
    routes: [
        { path: '/', name: 'katalog', component: KatalogView },
        { path: '/alat/:id', name: 'detail-alat', component: DetailAlatView },
        { path: '/login', name: 'login', component: LoginView, meta: { khususTamu: true } },
        { path: '/daftar', name: 'daftar', component: DaftarView, meta: { khususTamu: true } },
        { path: '/sewa/buat', name: 'buat-sewa', component: BuatSewaView, meta: { butuhLogin: true } },
        { path: '/penyewaan', name: 'penyewaan-saya', component: PenyewaanSayaView, meta: { butuhLogin: true } },
        { path: '/penyewaan/:id', name: 'detail-penyewaan', component: DetailPenyewaanView, meta: { butuhLogin: true } },
        {
            path: '/admin/inventaris',
            name: 'admin-inventaris',
            component: AdminInventarisView,
            meta: { butuhLogin: true, butuhAdmin: true },
        },
        {
            path: '/admin/penyewaan',
            name: 'admin-penyewaan',
            component: AdminPenyewaanView,
            meta: { butuhLogin: true, butuhAdmin: true },
        },
        { path: '/:pathMatch(.*)*', name: 'not-found', component: NotFoundView },
    ],
});

router.beforeEach((to) => {
    if (to.meta.butuhLogin && !sudahLogin.value) {
        return { path: '/login', query: { dari: to.fullPath } };
    }

    if (to.meta.butuhAdmin && !adalahAdmin.value) {
        return { path: '/' };
    }

    if (to.meta.khususTamu && sudahLogin.value) {
        return { path: '/' };
    }
});

export default router;
