import express from 'express';
import mongoose from 'mongoose';
import cors from 'cors';
import helmet from 'helmet';
import { logger } from './middleware/logger.js';
import { loginLimiter } from './middleware/rateLimiter.js';
import { notFound } from './middleware/notFound.js';
import { errorHandler } from './middleware/errorHandler.js';
import authRoutes from './routes/auth.routes.js';
import productRoutes from './routes/product.routes.js';
import orderRoutes from './routes/order.routes.js';

const app = express();

// Render sits behind a proxy. Without this, every user would look like one IP
// and the rate limiter would block everybody together.
app.set('trust proxy', 1);

// 1. Middleware for every request
app.use(helmet());                                  // safe security headers
app.use(logger);
app.use(cors({ origin: process.env.CLIENT_URL }));  // only our front end may call the API
app.use(express.json({ limit: '10kb' }));           // reject huge bodies

// 2. Routes
app.get('/api/health', (req, res) => {
  res.json({ status: 'ok' });
});
app.use('/api/auth/login', loginLimiter);           // limiter only guards login
app.use('/api/auth', authRoutes);
app.use('/api/products', productRoutes);
app.use('/api/orders', orderRoutes);

// 3. Safety nets, always last
app.use(notFound);
app.use(errorHandler);

// 4. Connect to the database first, then start listening
const PORT = process.env.PORT || 3000;

try {
  await mongoose.connect(process.env.MONGO_URI);
  console.log('MongoDB connected');
  app.listen(PORT, () => console.log(`Server running on port ${PORT}`));
} catch (err) {
  console.error('Database connection failed:', err.message);
  process.exit(1);
}