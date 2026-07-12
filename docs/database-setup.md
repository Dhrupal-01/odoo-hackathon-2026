# Database Setup Guide

This guide describes how to configure, migrate, seed, and troubleshoot the MySQL database connection for local development.

## Connection Parameters

The boilerplate assumes the following default local database credentials:
- **Host**: `localhost`
- **Port**: `3306`
- **Database Name**: `odoo_hackathon_dev`
- **Database User**: `odoo_app`

## Environment Configuration

To establish a database connection, you need to manually create `server/.env`.

1. Copy [server/.env.example](file:///d:/odoo-hackathon-2026/server/.env.example) to `server/.env`.
2. Locate the `DATABASE_URL` line:
   ```env
   DATABASE_URL="mysql://odoo_app:YOUR_URL_ENCODED_PASSWORD@localhost:3306/odoo_hackathon_dev"
   ```
3. Replace `YOUR_URL_ENCODED_PASSWORD` with the password configured for the `odoo_app` user.
4. Save the file.
5. Verify that `server/.env` is ignored by Git and is not tracked (check `.gitignore`).

### Password URL Encoding Guidance
If your password contains any special characters, you **must** URL-encode them. Otherwise, Prisma will fail to parse the connection string.

**Encoding Table**:
- `@` becomes `%40`
- `#` becomes `%23`
- `%` becomes `%25`
- `/` becomes `%2F`
- `:` becomes `%3A`
- `?` becomes `%3F`
- `+` becomes `%2B`
- `=` becomes `%3D`

---

## Migration and Initialization Sequence

Once `server/.env` is configured, execute these commands from the `server` directory:

### 1. Validate & Format Schema
Check the Prisma schema configuration:
```bash
npx prisma format
npx prisma validate
```

### 2. Run Database Migrations
Create database schemas and generate the prisma-client:
```bash
npx prisma migrate dev --name init
```
This sets up tables and stores local migration records.

### 3. Database Seeding
Seed connectivity check parameters into the `SystemCheck` table:
```bash
npx prisma db seed
```

### 4. Check Migration Status
Confirm database and schema migration sync:
```bash
npx prisma migrate status
```

### 5. Running Prisma Studio
Launch the visual database editor to browse records:
```bash
npx prisma studio
```

---

## Troubleshooting Guide

### 1. Access Denied (Error P1010 / 1045)
- **Problem**: Prisma returns credentials validation error.
- **Fix**: Check if database username (`odoo_app`) is correct, and double-check password URL-encoding. Ensure the password does not include raw `@` or `#` characters.

### 2. Cannot Connect to Server (Error P1001)
- **Problem**: Database service is unreachable.
- **Fix**:
  - Verify that local MySQL service is running.
  - Check host (`localhost` or IP `127.0.0.1`) and port (`3306`).
  - Run `ping localhost` or try connecting using a database GUI tool (e.g., DBeaver or MySQL Workbench).

### 3. Database `odoo_hackathon_dev` Does Not Exist
- **Problem**: Database was not created beforehand.
- **Fix**: Create the database manually using:
  ```sql
  CREATE DATABASE odoo_hackathon_dev;
  ```
  *Note: Do not run `DROP DATABASE` or destructive operations on your local installation.*
