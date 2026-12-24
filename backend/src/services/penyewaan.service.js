import crypto from 'node:crypto';
import * as data from '../data/penyewaan.data.js';
import { prisma } from '../lib/prisma.js';
import { AppError } from '../utils/AppError.js';

const STATUS_VALID = ['menunggu', 'disetujui', 'dipinjam', 'selesai', 'dibatalkan'];

// Aturan transisi status penyewaan
const TRANSISI_STATUS = {
    menunggu: ['disetujui', 'dibatalkan'],
    disetujui: ['dipinjam', 'dibatalkan'],
    dipinjam: ['selesai'],
    selesai: [],
    dibatalkan: [],
};

const MS_PER_HARI = 24 * 60 * 60 * 1000;

function ambilId(id) {
    const angka = Number(id);
    if (!Number.isInteger(angka) || angka <= 0) {
        throw new AppError(400, 'ID penyewaan harus berupa bilangan bulat positif', 'ID_TIDAK_VALID');
    }
    return angka;
}

function buatKodeBooking() {
    const tgl = new Date().toISOString().slice(0, 10).replace(/-/g, '');
    const acak = crypto.randomBytes(2).toString('hex').toUpperCase();
    return `CG-${tgl}-${acak}`;
}

export async function daftarPenyewaan(user, query = {}) {
    const where = {};

    // Penyewa biasa hanya bisa melihat penyewaannya sendiri
    if (user.role !== 'admin') {
        where.userId = user.id;
    }

    if (query.status) {
        if (!STATUS_VALID.includes(query.status)) {
            throw new AppError(
                400,
                `status harus salah satu dari: ${STATUS_VALID.join(', ')}`,
                'QUERY_TIDAK_VALID',
            );
        }
        where.status = query.status;
    }

    return data.daftar({ where });
}

export async function detailPenyewaan(id, user) {
    const penyewaan = await data.cariById(ambilId(id));
    if (!penyewaan) {
        throw new AppError(404, 'Penyewaan tidak ditemukan', 'PENYEWAAN_NOT_FOUND');
    }

    if (user.role !== 'admin' && penyewaan.userId !== user.id) {
        throw new AppError(403, 'Anda tidak punya izin melihat penyewaan ini', 'DILARANG');
    }

    return penyewaan;
}

// Transaksi atomik: validasi stok -> kurangi stok di tabel alat -> simpan penyewaan & detail_penyewaan
export async function buatPenyewaan(userId, input) {
    const mulai = new Date(input.tanggalMulai);
    const selesai = new Date(input.tanggalSelesai);
    const lamaHari = Math.ceil((selesai.getTime() - mulai.getTime()) / MS_PER_HARI);

    if (lamaHari < 1 || lamaHari > 30) {
        throw new AppError(422, 'Durasi penyewaan harus antara 1 sampai 30 hari', 'DURASI_TIDAK_VALID');
    }

    // Cek duplikat alatId dalam satu pesanan
    const idUnik = new Set(input.items.map((item) => item.alatId));
    if (idUnik.size !== input.items.length) {
        throw new AppError(422, 'Alat yang sama tidak boleh dipilih lebih dari satu baris', 'ITEM_DUPLIKAT');
    }

    try {
        return await prisma.$transaction(async (tx) => {
            const detailSiapSimpan = [];
            let totalHarga = 0;

            for (const item of input.items) {
                const alat = await tx.alat.findUnique({ where: { id: item.alatId } });
                if (!alat) {
                    throw new AppError(404, `Alat dengan ID ${item.alatId} tidak ditemukan`, 'ALAT_NOT_FOUND');
                }
                if (alat.kondisi !== 'baik') {
                    throw new AppError(
                        409,
                        `Alat "${alat.nama}" sedang dalam perawatan dan tidak dapat disewa`,
                        'ALAT_PERAWATAN',
                    );
                }
                if (alat.stokTersedia < item.jumlah) {
                    throw new AppError(
                        409,
                        `Stok "${alat.nama}" tidak mencukupi (tersedia ${alat.stokTersedia}, diminta ${item.jumlah})`,
                        'STOK_TIDAK_CUKUP',
                    );
                }

                // Kurangi stok secara atomik dengan syarat stok masih mencukupi
                const hasilUpdate = await tx.alat.updateMany({
                    where: { id: alat.id, stokTersedia: { gte: item.jumlah } },
                    data: { stokTersedia: { decrement: item.jumlah } },
                });

                if (hasilUpdate.count === 0) {
                    throw new AppError(
                        409,
                        `Stok "${alat.nama}" baru saja berubah dan tidak lagi mencukupi`,
                        'STOK_TIDAK_CUKUP',
                    );
                }

                const subtotal = alat.hargaPerHari * item.jumlah * lamaHari;
                totalHarga += subtotal;

                detailSiapSimpan.push({
                    alatId: alat.id,
                    jumlah: item.jumlah,
                    hargaSatuan: alat.hargaPerHari,
                    subtotal,
                });
            }

            return tx.penyewaan.create({
                data: {
                    kodeBooking: buatKodeBooking(),
                    userId,
                    tanggalMulai: mulai,
                    tanggalSelesai: selesai,
                    lamaHari,
                    totalHarga,
                    status: 'menunggu',
                    catatan: input.catatan || null,
                    detailPenyewaan: {
                        create: detailSiapSimpan,
                    },
                },
                include: data.INCLUDE_LENGKAP,
            });
        });
    } catch (err) {
        if (err.code === 'P2002') {
            throw new AppError(409, 'Terjadi bentrok data penyewaan, silakan ulangi', 'KONFLIK_DATA');
        }
        throw err;
    }
}

// Transaksi atomik: ubah status penyewaan -> kembalikan stok alat jika status selesai / dibatalkan
export async function ubahStatusPenyewaan(id, statusBaru, user) {
    const penyewaan = await detailPenyewaan(id, user);

    // Aturan otorisasi untuk penyewa biasa
    if (user.role !== 'admin') {
        if (penyewaan.status !== 'menunggu' || statusBaru !== 'dibatalkan') {
            throw new AppError(
                403,
                'Penyewa hanya dapat membatalkan penyewaan yang masih berstatus menunggu',
                'DILARANG',
            );
        }
    }

    const tujuanSah = TRANSISI_STATUS[penyewaan.status] ?? [];
    if (!tujuanSah.includes(statusBaru)) {
        throw new AppError(
            409,
            `Status tidak dapat diubah dari "${penyewaan.status}" menjadi "${statusBaru}"`,
            'TRANSISI_STATUS_TIDAK_VALID',
        );
    }

    const perluKembalikanStok = statusBaru === 'selesai' || statusBaru === 'dibatalkan';

    return prisma.$transaction(async (tx) => {
        const hasilUpdate = await tx.penyewaan.updateMany({
            where: { id: penyewaan.id, status: penyewaan.status },
            data: { status: statusBaru },
        });

        if (hasilUpdate.count === 0) {
            throw new AppError(409, 'Status penyewaan baru saja berubah, silakan muat ulang', 'STATUS_BERUBAH');
        }

        if (perluKembalikanStok) {
            for (const detail of penyewaan.detailPenyewaan) {
                const alat = await tx.alat.findUnique({ where: { id: detail.alatId } });
                if (alat) {
                    const stokBaru = Math.min(alat.stokTersedia + detail.jumlah, alat.stokTotal);
                    await tx.alat.update({
                        where: { id: alat.id },
                        data: { stokTersedia: stokBaru },
                    });
                }
            }
        }

        return tx.penyewaan.findUnique({
            where: { id: penyewaan.id },
            include: data.INCLUDE_LENGKAP,
        });
    });
}
