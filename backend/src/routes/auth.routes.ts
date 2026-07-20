import { Router } from 'express';
import { verifyToken } from '../middlewares/authJWT';
import { AuthController } from '../controllers/auth.controller';

const router = Router();

router.post('/login', AuthController.login);
router.put('/perfil', verifyToken, AuthController.updatePerfil);
router.post('/register', AuthController.register);

export default router;

