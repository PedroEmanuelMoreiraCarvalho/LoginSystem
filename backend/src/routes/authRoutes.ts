import { Router } from 'express';
import authController from '../controllers/authController';
import { validateRegister, validateLogin, validateChangePassword } from '../validators/authValidator';
import { authenticate } from '../middlewares/auth';

const router = Router();

// Rotas públicas
router.post('/register', validateRegister, authController.register);
router.post('/login', validateLogin, authController.login);

// Rotas protegidas
router.get('/profile', authenticate, authController.getProfile);
router.put('/profile', authenticate, authController.updateProfile);
router.post('/logout', authenticate, authController.logout);
router.post('/change-password', authenticate, validateChangePassword, authController.changePassword);

export default router;