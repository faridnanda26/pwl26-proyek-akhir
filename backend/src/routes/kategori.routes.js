import express from 'express';
import * as ctrl from '../controllers/kategori.controller.js';
import { butuhLogin, butuhRole } from '../middleware/auth.js';
import { validasi } from '../middleware/validasi.js';
import { skemaKategori } from '../validators/kategori.validator.js';

const router = express.Router();

router.get('/', ctrl.daftar);
router.get('/:id', ctrl.detail);
router.post('/', butuhLogin, butuhRole('admin'), validasi(skemaKategori), ctrl.buat);
router.put('/:id', butuhLogin, butuhRole('admin'), validasi(skemaKategori), ctrl.update);
router.delete('/:id', butuhLogin, butuhRole('admin'), ctrl.hapus);

export default router;
