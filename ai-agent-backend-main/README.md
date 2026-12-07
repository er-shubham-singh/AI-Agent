# AI Agent Platform: Backend

REST API for the AI Agent Platform. AI agents work customer-support tickets through workflows, and a person must approve any risky step (refunds, outbound email) before it runs.

Frontend repo: `ai-agent-frontend`.

## Stack

- Node 22, Express 5, TypeScript
- MongoDB with Mongoose
- Zod for request and model-output validation
- bcryptjs and JWT (httpOnly cookie, or a bearer header for native clients) for authentication
- helmet, CORS, rate limiting, multer (uploads)
- Vitest, Supertest and an in-memory MongoDB for tests
- Agents call any OpenAI-compatible model API (Groq free tier by default)

## Quick start

Requirements: Node 22, Git, and a MongoDB database (local MongoDB or a free Atlas cluster).

```bash
git clone <this-repo-url>
cd ai-agent-backend
npm install
cp .env.example .env     # on Windows PowerShell: Copy-Item .env.example .env
```

Fill in `.env` (see below), then seed sample data and start the server:

```bash
npm run seed              # users (admin, agent, viewer)
npm run seed:tickets
npm run seed:workflows
npm run seed:extractions
npm run dev               # http://localhost:5000/api
```

Check it works: open `http://localhost:5000/api/health`. You should see `"database":"connected"`.

The seed scripts print the accounts they create. Change those passwords before sharing the app with anyone (see "Changing a password").

## Environment variables

| Variable | Required | Description |
| --- | --- | --- |
| `NODE_ENV` | No | `development`, `test` or `production`. Default `development` |
| `PORT` | No | Default `5000` |
| `MONGODB_URI` | Yes | MongoDB connection string, including the database name |
| `CLIENT_ORIGIN` | Yes | Exact frontend origin, for example `http://localhost:3000`. No trailing slash. A comma-separated list is allowed, so a laptop, a phone and a deployed URL can all be allowed at once. Password reset links use the first origin |
| `JWT_SECRET` | Yes | Random string of at least 32 characters |
| `MOBILE_ORIGIN` | No | Deep link scheme of the mobile app, for example `bookmywarehouse://`. Set it so password reset emails can open the app |
| `LLM_API_KEY` | No | Model provider key. Without it, agent steps are simulated and the AI chat answers with a notice |
| `LLM_BASE_URL` | No | Default `https://api.groq.com/openai/v1` |
| `LLM_MODEL` | No | Model name. Check which models your key can use (for example `openai/gpt-oss-20b`) |
| `MAIL_USER` | No | The mailbox that sends. Without it, no email is sent |
| `MAIL_APP_PASSWORD` | No | The app password for that mailbox. Required when `MAIL_USER` is set |
| `MAIL_FROM` | No | The sender shown on the email. Defaults to `MAIL_USER` |
| `MAIL_HOST` | No | Default `smtp.gmail.com` |
| `MAIL_PORT` | No | Default `465`. Use `587` for STARTTLS |
| `CONTACT_TO_EMAIL` | No | Where contact form messages go. Defaults to `MAIL_USER` |

Never commit `.env`. Only `.env.example` (names, no values) belongs in git.

### Mail

Mail is optional. Without `MAIL_USER` and `MAIL_APP_PASSWORD` the app still runs: password reset links are written to the server log instead of being emailed, and contact messages are only stored in the database.

Check the settings without going through a password reset:

```bash
npm run mail:test
```

**Gmail needs an app password, not the account password.** Turn on 2-Step Verification, then create an app password at `google.com/account > Security > 2-Step Verification > App passwords`. Google rejects account passwords for SMTP with `535-5.7.8 Username and Password not accepted`.

## Scripts

| Command | What it does |
| --- | --- |
| `npm run dev` | Start with auto-reload |
| `npm run build` | Compile TypeScript to `dist/` |
| `npm start` | Run the compiled server |
| `npm run typecheck` | Type-check without emitting |
| `npm test` | Run the test suite |
| `npm run test:watch` | Re-run tests on change |
| `npm run seed` | Create the demo users |
| `npm run seed:tickets` | Create sample tickets (`-- --reset` to replace) |
| `npm run seed:workflows` | Create sample workflows |
| `npm run seed:extractions` | Create sample extraction jobs |
| `npm run set-password` | Change a user's password |
| `npm run mail:test` | Send a test email, to check the mail settings |

### Changing a password

