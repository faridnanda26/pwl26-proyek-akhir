import { prisma } from '../lib/prisma.js';

const SELECT_AMAN = {
    id: true,
    nama: true,
    email: true,
    noHp: true,
    role: true,
    createdAt: true,
};

export function daftarSemua() {
    return prisma.user.findMany({
        select: {
            ...SELECT_AMAN,
            _count: { select: { penyewaan: true } },
        },
        orderBy: { createdAt: 'desc' },
    });
}

export function cariByEmail(email) {
    return prisma.user.findUnique({ where: { email } });
}

export function cariById(id) {
    return prisma.user.findUnique({ where: { id } });
}

export function cariProfilById(id) {
    return prisma.user.findUnique({
        where: { id },
        select: SELECT_AMAN,
    });
}

export function simpan({ nama, email, passwordHash, noHp }) {
    return prisma.user.create({
        data: {
            nama,
            email,
            passwordHash,
            noHp: noHp || null,
        },
        select: SELECT_AMAN,
    });
}

export function simpanRefresh(token, userId) {
    return prisma.refreshToken.create({ data: { token, userId } });
}

export function cariRefresh(token) {
    return prisma.refreshToken.findUnique({ where: { token } });
}

export function hapusRefresh(token) {
    return prisma.refreshToken.deleteMany({ where: { token } });
}
