import Joi from 'joi';

export const skemaRegister = Joi.object({
    nama: Joi.string().trim().min(3).max(100).required(),
    email: Joi.string().trim().lowercase().email().max(100).required(),
    password: Joi.string().min(8).max(72).required(),
    noHp: Joi.string().trim().max(20).allow('', null),
});

export const skemaLogin = Joi.object({
    email: Joi.string().trim().lowercase().email().max(100).required(),
    password: Joi.string().min(8).max(72).required(),
});

export const skemaRefresh = Joi.object({
    refreshToken: Joi.string().required(),
});
