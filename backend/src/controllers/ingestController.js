import { ingestUploadedFiles } from '../services/uploadIngestion.js';
import { ingestFromS3 } from '../services/s3Ingestion.js';
import { ingestFromExternalMongo } from '../services/mongoIngestion.js';
import { asyncHandler } from '../utils/asyncHandler.js';

export const uploadFiles = asyncHandler(async (req, res) => {
  const result = await ingestUploadedFiles(req.files, req.body);
  res.status(201).json(result);
});

export const ingestS3 = asyncHandler(async (_req, res) => {
  res.json(await ingestFromS3());
});

export const ingestMongo = asyncHandler(async (_req, res) => {
  res.json(await ingestFromExternalMongo());
});

