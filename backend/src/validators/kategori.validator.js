import Joi from 'joi';

export const skemaKategori = Joi.object({
    nama: Joi.string().trim().min(2).max(60).required(),
    deskripsi: Joi.string().trim().max(255).allow('', null),
});
