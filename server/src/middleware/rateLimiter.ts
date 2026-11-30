import rateLimit from 'express-rate-limit';

export const otpRateLimiter = rateLimit({
  windowMs: 10 * 60 * 1000, // 10 minutes
  max: 5, // Limit each IP to 5 OTP generation requests per window
  message: {
    success: false,
    message: 'Too many OTP requests from this connection. Please wait 10 minutes.',
  },
  standardHeaders: true,
  legacyHeaders: false,
});

export const apiRateLimiter = rateLimit({
  windowMs: 1 * 60 * 1000, // 1 minute
  max: 200, // 200 requests per minute
  message: {
    success: false,
    message: 'API rate limit exceeded. Please throttle requests.',
  },
  standardHeaders: true,
  legacyHeaders: false,
});
