import mongoose from 'mongoose';

const courseSchema = new mongoose.Schema(
  {
    title: { type: String, required: true },
    description: { type: String, required: true },
    creator: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
    status: { type: String, enum: ['DRAFT', 'SUBMITTED', 'APPROVED', 'PUBLISHED', 'REJECTED'], default: 'DRAFT' },
    publishedAt: { type: Date }
  },
  { timestamps: true }
);

export const Course = mongoose.model('Course', courseSchema);


