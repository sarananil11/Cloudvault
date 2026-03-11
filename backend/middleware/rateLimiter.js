/**
 * Rate Limiting Middleware
 * Prevents brute-force attacks by limiting requests per IP
 */

const rateLimit = require('express-rate-limit');

/**
 * General limiter for all API routes
 * Allows 100 requests per 15 minutes per IP
 */
const generalLimiter = rateLimit({
  windowMs: 1 * 60 * 1000, // 15 minutes
  max: 100,
  standardHeaders: true,
  legacyHeaders: false,
  message: {
    success: false,
    message: 'Too many requests from this IP. Please try again in 15 minutes.',
  },
});

/**
 * Strict limiter for auth routes (login/register)
 * Allows only 10 requests per 15 minutes per IP
 */
const authLimiter = rateLimit({
  windowMs: 1 * 60 * 1000,
  max: 10,
  standardHeaders: true,
  legacyHeaders: false,
  message: {
    success: false,
    message: 'Too many authentication attempts. Please try again in 15 minutes.',
  },
});

/**
 * Upload limiter — prevents upload abuse
 * Allows 30 upload requests per hour per IP
 */
const uploadLimiter = rateLimit({
  windowMs: 60 * 60 * 1000, // 1 hour
  max: 30,
  standardHeaders: true,
  legacyHeaders: false,
  message: {
    success: false,
    message: 'Too many upload requests. Please try again in an hour.',
  },
});

module.exports = { generalLimiter, authLimiter, uploadLimiter };
