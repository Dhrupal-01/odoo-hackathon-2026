# 🚛 TransitOps – Smart Transport Operations Platform

<p align="center">

![React](https://img.shields.io/badge/React-19-61DAFB?style=for-the-badge&logo=react&logoColor=white)
![Node.js](https://img.shields.io/badge/Node.js-18+-339933?style=for-the-badge&logo=node.js&logoColor=white)
![Express](https://img.shields.io/badge/Express.js-000000?style=for-the-badge&logo=express)
![Prisma](https://img.shields.io/badge/Prisma-ORM-2D3748?style=for-the-badge&logo=prisma)
![MySQL](https://img.shields.io/badge/MySQL-4479A1?style=for-the-badge&logo=mysql&logoColor=white)
![TailwindCSS](https://img.shields.io/badge/TailwindCSS-v4-06B6D4?style=for-the-badge&logo=tailwindcss&logoColor=white)
![License](https://img.shields.io/badge/Hackathon-Odoo%202026-purple?style=for-the-badge)

</p>

<p align="center">
<b>Enterprise Fleet & Transport Management ERP</b><br>
Modern Full-Stack ERP platform for managing vehicles, drivers, dispatch operations, maintenance,
fuel expenses and operational analytics.
</p>

---

# ✨ Overview

TransitOps is an enterprise-grade Transport Operations Platform developed for the **Odoo Hackathon 2026**.

The application replaces traditional spreadsheets and manual transport management processes with a centralized ERP solution that enables organizations to efficiently manage their fleet, drivers, trips, maintenance, operational expenses, and business analytics.

The system is designed with modern enterprise architecture using React, Node.js, Express, Prisma ORM, and MySQL.

---

# 🚀 Key Features

- 🔐 Secure Authentication & Role-Based Access Control
- 📊 Executive Dashboard with Operational KPIs
- 🚚 Vehicle Registry Management
- 👨‍✈️ Driver Management
- 🛣️ Smart Trip Dispatch System
- 🔧 Vehicle Maintenance Workflow
- ⛽ Fuel Log Management
- 💰 Expense Tracking
- 📈 Reports & Operational Analytics
- 🔍 Search, Filters & Pagination
- 📱 Fully Responsive Enterprise UI
- 🌐 REST API Architecture
- 🗄️ MySQL Database using Prisma ORM

---

# 📦 Technology Stack

## Frontend

- React 18
- Vite
- JavaScript (ES Modules)
- Tailwind CSS v4
- React Router DOM
- Axios
- Lucide React
- Vitest
- React Testing Library

## Backend

- Node.js
- Express.js
- Prisma ORM
- Zod
- Helmet
- Morgan
- Express Rate Limit
- CORS
- Vitest
- Supertest

## Database

- MySQL
- Prisma ORM

---

# 📂 Project Structure

```
odoo-hackathon-2026/
│
├── client/
│   ├── src/
│   ├── components/
│   ├── pages/
│   ├── services/
│   ├── hooks/
│   └── assets/
│
├── server/
│   ├── prisma/
│   ├── routes/
│   ├── controllers/
│   ├── middleware/
│   ├── services/
│   ├── validators/
│   └── utils/
│
├── docs/
├── README.md
└── package.json
```

---

# ✅ Feature Matrix

| Module | Status |
|----------|--------|
| Authentication | ✅ |
| Dashboard | ✅ |
| Vehicle Registry | ✅ |
| Driver Management | ✅ |
| Trip Management | ✅ |
| Dispatch Workflow | ✅ |
| Maintenance | ✅ |
| Fuel Management | ✅ |
| Expense Tracking | ✅ |
| Reports & Analytics | ✅ |
| Role Based Access Control | ✅ |
| Backend API | ✅ |
| Database Integration | ✅ |

---

# 🏗️ System Workflow

```
Login
   │
   ▼
Dashboard
   │
   ├────────────┐
   ▼            ▼
Vehicles      Drivers
   │            │
   └──────┬─────┘
          ▼
   Trip Dispatch
          │
          ▼
Maintenance
          │
          ▼
Fuel & Expenses
          │
          ▼
Reports & Analytics
```

---

# 🛠️ Prerequisites

- Node.js v18+
- MySQL
- npm

Database

```
Database Name:
odoo_hackathon_dev
```

User

```
odoo_app
```

---

# ⚙️ Installation

Install dependencies

```bash
npm run install:all
```

---

# 🗄️ Database Setup

```bash
cd server

npx prisma format

npx prisma validate

npx prisma generate

npx prisma db push

node prisma/seed.js

npx prisma studio
```

---

# 👤 Demo Credentials

| Role | Email | Password |
|------|------|----------|
| Fleet Manager | fleet.manager@example.com | Hackathon123! |
| Dispatcher | dispatcher@example.com | Hackathon123! |
| Safety Officer | safety.officer@example.com | Hackathon123! |
| Financial Analyst | financial.analyst@example.com | Hackathon123! |

---

# ▶️ Run Project

```bash
npm run dev
```

Frontend

```
http://localhost:5173
```

Backend

```
http://localhost:5000
```

---

# 🧪 Testing

```bash
npm run test
```

---

# 📦 Production Build

```bash
npm run build
```

---

# 🌐 API Overview

Authentication

```
/api/auth
```

Dashboard

```
/api/dashboard
```

Vehicles

```
/api/vehicles
```

Drivers

```
/api/drivers
```

Trips

```
/api/trips
```

Maintenance

```
/api/maintenance
```

Fuel

```
/api/fuel
```

Expenses

```
/api/expenses
```

Reports

```
/api/reports
```

Health

```
GET /api/health
```

Database

```
GET /api/health/database
```

---

# 🔒 Security

- JWT Authentication
- Role-Based Access Control
- Password Hashing
- Helmet Security
- Express Rate Limiting
- Zod Request Validation
- Environment Variable Protection

---

# 📄 License

This project is developed exclusively for the **Odoo Hackathon 2026** for educational and demonstration purposes.
