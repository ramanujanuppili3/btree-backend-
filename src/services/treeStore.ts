import fs from 'node:fs';
import path from 'node:path';
import { cloneTrees, initialTrees } from '../data/initialTrees.ts';
import type { SpiritualTree, TreeId, TreeNode, TreesMap } from '../types/tree.ts';

const DATA_DIR = path.resolve(process.cwd(), '.data');
const DATA_FILE = path.join(DATA_DIR, 'trees.json');

function loadTreesFromDisk(): TreesMap {
  try {
    if (fs.existsSync(DATA_FILE)) {
      const raw = fs.readFileSync(DATA_FILE, 'utf8');
      const parsed = JSON.parse(raw) as Partial<TreesMap>;
      if (parsed.virtues?.root && parsed.knowledge?.root) {
        return parsed as TreesMap;
      }
    }
  } catch {
    // Fall back to default seeded trees if disk store is unavailable
  }
  return cloneTrees(initialTrees);
}

function saveTreesToDisk(store: TreesMap): void {
  try {
    fs.mkdirSync(DATA_DIR, { recursive: true });
    fs.writeFileSync(DATA_FILE, JSON.stringify(store, null, 2), 'utf8');
  } catch {
    // Ignore persistence errors on read-only filesystems
  }
}

function getMaxNodeNumber(node: TreeNode | null): number {
  if (!node) return 0;
  const match = /(\d+)$/.exec(node.id);
  const current = match ? Number(match[1]) : 0;
  return Math.max(current, getMaxNodeNumber(node.left), getMaxNodeNumber(node.right));
}

function findNodeWithDepth(
  node: TreeNode | null,
  targetId: string,
  depth = 0
): { node: TreeNode; depth: number } | null {
  if (!node) return null;
  if (node.id === targetId) return { node, depth };
  return (
    findNodeWithDepth(node.left, targetId, depth + 1) ??
    findNodeWithDepth(node.right, targetId, depth + 1)
  );
}

function removeNodeFromSubtree(parent: TreeNode | null, targetId: string): boolean {
  if (!parent) return false;
  if (parent.left?.id === targetId) {
    parent.left = null;
    return true;
  }
  if (parent.right?.id === targetId) {
    parent.right = null;
    return true;
  }
  return (
    removeNodeFromSubtree(parent.left, targetId) ||
    removeNodeFromSubtree(parent.right, targetId)
  );
}

export class TreeStoreService {
  private trees: TreesMap;

  constructor() {
    this.trees = loadTreesFromDisk();
  }

  isValidTreeId(value: string): value is TreeId {
    return value === 'virtues' || value === 'knowledge';
  }

  getAllTrees(): TreesMap {
    return this.trees;
  }

  getTree(treeId: TreeId, reset = false): SpiritualTree {
    if (reset) {
      this.trees[treeId] = cloneTrees(initialTrees[treeId]);
      saveTreesToDisk(this.trees);
    }
    return this.trees[treeId];
  }

  addChildNode(
    treeId: TreeId,
    parentId: string,
    side: 'left' | 'right',
    customTitle?: string,
    customContent?: string
  ): { ok: true; tree: SpiritualTree; node: TreeNode } | { ok: false; status: number; error: string } {
    const tree = this.trees[treeId];
    const located = findNodeWithDepth(tree.root, parentId);
    if (!located) {
      return { ok: false, status: 404, error: 'Parent node not found' };
    }

    const { node: parentNode, depth } = located;
    const isLeafLocked =
      Boolean(parentNode.isLeafLocked) || (!parentNode.left && !parentNode.right && depth >= 2);
    if (isLeafLocked) {
      return { ok: false, status: 400, error: 'Leaf nodes cannot accept children' };
    }
    if (parentNode[side]) {
      return { ok: false, status: 409, error: `Parent ${parentId} already has a ${side} child` };
    }

    const nextNumber =
      Math.max(getMaxNodeNumber(this.trees.virtues.root), getMaxNodeNumber(this.trees.knowledge.root)) + 1;
    const prefix = treeId === 'virtues' ? 'N-' : 'K-';
    const newId = `${prefix}${String(nextNumber).padStart(2, '0')}`;
    const newDepth = depth + 1;

    const newNode: TreeNode = {
      id: newId,
      title: customTitle?.trim() || (side === 'left' ? 'New Left Insight' : 'New Right Insight'),
      content: customContent?.trim() || 'Click edit to customize this node.',
      isLeafLocked: newDepth >= 2,
      left: null,
      right: null,
    };

    parentNode[side] = newNode;
    saveTreesToDisk(this.trees);
    return { ok: true, tree, node: newNode };
  }

  updateNode(
    nodeId: string,
    title: string,
    content: string
  ): { ok: true; treeId: TreeId; node: TreeNode; tree: SpiritualTree } | { ok: false; status: number; error: string } {
    const candidateTrees: TreeId[] = ['virtues', 'knowledge'];
    for (const treeId of candidateTrees) {
      const located = findNodeWithDepth(this.trees[treeId].root, nodeId);
      if (located) {
        located.node.title = title;
        located.node.content = content;
        saveTreesToDisk(this.trees);
        return { ok: true, treeId, node: located.node, tree: this.trees[treeId] };
      }
    }
    return { ok: false, status: 404, error: 'Node not found' };
  }

  deleteNode(
    nodeId: string
  ): { ok: true; treeId: TreeId; deletedId: string; tree: SpiritualTree } | { ok: false; status: number; error: string } {
    const candidateTrees: TreeId[] = ['virtues', 'knowledge'];
    for (const treeId of candidateTrees) {
      const tree = this.trees[treeId];
      if (tree.root.id === nodeId) {
        return { ok: false, status: 400, error: 'Root node cannot be deleted' };
      }
      if (removeNodeFromSubtree(tree.root, nodeId)) {
        saveTreesToDisk(this.trees);
        return { ok: true, treeId, deletedId: nodeId, tree };
      }
    }
    return { ok: false, status: 404, error: 'Node not found' };
  }
}

export const treeStore = new TreeStoreService();
