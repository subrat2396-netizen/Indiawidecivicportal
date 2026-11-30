import { Router } from 'express';
import {
  AuthController,
  registerSchema,
  loginSchema,
  otpSchema,
} from '../controllers/authController';
import { authenticateToken } from '../middleware/auth';
import { validateBody } from '../middleware/validation';
import { otpRateLimiter } from '../middleware/rateLimiter';

const router = Router();

router.post('/register', validateBody(registerSchema), AuthController.register);
router.post('/login', validateBody(loginSchema), AuthController.login);
router.post('/otp/send', otpRateLimiter, AuthController.sendOtp);
router.post('/otp/verify', validateBody(otpSchema), AuthController.verifyOtp);
router.get('/me', authenticateToken, AuthController.getMe);
router.post('/digilocker-verify', authenticateToken, AuthController.digilockerVerify);

export default router;
