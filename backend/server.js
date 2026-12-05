import { createServer } from 'node:http';
import jwt from 'jsonwebtoken';
import { attachRealtime } from '../server/realtime.js';
import express from 'express';
import cors from 'cors';
import dotenv from 'dotenv';
import path from 'path';
import { fileURLToPath } from 'url';
import { createAuthRouter } from './routes/auth.js';
import db from './db.js';
import { createAuthenticateToken } from './middleware/authMiddleware.js';
import { createTransactionsRouter } from './routes/transactions.js';
import { createRequire } from 'node:module';
const next = createRequire(new URL('../sidan-frontend/package.json', import.meta.url))('next');

dotenv.config();

const app = express();
const server = createServer(app);
const jwtSecret = process.env.JWT_SECRET || 'tu_secreto_super_seguro_cambiar_en_produccion';
const authenticateToken = createAuthenticateToken(jwtSecret);
const authRoutes = createAuthRouter({ db, authenticateToken, jwtSecret });
const realtime = attachRealtime(server, { verifyToken: token => { const user=jwt.verify(token,jwtSecret,{algorithms:['HS256']}); if(!Number.isSafeInteger(user.id)||user.id<=0) throw new Error('Identidad inválida'); return user; } });
const transactionRoutes = createTransactionsRouter({ db, authenticateToken, onChange: realtime.publishUser });

// Rutas a los directorios del proyecto
const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const FRONTEND_DIR = path.join(__dirname, '..', 'sidan-frontend');

// ── Trust proxy (Render, Railway, etc. usan proxy inverso) ──
app.set('trust proxy', 1);

// Middleware
app.use(cors());
app.use(express.json());

// ── Rutas de la API ─────────────────────────────────────────
app.use('/api/auth', authRoutes);
app.use('/api/transactions', transactionRoutes);

// Health check
app.get('/api/health', (req, res) => {
  res.json({ status: 'ok', commit: process.env.RENDER_GIT_COMMIT || null, message: 'API Finanzas corriendo', environment: process.env.NODE_ENV || 'development' });
});

app.use('/api', (req, res) => res.status(404).json({ error: 'Ruta no encontrada' }));
const nextApp = next({ dev: process.env.NEXT_DEV === '1', dir: FRONTEND_DIR });
await nextApp.prepare();
app.all('*', (req, res) => nextApp.getRequestHandler()(req, res));

const PORT = process.env.PORT || 3001;
server.listen(PORT, '0.0.0.0', () => {
  console.log(`🚀 Servidor corriendo en puerto ${PORT}`);
  console.log(`📂 Sistema Principal: http://localhost:${PORT}/`);
  console.log(`🌐 Entorno: ${process.env.NODE_ENV || 'development'}`);
});
