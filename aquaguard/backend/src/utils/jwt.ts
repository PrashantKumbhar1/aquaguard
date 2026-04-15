import jwt from 'jsonwebtoken';
import { JWTPayload } from '../types';

const JWT_SECRET = process.env.JWT_SECRET || 'aquaguard-development-secret-key-change-in-production';
const JWT_EXPIRES_IN = '15m'; // Security enhancement: Short-lived access token
const REFRESH_TOKEN_SECRET = process.env.REFRESH_TOKEN_SECRET || 'aquaguard-refresh-secret';
const REFRESH_TOKEN_EXPIRES_IN = '7d';

export const generateToken = (payload: JWTPayload): string => {
  return jwt.sign(payload, JWT_SECRET, { expiresIn: JWT_EXPIRES_IN });
};

export const generateRefreshToken = (payload: JWTPayload): string => {
  return jwt.sign({ userId: payload.userId }, REFRESH_TOKEN_SECRET, { expiresIn: REFRESH_TOKEN_EXPIRES_IN });
};

export const verifyToken = (token: string, isRefresh = false): JWTPayload => {
  try {
    const secret = isRefresh ? REFRESH_TOKEN_SECRET : JWT_SECRET;
    return jwt.verify(token, secret) as JWTPayload;
  } catch (error) {
    throw new Error('Invalid or expired token');
  }
};
