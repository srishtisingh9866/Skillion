import { User } from '../models/User.js';
import { fieldRequired } from '../utils/error.js';

export const applyCreator = async (req, res, next) => {
  try {
    const { bio } = req.body || {};
    if (!bio) throw fieldRequired('bio');
    const user = await User.findById(req.user.id);
    if (!user) return res.status(404).json({ error: { code: 'NOT_FOUND' } });
    user.role = 'PENDING_CREATOR';
    await user.save();
    res.json({ user: publicUser(user) });
  } catch (e) { next(e); }
};

export const adminApproveCreator = async (req, res, next) => {
  try {
    const user = await User.findById(req.params.userId);
    if (!user) return res.status(404).json({ error: { code: 'NOT_FOUND' } });
    if (user.role !== 'PENDING_CREATOR') return res.status(400).json({ error: { code: 'INVALID_STATE' } });
    user.role = 'CREATOR';
    await user.save();
    res.json({ user: publicUser(user) });
  } catch (e) { next(e); }
};

export const me = async (req, res) => {
  const user = await User.findById(req.user.id);
  res.json({ user: publicUser(user) });
};

export const adminListPendingCreators = async (req, res, next) => {
  try {
    const limit = Math.min(parseInt(req.query.limit || '10', 10), 100);
    const offset = parseInt(req.query.offset || '0', 10);
    const items = await User.find({ role: 'PENDING_CREATOR' }).skip(offset).limit(limit).sort({ createdAt: -1 });
    const next_offset = items.length === limit ? offset + limit : null;
    res.json({ items: items.map(publicUser), next_offset });
  } catch (e) { next(e); }
};

const publicUser = (u) => ({ id: u._id.toString(), name: u.name, email: u.email, role: u.role });


