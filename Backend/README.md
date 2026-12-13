# StrategyCom backend

## Local development

```powershell
cd Backend
npm install
npm start
```

The API listens on port `5000` by default. Local authentication uses the `/api/auth/register`, `/api/auth/login`, `/api/auth/verify`, and `/api/auth/logout` endpoints. Passwords are stored as `scrypt` hashes; session tokens are stored as hashes.

The backend creates `Backend/data/auth-store.json` and `Backend/data/strategic-analysis.json` as local, single-server development stores. These runtime files are excluded from Git. Configure a production database, HTTPS, and an email provider before deploying; password recovery is not available until email delivery is configured.
