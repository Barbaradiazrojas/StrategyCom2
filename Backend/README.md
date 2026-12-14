# StrategyCom backend

## Local development

```powershell
cd Backend
npm install
npm start
```

The API listens on port `5000` by default. Local authentication uses the `/api/auth/register`, `/api/auth/login`, `/api/auth/verify`, and `/api/auth/logout` endpoints. Passwords are stored as `scrypt` hashes; session tokens are stored as hashes.

The backend creates `Backend/data/auth-store.json`, `Backend/data/strategic-analysis.json`, and `Backend/data/account-data.json` as local, single-server stores. Account data is served only to the authenticated account that owns it. Legacy browser data is imported only after explicit user confirmation, and existing server values are not overwritten. These runtime files are excluded from Git.

The JSON stores are intended for local development and a single server instance; they do not provide multi-instance coordination or backups. Configure a production database, HTTPS, and an email provider before deploying; password recovery is not available until email delivery is configured.
