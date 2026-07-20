import express from 'express';
import path from 'path';
import { fileURLToPath } from 'url';
import cors from 'cors';
import helmet from 'helmet';
import dotenv from 'dotenv';
import connectDB from './config/db.js';

// Route imports
import authRoutes from './routes/authRoutes.js';
import productRoutes from './routes/productRoutes.js';
import checkoutRoutes from './routes/checkoutRoutes.js';
import categoryRoutes from './routes/categoryRoutes.js';

// Error handler imports
import { notFound, errorHandler } from './middleware/errorMiddleware.js';

// Initialize dotenv environment variables
dotenv.config();

// Connect to MongoDB Database
await connectDB();

const app = express();
const PORT = 3000;

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

// Security Middlewares
app.use(
  helmet({
    // Disable contentSecurityPolicy to allow Vite asset reloading and iframe embedding smoothly
    contentSecurityPolicy: false,
    crossOriginEmbedderPolicy: false
  })
);
app.use(cors({ origin: process.env.FRONTEND_URL || 'http://localhost:3000' }));

// Parse incoming JSON body payload
app.use(express.json());

// Expose API Endpoints
app.use('/api/auth', authRoutes);
app.use('/api/products', productRoutes);
app.use('/api/checkout', checkoutRoutes);
app.use('/api/categories', categoryRoutes);

// Health check endpoint
app.get('/api/health', (req, res) => {
  res.json({
    success: true,
    status: 'online',
    timestamp: new Date()
  });
});

// Configure serving for Dev vs. Production modes
if (process.env.NODE_ENV !== 'production') {
  // Dynamically import Vite server only in development to act as Express middleware
  const { createServer: createViteServer } = await import('vite');
  const vite = await createViteServer({
    server: { middlewareMode: true },
    appType: 'spa'
  });
  app.use(vite.middlewares);
} else {
  // Serve compiled production build files
  const distPath = path.join(process.cwd(), 'dist');
  app.use(express.static(distPath));
  
  // SPA Fallback routing for non-API client requests
  app.get('*', (req, res) => {
    res.sendFile(path.join(distPath, 'index.html'));
  });
}

// Global 404 handler for unknown API endpoints
app.use(notFound);

// Centralized exception formatter
app.use(errorHandler);

// Listen on external 0.0.0.0 required for container routing ingress
app.listen(PORT, '0.0.0.0', () => {
  console.log(`[HS Aquatics Backend] Server active in ${process.env.NODE_ENV || 'development'} mode on port ${PORT}`);
});