```bash
npx tsx --env-file=.env src/scripts/set-password.ts admin@example.com 'A-Strong-Password-1'
```

For a hosted database, set `MONGODB_URI` in your terminal first and run the script without `--env-file`.

## How it works

1. A **ticket** enters the system.
2. A **workflow** is an ordered list of agents. Each has a role, instructions and tools.
3. Starting a **run** creates a snapshot of the workflow and works through its steps one at a time.
4. A background **executor** (started in `server.ts`) checks for due runs every second. For each step, the agent runner asks the model for a structured answer, validates it with Zod, and stores it.
5. If a step uses a risky tool (`refund_api`, `email_sender`), the run **pauses** with the agent's proposal. A person approves or rejects it.
6. Approve: the tool runs (currently simulated) and the run continues. Reject: the run ends as failed and nothing is sent.

Run state lives in the database, so runs survive a restart. Concurrent updates are protected by optimistic concurrency. Run the backend as a **single instance**, because a second one could call the model twice for the same step.

## Roles

| Role | Can do |
| --- | --- |
| `admin` | Everything, including users and workflows |
| `agent` | Run workflows, approve or reject steps, reassign tickets, upload documents |
| `viewer` | Read-only |

New sign-ups are always viewers. Permissions are enforced on the server for every request.

## API overview

All routes are under `/api`. Reads need a signed-in user, and writes need the role shown.

| Area | Path | Operations | Write access |
| --- | --- | --- | --- |
| Health | `/health` | Status and database state | Public |
| Auth | `/auth` | `register`, `login`, `logout`, `me`, `forgot-password`, `reset-password` | Public for register, login and password reset |
| Users | `/users` | List, change role | Admin |
| Role requests | `/role-requests` | Ask for a role, list requests, approve or reject | Signed in to ask, admin to approve |
| Tickets | `/tickets` | List (filter by status, priority), get, update | Admin, agent |
| Workflows | `/workflows` | List, get, create, update, delete, `POST /:id/run` | Admin to edit, admin and agent to run |
| Runs | `/runs` | List, get, `POST /:id/decision` | Admin, agent |
| Extractions | `/extractions` | List, get, upload (multipart, PDF/PNG/JPG up to 10 MB) | Admin, agent |
| AI chat | `/chat` | List, create, get, rename and delete conversations, `POST /:id/messages` | Signed in |
| Contact | `/contact` | Send a message from the public contact form | Public |

`POST /workflows/:id/run` takes an optional body `{ "ticketId": "TCK-1001" }`. Without it, a dispatch workflow uses the newest open ticket. Human-readable ids: `TCK-1001`, `WF-001`, `RUN-101`, `EXT-001`, `CHT-1001`.

### AI chat

`/chat` is a conversation with the model. Each person has their own conversations (`CHT-1001`, `CHT-1002`, ...) and can only read their own.

`POST /chat/conversations/:id/messages` takes `{ "message": "..." }` and answers in one of two ways:

| Request | Answer |
| --- | --- |
| `Accept: text/event-stream` | The reply is streamed back as it is written |
| anything else | The whole reply in one JSON body |

The streamed answer is a series of server-sent events, one JSON object per event, separated by a blank line:

```
data: {"type":"user_message","message":{"id":"...","role":"user","content":"Which runs are waiting?","createdAt":"..."}}

data: {"type":"tool","name":"list_runs"}

data: {"type":"delta","text":"Two runs"}

data: {"type":"done","message":{"id":"...","role":"assistant","content":"...","createdAt":"..."},"conversation":{"id":"CHT-1001",...}}
```

`user_message` is the stored question, `delta` is a piece of the answer, `tool` says the model is looking something up, `done` carries the finished answer, and `error` carries a message the person can act on.

The assistant reads the live workspace through read-only tools (`get_overview`, `list_tickets`, `get_ticket`, `list_runs`, `list_workflows`, `list_extractions`). It can never change anything. Earlier turns of the same conversation are sent back to the model, so it keeps the context.

Without `LLM_API_KEY` the endpoint still works and answers with a notice that the assistant is not configured.

### Role requests

Anyone signed in can ask for a different role with `POST /role-requests` and `{ "requestedRole": "agent", "note": "..." }`. The server records who asked from the session, and only one open request is allowed at a time.

`GET /role-requests` lists every request and needs `users:manage`. `PATCH /role-requests/:id` with `{ "status": "approved" }` or `{ "status": "rejected" }` resolves it. **Approving a request changes that person's role**, and the new role applies on their next request. `GET /role-requests/mine` returns the caller's own requests.

