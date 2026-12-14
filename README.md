# The Spiritual Tree — Backend TypeScript API

Express + TypeScript REST API for managing binary contemplative tree hierarchies (`virtues` and `knowledge`) with HS256 JWT authentication and JSON disk persistence.

## Project Structure

```text
src/
  app.ts                  # Express application setup & routes
  server.ts               # HTTP server entrypoint
  data/initialTrees.ts    # Seeded B-Tree hierarchies
  middleware/auth.ts      # Bearer JWT verification middleware
  routes/authRoutes.ts    # JWT issuance and verification routes
  routes/treeRoutes.ts    # B-Tree CRUD REST endpoints
  services/jwtService.ts  # HS256 JWT signing & validation
  services/treeStore.ts   # Tree traversal & .data/trees.json store
  types/tree.ts           # TypeScript domain interfaces
```

## Quick Start

```bash
npm install
cp .env.example .env
npm run dev
```

Build and run for production:

```bash
npm run build
npm start
```

## API Endpoints

- `GET /api/health` — Service health check
- `POST /api/auth/jwt/token` — Issue a signed Bearer JWT (`{ "email": "maya@spiritualtree.io" }`)
- `GET /api/auth/jwt/verify` — Verify an active Bearer JWT
- `GET /api/trees` — List all trees
- `GET /api/trees/:treeId?reset=true` — Fetch a tree (`virtues` or `knowledge`), optionally resetting to defaults
- `POST /api/trees/:treeId/nodes` *(Auth required)* — Add a `left` or `right` child node (`{ parentId, side, title?, content? }`)
- `PATCH /api/nodes/:nodeId` *(Auth required)* — Update a node's `title` and `content`
- `DELETE /api/nodes/:nodeId` *(Auth required)* — Delete a non-root node and its subtree
