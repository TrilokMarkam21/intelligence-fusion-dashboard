import mongoose from 'mongoose';
import { modelForType, modelsByType, SOURCE_TYPES } from '../models/IntelligenceItem.js';

export const serializeItem = (item) => ({
  ...item,
  id: String(item._id || item.id),
  _id: undefined,
  __v: undefined
});

export const parseTypes = (types) => {
  if (!types) {
    return SOURCE_TYPES;
  }

  return String(types)
    .split(',')
    .map((type) => type.trim().toUpperCase())
    .filter((type) => SOURCE_TYPES.includes(type));
};

export const buildFilter = (query) => {
  const filter = {};

  if (query.startDate || query.endDate) {
    filter.observedAt = {};
    if (query.startDate) {
      filter.observedAt.$gte = new Date(query.startDate);
    }
    if (query.endDate) {
      const end = new Date(query.endDate);
      end.setHours(23, 59, 59, 999);
      filter.observedAt.$lte = end;
    }
  }

  if (query.tags) {
    filter.tags = {
      $all: String(query.tags)
        .split(',')
        .map((tag) => tag.trim().toLowerCase())
        .filter(Boolean)
    };
  }

  if (query.search) {
    const escaped = String(query.search).replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
    const expression = new RegExp(escaped, 'i');
    filter.$or = [
      { title: expression },
      { description: expression },
      { source: expression },
      { tags: expression },
      { 'location.place': expression }
    ];
  }

  if (query.bbox) {
    const [minLng, minLat, maxLng, maxLat] = String(query.bbox).split(',').map(Number);
    if ([minLng, minLat, maxLng, maxLat].every(Number.isFinite)) {
      filter.location = {
        $geoWithin: {
          $geometry: {
            type: 'Polygon',
            coordinates: [
              [
                [minLng, minLat],
                [maxLng, minLat],
                [maxLng, maxLat],
                [minLng, maxLat],
                [minLng, minLat]
              ]
            ]
          }
        }
      };
    }
  }

  return filter;
};

export const listIntelligence = async (query = {}) => {
  const types = parseTypes(query.types);
  const limit = Math.min(Number(query.limit) || 750, 3000);
  const filter = buildFilter(query);
  const perTypeLimit = Math.ceil(limit / Math.max(types.length, 1));

  const results = await Promise.all(
    types.map((type) =>
      modelForType(type)
        .find(filter)
        .sort({ observedAt: -1, createdAt: -1 })
        .limit(perTypeLimit)
        .lean()
    )
  );

  return results
    .flat()
    .sort((a, b) => new Date(b.observedAt) - new Date(a.observedAt))
    .slice(0, limit)
    .map(serializeItem);
};

export const getIntelligenceById = async (type, id) => {
  if (!mongoose.Types.ObjectId.isValid(id)) {
    return null;
  }

  const doc = await modelForType(type).findById(id).lean();
  return doc ? serializeItem(doc) : null;
};

export const insertNormalizedItems = async (items) => {
  const result = {
    inserted: 0,
    updated: 0,
    failed: 0,
    errors: []
  };

  for (const item of items) {
    try {
      const Model = modelForType(item.type);
      if (item.sourceUri) {
        const response = await Model.updateOne(
          { sourceUri: item.sourceUri },
          { $set: item },
          { upsert: true, runValidators: true }
        );

        if (response.upsertedCount) {
          result.inserted += 1;
        } else {
          result.updated += response.modifiedCount || response.matchedCount || 0;
        }
      } else {
        await Model.create(item);
        result.inserted += 1;
      }
    } catch (error) {
      result.failed += 1;
      result.errors.push(error.message);
    }
  }

  return result;
};

export const getSummary = async () => {
  const entries = await Promise.all(
    Object.entries(modelsByType).map(async ([type, Model]) => {
      const [count, latest, highConfidence] = await Promise.all([
        Model.countDocuments(),
        Model.findOne().sort({ observedAt: -1 }).select('observedAt').lean(),
        Model.countDocuments({ confidence: { $gte: 0.8 } })
      ]);

      return [type, { count, latestObservedAt: latest?.observedAt || null, highConfidence }];
    })
  );

  return Object.fromEntries(entries);
};
