import { createApp } from './app.js';
import { connectDatabase } from './config/database.js';
import { env } from './config/env.js';
import { startIngestionScheduler } from './services/ingestionScheduler.js';

const start = async () => {
  if (env.nodeEnv === 'production' && !env.jwtSecret) {
    throw new Error('JWT_SECRET must be configured in production');
  }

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
