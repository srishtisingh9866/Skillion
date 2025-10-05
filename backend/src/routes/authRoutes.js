import express from 'express';
import { register, login, googleVerify } from '../controllers/authController.js';
import { idempotencyMiddleware } from '../middleware/idempotency.js';

export const router = express.Router();

router.post('/register', idempotencyMiddleware, register);
router.post('/login', login);
router.post('/google', googleVerify);


