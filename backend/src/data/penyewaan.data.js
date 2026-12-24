import { prisma } from '../lib/prisma.js';

export const INCLUDE_LENGKAP = {
    user: {
        select: { id: true, nama: true, email: true, noHp: true, role: true },
    },
    detailPenyewaan: {
        include: {
            alat: {
                select: {
                    id: true,
                    kode: true,
                    nama: true,
                    gambarUrl: true,
                    hargaPerHari: true,
                    kategori: { select: { id: true, nama: true } },
                },
            },
        },
        orderBy: { id: 'asc' },
    },
};

export function daftar({ where }) {
    return prisma.penyewaan.findMany({
        where,
        include: INCLUDE_LENGKAP,
        orderBy: { createdAt: 'desc' },
    });
}

export function cariById(id) {
    return prisma.penyewaan.findUnique({
        where: { id },
        include: INCLUDE_LENGKAP,
    });
}
