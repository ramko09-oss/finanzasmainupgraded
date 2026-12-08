import { createServer } from 'node:http';
import { randomBytes } from 'node:crypto';
import jwt from 'jsonwebtoken';
import { attachRealtime } from '../server/realtime.js';
import express from 'express';
import cors from 'cors';
import dotenv from 'dotenv';
import { createAuthRouter } from './routes/auth.js';
import db from './db.js';
import { createAuthenticateToken } from './middleware/authMiddleware.js';
import { createTransactionsRouter } from './routes/transactions.js';
import { createNextFrontend } from './nextFrontend.js';

dotenv.config();

const app = express();
const server = createServer(app);
const jwtSecret = process.env.JWT_SECRET || randomBytes(48).toString('hex');
const authenticateToken = createAuthenticateToken(jwtSecret);
const authRoutes = createAuthRouter({ db, authenticateToken, jwtSecret });
const frontend = await createNextFrontend({ dev: process.env.NEXT_DEV === '1' });
const realtime = attachRealtime(server, { onUnknownUpgrade: frontend.upgrade, verifyToken: token => { const user=jwt.verify(token,jwtSecret,{algorithms:['HS256']}); if(!Number.isSafeInteger(user.id)||user.id<=0) throw new Error('Identidad inválida'); return user; } });
const transactionRoutes = createTransactionsRouter({ db, authenticateToken, onChange: realtime.publishUser });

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

app.get('/api/ready', async (_req, res) => {
  res.set('Cache-Control', 'no-store');
  try {
    // Check both relations and their required columns without accessing account records.
    await db.execute('SELECT u.email, t.monto FROM usuarios u JOIN transacciones t ON t.usuario_id = u.id WHERE 1 = 0');
    res.json({ status: 'ok', database: 'available' });
  } catch (error) {
    const code = error.code || error.cause?.code;
    const reasons = { ENOTFOUND: 'dns', EAI_AGAIN: 'dns', ECONNREFUSED: 'connection', ETIMEDOUT: 'connection', '28P01': 'authentication', '3D000': 'database', '42P01': 'schema', '42703': 'schema' };
    res.status(503).json({ status: 'unavailable', database: reasons[code] || 'unavailable' });
  }
});

app.use('/api', (req, res) => res.status(404).json({ error: 'Ruta no encontrada' }));
app.all('*', frontend.handle);

const PORT = process.env.PORT || 3001;
server.listen(PORT, '0.0.0.0', () => {
  console.log(`🚀 Servidor corriendo en puerto ${PORT}`);
  console.log(`📂 Sistema Principal: http://localhost:${PORT}/`);
  console.log(`🌐 Entorno: ${process.env.NODE_ENV || 'development'}`);
});
