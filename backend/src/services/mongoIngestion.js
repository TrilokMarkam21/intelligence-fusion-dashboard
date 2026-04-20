import { MongoClient } from 'mongodb';
import { env } from '../config/env.js';
import { normalizeRecord } from './normalizer.js';
import { insertNormalizedItems } from './intelligenceRepository.js';
import { HttpError } from '../utils/httpError.js';

export const ingestFromExternalMongo = async () => {
  if (!env.osintMongoUri || !env.osintMongoDb || !env.osintMongoCollection) {
    throw new HttpError(400, 'OSINT MongoDB source is not fully configured');
  }

  const client = new MongoClient(env.osintMongoUri);
  await client.connect();

  try {
    const records = await client
      .db(env.osintMongoDb)
      .collection(env.osintMongoCollection)
      .find({})
      .sort({ observedAt: -1, timestamp: -1, _id: -1 })
      .limit(env.osintMongoLimit)
      .toArray();

    const normalizedItems = [];
    const errors = [];

    records.forEach((record) => {
      try {
        normalizedItems.push(
          normalizeRecord(record, {
            type: 'OSINT',
            source: 'External MongoDB OSINT Feed',
            sourceUri: `mongo://${env.osintMongoDb}/${env.osintMongoCollection}/${record._id}`,
            ingest: { method: 'mongodb' }
          })
        );
      } catch (error) {
        errors.push(`${record._id}: ${error.message}`);
      }
    });

    const writeResult = await insertNormalizedItems(normalizedItems);
    return {
      scannedDocuments: records.length,
      processed: normalizedItems.length,
      ...writeResult,
      errors: [...errors, ...writeResult.errors]
    };
  } finally {
    await client.close();
  }
};

