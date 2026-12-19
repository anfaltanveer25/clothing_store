import rateLimit from 'express-rate-limit';

export const loginLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,       // 15 minutes
  limit: 10,                      // 10 failed tries per IP in that time
  skipSuccessfulRequests: true,   // successful logins don't count
  standardHeaders: true,
  legacyHeaders: false,
  message: { message: 'Too many login attempts. Please try again in 15 minutes.' },
});