import { env } from './config/env.js';
import { connectDatabase, disconnectDatabase } from './config/db.js';
import { createApp } from './app.js';
import {
  startPublicationScheduler,
  stopPublicationScheduler,
} from './services/scheduler.js';

async function bootstrap() {
  await connectDatabase();
  startPublicationScheduler(60_000);

  const app = createApp();
  const server = app.listen(env.PORT, () => {
    console.log(`[Pirates API] Listening on http://localhost:${env.PORT} (${env.NODE_ENV})`);
  });

  const shutdown = async (signal: string) => {
    console.log(`\n[Pirates API] Received ${signal}. Shutting down gracefully...`);
    stopPublicationScheduler();
    server.close(async () => {
      await disconnectDatabase();
      process.exit(0);
    });
  };

  process.on('SIGINT', () => void shutdown('SIGINT'));
  process.on('SIGTERM', () => void shutdown('SIGTERM'));
}

bootstrap().catch((err) => {
  console.error('[Pirates API] Failed to start:', err.message);
  process.exit(1);
});
