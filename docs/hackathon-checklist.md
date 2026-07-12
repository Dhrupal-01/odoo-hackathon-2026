# Hackathon Customization Checklist

This guide serves as a quick checklist for extending and customizing this boilerplate during a hackathon.

## Phase 1: Setup Validation (First 15 Minutes)
- [ ] Verify node version (`node -v` >= 18)
- [ ] Create `server/.env` with your URL-encoded password
- [ ] Run `npm run install:all` to download all packages
- [ ] Apply initial database migrations and seed (`npm run dev:server` setup)
- [ ] Launch `npm run dev` and ensure frontend, API, and database status check indicators are all Green

## Phase 2: Domain Entity Creation
- [ ] Add new models to [schema.prisma](file:///d:/odoo-hackathon-2026/server/prisma/schema.prisma)
- [ ] Run `npx prisma migrate dev --name add_<feature_name>` to register tables
- [ ] Update seed scripts in [seed.js](file:///d:/odoo-hackathon-2026/server/prisma/seed.js) to pre-populate domain test data

## Phase 3: Backend API Service Extension
- [ ] Define Zod validation schemas in `server/src/validators/`
- [ ] Build services in `server/src/services/` for business logic and Prisma calls
- [ ] Add route controllers in `server/src/controllers/` using standard response helpers (`sendSuccess`, `sendError`)
- [ ] Register router paths in `server/src/routes/` and mount them in `server/src/app.js`
- [ ] Write integration integration/smoke tests in `server/tests/`

## Phase 4: Frontend Development
- [ ] Create UI view pages inside `client/src/pages/`
- [ ] Define API request/response functions inside `client/src/services/` (import and use standard `apiClient`)
- [ ] Register client routes in `client/src/App.jsx`
- [ ] Use CSS design tokens configured in `client/src/index.css` for custom interface layouts
- [ ] Build re-usable layout/common components under `client/src/components/`

## Phase 5: Verification & Deploy Readiness
- [ ] Execute `npm run test` to verify backend and frontend unit tests pass
- [ ] Run lint checks using `npm run lint`
- [ ] Verify production bundle building: `npm run build`
- [ ] Ensure that credentials are not tracked by executing `git status` (confirm `server/.env` is ignored)
