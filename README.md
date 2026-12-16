# Full-Stack Developer Assessment — Track B (Senior) Submission

This repository started as the supplied assessment scaffolding (`backend/`,
`frontend/`, `sql/00_seed.sql`, TODOs in `backend/src/tasks.js` and
`frontend/src/App.jsx`). This README documents the completed Senior track
(S1–S6) built on top of that scaffolding, keeping its existing tooling
choices (ES modules, Node's built-in test runner, port 3001, the
`task_assessment` database name).

## Architecture

```
.
├── sql/
│   ├── 00_seed.sql       # original Junior-track baseline (untouched)
│   ├── 01_schema.sql     # Senior schema: Users, Tasks, TaskAudit (S3)
│   ├── 02_seed.sql       # 10 users / 18 tasks / audit history
│   └── 03_queries.sql    # the required S3 reference queries
├── backend/
│   ├── src/
│   │   ├── db.js                # pg Pool; loads .env or .env.test by NODE_ENV
│   │   ├── server.js             # mounts /api/auth, /api/tasks, /api/users
│   │   ├── tasks.js               # tasks router (kept at this path/name —
│   │   │                            it's what server.js already imported)
│   │   ├── routes/                # auth.js, users.js
│   │   ├── controllers/           # thin HTTP layer
│   │   ├── services/              # business rules + authorization
│   │   ├── repositories/          # all SQL, parameterized queries only
│   │   ├── middleware/            # requireAuth (JWT), errorHandler
│   │   ├── utils/                 # validators, summarizeTasksByUser (S1)
│   │   └── examples/taskByIdFix.js   # S5 "find & fix" exercise, annotated
│   ├── scripts/
│   │   ├── runSql.js              # runs a .sql file against DATABASE_URL
│   │   ├── testSetup.js           # creates/migrates the test DB (pretest)
│   │   └── runTests.js            # runs each *.test.js file sequentially
│   └── tests/
│       ├── unit/                   # summarizeTasksByUser, validators
│       ├── integration/            # supertest + a real Postgres test DB
│       └── smoke.test.js           # original starter smoke test, kept
└── frontend/
    └── src/
        ├── api/client.js           # fetch wrapper (adds JWT, normalizes errors)
        ├── hooks/                   # useAuth, useTasks
        └── components/              # LoginForm, TaskForm, TaskList, StatusFilter, Pagination
```

Layering follows routes → controllers → services → repositories (S2):
controllers only parse the request and shape the response; authorization
and validation live in `services/`; all SQL lives in `repositories/`.

## Setup

Prerequisites: Node.js 18+ (tested on 18.17.1; the original README asks for
20+, both work here), PostgreSQL.

```bash
# 1. Backend
cd backend
npm install
cp .env.example .env            # defaults to postgres://postgres:postgres@localhost:5432/task_assessment
createdb task_assessment        # or the equivalent in your Postgres client
npm run db:setup                # runs 01_schema.sql then 02_seed.sql
npm run dev                     # API on http://localhost:3001

# 2. Frontend (separate terminal)
cd frontend
npm install
npm run dev                     # UI on http://localhost:5173 (reads VITE_API_BASE_URL, default http://localhost:3001)
```

### Seed accounts

All 10 seeded users share the password `Password123!`:

| Email | Full name |
|---|---|
| alice@kpmg-demo.com | Alice Johnson |
| bob@kpmg-demo.com | Bob Martinez |
| carol@kpmg-demo.com | Carol Singh |
| david@kpmg-demo.com | David Okafor |
| evelyn@kpmg-demo.com | Evelyn Zhao |
| frank@kpmg-demo.com | Frank Nwosu |
| grace@kpmg-demo.com | Grace Kim |
| henry@kpmg-demo.com | Henry Osei |
| isla@kpmg-demo.com | Isla Thompson |
| jack@kpmg-demo.com | Jack Oliveira |

18 seeded tasks are spread across them (`sql/02_seed.sql`): Bob is
intentionally given 6 pending tasks so the "users with more than five
pending tasks" query returns a result out of the box, and Henry/Isla are
intentionally left with zero assigned tasks so the LEFT JOIN "...including
zero" query also has something to demonstrate.

## Running tests

```bash
cd backend
cp .env.test.example .env.test   # only needs an admin-capable local connection
npm test
```

