# StrategyCom backend

## Local development

```powershell
cd Backend
npm install
Copy-Item .env.example .env
npm start
```

The API listens on port `5000` by default. Local authentication uses the `/api/auth/register`, `/api/auth/login`, `/api/auth/verify`, and `/api/auth/logout` endpoints. Passwords are stored as `scrypt` hashes; session tokens are stored as hashes.

Marketing and problem-analysis AI requests use the authenticated `POST /api/ai/analysis` endpoint. Set `ANTHROPIC_API_KEY` in `Backend/.env`; never put it in a frontend `VITE_*` variable. The optional `ANTHROPIC_MODEL` variable defaults to `claude-sonnet-5-5`. The backend fixes the token budget per supported task, limits prompts to 30 KB, and allows up to 10 requests per authenticated account per minute. If the key is unset, the endpoint responds with `503` without contacting Anthropic.

Authenticated users can manage their own profile through `GET /api/users/me` and `PUT /api/users/me`. `GET /api/users` also returns only the current authenticated user; it never lists other accounts. Business plans support `GET/POST /api/business-plans` and `GET/PUT/DELETE /api/business-plans/:id`. Strategic analyses, progress, export, and import endpoints are scoped to a plan owned by the authenticated user.

To enable the Winaz walkthrough for one test account, set `WINAZ_DEMO_ACCOUNT_EMAIL` in the backend environment to that account's email. The API returns an `isWinazDemo` flag only for the matching account; the frontend then creates or selects its Winaz sample plan without changing other plans. Leave the variable unset outside the test environment.

In local development, the backend creates `Backend/data/auth-store.json` and `Backend/data/account-data.json`. Business plans and their strategic analyses are stored under the authenticated account. These JSON stores are single-server development storage only and are excluded from Git.

Production requires PostgreSQL. Set `DATABASE_URL` and, when required by the database host, `DATABASE_SSL=true`; the backend creates its tables at startup and refuses to start in production without `DATABASE_URL`. To import existing local users and account data, configure the database in `Backend/.env` and run `npm run migrate:postgres` from `Backend`. The migration also imports legacy problem analyses when present, preserves existing database rows, and does not migrate sessions, so users must sign in again. Keep regular database backups.

Authentication uses a random session token in an `HttpOnly` cookie; the browser never receives or stores the token in Web Storage. Production cookies are `Secure` and default to `SameSite=None` for separately hosted frontend/API origins. Mutating API requests require the configured `FRONTEND_URL` origin. Login attempts are limited to 10 per IP per 15 minutes and registrations to 5 per IP per hour; PostgreSQL shares these limits across backend instances. Set `TRUST_PROXY=1` only when the backend is behind one trusted proxy so IP-based limits use the client address. Configure HTTPS and an email provider before deploying; password recovery is not available until email delivery is configured.
