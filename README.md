# Arogya Sathi

A health-services portal for citizens, NGOs, and government organizations, built with React, TypeScript, Vite, Express, and SQLite.

## Requirements

- Node.js 20 or newer
- npm

## Local setup

1. Copy `backend/.env.example` to `backend/.env`.
2. Set `JWT_SECRET` to a new random value (at least 32 characters). For example:

   ```powershell
   node -e "console.log(require('node:crypto').randomBytes(48).toString('base64url'))"
   ```

3. Optionally set `ADMIN_EMAIL` and a unique `ADMIN_PASSWORD` (at least 12 characters) to create the first administrator.
4. Install and start the backend:

   ```powershell
   cd backend
   npm install
   npm run dev
   ```

5. In another terminal, install and start the frontend:

   ```powershell
   cd frontend
   npm install
   npm run dev
   ```

The Vite development server proxies `/api` requests to `http://localhost:5000`.

## Environment and secret handling

- Put credentials only in `backend/.env`; never put private keys or service-role credentials in frontend variables, source files, screenshots, or commits.
- `backend/.env.example` contains names only. Replace the blank values locally.
- `.gitignore` excludes environment files, local SQLite databases, dependencies, build output, and backup directories.
- If a credential was ever committed or shared, revoke/rotate it. Removing it from the current files does not remove it from Git history.
- Google and Supabase integrations are optional. Keep Supabase service-role and Google client-secret values on the server only.
- Password reset is disabled until email delivery is configured. Returning a reset code directly is available only in development with `DEV_EXPOSE_RESET_CODE=true`.

## Security defaults

- A random `JWT_SECRET` of at least 32 characters is required at startup; there is no source-code fallback.
- API requests are rate-limited, with stricter limits for authentication and password-reset endpoints.
- JSON request bodies, field lengths, common formats, enumerated values, and numeric IDs are validated server-side.
- Demo users are not seeded by default. Demo account seeding is available only outside production when explicitly enabled and supplied with private passwords.
- The default rate-limit store is in-memory and suitable for a single server process. Use a shared store if deploying multiple backend instances.

