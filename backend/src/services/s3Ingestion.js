import path from 'node:path';
import { S3Client, GetObjectCommand, ListObjectsV2Command } from '@aws-sdk/client-s3';
import { env } from '../config/env.js';
import { parseStructuredBuffer } from './fileParser.js';
import { normalizeRecord } from './normalizer.js';
import { insertNormalizedItems } from './intelligenceRepository.js';
import { HttpError } from '../utils/httpError.js';

const streamToBuffer = async (stream) => {
  const chunks = [];
  for await (const chunk of stream) {
    chunks.push(chunk);
  }
  return Buffer.concat(chunks);
};

const supportedExtensions = new Set(['.csv', '.json', '.xlsx']);

export const ingestFromS3 = async () => {
  if (!env.osintS3Bucket) {
    throw new HttpError(400, 'OSINT_S3_BUCKET is not configured');
  }

  const client = new S3Client({ region: env.awsRegion });
  const listed = await client.send(
    new ListObjectsV2Command({
      Bucket: env.osintS3Bucket,
      Prefix: env.osintS3Prefix || undefined,
      MaxKeys: 100
    })
  );

  const objects = (listed.Contents || []).filter((object) => supportedExtensions.has(path.extname(object.Key || '').toLowerCase()));
  const normalizedItems = [];
  const errors = [];

  for (const object of objects) {
    try {
      const response = await client.send(new GetObjectCommand({ Bucket: env.osintS3Bucket, Key: object.Key }));
      const buffer = await streamToBuffer(response.Body);
      const records = await parseStructuredBuffer(buffer, object.Key);

      records.forEach((record, index) => {
        normalizedItems.push(
          normalizeRecord(record, {
            type: 'OSINT',
            source: 'AWS S3 OSINT Feed',
            sourceUri: `s3://${env.osintS3Bucket}/${object.Key}#${index}`,
            ingest: { method: 's3', originalFileName: object.Key }
          })
        );
      });
    } catch (error) {
      errors.push(`${object.Key}: ${error.message}`);
    }
  }

  const writeResult = await insertNormalizedItems(normalizedItems);
  return {
    scannedObjects: objects.length,
    processed: normalizedItems.length,
    ...writeResult,
    errors: [...errors, ...writeResult.errors]
  };
};
