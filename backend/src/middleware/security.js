import { env } from '../config/env.js';
import jwt from 'jsonwebtoken';
import { User } from '../models/User.js';
import { HttpError } from '../utils/httpError.js';

export const hasValidApiKey = (req) => Boolean(env.apiKey && req.get('x-api-key') === env.apiKey);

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

export const requireAuth = async (req, _res, next) => {
  try {
    const header = req.get('authorization') || '';
    const [scheme, token] = header.split(' ');

    if (scheme?.toLowerCase() !== 'bearer' || !token) {
      next(new HttpError(401, 'Authentication required'));
      return;
    }

    const decoded = jwt.verify(token, env.jwtSecret);
    const user = await User.findOne({ _id: decoded.sub, active: true });

    if (!user) {
      next(new HttpError(401, 'Authentication required'));
      return;
    }

    req.user = user;
    next();
  } catch (_error) {
    next(new HttpError(401, 'Invalid or expired session'));
  }
};

export const requireAuthOrApiKey = (req, res, next) => {
  if (hasValidApiKey(req)) {
    next();
    return;
  }

  requireAuth(req, res, next);
};

