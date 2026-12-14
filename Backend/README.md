# StrategyCom backend

## Local development

```powershell
cd Backend
npm install
npm start
```

The API listens on port `5000` by default. Local authentication uses the `/api/auth/register`, `/api/auth/login`, `/api/auth/verify`, and `/api/auth/logout` endpoints. Passwords are stored as `scrypt` hashes; session tokens are stored as hashes.

Authenticated users can manage their own profile through `GET /api/users/me` and `PUT /api/users/me`. `GET /api/users` also returns only the current authenticated user; it never lists other accounts. Business plans support `GET/POST /api/business-plans` and `GET/PUT/DELETE /api/business-plans/:id`. Strategic analyses, progress, export, and import endpoints are scoped to a plan owned by the authenticated user.

The backend creates `Backend/data/auth-store.json` and `Backend/data/account-data.json` as local, single-server stores. Business plans and their strategic analyses are stored in the account-data store under the authenticated account. Existing single-plan data is migrated on the first plan-list request. Legacy browser data is imported only after explicit user confirmation, and existing server values are not overwritten. These runtime files are excluded from Git.

The JSON stores are intended for local development and a single server instance; they do not provide multi-instance coordination or backups. Configure a production database, HTTPS, and an email provider before deploying; password recovery is not available until email delivery is configured.
