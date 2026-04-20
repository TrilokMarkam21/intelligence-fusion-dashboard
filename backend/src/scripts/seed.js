import fs from 'node:fs/promises';
import path from 'node:path';
import { connectDatabase } from '../config/database.js';
import { insertNormalizedItems } from '../services/intelligenceRepository.js';
import { normalizeRecord } from '../services/normalizer.js';
import { parseStructuredFile } from '../services/fileParser.js';

const sampleRoot = path.resolve('..', 'sample-data');
const uploadImages = path.resolve('uploads', 'images');

const copySampleImages = async () => {
  await fs.mkdir(uploadImages, { recursive: true });
  const images = ['observation-alpha.jpg', 'satellite-yard.jpeg'];

  await Promise.all(
    images.map((name) =>
      fs.copyFile(path.join(sampleRoot, 'images', name), path.join(uploadImages, name)).catch((error) => {
        if (error.code !== 'ENOENT') {
          throw error;
        }
      })
    )
  );
};

const loadStructuredSamples = async () => {
  const files = ['fusion-sample.csv', 'fusion-sample.json'];
  const groups = await Promise.all(
    files.map(async (fileName) =>
      (await parseStructuredFile(path.join(sampleRoot, fileName), fileName)).map((record, index) =>
        normalizeRecord(record, {
          ingest: {
            method: 'seed',
            originalFileName: fileName,
            batchId: 'sample-data'
          },
          sourceUri: record.sourceUri || `seed://${fileName}#${index}`
        })
      )
    )
  );
  return groups.flat();
};

const run = async () => {
  await connectDatabase();
  await copySampleImages();
  const records = await loadStructuredSamples();
  const result = await insertNormalizedItems(records);
  console.log('[seed] completed', result);
  process.exit(result.failed ? 1 : 0);
};

run().catch((error) => {
  console.error('[seed] failed', error);
  process.exit(1);
});
