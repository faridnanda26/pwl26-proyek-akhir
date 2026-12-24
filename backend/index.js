import 'dotenv/config';

import express from 'express';
import helmet from 'helmet';
import cors from 'cors';
import authRoutes from './src/routes/auth.routes.js';
import userRoutes from './src/routes/user.routes.js';
import kategoriRoutes from './src/routes/kategori.routes.js';
import alatRoutes from './src/routes/alat.routes.js';
import penyewaanRoutes from './src/routes/penyewaan.routes.js';
import { logger } from './src/middleware/logger.js';
import { notFound } from './src/middleware/notFound.js';
import { errorHandler } from './src/middleware/errorHandler.js';

const app = express();

const allowedOrigins = (process.env.CORS_ORIGIN ?? 'http://localhost:5173')
    .split(',')
    .map((origin) => origin.trim())
    .filter(Boolean);

app.set('trust proxy', 1);
app.use(helmet());
app.use(
    cors({
        origin(origin, callback) {
            if (!origin || allowedOrigins.includes(origin)) {
                return callback(null, true);
            }
            return callback(null, false);
        },
    }),
);
app.use(express.json());
app.use(logger);

app.get('/', (req, res) => {
    res.json({
        status: 'ok',
        aplikasi: 'CampGear API — Sistem Penyewaan & Inventaris Perlengkapan Outdoor',
    });
});

app.use('/auth', authRoutes);
app.use('/users', userRoutes);
app.use('/kategori', kategoriRoutes);
app.use('/alat', alatRoutes);
app.use('/penyewaan', penyewaanRoutes);

app.use(notFound);
app.use(errorHandler);

const PORT = process.env.PORT ?? 3000;

app.listen(PORT, (err) => {
    if (err) {
        console.error('Gagal menjalankan server:', err.message);
        process.exit(1);
    }

    console.log(`Server CampGear jalan di http://localhost:${PORT}`);
});
