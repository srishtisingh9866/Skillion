import { Course } from '../models/Course.js';
import { Lesson } from '../models/Lesson.js';
import { fieldRequired } from '../utils/error.js';

const paginate = async (query, req) => {
  const limit = Math.min(parseInt(req.query.limit || '10', 10), 50);
  const offset = parseInt(req.query.offset || '0', 10);
  const items = await query.skip(offset).limit(limit);
  const next_offset = items.length === limit ? offset + limit : null;
  return { items, next_offset };
};

export const listPublished = async (req, res, next) => {
  try {
    const base = Course.find({ status: 'PUBLISHED' }).sort({ createdAt: -1 });
    const { items, next_offset } = await paginate(base, req);
    res.json({ items, next_offset });
  } catch (e) { next(e); }
};

export const getCourse = async (req, res, next) => {
  try {
    const c = await Course.findById(req.params.id);
    if (!c || c.status !== 'PUBLISHED') return res.status(404).json({ error: { code: 'NOT_FOUND' } });
    const lessons = await Lesson.find({ course: c._id }).sort({ order: 1 });
    res.json({ course: c, lessons });
  } catch (e) { next(e); }
};

export const creatorList = async (req, res, next) => {
  try {
    const base = Course.find({ creator: req.user.id }).sort({ updatedAt: -1 });
    const { items, next_offset } = await paginate(base, req);
    res.json({ items, next_offset });
  } catch (e) { next(e); }
};

export const createCourse = async (req, res, next) => {
  try {
    const { title, description } = req.body || {};
    if (!title) throw fieldRequired('title');
    if (!description) throw fieldRequired('description');
    const c = await Course.create({ title, description, creator: req.user.id, status: 'DRAFT' });
    res.status(201).json({ course: c });
  } catch (e) { next(e); }
};

export const updateCourse = async (req, res, next) => {
  try {
    const c = await Course.findOne({ _id: req.params.id, creator: req.user.id });
    if (!c) return res.status(404).json({ error: { code: 'NOT_FOUND' } });
    const { title, description } = req.body || {};
    if (title) c.title = title;
    if (description) c.description = description;
    await c.save();
    res.json({ course: c });
  } catch (e) { next(e); }
};

export const submitCourse = async (req, res, next) => {
  try {
    const c = await Course.findOne({ _id: req.params.id, creator: req.user.id });
    if (!c) return res.status(404).json({ error: { code: 'NOT_FOUND' } });
    c.status = 'SUBMITTED';
    await c.save();
    res.json({ course: c });
  } catch (e) { next(e); }
};

export const adminApprove = async (req, res, next) => {
  try {
    const c = await Course.findById(req.params.id);
    if (!c) return res.status(404).json({ error: { code: 'NOT_FOUND' } });
    c.status = 'APPROVED';
    await c.save();
    res.json({ course: c });
  } catch (e) { next(e); }
};

export const publishCourse = async (req, res, next) => {
  try {
    const c = await Course.findById(req.params.id);
    if (!c) return res.status(404).json({ error: { code: 'NOT_FOUND' } });
    if (c.status !== 'APPROVED') return res.status(400).json({ error: { code: 'INVALID_STATE' } });
    c.status = 'PUBLISHED';
    c.publishedAt = new Date();
    await c.save();
    res.json({ course: c });
  } catch (e) { next(e); }
};

export const adminListSubmitted = async (req, res, next) => {
  try {
    const base = Course.find({ status: 'SUBMITTED' }).sort({ createdAt: -1 });
    const { items, next_offset } = await paginate(base, req);
    res.json({ items, next_offset });
  } catch (e) { next(e); }
};


