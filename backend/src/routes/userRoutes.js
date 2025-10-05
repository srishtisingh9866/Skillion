import express from 'express';
import { applyCreator, adminApproveCreator, me, adminListPendingCreators } from '../controllers/userController.js';
import { authRequired, requireRole, perUserRateLimiter } from '../middleware/auth.js';
import { idempotencyMiddleware } from '../middleware/idempotency.js';

export const router = express.Router();

router.get('/me', authRequired, perUserRateLimiter, me);
router.post('/creator/apply', authRequired, perUserRateLimiter, idempotencyMiddleware, applyCreator);
router.post('/admin/creator/:userId/approve', authRequired, requireRole('ADMIN'), perUserRateLimiter, idempotencyMiddleware, adminApproveCreator);
router.get('/admin/pending-creators', authRequired, requireRole('ADMIN'), perUserRateLimiter, adminListPendingCreators);


