import bcrypt from 'bcryptjs';
import jwt from 'jsonwebtoken';
import { z } from 'zod';
import { env } from '../config/env.js';
import { User } from '../models/User.js';
import { asyncHandler } from '../utils/asyncHandler.js';
import { HttpError } from '../utils/httpError.js';

const emailSchema = z.string().email().transform((email) => email.toLowerCase().trim());

const registerSchema = z.object({
  name: z.string().trim().min(2).max(120),
  email: emailSchema,
  password: z.string().min(10).max(160)
});

const loginSchema = z.object({
  email: emailSchema,
  password: z.string().min(1).max(160)
});

const publicUser = (user) => ({
  id: user._id.toString(),
  name: user.name,
  email: user.email,
  role: user.role
});

const signToken = (user) => {
  if (!env.jwtSecret) {
    throw new HttpError(500, 'JWT_SECRET is not configured');
  }

  return jwt.sign(
    {
      sub: user._id.toString(),
      role: user.role
    },
    env.jwtSecret,
    { expiresIn: env.jwtExpiresIn }
  );
};

const authResponse = (user) => ({
  token: signToken(user),
  user: publicUser(user)
});

export const register = asyncHandler(async (req, res) => {
  const payload = registerSchema.parse(req.body);
  const userCount = await User.estimatedDocumentCount();

  if (!env.allowRegistration && userCount > 0) {
    throw new HttpError(403, 'Registration is disabled');
  }

  const existing = await User.exists({ email: payload.email });
  if (existing) {
    throw new HttpError(409, 'An account already exists for this email');
  }

  const passwordHash = await bcrypt.hash(payload.password, 12);
  const user = await User.create({
    name: payload.name,
    email: payload.email,
    passwordHash,
    role: userCount === 0 ? 'admin' : 'analyst'
  });

  res.status(201).json(authResponse(user));
});

export const login = asyncHandler(async (req, res) => {
  const payload = loginSchema.parse(req.body);
  const user = await User.findOne({ email: payload.email, active: true }).select('+passwordHash');

  if (!user || !(await bcrypt.compare(payload.password, user.passwordHash))) {
    throw new HttpError(401, 'Invalid email or password');
  }

  user.lastLoginAt = new Date();
  await user.save();

  res.json(authResponse(user));
});

export const me = asyncHandler(async (req, res) => {
  res.json({ user: publicUser(req.user) });
});

