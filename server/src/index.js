import 'dotenv/config';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import cors from 'cors';
import express from 'express';
import { connectDatabase } from './config/db.js';
import { COMPANY_NAME } from './constants/inventory.js';
import enquiryRoutes from './routes/enquiries.js';
import productRoutes from './routes/products.js';
import rollRoutes from './routes/rolls.js';
import transactionRoutes from './routes/transactions.js';
import vendorRoutes from './routes/vendors.js';

const app = express();
const PORT = Number(process.env.PORT) || 5000;

const allowedOrigins = (process.env.CLIENT_ORIGIN || 'http://localhost:5173')
  .split(',')
  .map((origin) => origin.trim())
  .filter(Boolean);

app.use(
  cors({
    origin: allowedOrigins.length === 1 ? allowedOrigins[0] : allowedOrigins,
  })
);
app.use(express.json());

app.get('/api/health', (_req, res) => {
  res.json({
    status: 'ok',
    company: COMPANY_NAME,
  });
});

app.use('/api/vendors', vendorRoutes);
app.use('/api/products', productRoutes);
app.use('/api/rolls', rollRoutes);
app.use('/api/transactions', transactionRoutes);
app.use('/api/enquiries', enquiryRoutes);

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const clientDistDir = path.resolve(__dirname, '../../client/dist');
if (fs.existsSync(clientDistDir)) {
  app.use(express.static(clientDistDir));
  app.get('*', (req, res, next) => {
    if (req.path.startsWith('/api')) return next();
    return res.sendFile(path.join(clientDistDir, 'index.html'));
  });
}

app.use((err, _req, res, _next) => {
  console.error(`[${COMPANY_NAME} API Error]`, err);

  if (err.statusCode) {
    return res.status(err.statusCode).json({ error: err.message });
  }
  if (err.name === 'ValidationError' || err.name === 'CastError') {
    return res.status(400).json({ error: err.message });
  }
  if (err.code === 11000) {
    return res.status(409).json({
      error: `Duplicate value error: ${JSON.stringify(err.keyValue)}`,
    });
  }

  return res.status(500).json({
    error: err.message || 'Internal server error',
  });
});

async function startServer() {
  try {
    await connectDatabase();
    app.listen(PORT, () => {
      console.log(`[${COMPANY_NAME}] Server listening on http://localhost:${PORT}`);
    });
  } catch (error) {
    console.error(`[${COMPANY_NAME}] Failed to start server:`, error);
    process.exit(1);
  }
}

startServer();
