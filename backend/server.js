import path from 'node:path';
import fs from 'node:fs';
import { fileURLToPath } from 'node:url';
import dotenv from 'dotenv';
import express from 'express';
import cors from 'cors';

import { connectToDatabase, isDatabaseConnected } from './db.js';
import studentRoutes from './routes/students.js';
import courseRoutes from './routes/courses.js';
import enrollmentRoutes from './routes/enrollments.js';
import { errorHandler, notFoundApi } from './middleware/errors.js';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const rootDir = path.resolve(__dirname, '..');

dotenv.config({ path: path.join(rootDir, '.env'), quiet: true });

const PORT = Number(process.env.PORT) || 3000;
const MONGODB_URI = process.env.MONGODB_URI;

if (!MONGODB_URI) {
  console.error('MONGODB_URI is not defined. Add it to the .env file in the project root.');
  process.exit(1);
}

const app = express();
app.use(cors());
app.use(express.json());

// ----- REST API -----
app.get('/api/health', (req, res) => {
  res.json({ status: 'ok', database: isDatabaseConnected() ? 'connected' : 'disconnected' });
});

// Every other API route needs the database.
app.use('/api', (req, res, next) => {
  if (!isDatabaseConnected()) {
    return res.status(503).json({ error: 'Database is unavailable. Make sure MongoDB is running.' });
  }
  next();
});

app.use('/api/students', studentRoutes);
app.use('/api/courses', courseRoutes);
app.use('/api/enrollments', enrollmentRoutes);
app.use('/api', notFoundApi);

// ----- Production Vue build -----
const distDir = path.join(rootDir, 'dist');
const indexHtml = path.join(distDir, 'index.html');

app.use(express.static(distDir));

// History-mode fallback: any non-API GET request returns the Vue app,
// so refreshing a routed page (e.g. /courses) does not return a 404.
app.use((req, res, next) => {
  if (req.method !== 'GET' && req.method !== 'HEAD') return next();
  if (!fs.existsSync(indexHtml)) {
    return res
      .status(503)
      .type('text')
      .send('The frontend has not been built yet. Run "npm run build" and then "npm start".');
  }
  res.sendFile(indexHtml);
});

app.use(errorHandler);

app.listen(PORT, () => {
  console.log(`Server is running on http://localhost:${PORT}`);
});

connectToDatabase(MONGODB_URI);
