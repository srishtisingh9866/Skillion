import { Lesson } from '../models/Lesson.js';
import { Course } from '../models/Course.js';
import { fieldRequired } from '../utils/error.js';

export const addLesson = async (req, res, next) => {
  try {
    const { courseId } = req.params;
    const { title, content, transcript, order } = req.body || {};
    if (!title) throw fieldRequired('title');
    if (!content) throw fieldRequired('content');
    if (order === undefined) throw fieldRequired('order');

    const course = await Course.findOne({ _id: courseId, creator: req.user.id });
    if (!course) return res.status(404).json({ error: { code: 'NOT_FOUND' } });
    const autoTranscript = transcript || generateTranscript(content);
    const l = await Lesson.create({ course: course._id, title, content, transcript: autoTranscript, order });
    res.status(201).json({ lesson: l });
  } catch (e) { next(e); }
};

export const listCourseLessons = async (req, res, next) => {
  try {
    const limit = Math.min(parseInt(req.query.limit || '10', 10), 100);
    const offset = parseInt(req.query.offset || '0', 10);
    const items = await Lesson.find({ course: req.params.courseId }).sort({ order: 1 }).skip(offset).limit(limit);
    const next_offset = items.length === limit ? offset + limit : null;
    res.json({ items, next_offset });
  } catch (e) { next(e); }
};

export const getLesson = async (req, res, next) => {
  try {
    const l = await Lesson.findById(req.params.id);
    if (!l) return res.status(404).json({ error: { code: 'NOT_FOUND' } });
    // If course is not published, only creator/admin can view
    const course = await Course.findById(l.course);
    if (course.status !== 'PUBLISHED') {
      const isCreator = req.user && req.user.id === String(course.creator);
      const isAdmin = req.user && req.user.role === 'ADMIN';
      if (!isCreator && !isAdmin) return res.status(403).json({ error: { code: 'FORBIDDEN' } });
    }
    res.json({ lesson: l });
  } catch (e) { next(e); }
};

const generateTranscript = (content) => {
  // Basic transcript from content placeholder for demo (auto-generation hook)
  return String(content).replace(/\s+/g, ' ').trim().slice(0, 5000);
};