`npm test` runs `scripts/testSetup.js` first (creates/migrates
`task_assessment_test` if it doesn't exist), then runs every `*.test.js`
file under `tests/` one at a time via `scripts/runTests.js`. That script
exists because this Node version predates the `--test-concurrency` flag,
and the integration suites truncate/reseed a *shared* test database between
cases — running test files concurrently would race. **Verified locally:
39/39 tests passing** across 6 files (2 unit, 2 integration, 1 smoke).

Integration tests run against a **real PostgreSQL database**, not mocks.

## API endpoints

| Method | Path | Auth | Notes |
|---|---|---|---|
| POST | `/api/auth/login` | — | `{ email, password }` → `{ token, user }` |
| GET | `/api/tasks` | public | `?status=&page=&limit=` → `{ data, pagination: { page, limit, total } }` |
| GET | `/api/tasks/:id` | public | 404 if missing |
| POST | `/api/tasks` | JWT | `{ title, description?, status?, priority?, assignedTo? }` → 201 |
| PUT | `/api/tasks/:id` | JWT | partial update; creator or assignee only (403 otherwise) |
| DELETE | `/api/tasks/:id` | JWT | creator or assignee only; 204 on success |
| GET | `/api/users/:id/tasks` | public | tasks assigned to that user |

Error responses are always `{"error": "..."}`, with 400 (validation), 401
(missing/invalid token), 403 (not creator/assignee), 404 (unknown id), or 500
(unexpected/DB error — logged server-side, never leaked to the client).

### Authorization rule

A user may `PUT`/`DELETE` a task only if they are its `createdBy` **or**
its current `assignedTo` (enforced in `taskService.assertCanModify`, not in
the controller or repository layer, so it can't be bypassed by a different
entry point). No admin/role override in this submission.

### Where the audited transaction is invoked

`taskRepository.updateWithOptionalAudit` (`BEGIN` → `SELECT ... FOR UPDATE`
→ `UPDATE Tasks` → conditionally `INSERT INTO TaskAudit` only if the status
actually changed → `COMMIT`, with `ROLLBACK` in the `catch`), invoked from
`taskService.updateTask` → `taskController.updateTask` → `PUT
/api/tasks/:id`. The row lock (`FOR UPDATE`) prevents two concurrent status
updates on the same task from producing an inconsistent audit trail.

## Assumptions

- **GET endpoints are public**, per the brief's "use JWT authentication for
  write operations." Registration is out of scope — only the 10 seeded
  accounts can log in.
- **Status values**: `pending`, `in_progress`, `completed` (CHECK constraint
  in SQL + `validators.js`). `in_progress` was added beyond the brief's
  `pending`/`completed` examples because a real tracker needs a third state.
- **assignedTo on create/update must reference an existing user**, enforced
  at the service layer with a 400, not left to the DB FK constraint (which
  would otherwise surface as an opaque 500).
- **The frontend shows `assignedTo` as a raw user ID**, not a resolved
  name, since "list users" isn't one of the required endpoints.
- **Kept `backend/src/tasks.js` as the tasks router's filename/location**
  (rather than moving it into `routes/`) since `server.js` already imported
  it from there — minimizes unrelated diff against the supplied scaffold.
- **Original `sql/00_seed.sql` left untouched**; the Senior schema/seed/
  queries are added as new, separately-numbered files instead of
  overwriting it, so the Junior-track baseline stays intact for reference.

## Known limitations / unfinished requirements

- No refresh-token flow — a JWT simply expires after `JWT_EXPIRES_IN` (2h
  default).
- No UI for `GET /api/users/:id/tasks` — implemented and tested on the
  backend, not surfaced as its own screen.
- The frontend doesn't hide status/delete controls based on task ownership;
  it lets the user try and surfaces the backend's 403 as an inline error.
- No rate limiting / login throttling.
- `backend/.env` and `backend/.env.test` are **not** committed (see
  `.gitignore`) — only the `.example` files are. Copy them locally before
  running anything.

## Tech stack

JavaScript (Node 18, ES modules), Express, PostgreSQL via `pg`
(parameterized queries throughout — see the S5 fix in
`backend/src/examples/taskByIdFix.js`), `jsonwebtoken` + `bcryptjs` for
auth, Node's built-in test runner (`node --test`) + Supertest, React 18
(Vite) with functional components and hooks.

---
🤖 Portions of this submission were generated with [Claude Code](https://claude.com/claude-code).
