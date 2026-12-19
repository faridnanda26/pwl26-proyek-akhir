import express from 'express';
import * as ctrl from '../controllers/user.controller.js';
import { butuhLogin, butuhRole } from '../middleware/auth.js';

const router = express.Router();

router.get('/', butuhLogin, butuhRole('admin'), ctrl.daftar);

export default router;
