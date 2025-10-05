import express from 'express';
import { authRequired, requireRole, perUserRateLimiter, optionalAuth } from '../middleware/auth.js';
import { idempotencyMiddleware } from '../middleware/idempotency.js';
import { addLesson, listCourseLessons, getLesson } from '../controllers/lessonController.js';

export const router = express.Router();

router.get('/course/:courseId', listCourseLessons);
router.get('/:id', optionalAuth, getLesson);
router.post('/course/:courseId', authRequired, requireRole('CREATOR', 'PENDING_CREATOR'), perUserRateLimiter, idempotencyMiddleware, addLesson);


