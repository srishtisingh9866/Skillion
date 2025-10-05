import express from 'express';
import { authRequired, requireRole, perUserRateLimiter } from '../middleware/auth.js';
import { idempotencyMiddleware } from '../middleware/idempotency.js';
import { listPublished, getCourse, creatorList, createCourse, updateCourse, submitCourse, adminApprove, publishCourse, adminListSubmitted } from '../controllers/courseController.js';

export const router = express.Router();

// Public
router.get('/', listPublished);
router.get('/:id', getCourse);

// Creator
router.get('/me/list', authRequired, requireRole('CREATOR', 'PENDING_CREATOR'), perUserRateLimiter, creatorList);
router.post('/', authRequired, requireRole('CREATOR', 'PENDING_CREATOR'), perUserRateLimiter, idempotencyMiddleware, createCourse);
router.patch('/:id', authRequired, requireRole('CREATOR', 'PENDING_CREATOR'), perUserRateLimiter, updateCourse);
router.post('/:id/submit', authRequired, requireRole('CREATOR', 'PENDING_CREATOR'), perUserRateLimiter, idempotencyMiddleware, submitCourse);

// Admin
router.get('/admin/submitted', authRequired, requireRole('ADMIN'), perUserRateLimiter, adminListSubmitted);
router.post('/:id/approve', authRequired, requireRole('ADMIN'), perUserRateLimiter, idempotencyMiddleware, adminApprove);
router.post('/:id/publish', authRequired, requireRole('ADMIN'), perUserRateLimiter, idempotencyMiddleware, publishCourse);


