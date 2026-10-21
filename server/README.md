# JanSahayak Backend (Phase 1)

## Setup

```bash
cd server
npm install
cp .env.example .env
# Set MONGODB_URI, JWT_SECRET, JWT_EXPIRES_IN, CLIENT_URL
npm run dev
```

**JWT_SECRET is required** for the server to start.

### Administrator provisioning

Set `ADMIN_NAME`, `ADMIN_EMAIL`, and `ADMIN_PASSWORD` in `.env`, then:

```bash
node scripts/seedAdmin.js
```

### Department seed (idempotent)

```bash
node scripts/seedDepartments.js
```

## Scripts

| Command | Purpose |
|---------|---------|
| `npm start` | Production start |
| `npm run dev` | Nodemon |
| `npm test` | Unit tests (always) + integration if `TEST_MONGODB_URI` set |

## Environment variables

See `.env.example`.

## Legacy complaints

Existing documents may use `reportedBy` and status `reported`. The API:

- Resolves ownership via `createdBy` or `reportedBy`
- Exposes status `reported` as `submitted` in responses
- Allows admin transitions from `reported` like `submitted`

New complaints use `createdBy` and `submitted` with `statusHistory`.

## Postman checklist

### Auth

1. POST `/api/auth/register` — 201, citizen role
2. POST `/api/auth/register` duplicate email — 409
3. POST `/api/auth/login` — 200 + token
4. POST `/api/auth/login` wrong password — 401
5. GET `/api/auth/me` with Bearer token — 200
6. GET `/api/auth/me` without token — 401

### Complaints (citizen)

7. POST `/api/complaints` without token — 401
8. POST `/api/complaints` with token — 201, `status: submitted`
9. GET `/api/complaints` — own complaints only
10. GET `/api/complaints/:id` — own complaint
11. GET `/api/complaints/:otherId` — 403
12. GET `/api/complaints/:id/history`

### Admin

13. Login as admin (after seed)
14. GET `/api/complaints` — all complaints, pagination
15. POST `/api/departments` — 201
16. PATCH `/api/departments/:id` — update / `isActive: false`
17. PATCH `/api/complaints/:id/assign` — 200
18. PATCH `/api/complaints/:id/status` — valid transitions
19. Invalid status transition — 400

Full endpoint details: [docs/API.md](./docs/API.md).
