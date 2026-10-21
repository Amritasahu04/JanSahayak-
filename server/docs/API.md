# JanSahayak Phase 1 API

Base URL: `http://localhost:5000` (or your `PORT`)

All JSON responses use:

```json
{ "success": true, "data": { ... }, "message": "optional" }
```

Errors:

```json
{ "success": false, "message": "...", "errors": [] }
```

Authentication: `Authorization: Bearer <JWT>`

## Auth

| Method | Path | Auth | Role | Description |
|--------|------|------|------|-------------|
| POST | `/api/auth/register` | No | — | Register citizen |
| POST | `/api/auth/login` | No | — | Login |
| GET | `/api/auth/me` | Yes | any | Current profile |

Register/login bodies documented in Postman checklist in `server/README.md`.

## Complaints

| Method | Path | Auth | Role | Description |
|--------|------|------|------|-------------|
| POST | `/api/complaints` | Yes | citizen/admin | Submit complaint |
| GET | `/api/complaints` | Yes | citizen (own) / admin (all) | List with `page`, `limit`, filters |
| GET | `/api/complaints/:id` | Yes | owner or admin | Get one |
| PATCH | `/api/complaints/:id/assign` | Yes | admin | Assign department |
| PATCH | `/api/complaints/:id/status` | Yes | admin | Update status |
| GET | `/api/complaints/:id/history` | Yes | owner or admin | Status & assignment history |

### Status workflow

- `submitted` → `acknowledged` | `rejected`
- `acknowledged` → `in_progress` | `rejected`
- `in_progress` → `resolved` | `rejected`
- Legacy DB value `reported` is treated like `submitted` for transitions and API display.

## Departments

| Method | Path | Auth | Role | Description |
|--------|------|------|------|-------------|
| GET | `/api/departments` | Yes | any | Citizens: active only; admin: all |
| GET | `/api/departments/:id` | Yes | any | Get one |
| POST | `/api/departments` | Yes | admin | Create |
| PATCH | `/api/departments/:id` | Yes | admin | Update / deactivate |

## Health

- `GET /` — API welcome
- `GET /api/health` — MongoDB ping
