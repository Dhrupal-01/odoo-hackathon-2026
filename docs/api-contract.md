# API Contract Documentation

This document reflects the **actual backend implementation** currently mounted in
the Express application. The codebase is the source of truth.

## API Base Path

All application routes are mounted under:

```text
/api
```

## Standard Response Envelopes

### Success

Successful requests return `2xx` responses in this format:

```json
{
  "success": true,
  "message": "Human-readable confirmation message",
  "data": {},
  "meta": {}
}
```

### Error

Failed requests return `4xx` or `5xx` responses in this format:

```json
{
  "success": false,
  "message": "Human-readable error explanation",
  "errors": [
    {
      "field": "email",
      "message": "Invalid email address format"
    }
  ]
}
```

Notes:
- validation errors may include `errors[].field`
- business-rule errors may omit `field` and return only `message`
- stack traces are omitted in production

## Authentication

Authentication uses a Bearer token in the `Authorization` header:

```text
Authorization: Bearer <token>
```

### POST `/api/auth/login`

Authenticates an existing seeded user by email and password.

Request:

```json
{
  "email": "dispatcher@example.com",
  "password": "Hackathon123!"
}
```

Successful response:

```json
{
  "success": true,
  "message": "Login successful.",
  "data": {
    "token": "<jwt>",
    "expiresIn": "8h",
    "user": {
      "id": 2,
      "name": "Dispatcher",
      "email": "dispatcher@example.com",
      "role": "DISPATCHER",
      "isActive": true,
      "createdAt": "2026-07-11T00:00:00.000Z",
      "updatedAt": "2026-07-11T00:00:00.000Z"
    }
  },
  "meta": {}
}
```

Failure example:

```json
{
  "success": false,
  "message": "Invalid email or password.",
  "errors": [
    {
      "message": "Invalid email or password."
    }
  ]
}
```

### GET `/api/auth/me`

Returns the authenticated user for the supplied Bearer token.

Successful response:

```json
{
  "success": true,
  "message": "Authenticated user retrieved successfully.",
  "data": {
    "user": {
      "id": 2,
      "name": "Dispatcher",
      "email": "dispatcher@example.com",
      "role": "DISPATCHER",
      "isActive": true,
      "createdAt": "2026-07-11T00:00:00.000Z",
      "updatedAt": "2026-07-11T00:00:00.000Z"
    }
  },
  "meta": {}
}
```

## Role Names

Exact backend role values:

- `FLEET_MANAGER`
- `DISPATCHER`
- `SAFETY_OFFICER`
- `FINANCIAL_ANALYST`

## Health Endpoints

### GET `/api/health`

Verifies that the API service is running and returns environment diagnostics.

Successful response:

```json
{
  "success": true,
  "message": "API is running successfully",
  "data": {
    "status": "Healthy",
    "environment": "development",
    "uptime": 12.34,
    "timestamp": "2026-07-12T06:30:00.000Z"
  },
  "meta": {}
}
```

### GET `/api/health/database`

Performs a lightweight live Prisma-backed database verification.

Successful response:

```json
{
  "success": true,
  "message": "Database is connected and healthy",
  "data": {
    "status": "Connected",
    "checksCount": 14,
    "timestamp": "2026-07-12T06:30:01.000Z"
  },
  "meta": {}
}
```

Failure example:

```json
{
  "success": false,
  "message": "Database connection verification failed",
  "errors": [
    {
      "message": "Database service connection verification failed."
    }
  ]
}
```

### GET `/api/health/database/records`

Development-only endpoint that returns a simple operational table-count snapshot.
Returns `403` in production mode.

Successful response:

```json
{
  "success": true,
  "message": "Database system checks retrieved",
  "data": {
    "records": [
      { "name": "users", "status": 4 },
      { "name": "vehicles", "status": 5 },
      { "name": "drivers", "status": 5 },
      { "name": "trips", "status": 3 }
    ]
  },
  "meta": {}
}
```

## Currently Mounted Protected Route Groups

The backend currently mounts these protected resource groups:

- `/api/dashboard`
- `/api/vehicles`
- `/api/drivers`
- `/api/trips`
- `/api/maintenance`
- `/api/fuel-logs`
- `/api/expenses`
- `/api/reports`

These route groups rely on Bearer-token authentication and role-based
authorization enforced by backend middleware.

