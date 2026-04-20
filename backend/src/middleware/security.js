import { env } from '../config/env.js';
import { HttpError } from '../utils/httpError.js';

export const requireApiKey = (req, _res, next) => {
  if (!env.apiKey) {
    next();
    return;
  }

  const provided = req.get('x-api-key');
  if (provided !== env.apiKey) {
    next(new HttpError(401, 'Invalid or missing API key'));
    return;
  }

  next();
};

