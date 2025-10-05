import dotenv from 'dotenv';
dotenv.config();

import mongoose from 'mongoose';
import bcrypt from 'bcryptjs';
import { User } from '../models/User.js';
import { Course } from '../models/Course.js';
import { Lesson } from '../models/Lesson.js';
import { Enrollment } from '../models/Enrollment.js';

const run = async () => {
  const uri = process.env.MONGO_URI || 'mongodb://127.0.0.1:27017/skillion';
  await mongoose.connect(uri, { dbName: 'skillion' });

  await Promise.all([
    User.deleteMany({}),
    Course.deleteMany({}),
    Lesson.deleteMany({}),
    Enrollment.deleteMany({})
  ]);

  const [admin, creator, learner, requestedAdmin] = await Promise.all([
    createUser('Admin', 'admin@example.com', 'admin123', 'ADMIN'),
    createUser('Creator', 'creator@example.com', 'creator123', 'CREATOR'),
    createUser('Learner', 'learner@example.com', 'learner123', 'LEARNER'),
    createUser('Srishti Admin', 'srishtisingh9866@gmail.com', 'Sri9866@', 'ADMIN')
  ]);

  const course = await Course.create({
    title: 'Intro to Skillion LMS',
    description: 'A sample course to demonstrate the LMS flow.',
    creator: creator._id,
    status: 'APPROVED'
  });

  await Lesson.insertMany([
    { course: course._id, title: 'Welcome', content: 'Welcome content', transcript: 'Welcome transcript', order: 1 },
    { course: course._id, title: 'Getting Started', content: 'Start content', transcript: 'Start transcript', order: 2 },
    { course: course._id, title: 'Summary', content: 'Summary content', transcript: 'Summary transcript', order: 3 }
  ]);

  course.status = 'PUBLISHED';
  course.publishedAt = new Date();
  await course.save();

  await Enrollment.create({ user: learner._id, course: course._id, progress: [] });

  console.log('Seed complete');
  console.log('Admin: admin@example.com / admin123');
  console.log('Creator: creator@example.com / creator123');
  console.log('Learner: learner@example.com / learner123');
  console.log('Admin2: srishtisingh9866@gmail.com / Sri9866@');
  await mongoose.disconnect();
};

const createUser = async (name, email, password, role) => {
  const passwordHash = await bcrypt.hash(password, 10);
  return User.create({ name, email, passwordHash, role });
};

run().catch((e) => {
  console.error(e);
  process.exit(1);
});


