import express from 'express';
import { authRequired, perUserRateLimiter } from '../middleware/auth.js';
import { idempotencyMiddleware } from '../middleware/idempotency.js';
import { enroll, markLessonComplete, getProgress, issueCertificate } from '../controllers/enrollController.js';

export const router = express.Router();

router.post('/enroll', authRequired, perUserRateLimiter, idempotencyMiddleware, enroll);
router.post('/complete', authRequired, perUserRateLimiter, idempotencyMiddleware, markLessonComplete);
router.get('/progress', authRequired, perUserRateLimiter, getProgress);
router.post('/:enrollmentId/certificate', authRequired, perUserRateLimiter, idempotencyMiddleware, issueCertificate);


