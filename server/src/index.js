import mongoose from 'mongoose';
import { env } from './config/env.js';
import { createApp } from './app.js';
import { startReminderScheduler } from './services/reminderService.js';

async function bootstrap() {
  await mongoose.connect(env.MONGODB_URI);
  console.log(`[MongoDB] Connected to database "${mongoose.connection.name}" on ${mongoose.connection.host}`);

  const app = createApp();
  startReminderScheduler();
  console.log('[ReminderCron] 10 PM IST reminder scheduler active');

  app.listen(env.PORT, '0.0.0.0', () => {
    console.log(`[Server] MoneyTrack MERN API listening on http://0.0.0.0:${env.PORT}`);
  });
}

bootstrap().catch((err) => {
  console.error('[Bootstrap Failed]', err);
  process.exit(1);
});
