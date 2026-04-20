import { env } from '../config/env.js';
import { ingestFromExternalMongo } from './mongoIngestion.js';
import { ingestFromS3 } from './s3Ingestion.js';

const runConfiguredIngestion = async () => {
  const tasks = [];

  if (env.osintS3Bucket) {
    tasks.push(ingestFromS3().then((result) => console.log('[ingest:s3]', result)));
  }

  if (env.osintMongoUri && env.osintMongoDb && env.osintMongoCollection) {
    tasks.push(ingestFromExternalMongo().then((result) => console.log('[ingest:mongodb]', result)));
  }

  if (!tasks.length) {
    return;
  }

  const results = await Promise.allSettled(tasks);
  results
    .filter((result) => result.status === 'rejected')
    .forEach((result) => console.error('[ingest:scheduler]', result.reason));
};

export const startIngestionScheduler = () => {
  if (env.ingestionPollMinutes <= 0) {
    return;
  }

  const intervalMs = env.ingestionPollMinutes * 60 * 1000;
  runConfiguredIngestion();
  setInterval(runConfiguredIngestion, intervalMs).unref();
  console.log(`[ingest:scheduler] polling configured sources every ${env.ingestionPollMinutes} minutes`);
};

