import { Request, Response, NextFunction } from 'express';
import crypto from 'crypto';
import { db, StoredUser } from './db.js';

// Simple in-memory token map backed by HMAC validation
const SECRET = process.env.JWT_SECRET || 'rexchange-campus-token-secret-2026';

export interface AuthRequest extends Request {
  user?: {
    id: string;
    name: string;
    college_id: string;
    email: string;
  };
}

export function generateToken(user: StoredUser): string {
  const payload = {
    id: user.id,
    name: user.name,
    college_id: user.college_id,
    email: user.email,
    exp: Date.now() + 30 * 24 * 60 * 60 * 1000, // 30 days
  };
  const data = Buffer.from(JSON.stringify(payload)).toString('base64url');
  const signature = crypto.createHmac('sha256', SECRET).update(data).digest('base64url');
  return `${data}.${signature}`;
}

export function verifyToken(token: string): { id: string; name: string; college_id: string; email: string } | null {
  try {
    const parts = token.split('.');
    if (parts.length !== 2) return null;
    const [data, signature] = parts;
    const expectedSignature = crypto.createHmac('sha256', SECRET).update(data).digest('base64url');
    if (signature !== expectedSignature) return null;

    const payload = JSON.parse(Buffer.from(data, 'base64url').toString('utf-8'));
    if (payload.exp && payload.exp < Date.now()) return null;

    // Verify user exists in database
    const user = db.getUserById(payload.id);
    if (!user) return null;

    return {
      id: user.id,
      name: user.name,
      college_id: user.college_id,
      email: user.email,
    };
  } catch (err) {
    return null;
  }
}

export function requireAuth(req: AuthRequest, res: Response, next: NextFunction) {
  const authHeader = req.headers.authorization;
  if (!authHeader || !authHeader.startsWith('Bearer ')) {
    return res.status(401).json({ error: 'Authentication required. Please log in.' });
  }

  const token = authHeader.split(' ')[1];
  const user = verifyToken(token);
  if (!user) {
    return res.status(401).json({ error: 'Invalid or expired session. Please log in again.' });
  }

  req.user = user;
  next();
}

export function optionalAuth(req: AuthRequest, res: Response, next: NextFunction) {
  const authHeader = req.headers.authorization;
  if (authHeader && authHeader.startsWith('Bearer ')) {
    const token = authHeader.split(' ')[1];
    const user = verifyToken(token);
    if (user) {
      req.user = user;
    }
  }
  next();
}
