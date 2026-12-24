import * as service from '../services/penyewaan.service.js';

export async function daftar(req, res) {
    const hasil = await service.daftarPenyewaan(req.user, req.query);
    res.json({ data: hasil });
}

export async function detail(req, res) {
    const hasil = await service.detailPenyewaan(req.params.id, req.user);
    res.json({ data: hasil });
}

export async function buat(req, res) {
    const baru = await service.buatPenyewaan(req.user.id, req.body);
    res.status(201).json({ data: baru });
}

export async function ubahStatus(req, res) {
    const hasil = await service.ubahStatusPenyewaan(req.params.id, req.body.status, req.user);
    res.json({ data: hasil });
}
