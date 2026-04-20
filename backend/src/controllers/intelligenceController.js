import { getIntelligenceById, getSummary, listIntelligence } from '../services/intelligenceRepository.js';
import { asyncHandler } from '../utils/asyncHandler.js';
import { HttpError } from '../utils/httpError.js';

export const listItems = asyncHandler(async (req, res) => {
  const items = await listIntelligence(req.query);
  res.json({ items, count: items.length });
});

export const getItem = asyncHandler(async (req, res) => {
  const item = await getIntelligenceById(req.params.type, req.params.id);
  if (!item) {
    throw new HttpError(404, 'Intelligence item not found');
  }

  res.json({ item });
});

export const summary = asyncHandler(async (_req, res) => {
  res.json({ summary: await getSummary() });
});

