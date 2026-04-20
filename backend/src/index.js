import { createApp } from './app.js';
import { connectDatabase } from './config/database.js';
import { env } from './config/env.js';
import { startIngestionScheduler } from './services/ingestionScheduler.js';

const start = async () => {
  await connectDatabase();
  const app = createApp();

  app.listen(env.port, () => {
    console.log(`[api] listening on ${env.port}`);
    startIngestionScheduler();
  });
};

start().catch((error) => {
  console.error('[api] failed to start', error);
  process.exit(1);
});

