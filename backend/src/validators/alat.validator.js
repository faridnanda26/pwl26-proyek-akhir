import Joi from 'joi';

export const skemaAlat = Joi.object({
    kode: Joi.string().trim().uppercase().min(3).max(20).required(),
    nama: Joi.string().trim().min(3).max(100).required(),
    deskripsi: Joi.string().trim().max(1000).allow('', null),
    gambarUrl: Joi.string().trim().uri({ scheme: ['http', 'https'] }).max(500).allow('', null),
    hargaPerHari: Joi.number().integer().min(1000).required(),
    stokTotal: Joi.number().integer().min(0).required(),
    stokTersedia: Joi.number().integer().min(0),
    kondisi: Joi.string().valid('baik', 'perawatan').default('baik'),
    kategoriId: Joi.number().integer().positive().required(),
});
