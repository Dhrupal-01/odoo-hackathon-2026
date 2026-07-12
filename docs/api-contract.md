# API Contract Documentation

This contract outlines the standard JSON request and response formatting for all REST API endpoints.

## Response Standard Envelopes

### 1. Success Response Structure
All successful API responses return a status code of `2xx` and adhere to the following structure:
```json
{
  "success": true,
  "message": "Human-readable confirmation message",
  "data": {},
  "meta": {}
}
```

### 2. Error Response Structure
All error responses (4xx/5xx) return a standard payload. Stack traces are omitted in production:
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

---

## Health Check Endpoints

### 1. Base Health Check
* **Endpoint**: `GET /api/health`
* **Description**: Verifies that the API service is running, responsive, and reports environment configuration.
* **Response Status**: `200 OK`
* **Payload Example**:
```json
{
  "success": true,
  "message": "API is running successfully",
  "data": {
    "status": "Healthy",
    "environment": "development",
    "uptime": 12.34,
    "timestamp": "2026-07-11T17:52:00.000Z"
  },
  "meta": {}
}
```

### 2. Database Health Check
* **Endpoint**: `GET /api/health/database`
* **Description**: Triggers a real, lightweight Prisma query (`SystemCheck` table search) to verify database connectivity.
* **Response Status**: `200 OK` (when connected), `503 Service Unavailable` (when connection fails or database is down).
* **Payload Example (Success)**:
```json
{
  "success": true,
  "message": "Database is connected and healthy",
  "data": {
    "status": "Connected",
    "checksCount": 2,
    "timestamp": "2026-07-11T17:52:01.000Z"
  },
  "meta": {}
}
```
* **Payload Example (Error)**:
```json
{
  "success": false,
  "message": "Database connection verification failed",
  "errors": [
    {
      "message": "Database service is offline or misconfigured."
    }
  ]
}
```

### 3. Database Records (Development-Only)
* **Endpoint**: `GET /api/health/database/records`
* **Description**: Retrieves lists of generic verification checks from the `SystemCheck` model. Return HTTP 403 in production mode.
* **Response Status**: `200 OK` (development), `403 Forbidden` (production)
* **Payload Example**:
```json
{
  "success": true,
  "message": "Database system checks retrieved",
  "data": {
    "records": [
      { "id": 1, "name": "api_connection", "status": "Connected" },
      { "id": 2, "name": "database_connection", "status": "Connected" }
    ]
  },
  "meta": {}
}
```
