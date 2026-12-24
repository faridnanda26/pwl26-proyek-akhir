import { prisma } from '../lib/prisma.js';

const INCLUDE_KATEGORI = {
    kategori: { select: { id: true, nama: true } },
};

export function daftar({ where, orderBy, skip, take }) {
    return prisma.alat.findMany({
        where,
        orderBy,
        skip,
        take,
        include: INCLUDE_KATEGORI,
    });
}

export function hitung(where) {
    return prisma.alat.count({ where });
}

export function cariById(id) {
    return prisma.alat.findUnique({
        where: { id },
        include: INCLUDE_KATEGORI,
    });
}

export function cariByKode(kode) {
    return prisma.alat.findUnique({ where: { kode } });
}

export function hitungRiwayatPenyewaan(alatId) {
    return prisma.detailPenyewaan.count({ where: { alatId } });
}

export function simpan(input) {
    return prisma.alat.create({
        data: {
            kode: input.kode,
            nama: input.nama,
            deskripsi: input.deskripsi || null,
            gambarUrl: input.gambarUrl || null,
            hargaPerHari: input.hargaPerHari,
            stokTotal: input.stokTotal,
            stokTersedia: input.stokTersedia,
            kondisi: input.kondisi,
            kategoriId: input.kategoriId,
        },
        include: INCLUDE_KATEGORI,
    });
}

export function perbarui(id, input) {
    return prisma.alat.update({
        where: { id },
        data: {
            kode: input.kode,
            nama: input.nama,
            deskripsi: input.deskripsi || null,
            gambarUrl: input.gambarUrl || null,
            hargaPerHari: input.hargaPerHari,
            stokTotal: input.stokTotal,
            stokTersedia: input.stokTersedia,
            kondisi: input.kondisi,
            kategoriId: input.kategoriId,
        },
        include: INCLUDE_KATEGORI,
    });
}

export function hapus(id) {
    return prisma.alat.delete({ where: { id } });
}
