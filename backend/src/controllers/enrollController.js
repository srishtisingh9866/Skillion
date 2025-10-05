import crypto from 'crypto';
import { Enrollment } from '../models/Enrollment.js';
import { Course } from '../models/Course.js';
import { Lesson } from '../models/Lesson.js';
import { Certificate } from '../models/Certificate.js';

export const enroll = async (req, res, next) => {
  try {
    const { courseId } = req.body || {};
    if (!courseId) return res.status(400).json({ error: { code: 'FIELD_REQUIRED', field: 'courseId', message: 'CourseId is required' } });
    const course = await Course.findById(courseId);
    if (!course || course.status !== 'PUBLISHED') return res.status(404).json({ error: { code: 'NOT_FOUND' } });
    const existing = await Enrollment.findOne({ user: req.user.id, course: course._id });
    if (existing) return res.json({ enrollment: existing });
    const enrollment = await Enrollment.create({ user: req.user.id, course: course._id, progress: [] });
    res.status(201).json({ enrollment });
  } catch (e) { next(e); }
};

export const markLessonComplete = async (req, res, next) => {
  try {
    const { lessonId } = req.body || {};
    if (!lessonId) return res.status(400).json({ error: { code: 'FIELD_REQUIRED', field: 'lessonId', message: 'LessonId is required' } });
    const lesson = await Lesson.findById(lessonId);
    if (!lesson) return res.status(404).json({ error: { code: 'NOT_FOUND' } });
    const enrollment = await Enrollment.findOne({ user: req.user.id, course: lesson.course });
    if (!enrollment) return res.status(400).json({ error: { code: 'NOT_ENROLLED' } });
    const already = enrollment.progress.find((p) => p.lesson.toString() === lessonId);
    if (!already) {
      enrollment.progress.push({ lesson: lesson._id, completedAt: new Date() });
    }
    // Check completion
    const totalLessons = await Lesson.countDocuments({ course: lesson.course });
    const uniqueCompleted = new Set(enrollment.progress.map((p) => p.lesson.toString())).size;
    if (totalLessons > 0 && uniqueCompleted === totalLessons) {
      enrollment.completed = true;
      enrollment.completedAt = new Date();
    }
    await enrollment.save();
    res.json({ enrollment });
  } catch (e) { next(e); }
};

export const getProgress = async (req, res, next) => {
  try {
    const limit = Math.min(parseInt(req.query.limit || '10', 10), 100);
    const offset = parseInt(req.query.offset || '0', 10);
    const items = await Enrollment.find({ user: req.user.id }).populate('course').skip(offset).limit(limit).sort({ createdAt: -1 });
    const next_offset = items.length === limit ? offset + limit : null;
    res.json({ items, next_offset });
  } catch (e) { next(e); }
};

export const issueCertificate = async (req, res, next) => {
  try {
    const { enrollmentId } = req.params;
    const enrollment = await Enrollment.findById(enrollmentId).populate('course');
    if (!enrollment) return res.status(404).json({ error: { code: 'NOT_FOUND' } });
    if (!enrollment.completed) return res.status(400).json({ error: { code: 'NOT_COMPLETED' } });
    let cert = await Certificate.findOne({ enrollment: enrollment._id });
    if (!cert) {
      const serialHash = crypto.createHash('sha256').update(`${enrollment._id}-${Date.now()}`).digest('hex').slice(0, 32);
      cert = await Certificate.create({ enrollment: enrollment._id, serialHash });
    }
    res.json({ certificate: cert });
  } catch (e) { next(e); }
};


