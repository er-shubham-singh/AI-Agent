import { Router } from 'express';
import { authenticate } from '../../middleware/auth';
import {
  changePasswordLimiter,
  forgotPasswordLimiter,
  loginLimiter,
  registerLimiter,
  resetPasswordLimiter,
} from '../../middleware/rate-limit';
import {
  changePassword,
  firebaseLogin,
  forgotPassword,
  login,
  logout,
  me,
  mobileGooglePage,
  register,
  resetPassword,
} from './auth.controller';

export const authRouter = Router();

authRouter.post('/register', registerLimiter, register);
authRouter.post('/login', loginLimiter, login);
authRouter.post('/firebase', loginLimiter, firebaseLogin);
authRouter.get('/mobile-google', mobileGooglePage);
authRouter.post('/logout', logout); // not protected, so a stale cookie can always be cleared
authRouter.post('/change-password', authenticate, changePasswordLimiter, changePassword);
authRouter.post('/forgot-password', forgotPasswordLimiter, forgotPassword);
authRouter.post('/reset-password', resetPasswordLimiter, resetPassword);
authRouter.get('/me', authenticate, me);