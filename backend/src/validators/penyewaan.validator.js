import Joi from 'joi';

const skemaItem = Joi.object({
    alatId: Joi.number().integer().positive().required(),
    jumlah: Joi.number().integer().min(1).max(50).required(),
});

export const skemaBuatPenyewaan = Joi.object({
    tanggalMulai: Joi.date().iso().required(),
    tanggalSelesai: Joi.date().iso().greater(Joi.ref('tanggalMulai')).required(),
    catatan: Joi.string().trim().max(255).allow('', null),
    items: Joi.array().min(1).max(20).items(skemaItem).required(),
});

export const skemaUpdateStatus = Joi.object({
    status: Joi.string()
        .valid('menunggu', 'disetujui', 'dipinjam', 'selesai', 'dibatalkan')
        .required(),
});
