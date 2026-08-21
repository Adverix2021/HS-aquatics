import express from 'express';
import path from 'path';
import fs from 'fs';
import { fileURLToPath } from 'url';
import cors from 'cors';
import helmet from 'helmet';
import dotenv from 'dotenv';
import { createServer as createViteServer } from 'vite';
import connectDB from './config/db.js';

// Route imports
import authRoutes from './routes/authRoutes.js';
import { loginUser } from './controllers/authController.js';
import productRoutes from './routes/productRoutes.js';
import checkoutRoutes from './routes/checkoutRoutes.js';
import categoryRoutes from './routes/categoryRoutes.js';
import orderRoutes from './routes/orderRoutes.js';
import { getSalesAnalytics } from './controllers/analyticsController.js';

// Error handler imports
import { notFound, errorHandler } from './middleware/errorMiddleware.js';

// Initialize dotenv environment variables
dotenv.config();

// Connect to MongoDB Database in background
connectDB().catch((err) => {
  console.warn('[HS Aquatics] DB initialization notice:', err?.message || err);
});

const app = express();
const PORT = 3000;

// Security Middlewares - allow iframe previews & wide origin access
app.use(
  helmet({
    contentSecurityPolicy: false,
    crossOriginEmbedderPolicy: false,
    crossOriginResourcePolicy: false,
    frameguard: false
  })
);
app.use(cors({ origin: true, credentials: true }));

// Parse incoming JSON body payload
app.use(express.json());

// Set aggressive no-cache headers for all API & Admin data routes
app.use('/api', (req, res, next) => {
  res.set('Cache-Control', 'no-store, no-cache, must-revalidate, proxy-revalidate');
  res.set('Pragma', 'no-cache');
  res.set('Expires', '0');
  res.set('Surrogate-Control', 'no-store');
  next();
});

// Expose API Endpoints
app.use('/api/auth', authRoutes);
app.use('/api/admin', authRoutes);
app.post('/api/login', loginUser);
app.post('/api/admin/login', loginUser);
app.use('/api/products', productRoutes);
app.use('/api/checkout', checkoutRoutes);
app.use('/api/categories', categoryRoutes);

// Explicitly mount order routes before Vite middleware
app.use('/api/orders', orderRoutes);
app.use('/api/admin/orders', orderRoutes);
app.use('/api/admin/orders/status', orderRoutes);

app.get('/api/admin/sales-analytics', getSalesAnalytics);

// Health check endpoint
app.get('/api/health', (req, res) => {
  res.json({
    success: true,
    status: 'online',
    timestamp: new Date()
  });
});

// Vite middleware for development / static serving in production if dist exists
const distPath = path.join(process.cwd(), 'dist');
const distIndex = path.join(distPath, 'index.html');

if (process.env.NODE_ENV === 'production' && fs.existsSync(distIndex)) {
  app.use(express.static(distPath, {
    setHeaders: (res, path) => {
      if (path.endsWith('.html')) {
        res.setHeader('Cache-Control', 'no-store, no-cache, must-revalidate, proxy-revalidate');
        res.setHeader('Pragma', 'no-cache');
        res.setHeader('Expires', '0');
      }
    }
  }));
  app.get('*', (req, res, next) => {
    if (req.path.startsWith('/api')) {
      return next();
    }
    res.setHeader('Cache-Control', 'no-store, no-cache, must-revalidate, proxy-revalidate');
    res.setHeader('Pragma', 'no-cache');
    res.setHeader('Expires', '0');
    res.sendFile(distIndex);
  });
} else {
  const vite = await createViteServer({
    server: { middlewareMode: true },
    appType: 'spa',
  });
  app.use(vite.middlewares);
}

// Global 404 handler for unmatched API routes
app.use(notFound);

// Centralized exception formatter
app.use(errorHandler);

// Listen on external 0.0.0.0 port 3000 required for container routing ingress
app.listen(PORT, '0.0.0.0', () => {
  console.log(`[HS Aquatics Backend] Server active on http://0.0.0.0:${PORT}`);
});
