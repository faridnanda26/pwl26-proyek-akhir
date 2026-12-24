const BASE_URL = (import.meta.env.VITE_API_URL ?? 'http://localhost:3000').replace(/\/+$/, '');

export class ApiError extends Error {
    constructor(status, kode, pesan) {
        super(pesan);
        this.status = status;
        this.kode = kode;
    }
}

export function ambilToken() {
    return localStorage.getItem('accessToken');
}

export function simpanToken(token) {
    localStorage.setItem('accessToken', token);
}

export function hapusToken() {
    localStorage.removeItem('accessToken');
}

export function ambilRefreshToken() {
    return localStorage.getItem('refreshToken');
}

export function simpanRefreshToken(token) {
    localStorage.setItem('refreshToken', token);
}

export function hapusRefreshToken() {
    localStorage.removeItem('refreshToken');
}

let saatSesiHabis = () => {};
let saatTokenDiperbarui = () => {};

export function aturSaatSesiHabis(fn) {
    saatSesiHabis = fn;
}

export function aturSaatTokenDiperbarui(fn) {
    saatTokenDiperbarui = fn;
}

// Mencegah request 401 paralel memanggil /auth/refresh berkali-kali
let janjiRefresh = null;

async function perbaruiAccessToken() {
    if (janjiRefresh) return janjiRefresh;

    janjiRefresh = (async () => {
        const refreshToken = ambilRefreshToken();
        if (!refreshToken) return false;

        try {
            const res = await fetch(BASE_URL + '/auth/refresh', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ refreshToken }),
            });

            if (!res.ok) return false;

            const json = await res.json().catch(() => null);
            const tokenBaru = json?.data?.accessToken;
            if (!tokenBaru) return false;

            simpanToken(tokenBaru);
            saatTokenDiperbarui(tokenBaru);
            return true;
        } catch {
            return false;
        } finally {
            janjiRefresh = null;
        }
    })();

    return janjiRefresh;
}

export async function api(path, { method = 'GET', body, signal, _sudahRefresh = false } = {}) {
    const headers = {};
    if (body !== undefined) headers['Content-Type'] = 'application/json';

    const token = ambilToken();
    if (token) headers.Authorization = `Bearer ${token}`;

    let res;
    try {
        res = await fetch(BASE_URL + path, {
            method,
            headers,
            body: body === undefined ? undefined : JSON.stringify(body),
            signal,
        });
    } catch (e) {
        if (e.name === 'AbortError') throw e;
        throw new ApiError(0, 'JARINGAN', 'Tidak bisa terhubung ke server API');
    }

    // Cegat 401: coba minta accessToken baru, lalu ulangi request awal
    if (res.status === 401 && token && !_sudahRefresh && !path.startsWith('/auth/')) {
        const berhasil = await perbaruiAccessToken();
        if (berhasil) {
            return api(path, { method, body, signal, _sudahRefresh: true });
        }
        saatSesiHabis();
    }

    if (res.status === 204) return null;

    const json = await res.json().catch(() => null);

    if (!res.ok) {
        if (res.status === 401 && token && _sudahRefresh) saatSesiHabis();
        throw new ApiError(
            res.status,
            json?.error?.kode ?? 'ERROR',
            json?.error?.pesan ?? 'Terjadi kesalahan pada server',
        );
    }

    return json;
}
