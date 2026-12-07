# DriveFlow — Full-Stack Car Rental Management Platform

DriveFlow is a full-stack car rental platform that connects customers with vehicle rental services through a modern web application. It provides vehicle discovery, secure authentication, booking management, administrative controls, real-time notifications, and customer reviews.

Built with React, TypeScript, Node.js, Express, PostgreSQL, Prisma ORM, Redis, and Socket.IO, DriveFlow demonstrates a scalable full-stack architecture with containerization and CI/CD integration.

**Live Demo:** https://driveflow-client.onrender.com  
**Backend API:** https://driveflow-api-hsau.onrender.com  
**GitHub Repository:** https://github.com/kowshikponnapalli24/DriveFlow

---

## Table of Contents

- [Project Overview](#project-overview)
- [Key Features](#key-features)
- [Technology Stack](#technology-stack)
- [System Architecture](#system-architecture)
- [Project Structure](#project-structure)
- [Application Roles](#application-roles)
- [Core Modules](#core-modules)
- [Database Design](#database-design)
- [API Overview](#api-overview)
- [Real-Time Communication](#real-time-communication)
- [Caching and Rate Limiting](#caching-and-rate-limiting)
- [Getting Started](#getting-started)
- [Environment Variables](#environment-variables)
- [Database Setup](#database-setup)
- [Running with Docker](#running-with-docker)
- [Production Deployment](#production-deployment)
- [CI/CD](#cicd)
- [Security](#security)
- [Future Improvements](#future-improvements)
- [Author](#author)

---

## Project Overview

Traditional car rental processes often involve manual availability checks, booking coordination, and limited visibility into reservation status.

DriveFlow addresses these challenges by providing a centralized platform where customers can browse available vehicles, submit rental requests, track bookings, and receive real-time updates.

Administrators can manage vehicle inventory, monitor bookings, update reservation statuses, and oversee platform activity through an administrative dashboard.

The application follows a client-server architecture with a RESTful backend API, relational database, Redis-based caching, and WebSocket communication.

## Key Features

### Customer Features

- User registration and login.
- Secure authentication using JWT.
- Browse available rental vehicles.
- View vehicle information, pricing, and availability.
- Submit vehicle booking requests.
- Track booking status.
- Receive real-time booking notifications.
- Submit reviews and ratings.
- Manage customer profile information.

### Admin Features

- Dedicated administrator dashboard.
- Manage vehicle inventory.
- Add and update vehicle information.
- Monitor customer bookings.
- Approve, reject, and update booking requests.
- Track booking activity.
- Manage vehicle availability.
- Receive real-time administrative notifications.
- Monitor platform operations.

### Platform Features

- Role-based access control.
- RESTful API architecture.
- Real-time communication using Socket.IO.
- Redis caching for vehicle data.
- Authentication rate limiting.
- PostgreSQL relational database.
- Prisma ORM for database operations.
- Docker-based containerization.
- GitHub Actions CI workflow.
- Production deployment using Render.

---

## Technology Stack

| Layer | Technologies |
|---|---|
| Frontend | React, TypeScript, Vite |
| Styling | Tailwind CSS |
| Backend | Node.js, Express.js, TypeScript |
| Database | PostgreSQL |
| ORM | Prisma ORM |
| Authentication | JWT, bcryptjs |
| Real-Time | Socket.IO |
| Caching | Redis / Valkey |
| API Security | Helmet, CORS, express-rate-limit |
| Logging | Morgan |
| Containerization | Docker, Docker Compose |
| CI/CD | GitHub Actions |
| Deployment | Render |
| Version Control | Git, GitHub |

---

## System Architecture

DriveFlow follows a modular client-server architecture.

```text
                  CUSTOMER / ADMIN
                         |
                         v
                  React Frontend
                   (TypeScript)
                         |
                         v
                  Express REST API
                         |
          +--------------+--------------+
          |              |              |
          v              v              v
     Authentication   Business       Socket.IO
       & RBAC          Services       Real-Time
          |              |              |
          +--------------+--------------+
                         |
              +----------+----------+
              |                     |
              v                     v
         PostgreSQL               Redis
         (Prisma ORM)             (Cache)
```

### Architecture Components

**Frontend:** Provides the customer and administrator interfaces using React and TypeScript.

**Backend:** Handles authentication, authorization, vehicle management, booking operations, reviews, and notifications.

**PostgreSQL:** Stores persistent application data, including users, vehicles, bookings, reviews, and notifications.

**Prisma ORM:** Provides type-safe database access and schema migrations.

**Redis:** Supports caching and rate-limiting functionality.

**Socket.IO:** Enables real-time communication between the backend and connected users.

---

## Project Structure

```text
DriveFlow/
│
├── client/
│   ├── public/
│   ├── src/
│   │   ├── components/
│   │   ├── pages/
│   │   ├── context/
│   │   ├── hooks/
│   │   ├── services/
│   │   ├── types/
│   │   ├── App.tsx
│   │   └── main.tsx
│   ├── Dockerfile
│   ├── nginx.conf
│   ├── package.json
│   └── vite.config.ts
│
├── server/
│   ├── prisma/
│   │   ├── migrations/
│   │   ├── schema.prisma
│   │   └── seed.ts
│   ├── src/
│   │   ├── config/
│   │   ├── controllers/
│   │   ├── middleware/
│   │   ├── routes/
│   │   ├── services/
│   │   ├── utils/
│   │   ├── app.ts
│   │   └── server.ts
│   ├── Dockerfile
│   ├── package.json
│   └── tsconfig.json
│
├── .github/
│   └── workflows/
│       └── ci.yml
│
├── docker-compose.yml
├── .gitignore
└── README.md
```

*The structure above represents the main application organization; individual files may vary as the project evolves.*

---

## Application Roles

DriveFlow supports two primary user roles.

### Customer

Customers can:

- Register and authenticate.
- Browse available vehicles.
- Create rental bookings.
- View their booking history.
- Track booking updates.
- Receive notifications.
- Submit reviews.

### Administrator

Administrators can:

- Access administrative functionality.
- Manage vehicle inventory.
- Review customer bookings.
- Update booking statuses.
- Monitor platform activity.
- Receive administrative notifications.

Role-based authorization ensures that protected administrative operations are not accessible to ordinary customers.

---

## Core Modules

### 1. Authentication and Authorization

- User registration and login.
- Password hashing using bcryptjs.
- JWT-based authentication.
- Protected API routes.
- Role-based access control.
- Authentication rate limiting.

### 2. Vehicle Management

- Vehicle inventory management.
- Vehicle details and specifications.
- Rental price configuration.
- Vehicle location information.
- Fuel type and transmission details.
- Availability status management.
- Redis caching for vehicle listing operations.

### 3. Booking Management

- Customer booking requests.
- Booking status tracking.
- Administrative booking management.
- Booking approval and rejection.
- Booking lifecycle management.
- Vehicle availability coordination.

### 4. Notifications

- Persistent notification records.
- Real-time notification delivery.
- User-specific notification channels.
- Administrator notification channels.
- Booking-related notification events.

### 5. Reviews and Ratings

- Customer vehicle reviews.
- Rating submission.
- Review persistence.
- Review-related notification events.

### 6. Admin Dashboard

Provides administrators with a centralized interface for managing vehicles, bookings, and platform activity.

---

## Database Design

DriveFlow uses PostgreSQL with Prisma ORM.

The primary database models include:

| Model | Purpose |
|---|---|
| User | Stores customer and administrator accounts |
| Vehicle | Stores vehicle details and availability |
| Booking | Stores vehicle rental reservations |
| Review | Stores customer feedback and ratings |
| Notification | Stores application notifications |

### Important Enums

**UserRole**
- ADMIN
- CUSTOMER

**VehicleStatus**
- AVAILABLE
- BOOKED
- IN_TRIP
- MAINTENANCE

**BookingStatus**
- PENDING
- CONFIRMED
- ACTIVE
- COMPLETED
- CANCELLED
- REJECTED

**FuelType**
- PETROL
- DIESEL
- ELECTRIC
- HYBRID
- CNG

**Transmission**
- MANUAL
- AUTOMATIC

Database migrations are managed through Prisma.

---

## API Overview

The backend exposes RESTful endpoints under:

```text
/api/v1
```

Production API base URL:

```text
https://driveflow-api-hsau.onrender.com/api/v1
```

### Main API Modules

| Module | Responsibility |
|---|---|
| Authentication | Registration and login |
| Users | User-related operations |
| Vehicles | Vehicle listing and management |
| Bookings | Rental reservation operations |
| Reviews | Customer feedback |
| Notifications | Notification management |
| Health | Backend health monitoring |

### Health Check

**Endpoint:**

```http
GET /api/v1/health
```

**Production URL:**

https://driveflow-api-hsau.onrender.com/api/v1/health

A successful response confirms that the backend API is running.

---

## Real-Time Communication

DriveFlow uses Socket.IO for real-time communication.

The backend initializes a Socket.IO server alongside the Express HTTP server.

### Authentication

Socket connections are authenticated using JWT tokens.

### Room-Based Communication

The application uses separate rooms:

```text
user:<userId>
admins
```

This allows the backend to send notifications to individual users or administrators.

### Benefits

- Immediate booking updates.
- Real-time notification delivery.
- Reduced need for manual page refreshes.
- Efficient communication between the server and connected clients.

---

## Caching and Rate Limiting

Redis is integrated to improve application performance and support distributed application services.

### Redis Caching

Vehicle listing operations use Redis caching to reduce repeated database queries and improve response efficiency.

### Rate Limiting

Authentication endpoints use rate limiting to help protect against excessive login and registration requests.

Redis is also configured as the backing service for application caching and rate-limiting functionality where available.

---

## Getting Started

Follow these instructions to run DriveFlow locally.

### Prerequisites

Install the following:

- Node.js 22 or compatible version.
- npm.
- Git.
- Docker Desktop.
- PostgreSQL, if running without Docker.
- Redis, if running without Docker.

### 1. Clone the Repository

```bash
git clone https://github.com/kowshikponnapalli24/DriveFlow.git
```

Navigate into the project:

```bash
cd DriveFlow
```

### 2. Install Backend Dependencies

```bash
cd server
npm install
```

### 3. Install Frontend Dependencies

Open another terminal:

```bash
cd client
npm install
```

### 4. Configure Environment Variables

Create the backend environment file:

```text
server/.env
```

Add the required backend configuration.

Create the frontend environment file:

```text
client/.env
```

Configure the frontend API and Socket.IO URLs.

Refer to the environment variable section below.

### 5. Generate Prisma Client

From the server directory:

```bash
npx prisma generate
```

### 6. Apply Database Migrations

For an existing migration history:

```bash
npx prisma migrate deploy
```

For local development when creating new migrations:

```bash
npx prisma migrate dev
```

### 7. Seed Initial Data

Configure the admin environment variables before running:

```bash
npm run db:seed
```

The seed script creates or updates the configured administrator account and inserts the sample vehicles.

### 8. Start the Backend

```bash
npm run dev
```

The backend runs on:

```text
http://localhost:5000
```

### 9. Start the Frontend

From the client directory:

```bash
npm run dev
```

The frontend runs on:

```text
http://localhost:5173
```

Open the frontend in your browser.

---

## Environment Variables

### Backend — `server/.env`

Example configuration:

```env
PORT=5000

DATABASE_URL="postgresql://USER:PASSWORD@localhost:5432/driveflow"

JWT_SECRET="replace-with-a-strong-random-secret"
JWT_EXPIRES_IN="1d"

CLIENT_URL="http://localhost:5173"

REDIS_URL="redis://localhost:6379"

ADMIN_NAME="DriveFlow Admin"
ADMIN_EMAIL="admin@example.com"
ADMIN_PASSWORD="replace-with-a-strong-password"
```

### Frontend — `client/.env`

```env
VITE_API_URL=http://localhost:5000/api/v1

VITE_SOCKET_URL=http://localhost:5000
```

### Environment Variable Reference

| Variable | Description |
|---|---|
| PORT | Backend server port |
| DATABASE_URL | PostgreSQL connection string |
| JWT_SECRET | Secret used for JWT signing |
| JWT_EXPIRES_IN | JWT expiration duration |
| CLIENT_URL | Allowed frontend origin or comma-separated origins |
| REDIS_URL | Redis connection URL |
| ADMIN_NAME | Initial administrator name |
| ADMIN_EMAIL | Initial administrator email |
| ADMIN_PASSWORD | Initial administrator password |
| VITE_API_URL | Frontend backend API URL |
| VITE_SOCKET_URL | Frontend Socket.IO server URL |

**Security:** Never commit `.env` files, production credentials, database URLs, or JWT secrets to GitHub. Use environment variables provided by your deployment platform.

---

## Database Setup

DriveFlow uses Prisma ORM with PostgreSQL.

Useful database commands from the server directory:

| Command | Description |
|---|---|
| `npx prisma generate` | Generate Prisma Client |
| `npx prisma migrate dev` | Apply development migrations |
| `npx prisma migrate deploy` | Apply committed migrations |
| `npx prisma db pull` | Introspect an existing database |
| `npm run db:seed` | Run the seed script |
| `npm run db:studio` | Open Prisma Studio |

### Seed Data

The initial seed script creates an administrator account and sample vehicle records:

| Vehicle | Year | Fuel | Transmission | Daily Rental |
|---|---:|---|---|---:|
| Hyundai Creta | 2025 | Petrol | Automatic | ₹2,500 |
| Tata Nexon | 2025 | Electric | Automatic | ₹2,200 |
| Maruti Suzuki Swift | 2024 | Petrol | Manual | ₹1,500 |

The seed script uses database upserts to avoid duplicating records with matching unique identifiers.

---

## Running with Docker

DriveFlow supports containerized development using Docker Compose.

### Prerequisites

- Docker Desktop installed and running.
- Docker Compose available.

### Start the Application

From the project root:

```bash
docker compose up --build
```

### Run in the Background

```bash
docker compose up -d --build
```

### View Running Containers

```bash
docker compose ps
```

### View Logs

```bash
docker compose logs -f
```

### Stop the Application

```bash
docker compose down
```

Docker Compose orchestrates the frontend, backend, PostgreSQL, and Redis services.

**Note:** Avoid `docker compose down -v` unless you intentionally want to delete the local database volume and its stored data.

---

## Production Deployment

DriveFlow is deployed using Render.

### Frontend

**Platform:** Render Static Site

**Live URL:**

https://driveflow-client.onrender.com

Build configuration:

```text
Root Directory: client
Build Command: npm ci && npm run build
Publish Directory: dist
```

Frontend environment variables:

```env
VITE_API_URL=https://driveflow-api-hsau.onrender.com/api/v1

VITE_SOCKET_URL=https://driveflow-api-hsau.onrender.com
```

### Backend

**Platform:** Render Web Service

**Live URL:**

https://driveflow-api-hsau.onrender.com

Build configuration:

```text
Root Directory: server

Build Command:
npm ci && npx prisma generate && npm run build

Start Command:
npx prisma migrate deploy && npm start
```

Backend environment variables must be configured securely through the Render dashboard.

### Production Database

PostgreSQL is hosted on Render.

Production migrations are applied using:

```bash
npx prisma migrate deploy
```

Initial administrator and sample vehicle data can be created using:

```bash
npm run db:seed
```

The seed command should only be run after configuring the production database connection and administrator environment variables.

### Production Redis

Redis-compatible caching infrastructure is hosted through Render Key Value (Valkey).

The backend connects using the configured `REDIS_URL`.

---

## CI/CD

DriveFlow integrates GitHub Actions for continuous integration.

The workflow is located at:

```text
.github/workflows/ci.yml
```

The CI pipeline helps validate application changes before they are merged or deployed.

The repository includes automated build checks for the frontend and backend.

### Benefits

- Automated build validation.
- Early detection of TypeScript errors.
- More reliable code changes.
- Improved development workflow.

---

## Security

Security measures implemented in DriveFlow include:

- JWT-based authentication.
- Password hashing with bcryptjs.
- Role-based authorization.
- Protected backend routes.
- Helmet security headers.
- CORS origin restrictions.
- Authentication rate limiting.
- Environment-based secret management.
- Authenticated Socket.IO connections.
- Server-side booking and vehicle operations.

---

## Future Improvements

Potential improvements for future releases include:

- Online payment gateway integration.
- Advanced vehicle search and filtering.
- Pickup and drop-off scheduling.
- Booking cancellation and refund workflows.
- Email and SMS notifications.
- Vehicle image upload and management.
- Interactive booking calendar.
- Map-based vehicle discovery.
- Automated testing with broader unit and integration coverage.
- Monitoring, analytics, and observability.
- Enhanced deployment automation.

---

## Author

**Kowshik Ponnapalli**

B.Tech Computer Science and Engineering

**GitHub:** https://github.com/kowshikponnapalli24

**LinkedIn:** https://www.linkedin.com/in/kowshik-ponnapalli/

---

## License

This project is developed for portfolio and educational purposes.

Add a LICENSE file to the repository if you intend to distribute the project under a specific open-source license.

---

**DriveFlow — Simplifying Vehicle Rentals Through Technology.**
