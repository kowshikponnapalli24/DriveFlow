# DriveFlow – Car Rental & Fleet Management Platform

DriveFlow is a full-stack car rental and fleet management application that enables customers to discover vehicles, manage bookings, and track their rental activity. It also provides administrators with tools to manage vehicle inventory, monitor bookings, and oversee platform operations.

Built with React, TypeScript, Node.js, Express, PostgreSQL, and Prisma.

## Features

### Customer
- Register, log in, and manage authenticated sessions.
- Browse available vehicles.
- Search and filter vehicles by relevant attributes.
- View vehicle details, pricing, and customer reviews.
- Create rental bookings with pickup and drop-off details.
- View booking history and cancel eligible bookings.
- Receive real-time booking and notification updates.
- Submit ratings and reviews for completed bookings.

### Administrator
- Access a dedicated admin dashboard.
- View platform statistics and booking activity.
- Add, update, and manage vehicle inventory.
- Manage customer bookings and booking statuses.
- View registered customers.
- Receive notifications about platform activity.

### Platform
- JWT-based authentication and role-based authorization.
- RESTful API architecture.
- PostgreSQL database with Prisma ORM.
- Real-time updates using Socket.IO.
- Input validation and centralized error handling.
- Rate limiting for authentication endpoints.
- Docker-based application setup.
- Separate customer and administrator interfaces.

## Tech Stack

| Layer | Technologies |
|---|---|
| Frontend | React, TypeScript, Vite |
| Styling | Tailwind CSS |
| Backend | Node.js, Express.js, TypeScript |
| Database | PostgreSQL |
| ORM | Prisma |
| Authentication | JWT, bcrypt |
| Real-time | Socket.IO |
| Validation | Zod |
| HTTP Client | Axios |
| Deployment | Docker, Docker Compose |
| Web Server | Nginx |

## Architecture

```text
                 ┌─────────────────────┐
                 │     React Client    │
                 │   TypeScript + Vite │
                 └──────────┬──────────┘
                            │
                     HTTP / Socket.IO
                            │
                 ┌──────────▼──────────┐
                 │   Express Backend   │
                 │   REST API + Auth   │
                 └──────────┬──────────┘
                            │
                      Prisma ORM
                            │
                 ┌──────────▼──────────┐
                 │    PostgreSQL       │
                 │      Database       │
                 └─────────────────────┘
```

## Project Structure

```text
DriveFlow/
├── client/
│   ├── src/
│   │   ├── components/
│   │   ├── context/
│   │   ├── layouts/
│   │   ├── pages/
│   │   ├── services/
│   │   └── ...
│   ├── Dockerfile
│   └── nginx.conf
│
├── server/
│   ├── prisma/
│   │   ├── migrations/
│   │   └── schema.prisma
│   ├── src/
│   │   ├── config/
│   │   ├── controllers/
│   │   ├── middleware/
│   │   ├── routes/
│   │   ├── services/
│   │   └── ...
│   └── Dockerfile
│
├── docker-compose.yml
├── .env.example
└── .gitignore
```

## Getting Started

### Prerequisites

- Docker Desktop
- Git

### 1. Clone the repository

```bash
git clone https://github.com/kowshikponnapalli24/DriveFlow.git
cd DriveFlow
```

### 2. Configure environment variables

Create a root `.env` file using `.env.example` as a reference.

Configure the following variables:

```env
DB_PASSWORD=your_secure_database_password
JWT_SECRET=your_long_random_secret
CLIENT_URL=http://localhost:8080
```

Use your own secure values. Do not commit `.env` files or secrets to GitHub.

### 3. Start the application

```bash
docker compose up --build
```

Docker Compose starts the PostgreSQL database, backend API, and frontend web server. Database migrations are applied when the backend starts.

### 4. Access the application

| Service | URL |
|---|---|
| Frontend | http://localhost:8080 |
| Backend API | http://localhost:8080/api/v1 |
| Health Check | http://localhost:8080/api/v1/health |

To stop the application:

```bash
docker compose down
```

To stop the application and remove its database volume:

```bash
docker compose down -v
```

**Warning:** The `-v` option permanently deletes the Docker database volume and its stored data.

## Authentication & Authorization

DriveFlow uses JSON Web Tokens (JWT) for authenticated requests.

- Passwords are hashed using bcrypt.
- Customers and administrators have separate authorization roles.
- Protected API endpoints require a valid bearer token.
- Role-based middleware restricts administrator functionality.

## Core API Modules

All API endpoints are grouped under `/api/v1`.

| Module | Responsibility |
|---|---|
| Authentication | Registration, login, current user |
| Vehicles | Vehicle listing, search, filtering, inventory management |
| Bookings | Booking creation, retrieval, cancellation, status management |
| Administration | Dashboard statistics and customer management |
| Notifications | Notification listing and read status |
| Reviews | Vehicle ratings and customer feedback |

## Real-Time Functionality

Socket.IO enables authenticated real-time communication.

Examples include:
- Booking creation updates.
- Booking status changes.
- Vehicle inventory updates.
- New notification events.

## Future Improvements

- Online payment integration.
- Map-based vehicle location tracking.
- Automated end-to-end testing.
- Cloud deployment and production monitoring.
- Advanced fleet analytics.

## Author

**Kowshik Ponnapalli**

- GitHub: https://github.com/kowshikponnapalli24
- LinkedIn: https://www.linkedin.com/in/kowshik-ponnapalli/

---

If you find this project useful, consider giving the repository a star.