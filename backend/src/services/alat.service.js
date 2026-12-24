import * as data from '../data/alat.data.js';
import * as kategoriData from '../data/kategori.data.js';
import { AppError } from '../utils/AppError.js';

const KOLOM_URUT = ['nama', 'kode', 'hargaPerHari', 'stokTersedia', 'createdAt'];

function ambilId(id) {
    const angka = Number(id);
    if (!Number.isInteger(angka) || angka <= 0) {
        throw new AppError(400, 'ID alat harus berupa bilangan bulat positif', 'ID_TIDAK_VALID');
    }
    return angka;
}

export async function daftarAlat(query) {
    const { kategoriId, cari, tersedia, kondisi, urutkan = 'nama', arah = 'asc' } = query;
    const halaman = Math.max(Number(query.halaman) || 1, 1);
    const ukuran = Math.min(Math.max(Number(query.ukuran) || 12, 1), 100);

    if (!KOLOM_URUT.includes(urutkan)) {
        throw new AppError(
            400,
            `urutkan harus salah satu dari: ${KOLOM_URUT.join(', ')}`,
            'QUERY_TIDAK_VALID',
        );
    }

    const where = {};

    if (kategoriId !== undefined && kategoriId !== '') {
        where.kategoriId = ambilId(kategoriId);
    }

    if (tersedia === 'true') {
        where.stokTersedia = { gt: 0 };
        where.kondisi = 'baik';
    } else if (kondisi && ['baik', 'perawatan'].includes(kondisi)) {
        where.kondisi = kondisi;
    }

    if (cari && cari.trim()) {
        const kata = cari.trim();
        where.OR = [{ nama: { contains: kata } }, { kode: { contains: kata } }];
    }

    const [hasil, total] = await Promise.all([
        data.daftar({
            where,
            orderBy: { [urutkan]: arah === 'desc' ? 'desc' : 'asc' },
            skip: (halaman - 1) * ukuran,
            take: ukuran,
        }),
        data.hitung(where),
    ]);

    return {
        data: hasil,
        meta: {
            halaman,
            ukuran,
            total,
            totalHalaman: Math.max(Math.ceil(total / ukuran), 1),
        },
    };
}

export async function detailAlat(id) {
    const alat = await data.cariById(ambilId(id));
    if (!alat) {
        throw new AppError(404, 'Alat tidak ditemukan', 'ALAT_NOT_FOUND');
    }
    return alat;
}

export async function buatAlat(input) {
    const kategori = await kategoriData.cariById(input.kategoriId);
    if (!kategori) {
        throw new AppError(404, 'Kategori tidak ditemukan', 'KATEGORI_NOT_FOUND');
    }

    if (await data.cariByKode(input.kode)) {
        throw new AppError(409, `Kode alat "${input.kode}" sudah terdaftar`, 'KODE_DUPLIKAT');
    }

    const stokTersedia = input.stokTersedia ?? input.stokTotal;
    if (stokTersedia > input.stokTotal) {
        throw new AppError(422, 'Stok tersedia tidak boleh melebihi stok total', 'STOK_TIDAK_VALID');
    }

    try {
        return await data.simpan({ ...input, stokTersedia });
    } catch (err) {
        if (err.code === 'P2002') {
            throw new AppError(409, `Kode alat "${input.kode}" sudah terdaftar`, 'KODE_DUPLIKAT');
        }
        throw err;
    }
}

export async function updateAlat(id, input) {
    const lama = await detailAlat(id);

    const kategori = await kategoriData.cariById(input.kategoriId);
    if (!kategori) {
        throw new AppError(404, 'Kategori tidak ditemukan', 'KATEGORI_NOT_FOUND');
    }

    const bentrok = await data.cariByKode(input.kode);
    if (bentrok && bentrok.id !== lama.id) {
        throw new AppError(409, `Kode alat "${input.kode}" sudah terdaftar`, 'KODE_DUPLIKAT');
    }

    const stokTersedia = input.stokTersedia ?? Math.min(lama.stokTersedia, input.stokTotal);
    if (stokTersedia > input.stokTotal) {
        throw new AppError(422, 'Stok tersedia tidak boleh melebihi stok total', 'STOK_TIDAK_VALID');
    }

    return data.perbarui(lama.id, { ...input, stokTersedia });
}

export async function hapusAlat(id) {
    const alat = await detailAlat(id);
    const dipakai = await data.hitungRiwayatPenyewaan(alat.id);

    if (dipakai > 0) {
        throw new AppError(
            409,
            'Alat tidak bisa dihapus karena sudah tercatat pada riwayat penyewaan',
            'ALAT_DIGUNAKAN',
        );
    }

    return data.hapus(alat.id);
}
