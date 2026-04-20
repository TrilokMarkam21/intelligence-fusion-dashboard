import dotenv from 'dotenv';

dotenv.config();

const toNumber = (value, fallback) => {
  const parsed = Number(value);
  return Number.isFinite(parsed) ? parsed : fallback;
};

const normalizeOriginList = (value) =>
  (value || '')
    .split(',')
    .map((origin) => origin.trim())
    .filter(Boolean);

export const env = {
  nodeEnv: process.env.NODE_ENV || 'development',
  port: toNumber(process.env.PORT, 8080),
  mongoUri: process.env.MONGO_URI || 'mongodb://127.0.0.1:27017/intelligence_fusion',
  corsOrigins: normalizeOriginList(process.env.CORS_ORIGIN || 'http://localhost:5173'),
  publicBaseUrl: process.env.PUBLIC_BASE_URL || `http://localhost:${process.env.PORT || 8080}`,
  apiKey: process.env.API_KEY || '',
  jwtSecret:
    process.env.JWT_SECRET ||
    (process.env.NODE_ENV === 'production' ? '' : 'local-development-secret-change-me'),
  jwtExpiresIn: process.env.JWT_EXPIRES_IN || '12h',
  allowRegistration: process.env.ALLOW_REGISTRATION !== 'false',
  maxUploadMb: toNumber(process.env.MAX_UPLOAD_MB, 25),
  awsRegion: process.env.AWS_REGION || 'us-east-1',
  osintS3Bucket: process.env.OSINT_S3_BUCKET || '',
  osintS3Prefix: process.env.OSINT_S3_PREFIX || '',
  osintMongoUri: process.env.OSINT_MONGO_URI || '',
  osintMongoDb: process.env.OSINT_MONGO_DB || '',
  osintMongoCollection: process.env.OSINT_MONGO_COLLECTION || '',
  osintMongoLimit: toNumber(process.env.OSINT_MONGO_LIMIT, 500),
  ingestionPollMinutes: toNumber(process.env.INGESTION_POLL_MINUTES, 0)
};
