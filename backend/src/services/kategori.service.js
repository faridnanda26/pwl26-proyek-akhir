import * as data from '../data/kategori.data.js';
import { AppError } from '../utils/AppError.js';

function ambilId(id) {
    const angka = Number(id);
    if (!Number.isInteger(angka) || angka <= 0) {
        throw new AppError(400, 'ID kategori harus berupa bilangan bulat positif', 'ID_TIDAK_VALID');
    }
    return angka;
}

export async function daftarKategori() {
    return data.daftar();
}

export async function detailKategori(id) {
    const kategori = await data.cariById(ambilId(id));
    if (!kategori) {
        throw new AppError(404, 'Kategori tidak ditemukan', 'KATEGORI_NOT_FOUND');
    }
    return kategori;
}

export async function buatKategori(input) {
    if (await data.cariByNama(input.nama)) {
        throw new AppError(409, `Kategori "${input.nama}" sudah ada`, 'KATEGORI_DUPLIKAT');
    }

    try {
        return await data.simpan(input);
    } catch (err) {
        if (err.code === 'P2002') {
            throw new AppError(409, `Kategori "${input.nama}" sudah ada`, 'KATEGORI_DUPLIKAT');
        }
        throw err;
    }
}

export async function updateKategori(id, input) {
    const lama = await detailKategori(id);
    const bentrok = await data.cariByNama(input.nama);

    if (bentrok && bentrok.id !== lama.id) {
        throw new AppError(409, `Kategori "${input.nama}" sudah ada`, 'KATEGORI_DUPLIKAT');
    }

    return data.perbarui(lama.id, input);
}

export async function hapusKategori(id) {
    const kategori = await detailKategori(id);
    const jumlahAlat = await data.hitungAlat(kategori.id);

    if (jumlahAlat > 0) {
        throw new AppError(
            409,
            `Kategori "${kategori.nama}" tidak bisa dihapus karena masih dipakai oleh ${jumlahAlat} alat`,
            'KATEGORI_DIGUNAKAN',
        );
    }

    return data.hapus(kategori.id);
}
