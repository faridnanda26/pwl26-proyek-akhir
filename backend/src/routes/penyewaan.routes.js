import express from 'express';
import * as ctrl from '../controllers/penyewaan.controller.js';
import { butuhLogin } from '../middleware/auth.js';
import { validasi } from '../middleware/validasi.js';
import { skemaBuatPenyewaan, skemaUpdateStatus } from '../validators/penyewaan.validator.js';

const router = express.Router();

router.get('/', butuhLogin, ctrl.daftar);
router.get('/:id', butuhLogin, ctrl.detail);
router.post('/', butuhLogin, validasi(skemaBuatPenyewaan), ctrl.buat);
router.patch('/:id/status', butuhLogin, validasi(skemaUpdateStatus), ctrl.ubahStatus);

export default router;
