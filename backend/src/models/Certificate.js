import mongoose from 'mongoose';

const certificateSchema = new mongoose.Schema(
  {
    enrollment: { type: mongoose.Schema.Types.ObjectId, ref: 'Enrollment', required: true, unique: true },
    serialHash: { type: String, required: true, unique: true },
    issuedAt: { type: Date, default: Date.now }
  },
  { timestamps: true }
);

export const Certificate = mongoose.model('Certificate', certificateSchema);


