# TableTrail Backend

This backend provides the JSON API for TableTrail. It follows an MVC-style structure with controllers, services, repositories, models, and shared framework utilities.

## Structure

```text
backend/
├── app/
│   ├── public/
│   │   └── index.php
│   └── src/
│       ├── Controllers/
│       ├── Framework/
│       ├── Models/
│       ├── Repositories/
│       ├── Services/
│       └── Utils/
├── docker-compose.yml
├── nginx.conf
└── PHP.Dockerfile
```

## Main Features

- resource-oriented routes for users, restaurants, menus, menu items, timeslots, reservations, and articles
- JSON responses for API consumers
- pagination and filtering on selected endpoints
- JWT authentication with PHP session support
- role-based access control for administrator routes
- repository and service layers with interfaces

## Authentication

- `POST /register`
- `POST /login`
- `POST /logout`
- `GET /profile`

Login and registration return a JWT token and also persist authenticated user data in the PHP session. Protected routes can therefore read auth from either the bearer token or the active session.

## Demo Accounts

- Admin: `admin@tabletrail.demo` / `admin123`
- Customer: `jamie@tabletrail.demo` / `welcome123`

## Security Notes

- database access uses prepared statements
- PDO emulated prepares are disabled
- passwords are hashed before storage
- controller validation checks email, password length, URLs, integers, dates, times, and enum values

## Local Run

```bash
cd backend
docker compose up -d
docker compose exec php composer install
```

Database defaults for this project:

- database name: `tabletrail_backend_db`
- mysql host port: `3308`
- php container connection: `mysql:3306`

Services:

- API: `http://localhost:8000`
- phpMyAdmin: `http://localhost:8081`
