# TransitOps — Smart Transport Operations Platform

Full-stack hackathon boilerplate for **TransitOps**, a smart transport operations system covering vehicle registry, driver management, trips, dispatch, maintenance, fuel, expenses and operational KPIs.

---

## Technology Stack

- **Frontend**:
  - React (v18+) with Vite
  - JavaScript (ES modules)
  - Tailwind CSS v4 (using `@tailwindcss/vite`)
  - React Router DOM
  - Axios (Service layer integration)
  - Lucide React (Icon library)
  - Vitest & React Testing Library (Frontend testing)

- **Backend**:
  - Node.js (v18+)
  - Express
  - JavaScript (ES modules: `"type": "module"`)
  - Prisma ORM with MySQL
  - Zod (Request & Environment validation)
  - Helmet (Security headers)
  - CORS (Cross-Origin Resource Sharing control)
  - Morgan (Development HTTP logger)
  - Express Rate Limit (DDoS protection)
  - Vitest & Supertest (API testing)

- **Database**:
  - MySQL (local, port 3306) — database `odoo_hackathon_dev`
  - Prisma ORM with `db push` (shadow-DB-free workflow)

---

## Directory Structure

```
d:\odoo-hackathon-2026/
├── client/          # Vite + React Frontend application
├── server/          # Node.js + Express Backend application
├── docs/            # Technical specifications and guides
├── AGENTS.md        # Code generation/architectural directives
├── .gitignore       # Root Git excludes configuration
├── README.md        # This documentation
└── package.json     # Orchestration scripts
```

---

## Prerequisites

- **Node.js**: v18.x or v20.x installed. Check version with `node -v`.
- **MySQL**: Existing local MySQL service running on port 3306.
  - **Database Name**: `odoo_hackathon_dev`
  - **User**: `odoo_app`

---

## Windows Setup & Database Environment

### 1. Database URL Creation
Copy `server/.env.example` to `server/.env` and replace `YOUR_URL_ENCODED_PASSWORD` with the password for your database user.

> [!IMPORTANT]
> Since Windows shells and database parsers handle special characters differently, any special character in your password **must be URL encoded**.
> - `@` -> `%40`
> - `#` -> `%23`
> - `%` -> `%25`
> - `+` -> `%2B`
> - `/` -> `%2F`

For detailed setup instructions, refer to the [Database Setup Guide](file:///d:/odoo-hackathon-2026/docs/database-setup.md).

### 2. Client Environment Setup
Copy `client/.env.example` to `client/.env`. It includes the base URL pointing to the local API:
```env
VITE_API_BASE_URL=http://localhost:5000/api
```

---

## Installation & Running Commands

Run these commands in the root workspace directory.

### Install Dependencies
```bash
npm run install:all
```
This runs `npm install` in root, `/client`, and `/server`.

### Database Setup & Seeding
From the `server/` directory:
```bash
# Format and validate schema
npx prisma format
npx prisma validate

# Generate Prisma client
npx prisma generate

# Apply schema to MySQL (non-destructive, no shadow DB required)
npx prisma db push

# Seed TransitOps demo data
node prisma/seed.js

# Browse data visually
npx prisma studio
```

> ⚠️ **Never run `prisma migrate reset`** — it drops the entire database.

#### Demo User Credentials (development only)

| Role              | Email                             | Password        |
|-------------------|-----------------------------------|-----------------|
| Fleet Manager     | `fleet.manager@example.com`       | `Hackathon123!` |
| Dispatcher        | `dispatcher@example.com`          | `Hackathon123!` |
| Safety Officer    | `safety.officer@example.com`      | `Hackathon123!` |
| Financial Analyst | `financial.analyst@example.com`   | `Hackathon123!` |

### Start Development Server
```bash
npm run dev
```
Launches the backend server on `http://localhost:5000` and the frontend client on `http://localhost:5173` concurrently.

### Run Test Suites
```bash
npm run test
```
Executes frontend and backend unit tests.

### Build for Production
```bash
npm run build
```
Creates an optimized static bundle for the frontend in the `/client/dist` directory.

---

## API Endpoints

- **GET `/api/health`**: Simple API status health check.
- **GET `/api/health/database`**: Active database verification endpoint performing a lightweight query.
- **GET `/api/health/database/records`**: (Dev-only) Returns generic verification database logs.

For detailed request and response payload structures, refer to the [API Contract Documentation](file:///d:/odoo-hackathon-2026/docs/api-contract.md).

---

## Git Workflow & Customizations

1. Create a branch for your domain feature.
2. Refer to the [Hackathon Customization Checklist](file:///d:/odoo-hackathon-2026/docs/hackathon-checklist.md) for step-by-step instructions on adding models, endpoints, and components.
3. Validate modifications by running lint and test scripts prior to merges.
