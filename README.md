# LankaBites Backend

Production-ready REST API for a Sri Lankan food ordering system.

**Stack:** Node.js · TypeScript (strict) · Express · PostgreSQL · Prisma · Zod · JWT · pino

---

## Prerequisites

- Node.js >= 20
- PostgreSQL >= 14
- npm >= 9

---

## Setup

```bash
# 1. Clone and install
npm install

# 2. Configure environment
cp .env.example .env
# Edit .env — set DATABASE_URL and secrets

# 3. Run migrations
npx prisma migrate dev --name init

# 4. Seed the database
npm run db:seed
# Creates: admin@lankabites.lk / Admin@1234, sample categories/products/addons
```

---

## Running

```bash
# Development (hot reload via tsx)
npm run dev

# Production build
npm run build
npm start

# Prisma Studio (DB browser)
npm run db:studio
```

---

## Testing

```bash
# Requires a running DB with migrations applied
npm test
```

The test suite uses **vitest** + **supertest**. The health check test (`tests/health.test.ts`) is the minimal integration test included. Extend it per feature.

---

## API Overview

Base path: `/api`

### Public

| Method | Path | Description |
|--------|------|-------------|
| GET | `/api/health` | Health check |
| GET | `/api/public/categories` | List categories |
| GET | `/api/public/products` | List products (filterable) |
| GET | `/api/public/products/:id` | Get product |
| GET | `/api/public/addons` | List active addons |
| POST | `/api/public/orders` | Place order |
| GET | `/api/public/orders/:id?phone=` | Look up order (phone verification) |

### Auth

| Method | Path | Description |
|--------|------|-------------|
| POST | `/api/auth/admin/login` | Login → access + refresh tokens |
| POST | `/api/auth/admin/refresh` | Refresh access token |
| POST | `/api/auth/admin/logout` | Logout (stateless) |

### Admin (Bearer token required)

| Method | Path | Role |
|--------|------|------|
| GET | `/api/admin/orders` | staff/admin |
| GET | `/api/admin/orders/:id` | staff/admin |
| PATCH | `/api/admin/orders/:id/status` | staff/admin |
| POST | `/api/admin/products` | admin |
| PATCH | `/api/admin/products/:id` | admin |
| DELETE | `/api/admin/products/:id` | admin |
| POST | `/api/admin/categories` | admin |
| PATCH | `/api/admin/categories/:id` | admin |
| DELETE | `/api/admin/categories/:id` | admin |
| POST | `/api/admin/addons` | admin |
| PATCH | `/api/admin/addons/:id` | admin |
| DELETE | `/api/admin/addons/:id` | admin |
| GET | `/api/admin/settings` | staff/admin |
| PATCH | `/api/admin/settings` | admin |

---

## Response Shapes

**Success**
```json
{ "code": "OK", "message": "OK", "data": {}, "requestId": "...", "resourceId": "..." }
```

**Paginated**
```json
{ "code": "OK", "data": { "total": 3, "result": [] }, "message": "OK", "requestId": "...", "resourceId": "..." }
```
`total` = total pages. No `page` field in response. Request with `?page=1&limit=10`.

**Error**
```json
{ "error": { "code": "NOT_FOUND", "message": "...", "requestId": "..." } }
```

---

## Notes

- All money is stored as **integer cents** (LKR). 100 = 1 LKR.
- Product delete is a **soft delete** (`isDeleted=true`). Products already on orders keep their snapshots.
- Order totals are **always calculated server-side**. Client sends item IDs + quantities only.
- Store closed check (`StoreSettings.isOpen`) blocks new orders.
- Phone validation: Sri Lanka format `+94XXXXXXXXX` or `0XXXXXXXXX`.
