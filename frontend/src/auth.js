import { computed, ref } from 'vue';
import {
    ambilRefreshToken,
    ambilToken,
    api,
    hapusRefreshToken,
    hapusToken,
    simpanRefreshToken,
    simpanToken,
} from './api.js';

const token = ref(ambilToken());

function bacaPayload(jwt) {
    if (!jwt) return null;
    try {
        const bagian = jwt.split('.')[1];
        const base64 = bagian.replace(/-/g, '+').replace(/_/g, '/');
        const biner = atob(base64);
        const bytes = Uint8Array.from(biner, (ch) => ch.charCodeAt(0));
        return JSON.parse(new TextDecoder().decode(bytes));
    } catch {
        return null;
    }
}

export const sudahLogin = computed(() => token.value !== null && bacaPayload(token.value) !== null);
export const user = computed(() => bacaPayload(token.value));
export const adalahAdmin = computed(() => user.value?.role === 'admin');

export function sinkronToken(tokenBaru) {
    token.value = tokenBaru;
}

export async function login(email, password) {
    const hasil = await api('/auth/login', {
        method: 'POST',
        body: { email, password },
    });
    simpanToken(hasil.data.accessToken);
    simpanRefreshToken(hasil.data.refreshToken);
    token.value = hasil.data.accessToken;
    return hasil.data;
}

export async function register({ nama, email, password, noHp }) {
    const hasil = await api('/auth/register', {
        method: 'POST',
        body: { nama, email, password, noHp },
    });
    return hasil.data;
}

export async function logout() {
    const refreshToken = ambilRefreshToken();

    // Hapus state lokal lebih dulu agar UI langsung logout
    hapusToken();
    hapusRefreshToken();
    token.value = null;

    if (refreshToken) {
        await api('/auth/logout', {
            method: 'POST',
            body: { refreshToken },
        }).catch(() => {});
    }
}
