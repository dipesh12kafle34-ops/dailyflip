import 'dotenv/config';
import express from 'express';
import cors from 'cors';
import helmet from 'helmet';
import morgan from 'morgan';

import { connectDB, disconnectDB } from './config/db.js';
import { errorHandler, notFound } from './middleware/error.js';

import authRoutes from './routes/auth.js';
import activityRoutes from './routes/activities.js';
import taskRoutes from './routes/tasks.js';
import habitRoutes from './routes/habits.js';
import focusRoutes from './routes/focus.js';
import journalRoutes from './routes/journals.js';
import analyticsRoutes from './routes/analytics.js';
import templateRoutes from './routes/templates.js';

const app = express();
const PORT = process.env.PORT || 5001;

app.use(helmet());
app.use(
  cors({
    origin: process.env.CLIENT_URL || 'http://localhost:5173',
    credentials: true,
  })
);
app.use(express.json({ limit: '1mb' }));
app.use(morgan('dev'));

app.get('/api/health', (_req, res) => {
  res.json({ status: 'ok', app: 'DailyFlip API', time: new Date().toISOString() });
});

app.use('/api/auth', authRoutes);
app.use('/api/activities', activityRoutes);
app.use('/api/tasks', taskRoutes);
app.use('/api/habits', habitRoutes);
app.use('/api/focus', focusRoutes);
app.use('/api/journals', journalRoutes);
app.use('/api/analytics', analyticsRoutes);
app.use('/api/templates', templateRoutes);

app.use(notFound);
app.use(errorHandler);

connectDB()
  .then(() => {
    const server = app.listen(PORT, () => {
      console.log(`DailyFlip server running at http://localhost:${PORT}`);
    });

    const shutdown = async () => {
      server.close();
      await disconnectDB();
      process.exit(0);
    };
    process.on('SIGINT', shutdown);
    process.on('SIGTERM', shutdown);
  })
  .catch((err) => {
    console.error('Failed to connect to MongoDB:', err.message);
    process.exit(1);
  });
