import { prisma } from '../lib/prisma.js';

export function daftar() {
    return prisma.kategori.findMany({
        include: {
            _count: { select: { alat: true } },
        },
        orderBy: { nama: 'asc' },
    });
}

export function cariById(id) {
    return prisma.kategori.findUnique({
        where: { id },
        include: {
            _count: { select: { alat: true } },
        },
    });
}

export function cariByNama(nama) {
    return prisma.kategori.findUnique({ where: { nama } });
}

export function hitungAlat(kategoriId) {
    return prisma.alat.count({ where: { kategoriId } });
}

export function simpan(input) {
    return prisma.kategori.create({
        data: {
            nama: input.nama,
            deskripsi: input.deskripsi || null,
        },
    });
}

export function perbarui(id, input) {
    return prisma.kategori.update({
        where: { id },
        data: {
            nama: input.nama,
            deskripsi: input.deskripsi || null,
        },
    });
}

export function hapus(id) {
    return prisma.kategori.delete({ where: { id } });
}
