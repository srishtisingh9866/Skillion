import mongoose from 'mongoose';

const lessonSchema = new mongoose.Schema(
  {
    course: { type: mongoose.Schema.Types.ObjectId, ref: 'Course', required: true, index: true },
    title: { type: String, required: true },
    content: { type: String, required: true },
    transcript: { type: String, required: true },
    order: { type: Number, required: true }
  },
  { timestamps: true }
);

lessonSchema.index({ course: 1, order: 1 }, { unique: true });

export const Lesson = mongoose.model('Lesson', lessonSchema);