### Register and sign in

`POST /auth/register` signs the new account in and sets the session cookie, so signing up is one request rather than a sign-up followed by a sign-in. New accounts are always `viewer`, whatever the request body says.

### How the session travels

The session token can be sent two ways. Both are the same JWT, with the same
expiry and the same secret.

| Client | How it sends the token |
| --- | --- |
| The web app | the `token` httpOnly cookie, set by the server |
| The mobile app | an `Authorization: Bearer <jwt>` header |

React Native has no shared cookie jar, so the mobile app keeps the token in the
device keychain and sends it as a header instead. A request may use either
form, or both.

To get the token into the response body of `POST /auth/login` and
`POST /auth/register`, send the header:

```
x-auth-mode: bearer
```

Without that header the token stays out of the JSON body and only travels in
the cookie, which keeps the web app's protection against XSS intact.

### Password reset

`POST /auth/forgot-password` takes `{ "email": "..." }` and always answers `202`, whether or not the address has an account, so the endpoint cannot be used to find out who is registered. For a known address it creates a single-use token that expires after 30 minutes and emails the link.

`POST /auth/reset-password` takes `{ "token": "...", "password": "..." }` and sets the new password. A token works once.

Only the hash of the token is stored, so a database leak cannot be used to reset anyone's password.

When mail is not set up, or a send fails, the link is written to the server log instead:

```
[password-reset] No email sent to viewer@example.com. Reset link: http://localhost:3000/reset-password?token=...
```

Outside production the link is also returned in the response, so the flow can be tested without a mailbox. In production the response is always `{ "ok": true }`, so it cannot be used to discover who is registered.

The email carries one link for the web app. If `MOBILE_ORIGIN` is set, it
carries a second one that opens the mobile app through its deep link scheme,
for example `bookmywarehouse://reset-password?token=...`.

## Project structure

```
src/
  config/        env validation, database, permission matrix
  middleware/    auth, error handling, rate limits
  modules/
    auth/ users/ tickets/ workflows/ extractions/
    runs/        model, service, executor, controller, agent/ (runner and tools)
    chat/        model, schemas, controller, llm (streaming), tools, context
  scripts/       seed and password scripts
  test/          test setup and helpers
  utils/         tokens, passwords, counters, params, HttpError
  app.ts         builds the Express app
  server.ts      connects the database, starts the API and the executor
```

Each module has a model, Zod schemas, a controller and routes.

## Testing

```bash
npm test
```

Tests use Supertest against the real app and an in-memory MongoDB, so they never touch real data. The first run downloads a MongoDB binary. Tests run agents in simulated mode and do not use any model key.

CI (GitHub Actions) runs typecheck, tests and build on every push and pull request.

## Deployment (Render)

- Build command: `npm ci --include=dev && npm run build`
- Start command: `npm start`
- Environment: `NODE_ENV=production`, `NODE_VERSION=22`, `MONGODB_URI`, `JWT_SECRET`, `CLIENT_ORIGIN` (your frontend URL), and optionally the `LLM_*` variables
- Database: MongoDB Atlas, with the Render service allowed through the network access list

The free tier sleeps when idle, so the first request after a quiet period can take up to a minute.

## Known limitations

- Refunds and email to customers are simulated after approval. No money moves and nothing is sent to anyone outside the team.
- Password reset links are emailed when mail is configured, and written to the server log otherwise.
- Data extraction returns sample fields, and uploaded files are not stored.
- Only fictional data should be sent to a free model provider.
- Lists are capped (1,000 tickets, 500 extraction jobs, 200 runs) until pagination is added.

## Troubleshooting

| Problem | Fix |
| --- | --- |
| `Invalid environment variables` on start | A required variable is missing or too short. Check `.env` |
| `bad auth` from MongoDB | Wrong database username or password. Copy the exact string from Atlas and URL-encode special characters |
| Login returns 401 | The password does not match this database. Reset it with `set-password` |
| `ERR_CONNECTION_REFUSED` from the frontend | The backend is not running. Start it with `npm run dev` |
| Agent step fails | Look for `Agent step failed:` in the server log. A `404` means the model name is not available to your key |

## Contributing

- One branch per feature, then open a pull request.
- Never commit secrets or `.env` files.
- Run `npm run typecheck` and `npm test` before pushing.
- Keep pull requests small and explain why the change is needed.