# Database Setup Guide

This guide describes how to configure, migrate, seed, and troubleshoot the MySQL database
for **TransitOps** local development.

---

## ⚠️ No-Reset Warning

> **Never run `prisma migrate reset`** in this project.
> It will **drop and recreate** the entire database, destroying all operational data.
> Use `prisma db push` or targeted `prisma migrate dev` runs for schema changes.

---

## Connection Parameters

The boilerplate assumes the following default local database credentials:

| Parameter     | Value              |
|---------------|--------------------|
| Host          | `localhost`        |
| Port          | `3306`             |
| Database name | `odoo_hackathon_dev` |
| Database user | `odoo_app`         |

---

## Environment Configuration

1. Copy [`server/.env.example`](file:///d:/odoo-hackathon-2026/server/.env.example) to `server/.env`.
2. Locate the `DATABASE_URL` line and fill in the password:
   ```env
   DATABASE_URL="mysql://odoo_app:YOUR_URL_ENCODED_PASSWORD@localhost:3306/odoo_hackathon_dev"
   ```
3. Replace `YOUR_URL_ENCODED_PASSWORD` with the URL-encoded password for `odoo_app`.
4. Save the file. Verify that `server/.env` is listed in `.gitignore`.

### Password URL Encoding

| Character | Encoded |
|-----------|---------|
| `@`       | `%40`   |
| `#`       | `%23`   |
| `%`       | `%25`   |
| `/`       | `%2F`   |
| `:`       | `%3A`   |
| `?`       | `%3F`   |
| `+`       | `%2B`   |
| `=`       | `%3D`   |

---

## Schema Overview (TransitOps Domain)

### Enums

| Enum               | Values                                                   |
|--------------------|----------------------------------------------------------|
| `UserRole`         | `FLEET_MANAGER`, `DISPATCHER`, `SAFETY_OFFICER`, `FINANCIAL_ANALYST` |
| `VehicleStatus`    | `AVAILABLE`, `ON_TRIP`, `IN_SHOP`, `RETIRED`             |
| `DriverStatus`     | `AVAILABLE`, `ON_TRIP`, `OFF_DUTY`, `SUSPENDED`          |
| `TripStatus`       | `DRAFT`, `DISPATCHED`, `COMPLETED`, `CANCELLED`          |
| `MaintenanceStatus`| `ACTIVE`, `COMPLETED`, `CANCELLED`                       |
| `ExpenseType`      | `TOLL`, `MAINTENANCE`, `PARKING`, `PERMIT`, `OTHER`      |

### Models

| Model           | Key Fields                                               |
|-----------------|----------------------------------------------------------|
| `User`          | `id`, `email` (unique), `passwordHash`, `role`, `isActive` |
| `Vehicle`       | `id`, `registrationNumber` (unique), `status`, `region`  |
| `Driver`        | `id`, `licenseNumber` (unique), `licenseExpiryDate`, `status` |
| `Trip`          | `id`, `tripNumber` (unique), `vehicleId`, `driverId`, `status` |
| `MaintenanceLog`| `id`, `vehicleId`, `type`, `status`, `cost`              |
| `FuelLog`       | `id`, `vehicleId`, `tripId?`, `liters`, `cost`           |
| `Expense`       | `id`, `vehicleId`, `tripId?`, `type`, `amount`           |
| `ActivityLog`   | `id`, `userId?`, `action`, `entityType`, `entityId`      |

All monetary and measured values (`cost`, `amount`, `liters`, `odometer`, etc.) use
`Decimal @db.Decimal(18,4)` for precision.

---

## Migration & Initialization Sequence

Run all commands from the **`server/`** directory.

### 1. Format & Validate Schema
```bash
npx prisma format
npx prisma validate
```

### 2. Generate Prisma Client
```bash
npx prisma generate
```

### 3. Apply Schema to Database (non-destructive)
```bash
npx prisma db push
```
> Uses `db push` because the `odoo_app` MySQL user lacks `CREATE DATABASE` privilege
> required by `prisma migrate dev` (shadow DB). For production, grant the privilege and
> switch to `prisma migrate deploy`.

### 4. Seed the Database
```bash
node prisma/seed.js
```
The seed script is **idempotent** — safe to run multiple times.

### 5. Check Database Status
```bash
npx prisma migrate status
```

### 6. Run Prisma Studio (visual browser)
```bash
npx prisma studio
```
Opens at `http://localhost:5555`.

---

## Demo User Credentials

> **Development use only.** Never use these credentials in staging or production.

| Name             | Email                            | Role               | Password        |
|------------------|----------------------------------|--------------------|-----------------|
| Fleet Manager    | `fleet.manager@example.com`      | `FLEET_MANAGER`    | `Hackathon123!` |
| Dispatcher       | `dispatcher@example.com`         | `DISPATCHER`       | `Hackathon123!` |
| Safety Officer   | `safety.officer@example.com`     | `SAFETY_OFFICER`   | `Hackathon123!` |
| Financial Analyst| `financial.analyst@example.com`  | `FINANCIAL_ANALYST`| `Hackathon123!` |

The plain-text constant `DEV_PASSWORD = 'Hackathon123!'` exists **only** in
`server/prisma/seed.js` and is clearly marked as a development-only seed constant.
All stored passwords are bcrypt-hashed (cost factor 10).

---

## Troubleshooting

### Access Denied (P1010 / error 1045)
- Verify the `DATABASE_URL` in `server/.env`.
- Check URL-encoding of special characters in the password.

### Cannot Connect (P1001)
- Confirm MySQL service is running.
- Check host (`localhost` / `127.0.0.1`) and port (`3306`).

### Shadow Database Error (P3014) during `migrate dev`
- The `odoo_app` user lacks `CREATE DATABASE`.  Use `prisma db push` instead.
- Or grant the privilege: `GRANT CREATE ON *.* TO 'odoo_app'@'localhost';`

### Database Does Not Exist
```sql
CREATE DATABASE odoo_hackathon_dev CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;
```
*Never run `DROP DATABASE` on a shared installation.*
