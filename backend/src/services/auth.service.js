import bcrypt from 'bcrypt';
import jwt from 'jsonwebtoken';
import * as data from '../data/user.data.js';
import { AppError } from '../utils/AppError.js';

function buatAccessToken(user) {
    return jwt.sign(
        { id: user.id, nama: user.nama, email: user.email, role: user.role },
        process.env.JWT_ACCESS_SECRET,
        { expiresIn: '15m' },
    );
}

function terbitkanToken(user) {
    const accessToken = buatAccessToken(user);
    const refreshToken = jwt.sign(
        { id: user.id },
        process.env.JWT_REFRESH_SECRET,
        { expiresIn: '7d' },
    );
    return { accessToken, refreshToken };
}

export async function register({ nama, email, password, noHp }) {
    if (await data.cariByEmail(email)) {
        throw new AppError(409, 'Email sudah terdaftar', 'EMAIL_DUPLIKAT');
    }

    const passwordHash = await bcrypt.hash(password, 10);
    return data.simpan({ nama, email, passwordHash, noHp });
}

export async function login({ email, password }) {
    const user = await data.cariByEmail(email);
    const cocok = user && (await bcrypt.compare(password, user.passwordHash));

    if (!cocok) {
        throw new AppError(401, 'Email atau password salah', 'LOGIN_GAGAL');
    }

    const { accessToken, refreshToken } = terbitkanToken(user);
    await data.simpanRefresh(refreshToken, user.id);

    return {
        accessToken,
        refreshToken,
        user: {
            id: user.id,
            nama: user.nama,
            email: user.email,
            noHp: user.noHp,
            role: user.role,
        },
    };
}

export async function refresh(refreshToken) {
    if (!refreshToken) {
        throw new AppError(401, 'Refresh token diperlukan', 'REFRESH_DIPERLUKAN');
    }

    const tersimpan = await data.cariRefresh(refreshToken);
    if (!tersimpan) {
        throw new AppError(401, 'Refresh token tidak dikenali', 'REFRESH_TIDAK_VALID');
    }

    let payload;
    try {
        payload = jwt.verify(refreshToken, process.env.JWT_REFRESH_SECRET);
    } catch {
        await data.hapusRefresh(refreshToken);
        throw new AppError(401, 'Refresh token tidak valid atau expired', 'REFRESH_TIDAK_VALID');
    }

    const user = await data.cariById(payload.id);
    if (!user) {
        await data.hapusRefresh(refreshToken);
        throw new AppError(401, 'Pengguna tidak ditemukan', 'USER_NOT_FOUND');
    }

    return {
        accessToken: buatAccessToken(user),
    };
}

export async function logout(refreshToken) {
    if (refreshToken) {
        await data.hapusRefresh(refreshToken);
    }
}

export async function profil(userId) {
    const user = await data.cariProfilById(userId);
    if (!user) {
        throw new AppError(404, 'Pengguna tidak ditemukan', 'USER_NOT_FOUND');
    }
    return user;
}
