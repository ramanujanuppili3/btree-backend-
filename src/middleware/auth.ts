import type { NextFunction, Request, Response } from 'express';
import { verifyJwt } from '../services/jwtService.ts';
import type { JwtClaims } from '../types/tree.ts';

export interface AuthenticatedRequest extends Request {
  auth?: JwtClaims;
}

export function requireAuth(req: AuthenticatedRequest, res: Response, next: NextFunction): void {
  const header = req.headers.authorization;
  if (!header || !header.startsWith('Bearer ')) {
    res.status(401).json({ error: 'Bearer JWT required' });
    return;
  }

  const token = header.slice('Bearer '.length).trim();
  const claims = verifyJwt(token);
  if (!claims) {
    res.status(401).json({ error: 'Invalid or expired JWT' });
    return;
  }

  req.auth = claims;
  next();
}
