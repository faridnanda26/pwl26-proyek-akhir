import express from 'express';
import * as ctrl from '../controllers/auth.controller.js';
import { butuhLogin } from '../middleware/auth.js';
import { batasLogin } from '../middleware/batasLogin.js';
import { validasi } from '../middleware/validasi.js';
import { skemaLogin, skemaRefresh, skemaRegister } from '../validators/auth.validator.js';

const router = express.Router();

router.post('/register', validasi(skemaRegister), ctrl.register);
router.post('/login', batasLogin, validasi(skemaLogin), ctrl.login);
router.post('/refresh', validasi(skemaRefresh), ctrl.refresh);
router.post('/logout', ctrl.logout);
router.get('/saya', butuhLogin, ctrl.saya);

export default router;
