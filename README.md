# SyncSphere

Real-time collaborative task workspace with version-checked updates, conflict detection and an activity trail.

## Features
- Email/password registration and login (bcrypt + JWT)
- Personal task board with To do, In progress and Completed columns
- Task descriptions, priorities, due dates, search, filtering, editing and deletion
- Authenticated Socket.IO events for live task updates
- Optimistic concurrency control with atomic MongoDB version checks
- Conflict centre: compare current/proposed values and explicitly resolve conflicts
- Version numbers, activity log and dashboard statistics
- Responsive React UI, Helmet security headers and authentication rate limiting

## Stack
React 18, Vite, Node.js, Express, MongoDB/Mongoose, Socket.IO, JWT, bcryptjs.

## Run locally
Requirements: Node.js 20+ and MongoDB local or Atlas.

1. Install dependencies:
   ```bash
   npm install
   npm install --prefix server
   npm install --prefix client
   ```
2. Copy `server/.env.example` to `server/.env`. Set `MONGODB_URI` and a long random `JWT_SECRET`. Never commit the real .env file.
3. Start MongoDB.
4. Run `npm run dev` from the repository root.
5. Open http://localhost:5173. API: http://localhost:5000.

## Conflict control design
Every task has a monotonically increasing version. A client submits its expected version with each update. The server applies the update atomically only when the stored version matches, then increments it. A stale edit creates a conflict record and returns HTTP 409 rather than silently overwriting newer data. A user can keep the current value or apply the proposed value; resolutions are written to the activity log.

Socket.IO provides timely notifications, while MongoDB version checks remain the source of truth for consistency. This MVP is a personal workspace per account; shared team invitations and multi-user workspace membership are future extensions.

## API
All routes except registration, login and health require `Authorization: Bearer <token>`.

| Method | Route | Purpose |
|---|---|---|
| POST | /api/auth/register | Create account |
| POST | /api/auth/login | Sign in |
| GET | /api/auth/me | Current user |
| GET | /api/health | Health check |
| GET/POST | /api/tasks | List/create tasks |
| PATCH/DELETE | /api/tasks/:id | Update/delete task |
| GET | /api/stats | Dashboard counts |
| GET | /api/activity | Recent activity |
| GET | /api/conflicts | Open conflicts |
| POST | /api/conflicts/:id/resolve | Resolve conflict |

## Demo
Register, create a task, then open the same account in two browser sessions. Load a task in both, update it in session one, and submit a stale edit from session two. The API returns 409 and the conflict appears in Conflict centre.

For production, use HTTPS, managed MongoDB, strong secret management, strict CORS, backups and appropriate data-retention policies.
