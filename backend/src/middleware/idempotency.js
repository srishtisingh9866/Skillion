import { IdempotencyKey } from '../models/IdempotencyKey.js';

export const idempotencyMiddleware = async (req, res, next) => {
  if (req.method !== 'POST') return next();
  const key = req.header('Idempotency-Key');
  if (!key) return next();
  const existing = await IdempotencyKey.findOne({ key });
  if (existing) {
    return res.status(existing.statusCode || 200).json(existing.responseBody || {});
  }

  const originalJson = res.json.bind(res);
  res.json = async (body) => {
    try {
      await IdempotencyKey.create({
        key,
        method: req.method,
        path: req.path,
        userId: req.user?.id,
        responseBody: body,
        statusCode: res.statusCode,
        expiresAt: new Date(Date.now() + 24 * 60 * 60 * 1000)
      });
    } catch (e) {
      // ignore storage failure to not break the response
    }
    return originalJson(body);
  };
  next();
};


