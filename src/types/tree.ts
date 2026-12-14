export interface TreeNode {
  id: string;
  title: string;
  content: string;
  isLeafLocked: boolean;
  left: TreeNode | null;
  right: TreeNode | null;
}

export type TreeId = 'virtues' | 'knowledge';

export interface SpiritualTree {
  id: TreeId;
  name: string;
  icon: 'account_tree' | 'park';
  subtitle: string;
  root: TreeNode;
}

export type TreesMap = Record<TreeId, SpiritualTree>;

export interface JwtClaims {
  sub: string;
  role: string;
  iat: number;
  exp: number;
}
