# Github

- https://github.com/Raihan-710083/web-dev-2


# TableTrail

TableTrail is my Web Development 2 project. It is a full-stack restaurant reservation and menu management system.

The application allows:

- visitors to browse restaurants and view menus
- customers to register, log in, and manage reservations
- administrators to manage restaurants, menus, menu items, timeslots, and reservations


The project uses:

- a Vue 3 frontend
- a PHP backend
- a MySQL database
- a REST API with JSON responses
- JWT authentication


## Main Features

### Customer Features

- register an account
- log in securely
- browse restaurants
- search and filter restaurants
- view restaurant details, menus, and available timeslots
- create a reservation
- view reservation history
- edit or cancel a reservation

### Administrator Features

- log in as administrator
- create, edit, and delete restaurants
- create and manage timeslots
- create, delete, and manage menus
- create, delete, and manage menus
- create, and manage menu items
- view and manage reservations

## Technical Structure

### Frontend

The frontend is built with Vue 3 and includes:

- single file components
- reusable components
- routing with Vue Router
- state management with Pinia
- API communication with Axios
- responsive styling with Tailwind CSS

### Backend

The backend is built with PHP and includes:

- MVC-style structure
- routing
- namespaces
- Composer autoloading
- REST API endpoints
- JWT authentication and authorization

### Database

The project uses MySQL with tables such as:

- users
- restaurants
- menus
- menu_items
- timeslots
- reservations

## Lecture Alignment

This project was built to match the topics covered in the lectures.

- Vue project setup
- single file components
- displaying data in templates
- applications with multiple components
- props and events
- Storybook for isolated component work
- routing with Vue Router
- PHP and Composer
- namespaces and autoloading
- external dependencies
- working with REST APIs in Vue
- sending and receiving data with Axios
- full CRUD UI in Vue
- developing a REST API in PHP
- GET, POST, PUT, and DELETE endpoints
- JWT generation and validation in PHP
- JWT authentication with Vue
- state management with Pinia
- Promise API with async/await and `Promise.allSettled`
- a simple query-client style caching layer

## Running The Project

### Requirements

- Docker Desktop
- Node.js `^20.19.0` or `>=22.12.0`
- npm

### Backend

```bash
cd backend
docker compose up -d --build
docker compose exec php composer install
```

Backend services:

- API: `http://localhost`
- phpMyAdmin: `http://localhost:8080`
- MySQL port: `3306`
- Database name: `tabletrail_backend_db`

### Frontend

```bash
cd frontend
npm install
npm run dev
```

Frontend URL:

- App: `http://localhost:5173`

## Demo Mode And Backend Mode

The application can run in two different modes:

### Backend mode

`Backend mode` is the main version of the application and the version that should be used for grading.

In this mode:

- the frontend is connected to the PHP backend
- data is loaded through the REST API
- restaurants, menus, timeslots, users, and reservations come from the MySQL database
- login and protected actions use the real backend authentication flow

When the backend is running correctly, the top banner in the application should show `Backend mode`.

### Demo mode

`Demo mode` is a fallback mode. It exists so the frontend can still display restaurant content if the backend is unavailable.

In this mode:

- the frontend uses seeded demo restaurant data
- it is mainly useful for development and backup display purposes
- it is not the preferred mode for final grading

Important:

- core actions such as login, registration, reservation changes, and admin management are intended to be demonstrated in `Backend mode`
- for submission and testing, `Backend mode` is the version that matters most

### Storybook

Storybook is included because it was discussed in the lectures and is used here for isolated component development.

Run Storybook with:

```bash
cd frontend
npm run storybook
```

## Demo Accounts

- Admin: `admin@tabletrail.demo` / `admin123`
- Customer: `jamie@tabletrail.demo` / `welcome123`

## Database Files

The schema files are located here:

- `backend/schema.sql`
- `backend/app/schema.sql`

## How To Check The API

After starting the backend, the API can be checked in the browser, Postman, or the terminal.

### Public endpoints

These should return JSON without logging in:

- `GET http://localhost/restaurants`
- `GET http://localhost/timeslots`
- `GET http://localhost/menus`

### Protected endpoints

These require authentication:

- `GET http://localhost/profile`
- `GET http://localhost/reservations`
- `GET http://localhost/users?page=1&per_page=10`

If no valid login token is provided, protected endpoints should return an authorization error such as `401 Unauthorized`.

### Login test with curl

```bash
curl -X POST http://localhost/login \
  -H "Content-Type: application/json" \
  -d '{"email":"admin@tabletrail.demo","password":"admin123"}'
```

This should return JSON containing a `user` object and a `token`.

### Protected request with JWT

Replace `YOUR_TOKEN` with the token returned by `/login`:

```bash
curl http://localhost/profile \
  -H "Authorization: Bearer YOUR_TOKEN"
```

## Rubric Mapping

### CSS

- Tailwind CSS is used for styling.
- The application has a consistent visual style.
- The layout is responsive for mobile, tablet, laptop, and desktop sizes.

### Frontend Component Architecture

- The frontend is built with multiple Vue components.
- Vue Router is used for navigation.
- Pinia is used for central state management.

### Backend REST API

- The backend provides `GET`, `POST`, `PUT`, and `DELETE` endpoints.
- Endpoints return JSON responses.
- Pagination and filtering are implemented on important list endpoints.

### Authentication

- JWT is generated in the backend after login.
- The JWT is sent with authenticated frontend requests.
- Admin routes are protected with role-based authorization.

### Backend Code Architecture

- The backend follows an MVC-style structure.
- Routing is centralized.
- Composer, namespaces, autoloading, services, repositories, and models are used.


## AI Disclosure

AI tools were used as a limited development assistant during this project. They were mainly used for:

- comparing the codebase against the rubric and lecture topics
- suggesting fixes for specific bugs, configuration problems, and small refactors
- improving documentation and submission wording

AI was not used as a replacement for building the whole project. The application structure, feature scope, and final code decisions were reviewed and adapted before being kept in the repository.

## Additional Documentation

- [Backend README](./backend/README.md)
- [Frontend README](./frontend/README.md)
