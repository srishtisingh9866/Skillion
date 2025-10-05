import bcrypt from 'bcryptjs';
import jwt from 'jsonwebtoken';
import { User } from '../models/User.js';
import { fieldRequired } from '../utils/error.js';
import { OAuth2Client } from 'google-auth-library';

export const register = async (req, res, next) => {
  try {
    const { name, email, password } = req.body || {};
    if (!name) throw fieldRequired('name');
    if (!email) throw fieldRequired('email');
    if (!password) throw fieldRequired('password');
    const existing = await User.findOne({ email });
    if (existing) return res.status(400).json({ error: { code: 'EMAIL_IN_USE', field: 'email' } });
    const passwordHash = await bcrypt.hash(password, 10);
    const user = await User.create({ name, email, passwordHash, role: 'LEARNER' });
    const token = signToken(user);
    return res.status(201).json({ user: publicUser(user), token });
  } catch (e) { next(e); }
};

export const login = async (req, res, next) => {
  try {
    const { email, password } = req.body || {};
    if (!email) throw fieldRequired('email');
    if (!password) throw fieldRequired('password');
    const user = await User.findOne({ email });
    if (!user) return res.status(401).json({ error: { code: 'INVALID_CREDENTIALS' } });
    const ok = await bcrypt.compare(password, user.passwordHash);
    if (!ok) return res.status(401).json({ error: { code: 'INVALID_CREDENTIALS' } });
    const token = signToken(user);
    return res.json({ user: publicUser(user), token });
  } catch (e) { next(e); }
};

const signToken = (user) => jwt.sign({ id: user._id.toString(), role: user.role }, process.env.JWT_SECRET || 'devsecret', { expiresIn: '7d' });
const publicUser = (u) => ({ id: u._id.toString(), name: u.name, email: u.email, role: u.role });

export const googleVerify = async (req, res, next) => {
  try {
    const { credential } = req.body || {};
    if (!credential) throw fieldRequired('credential');
    const clientId = process.env.GOOGLE_CLIENT_ID;
    const client = new OAuth2Client(clientId);
    const ticket = await client.verifyIdToken({ idToken: credential, audience: clientId });
    const payload = ticket.getPayload();
    const email = payload.email;
    const name = payload.name || email.split('@')[0];
    let user = await User.findOne({ email });
    if (!user) {
      user = await User.create({ name, email, passwordHash: await bcrypt.hash(jwt.sign({ email }, 'x'), 6), role: 'LEARNER' });
    }
    const token = signToken(user);
    res.json({ user: publicUser(user), token });
  } catch (e) { next(e); }
};


