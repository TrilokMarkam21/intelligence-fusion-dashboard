import { z } from 'zod';
import { SOURCE_TYPES } from '../models/IntelligenceItem.js';

const sourceTypeSchema = z.enum(SOURCE_TYPES);

const valueFrom = (record, aliases) => {
  for (const alias of aliases) {
    const key = Object.keys(record).find((candidate) => candidate.toLowerCase() === alias.toLowerCase());
    if (key && record[key] !== undefined && record[key] !== null && record[key] !== '') {
      return record[key];
    }
  }
  return undefined;
};

export const parseTags = (value) => {
  if (Array.isArray(value)) {
    return value.map(String).map((tag) => tag.trim().toLowerCase()).filter(Boolean);
  }

  if (typeof value !== 'string') {
    return [];
  }

  return value
    .split(/[;,|]/)
    .map((tag) => tag.trim().toLowerCase())
    .filter(Boolean);
};

const parseConfidence = (value, fallback = 0.5) => {
  if (value === undefined || value === null || value === '') {
    return fallback;
  }

  const parsed = Number(value);
  if (!Number.isFinite(parsed)) {
    return fallback;
  }

  if (parsed > 1 && parsed <= 100) {
    return Math.round(parsed) / 100;
  }

  return Math.min(1, Math.max(0, parsed));
};

const parseDate = (value, fallback = new Date()) => {
  if (!value) {
    return fallback;
  }

  const parsed = new Date(value);
  return Number.isNaN(parsed.getTime()) ? fallback : parsed;
};

export const normalizeRecord = (record, defaults = {}) => {
  const typeRaw = valueFrom(record, ['type', 'sourceType', 'source_type', 'intelligenceType']) || defaults.type || 'HUMINT';
  const type = sourceTypeSchema.parse(String(typeRaw).toUpperCase());

  const lat = Number(valueFrom(record, ['latitude', 'lat', 'y']) ?? defaults.latitude);
  const lng = Number(valueFrom(record, ['longitude', 'lng', 'lon', 'long', 'x']) ?? defaults.longitude);

  if (!Number.isFinite(lat) || lat < -90 || lat > 90) {
    throw new Error(`Invalid latitude for record "${record.title || record.id || 'untitled'}"`);
  }

  if (!Number.isFinite(lng) || lng < -180 || lng > 180) {
    throw new Error(`Invalid longitude for record "${record.title || record.id || 'untitled'}"`);
  }

  const source = String(valueFrom(record, ['source', 'sourceName', 'origin']) || defaults.source || 'Manual Upload').trim();
  const title = String(valueFrom(record, ['title', 'name', 'headline']) || defaults.title || `${type} observation`).trim();
  const imagesRaw = valueFrom(record, ['images', 'imageUrls', 'image_urls', 'imageUrl', 'image_url']);
  const images = Array.isArray(imagesRaw)
    ? imagesRaw
    : typeof imagesRaw === 'string'
      ? imagesRaw.split(/[;,|]/)
      : [];

  return {
    type,
    title,
    description: String(valueFrom(record, ['description', 'summary', 'notes', 'body']) || defaults.description || '').trim(),
    source,
    sourceUri: String(valueFrom(record, ['sourceUri', 'source_url', 'uri', 'url']) || defaults.sourceUri || '').trim() || undefined,
    confidence: parseConfidence(valueFrom(record, ['confidence', 'confidenceLevel', 'score']), defaults.confidence ?? 0.5),
    tags: [...new Set([...parseTags(valueFrom(record, ['tags', 'tag_list'])), ...parseTags(defaults.tags)])],
    observedAt: parseDate(valueFrom(record, ['observedAt', 'timestamp', 'date', 'time']), defaults.observedAt),
    location: {
      type: 'Point',
      coordinates: [lng, lat],
      place: String(valueFrom(record, ['place', 'location', 'area']) || defaults.place || '').trim()
    },
    images: images
      .map((url) => String(url).trim())
      .filter(Boolean)
      .map((url) => ({ url, thumbnailUrl: url, caption: title })),
    metadata: {
      ...record,
      normalizedAt: new Date().toISOString()
    },
    ingest: defaults.ingest || { method: 'api' }
  };
};

