# Backend

This folder contains the PHP backend for my TableTrail project. It is the part of the application that handles the database, authentication, and all API requests from the Vue frontend.

I built it in an MVC-style structure so the code is easier to follow:
- controllers handle the request and response
- services contain the main application logic
- repositories talk to the database
- models represent the data
- shared framework and utility files handle common tasks like validation, authentication, and database setup



## What The Backend Does

- provides REST-style JSON endpoints
- connects the frontend to the MySQL database
- handles login, registration, and profile lookup
- protects admin-only actions
- stores restaurants, menus, menu items, timeslots, users, and reservations

The main resource groups are:
- users
- restaurants
- menus
- menu items
- timeslots
- reservations

## Authentication

Authentication is handled with JWT. After login or registration, the backend returns a token. The frontend sends that token with later protected requests.

Main auth routes:
- `POST /register`
- `POST /login`
- `POST /logout`
- `GET /profile`

For local testing, the backend also keeps the authenticated user in the PHP session, so browser testing works smoothly.

## Demo Accounts

- Admin: `admin@tabletrail.demo` / `admin123`
- Customer: `jamie@tabletrail.demo` / `welcome123`

## Database

The backend uses MySQL and creates the schema automatically when the project starts.

Default connection details:
- database name: `tabletrail_backend_db`
- database user: `developer`
- database password: `secret123`
- php container host: `mysql`
- mysql host port: `3306`

Services:
- API: `http://localhost`
- phpMyAdmin: `http://localhost:8080`

## Running The Backend

```bash
cd backend
docker compose up -d
docker compose exec php composer install
```

## Security And Validation

The backend includes a few basic security steps:
- prepared statements are used for database queries
- PDO emulated prepares are disabled
- passwords are hashed before they are stored
- protected routes check the authenticated user
- admin-only routes use role checks

There is also request validation for common fields such as:
- email
- password
- URLs
- integers
- dates
- times
- enum values like reservation status

## Why I Structured It This Way

I wanted the backend to be easy to understand and match the course topics. Splitting the code into controllers, services, repositories, and models made it easier to build CRUD endpoints and keep the project organized as it grew.
