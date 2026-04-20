import fs from 'node:fs/promises';
import path from 'node:path';
import crypto from 'node:crypto';
import { parseStructuredFile } from './fileParser.js';
import { normalizeRecord, parseTags } from './normalizer.js';
import { storeImage } from './imageService.js';
import { insertNormalizedItems } from './intelligenceRepository.js';
import { HttpError } from '../utils/httpError.js';

const isImageFile = (file) => file.mimetype.startsWith('image/') || ['.jpg', '.jpeg'].includes(path.extname(file.originalname).toLowerCase());

export const ingestUploadedFiles = async (files, fields) => {
  if (!files?.length) {
    throw new HttpError(400, 'At least one file is required');
  }

  const batchId = crypto.randomUUID();
  const normalizedItems = [];
  const errors = [];

  for (const file of files) {
    try {
      if (isImageFile(file)) {
        const image = await storeImage(file);
        const item = normalizeRecord(
          {
            title: fields.title || file.originalname,
            description: fields.description,
            type: 'IMINT',
            source: fields.source || 'Manual IMINT Upload',
            latitude: fields.latitude,
            longitude: fields.longitude,
            confidence: fields.confidence,
            tags: fields.tags,
            observedAt: fields.observedAt,
            place: fields.place
          },
          {
            ingest: { method: 'upload', originalFileName: file.originalname, batchId }
          }
        );
        item.images = [{ ...image, caption: item.title }];
        item.metadata = {
          originalName: file.originalname,
          uploadedContentType: file.mimetype,
          analystTags: parseTags(fields.tags),
          normalizedAt: new Date().toISOString()
        };
        normalizedItems.push(item);
        continue;
      }

      const records = await parseStructuredFile(file.path, file.originalname);
      records.forEach((record, index) => {
        normalizedItems.push(
          normalizeRecord(record, {
            type: fields.sourceType,
            source: fields.source,
            tags: fields.tags,
            confidence: fields.confidence ? Number(fields.confidence) : undefined,
            ingest: { method: 'upload', originalFileName: file.originalname, batchId },
            sourceUri: `upload://${batchId}/${file.originalname}#${index}`
          })
        );
      });

      await fs.rm(file.path, { force: true });
    } catch (error) {
      errors.push(`${file.originalname}: ${error.message}`);
      await fs.rm(file.path, { force: true }).catch(() => {});
    }
  }

  if (!normalizedItems.length) {
    throw new HttpError(422, 'No valid intelligence records were found', errors);
  }

  const writeResult = await insertNormalizedItems(normalizedItems);
  return {
    batchId,
    processed: normalizedItems.length,
    ...writeResult,
    errors: [...errors, ...writeResult.errors]
  };
};
