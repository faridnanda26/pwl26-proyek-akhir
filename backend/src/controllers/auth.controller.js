import * as service from '../services/auth.service.js';

export async function register(req, res) {
    const user = await service.register(req.body);
    res.status(201).json({ data: user });
}

export async function login(req, res) {
    const hasil = await service.login(req.body);
    res.json({ data: hasil });
}

export async function saya(req, res) {
    const user = await service.profil(req.user.id);
    res.json({ data: user });
}

export async function refresh(req, res) {
    const hasil = await service.refresh(req.body?.refreshToken);
    res.json({ data: hasil });
}

export async function logout(req, res) {
    await service.logout(req.body?.refreshToken);
    res.status(204).end();
}
