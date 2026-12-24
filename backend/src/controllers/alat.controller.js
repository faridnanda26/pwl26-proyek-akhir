import * as service from '../services/alat.service.js';

export async function daftar(req, res) {
    const hasil = await service.daftarAlat(req.query);
    res.json(hasil);
}

export async function detail(req, res) {
    const hasil = await service.detailAlat(req.params.id);
    res.json({ data: hasil });
}

export async function buat(req, res) {
    const baru = await service.buatAlat(req.body);
    res.status(201).json({ data: baru });
}

export async function update(req, res) {
    const hasil = await service.updateAlat(req.params.id, req.body);
    res.json({ data: hasil });
}

export async function hapus(req, res) {
    await service.hapusAlat(req.params.id);
    res.status(204).end();
}
