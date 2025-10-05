import jwt from 'jsonwebtoken';
import rateLimit from 'express-rate-limit';

export const authRequired = (req, res, next) => {
  const header = req.headers.authorization || '';
  const token = header.startsWith('Bearer ') ? header.slice(7) : null;
  if (!token) return res.status(401).json({ error: { code: 'UNAUTHORIZED', message: 'Missing token' } });
  try {
    const payload = jwt.verify(token, process.env.JWT_SECRET || 'devsecret');
    req.user = { id: payload.id, role: payload.role };
    return next();
  } catch (e) {
    return res.status(401).json({ error: { code: 'UNAUTHORIZED', message: 'Invalid token' } });
  }
};

export const requireRole = (...roles) => (req, res, next) => {
  if (!req.user) return res.status(401).json({ error: { code: 'UNAUTHORIZED' } });
  if (!roles.includes(req.user.role)) return res.status(403).json({ error: { code: 'FORBIDDEN' } });
  return next();
};

export const optionalAuth = (req, res, next) => {
  const header = req.headers.authorization || '';
  const token = header.startsWith('Bearer ') ? header.slice(7) : null;
  if (!token) return next();
  try {
    const payload = jwt.verify(token, process.env.JWT_SECRET || 'devsecret');
    req.user = { id: payload.id, role: payload.role };
  } catch (e) {
    // ignore invalid token in optional mode
  }
  return next();
};

// Per-user rate limiter for authed routes. Key by user id.
export const perUserRateLimiter = rateLimit({
  windowMs: 60 * 1000,
  max: 60,
  keyGenerator: (req) => (req.user?.id || req.ip),
  handler: (req, res) => res.status(429).json({ error: { code: 'RATE_LIMIT' } }),
  standardHeaders: true,
  legacyHeaders: false
});


