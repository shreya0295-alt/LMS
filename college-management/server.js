import dns from 'node:dns';
dns.setServers(['8.8.8.8', '1.1.1.1']);
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import dotenv from 'dotenv';
import express from 'express';
import mongoose from 'mongoose';
import authRoutes from './routes/authRoutes.js';
import studentRoutes from './routes/studentRoutes.js';
import courseRoutes from './routes/courseRoutes.js';
import facultyRoutes from './routes/facultyRoutes.js';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const rootEnvPath = path.join(__dirname, '.env');
const fallbackEnvPath = path.join(__dirname, 'gitignore', '.env');
dotenv.config({ path: fs.existsSync(rootEnvPath) ? rootEnvPath : fallbackEnvPath });

const app = express();
const PORT = process.env.PORT || 5000;

app.use((req, res, next) => {
    const origin = req.headers.origin;
    const allowedOrigin = process.env.CLIENT_URL;
    if (
        allowedOrigin && origin === allowedOrigin
    ) {
        res.header('Access-Control-Allow-Origin', origin);
    } else if (origin && /^http:\/\/(localhost|127\.0\.0\.1)(:\d+)?$/.test(origin)) {
        res.header('Access-Control-Allow-Origin', origin);
    } else if (!origin) {
        res.header('Access-Control-Allow-Origin', allowedOrigin || 'http://localhost:5173');
    }
    res.header('Access-Control-Allow-Methods', 'GET, POST, PUT, DELETE, OPTIONS');
    res.header('Access-Control-Allow-Headers', 'Content-Type, Authorization');
    if (req.method === 'OPTIONS') {
        return res.sendStatus(204);
    }
    next();
});

app.use(express.json());
app.use('/students', studentRoutes);
app.use('/auth', authRoutes);
app.use('/courses', courseRoutes);
app.use('/faculty', facultyRoutes);

app.get('/', (req, res) => {
    res.json({ status: 'ok', message: 'LMS Backend API is running' });
});

mongoose.connect(process.env.MONGO_URI)
    .then(() => {
        console.log('MongoDB connected successfully');
        app.listen(PORT, () => {
            console.log(`Server is running on port ${PORT}`);
        });
    })
    .catch((err) => {
        console.error('MongoDB connection failed:', err.message);
        process.exit(1);
    });
