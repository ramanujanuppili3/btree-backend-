import { Router, type Request, type Response } from 'express';
import { requireAuth } from '../middleware/auth.ts';
import { treeStore } from '../services/treeStore.ts';

export const treeRouter = Router();

treeRouter.get('/api/trees', (_req: Request, res: Response) => {
  res.json({ trees: treeStore.getAllTrees() });
});

treeRouter.get('/api/trees/:treeId', (req: Request, res: Response) => {
  const treeId = req.params.treeId;
  if (!treeStore.isValidTreeId(treeId)) {
    res.status(404).json({ error: 'Tree not found' });
    return;
  }

  const reset = req.query.reset === 'true';
  res.json({ tree: treeStore.getTree(treeId, reset) });
});

treeRouter.post('/api/trees/:treeId/nodes', requireAuth, (req: Request, res: Response) => {
  const treeId = req.params.treeId;
  if (!treeStore.isValidTreeId(treeId)) {
    res.status(404).json({ error: 'Tree not found' });
    return;
  }

  const parentId = typeof req.body?.parentId === 'string' ? req.body.parentId.trim() : '';
  const side: 'left' | 'right' | null =
    req.body?.side === 'left' || req.body?.side === 'right' ? req.body.side : null;
  const title = typeof req.body?.title === 'string' ? req.body.title : undefined;
  const content = typeof req.body?.content === 'string' ? req.body.content : undefined;

  if (!parentId || !side) {
    res.status(400).json({ error: 'parentId and side (left | right) are required' });
    return;
  }

  const result = treeStore.addChildNode(treeId, parentId, side, title, content);
  if (!result.ok) {
    res.status(result.status).json({ error: result.error });
    return;
  }

  res.json({ tree: result.tree, node: result.node });
});

treeRouter.patch('/api/nodes/:nodeId', requireAuth, (req: Request, res: Response) => {
  const nodeId = req.params.nodeId;
  const title = typeof req.body?.title === 'string' ? req.body.title.trim() : '';
  const content = typeof req.body?.content === 'string' ? req.body.content.trim() : '';

  if (!title || !content) {
    res.status(400).json({ error: 'title and content are required' });
    return;
  }

  const result = treeStore.updateNode(nodeId, title, content);
  if (!result.ok) {
    res.status(result.status).json({ error: result.error });
    return;
  }

  res.json({ treeId: result.treeId, node: result.node, tree: result.tree });
});

treeRouter.delete('/api/nodes/:nodeId', requireAuth, (req: Request, res: Response) => {
  const nodeId = req.params.nodeId;
  const result = treeStore.deleteNode(nodeId);
  if (!result.ok) {
    res.status(result.status).json({ error: result.error });
    return;
  }

  res.json({ treeId: result.treeId, deletedId: result.deletedId, tree: result.tree });
});