## Dashboard Routes

- `GET /api/dashboard/summary`
  Optional query params: `type`, `status`, `region`
  Returns top-level dashboard metrics inside `data`

- `GET /api/dashboard/alerts`
  Optional query params: `type`, `status`, `region`
  Returns:
  - `data.expiredLicences`
  - `data.expiringLicences`
  - `data.activeMaintenance`

- `GET /api/dashboard/recent-activity`
  Returns:
  - `data.records`

## Vehicle Routes

- `GET /api/vehicles`
  Optional query params: `search`, `status`, `type`, `region`
  Returns:
  - `data.vehicles`

- `GET /api/vehicles/dispatch-eligible`
  Returns:
  - `data.vehicles`

- `GET /api/vehicles/:id`
  Returns:
  - `data.vehicle`

- `POST /api/vehicles`
- `PATCH /api/vehicles/:id`
- `DELETE /api/vehicles/:id`

- `GET /api/vehicles/:id/cost-summary`
  Returns:
  - `data.totalFuelCost`
  - `data.totalMaintenanceCost`
  - `data.totalOtherExpenses`
  - `data.totalOperationalCost`
  - `data.totalCompletedTripRevenue`
  - `data.roi`

## Driver Routes

- `GET /api/drivers`
  Optional query params: `search`, `status`, `region`, `licenseCategory`
  Returns:
  - `data.drivers`

- `GET /api/drivers/dispatch-eligible`
  Returns:
  - `data.drivers`

- `GET /api/drivers/:id`
  Returns:
  - `data.driver`

- `POST /api/drivers`
- `PATCH /api/drivers/:id`
- `DELETE /api/drivers/:id`

## Trip Routes

- `GET /api/trips`
  Optional query params: `search`, `status`
  Returns:
  - `data.trips`

- `GET /api/trips/:id`
  Returns:
  - `data.trip`

- `POST /api/trips`
- `POST /api/trips/:id/readiness`
  Returns:
  - `data.ready`
  - `data.checks`
  - `data.blockingReasons`

- `POST /api/trips/:id/dispatch`
- `POST /api/trips/:id/complete`
- `POST /api/trips/:id/cancel`

## Maintenance Routes

- `GET /api/maintenance`
  Optional query params: `status`, `vehicleId`, `search`, `startDateFrom`, `startDateTo`
  Returns:
  - `data.records`

- `GET /api/maintenance/:id`
  Returns:
  - `data.record`

- `POST /api/maintenance`
- `POST /api/maintenance/:id/complete`
- `POST /api/maintenance/:id/cancel`

## Finance Routes

- `GET /api/fuel-logs`
  Optional query params: `vehicleId`, `tripId`, `dateFrom`, `dateTo`
  Returns:
  - `data.records`

- `POST /api/fuel-logs`
  Request fields:
  - `vehicleId`
  - `tripId` optional
  - `liters`
  - `cost`
  - `odometerReading` optional
  - `date`

- `GET /api/expenses`
  Optional query params: `vehicleId`, `tripId`, `type`, `dateFrom`, `dateTo`
  Returns:
  - `data.records`

- `POST /api/expenses`
  Request fields:
  - `vehicleId`
  - `tripId` optional
  - `type`
  - `amount`
  - `description` optional
  - `date`

## Report Routes

- `GET /api/reports/fleet`
  Returns:
  - `data.totalNonRetiredVehicles`
  - `data.availableVehicles`
  - `data.onTripVehicles`
  - `data.inShopVehicles`
  - `data.fleetUtilization`
  - `data.totalDistance`
  - `data.totalFuelConsumed`
  - `data.fuelEfficiency`
  - `data.fuelCost`
  - `data.maintenanceCost`
  - `data.otherExpenseCost`
  - `data.totalOperationalCost`
  - `data.totalCompletedTripRevenue`
  - `data.roi`

- `GET /api/reports/vehicles/:id`
  Returns:
  - `data.vehicle`
  - `data.totalDistance`
  - `data.totalFuelConsumed`
  - `data.fuelEfficiency`
  - `data.fuelCost`
  - `data.maintenanceCost`
  - `data.otherExpenseCost`
  - `data.totalOperationalCost`
  - `data.totalCompletedTripRevenue`
  - `data.roi`
  - `data.recentTrips`
  - `data.recentMaintenance`
