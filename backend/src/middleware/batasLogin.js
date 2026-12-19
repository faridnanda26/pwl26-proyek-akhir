import { rateLimit } from 'express-rate-limit';

// Batasi percobaan login yang gagal per IP; login berhasil tidak dihitung
export const batasLogin = rateLimit({
    windowMs: 15 * 60 * 1000, // 15 menit
    limit: Number(process.env.LOGIN_MAX_GAGAL) || 5,
    skipSuccessfulRequests: true,
    standardHeaders: true,
    legacyHeaders: false,
    message: {
        error: {
            pesan: 'Terlalu banyak percobaan login, coba lagi nanti',
            kode: 'TERLALU_BANYAK_PERCOBAAN',
        },
    },
});
