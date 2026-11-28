import mongoose from 'mongoose';
import Student from './models/Student.js';
import Course from './models/Course.js';
import Enrollment from './models/Enrollment.js';

const RETRY_DELAY_MS = 5000;

/**
 * Creates the collections and indexes required by the application.
 * Safe to run on every startup; it works with an empty or nonexistent database.
 */
async function initializeDatabase() {
  for (const model of [Student, Course, Enrollment]) {
    await model.createCollection();
    await model.syncIndexes();
  }
}

/**
 * Connects to MongoDB and initializes the database.
 * If MongoDB is not reachable, it keeps retrying so the server can recover
 * once MongoDB starts, instead of crashing.
 */
export async function connectToDatabase(uri) {
  mongoose.connection.on('disconnected', () => {
    console.warn('MongoDB disconnected.');
  });
  mongoose.connection.on('reconnected', () => {
    console.log('MongoDB reconnected.');
  });

  while (true) {
    try {
      await mongoose.connect(uri, { serverSelectionTimeoutMS: 5000 });
      await initializeDatabase();
      console.log(`Connected to MongoDB at ${uri}`);
      return;
    } catch (error) {
      console.error(`Could not connect to MongoDB (${error.message}).`);
      console.error(`Make sure MongoDB Community Edition is running. Retrying in ${RETRY_DELAY_MS / 1000}s...`);
      await mongoose.disconnect().catch(() => {});
      await new Promise((resolve) => setTimeout(resolve, RETRY_DELAY_MS));
    }
  }
}

export function isDatabaseConnected() {
  return mongoose.connection.readyState === 1;
}
