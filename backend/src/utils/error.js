export class ApiError extends Error {
  constructor(status, code, message, extras = {}) {
    super(message);
    this.status = status;
    this.code = code;
    Object.assign(this, extras);
  }
}

export const notFoundHandler = (req, res) => {
  return res.status(404).json({ error: { code: 'NOT_FOUND', message: 'Route not found' } });
};

export const errorHandler = (err, req, res, next) => {
  if (res.headersSent) return next(err);
  const status = err.status || 500;
  const code = err.code || 'INTERNAL_ERROR';
  const payload = { error: { code } };
  if (err.field) payload.error.field = err.field;
  if (err.message) payload.error.message = err.message;
  return res.status(status).json(payload);
};

export const fieldRequired = (field) => new ApiError(400, 'FIELD_REQUIRED', `${capitalize(field)} is required`, { field });

const capitalize = (s) => s.charAt(0).toUpperCase() + s.slice(1);


