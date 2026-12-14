import express, { type NextFunction, type Request, type Response } from 'express';
import { authRouter } from './routes/authRoutes.ts';
import { treeRouter } from './routes/treeRoutes.ts';

export function createApp() {
  const app = express();
  app.use(express.json());

  app.get('/', (_req: Request, res: Response) => {
    res.json({
      service: 'The Spiritual Tree API',
      version: '1.0.0',
      status: 'ok',
      endpoints: [
        'GET /api/health',
        'POST /api/auth/jwt/token',
        'GET /api/auth/jwt/verify',
        'GET /api/trees',
        'GET /api/trees/:treeId?reset=true',
        'POST /api/trees/:treeId/nodes',
        'PATCH /api/nodes/:nodeId',
        'DELETE /api/nodes/:nodeId',
      ],
    });
  });

  app.get(['/health', '/api/health'], (_req: Request, res: Response) => {
    res.json({ status: 'ok', timestamp: new Date().toISOString() });
  });

  app.use(authRouter);
  app.use(treeRouter);

  app.use((_req: Request, res: Response) => {
    res.status(404).json({ error: 'Endpoint not found' });
  });

  app.use((err: Error, _req: Request, res: Response, _next: NextFunction) => {
    console.error('Unhandled server error:', err);
    res.status(500).json({ error: 'Internal server error' });
  });

  return app;
}
