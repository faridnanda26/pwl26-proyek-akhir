import * as service from '../services/kategori.service.js';

export async function daftar(req, res) {
    const hasil = await service.daftarKategori();
    res.json({ data: hasil });
}

export async function detail(req, res) {
    const hasil = await service.detailKategori(req.params.id);
    res.json({ data: hasil });
}

export async function buat(req, res) {
    const baru = await service.buatKategori(req.body);
    res.status(201).json({ data: baru });
}

export async function update(req, res) {
    const hasil = await service.updateKategori(req.params.id, req.body);
    res.json({ data: hasil });
}

export async function hapus(req, res) {
    await service.hapusKategori(req.params.id);
    res.status(204).end();
}
