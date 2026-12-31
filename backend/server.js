require('dotenv').config();

const express = require('express');
const cors = require('cors');
const helmet = require('helmet');
const compression = require('compression');
const { rateLimit } = require('express-rate-limit');
const { initDb } = require('./config/db');
const authRoutes = require('./routes/authRoutes');
const aiRoutes = require('./routes/aiRoutes');
const tradeRoutes = require('./routes/tradeRoutes');
const testRoutes = require('./routes/testRoutes');
const noteRoutes = require('./routes/noteRoutes');
const chartRoutes = require('./routes/chartRoutes');
const paymentRoutes = require('./routes/paymentRoutes');
const chapterRoutes = require('./routes/chapterRoutes');

const app = express();
const PORT = process.env.PORT || 5000;

app.set('trust proxy', 1);
app.use(helmet());
app.use(compression());

const allowedOrigins = ['http://localhost:3000'];
if (process.env.FRONTEND_URL) allowedOrigins.push(process.env.FRONTEND_URL);

app.use(cors({ origin: process.env.FRONTEND_URL ? allowedOrigins : '*', methods: ['GET', 'POST', 'DELETE', 'OPTIONS'], allowedHeaders: ['Content-Type', 'Authorization'] }));
app.use(express.json());

const globalLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  max: 150,
  standardHeaders: true,
  legacyHeaders: false,
  message: { error: 'Too many requests. Please slow down and try again shortly.' },
});

app.get('/', (_req, res) => res.json({ status: 'ok', message: 'TradeSikho API is live' }));
app.get('/health', (_req, res) => res.json({ status: 'ok', service: 'tradesikho-backend' }));

app.use('/api', globalLimiter);
app.use('/api', authRoutes);
app.use('/api', aiRoutes);
app.use('/api', tradeRoutes);
app.use('/api', testRoutes);
app.use('/api', noteRoutes);
app.use('/api', chartRoutes);
app.use('/api', paymentRoutes);
app.use('/api', chapterRoutes);

async function startServer() {
  try {
    await initDb();
  } catch (error) {
    console.error('PostgreSQL initialization failed:', error.message);
  }
  app.listen(PORT, () => console.log(`TradeSikho AI Tutor backend running on http://localhost:${PORT}`));
}

startServer();
