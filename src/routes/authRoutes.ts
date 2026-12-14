import { Router, type Request, type Response } from 'express';
import { requireAuth, type AuthenticatedRequest } from '../middleware/auth.ts';
import { issueTokenForEmail } from '../services/jwtService.ts';

export const authRouter = Router();

function handleIssueToken(req: Request, res: Response) {
  const rawEmail = typeof req.body?.email === 'string' ? req.body.email.trim() : '';
  const email = rawEmail || 'maya@spiritualtree.io';

  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
    res.status(400).json({ error: 'Valid email is required' });
    return;
  }

  const { token, claims } = issueTokenForEmail(email);
  res.json({ token, claims });
}

authRouter.post('/api/auth/jwt/token', handleIssueToken);
authRouter.post('/auth/jwt/token', handleIssueToken);

authRouter.get('/api/auth/jwt/verify', requireAuth, (req: AuthenticatedRequest, res: Response) => {
  res.json({ valid: true, claims: req.auth });
});
