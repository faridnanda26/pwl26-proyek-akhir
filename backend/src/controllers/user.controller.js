import * as service from '../services/user.service.js';

export async function daftar(req, res) {
    const hasil = await service.daftarPengguna();
    res.json({ data: hasil });
}
