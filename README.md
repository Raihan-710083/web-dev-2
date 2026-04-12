# GitHub

- https://github.com/Raihan-710083/web-dev-2

# TableTrail

TableTrail is a full-stack Web Development 2 project focused on restaurant discovery, reservation management, and restaurant administration.

It was designed around a realistic use case: customers need an easy way to browse restaurants, inspect menus, and book tables online, while restaurant administrators need a protected interface to manage restaurant content, menus, timeslots, and reservations.

The project uses:

- Vue 3 for the frontend
- PHP for the backend
- MySQL/MariaDB for data storage
- a REST API with JSON responses
- JWT-based authentication and authorization
- Tailwind CSS for styling

## Project Proposal Summary

This project was proposed as a Restaurant Reservation and Menu Management System.

The original proposal included:

- restaurant browsing and restaurant detail pages
- user registration and login
- reservation creation and management
- an administrator panel for managing restaurants, menus, menu items, timeslots, and reservations
- a component-based frontend
- a PHP backend using an MVC-style structure
- REST API communication
- authentication with JWT
- responsive styling with a CSS framework

The final implementation follows that proposal closely, with Tailwind CSS used as the styling framework in the final version.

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
- create, edit, and delete menus
- create and manage menu items
- view and manage reservations
- upload restaurant images
- edit button will take you to the add restaurant section there you can edit the     restaurant info

## Technical Structure

### Frontend

The frontend is built with Vue 3 and includes:

- single file components
- reusable UI components
- routing with Vue Router
- state management with Pinia
- API communication with Axios
- responsive styling with Tailwind CSS
- Storybook for isolated component development

### Backend

The backend is built with PHP and includes:

- MVC-style structure
- FastRoute-based routing
- namespaces
- Composer autoloading
- REST API endpoints
- JWT authentication and authorization
- validation and error responses for API requests

### Database

The project uses MySQL/MariaDB with tables such as:

- users
- restaurants
- menus
- menu_items
- timeslots
- reservations

## Lecture Alignment

This project was built to reflect the main topics covered in Web Development 2.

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

The application can run in two different modes.

### Backend Mode

`Backend mode` is the main version of the application and the version intended for grading.

In this mode:

- the frontend connects to the PHP backend
- data is loaded through the REST API
- restaurants, menus, timeslots, users, and reservations come from the database
- login and protected actions use the real backend authentication flow

When the backend is running correctly, the top banner in the application should show `Backend mode`.

### Demo Mode

`Demo mode` is a fallback mode for development and backup display when the backend is unavailable.

In this mode:

- the frontend uses seeded restaurant data
- it is useful for frontend development and backup demonstrations
- it is not the preferred mode for final grading

Important:

- core actions such as login, registration, reservation changes, and admin management are intended to be demonstrated in `Backend mode`
- for submission and testing, `Backend mode` is the version that matters most

## Storybook

Storybook is included because it was discussed in the lectures and is used for isolated component development.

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

### Public Endpoints

These should return JSON without logging in:

- `GET http://localhost/restaurants`
- `GET http://localhost/timeslots`
- `GET http://localhost/menus`

### Protected Endpoints

These require authentication:

- `GET http://localhost/profile`
- `GET http://localhost/reservations`
- `GET http://localhost/users?page=1&per_page=10`

If no valid login token is provided, protected endpoints should return an authorization error such as `401 Unauthorized`.

### Login Test With curl

```bash
curl -X POST http://localhost/login \
  -H "Content-Type: application/json" \
  -d '{"email":"admin@tabletrail.demo","password":"admin123"}'
```

This should return JSON containing a `user` object and a `token`.

### Protected Request With JWT

Replace `YOUR_TOKEN` with the token returned by `/login`:

```bash
curl http://localhost/profile \
  -H "Authorization: Bearer YOUR_TOKEN"
```

## Rubric-Relevant Notes

The project includes rubric-relevant elements such as:

- a component-based frontend with routing and Pinia state management
- a CSS framework for styling
- a REST-style backend with GET, POST, PUT, and DELETE routes
- filtering and pagination support on GET endpoints
- JWT authentication
- user roles with backend authorization checks
- backend structure using routing, namespaces, Composer autoloading, and MVC-style separation

## AI Disclosure

AI tools were used as a limited development assistant during this project. They were mainly used for:

- comparing the codebase against the rubric and lecture topics
- suggesting fixes for specific bugs, configuration problems, and small refactors
- improving documentation and submission wording

AI was not used as a replacement for building the whole project. The application structure, feature scope, and final code decisions were reviewed and adapted before being kept in the repository.

## Additional Documentation

- [Backend README](./backend/README.md)
- [Frontend README](./frontend/README.md)
