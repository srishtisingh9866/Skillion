import mongoose from 'mongoose';

const idempotencyKeySchema = new mongoose.Schema(
  {
    key: { type: String, required: true, unique: true, index: true },
    method: { type: String, required: true },
    path: { type: String, required: true },
    userId: { type: String },
    responseBody: { type: Object },
    statusCode: { type: Number },
    expiresAt: { type: Date, index: { expires: '1d' } }
  },
  { timestamps: true }
);

export const IdempotencyKey = mongoose.model('IdempotencyKey', idempotencyKeySchema);


