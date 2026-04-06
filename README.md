# TableTrail

TableTrail is a full-stack restaurant reservation and menu management application built with a PHP API backend and a Vue 3 frontend. Guests can browse restaurants, inspect menus, and create reservations, while administrators can manage restaurants, timeslots, menus, and bookings from a protected dashboard.

## Submission Overview

This README contains the main information needed to review and run the project:

- how to start the dockerized backend
- how to start the frontend
- the frontend and backend folder locations
- the demo login credentials for admin and customer accounts
- the SQL database creation script location
- the local URLs and ports used by the application

Project folders:

- Frontend: `frontend/`
- Backend: `backend/`

## Proposal

### Authentic use case

Independent restaurants often need a lightweight platform for reservations and menu publishing without relying on a large marketplace. TableTrail focuses on that use case by combining public restaurant browsing with authenticated customer and administrator flows.

### Scope beyond lecture material

This project extends the lecture examples with:

- a multi-entity REST API
- a service and repository layer with interfaces
- JWT authentication combined with PHP sessions
- role-based authorization for administrator actions
- a responsive Vue 3 frontend using reusable components

## Quick Start

### Prerequisites

- Docker Desktop with Docker Compose
- Node.js `^20.19.0` or `>=22.12.0`
- npm

### Docker Requirement

The backend application is dockerized and should be started with Docker Compose. The backend is not intended to be graded through a local-only PHP/XAMPP setup.

### Backend

```bash
cd backend
docker compose up -d --build
docker compose exec php composer install
```

Backend services:

- API: `http://localhost:8000`
- phpMyAdmin: `http://localhost:8081`
- MySQL host port: `3308`
- Database name: `tabletrail_backend_db`

### Frontend

```bash
cd frontend
npm install
npm run dev
```

Frontend URL:

- App: `http://localhost:5173`

## Demo Accounts

- Admin: `admin@tabletrail.demo` / `admin123`
- Customer: `jamie@tabletrail.demo` / `welcome123`

## Database Script

The SQL database creation script is included here:

- `backend/schema.sql`

The backend also contains a matching application schema copy at:

- `backend/app/schema.sql`

## Rubric Mapping

### CSS

- Tailwind CSS is used as the CSS framework in `frontend/package.json` and `frontend/src/assets/main.css`.
- Responsive layouts are implemented with breakpoint-based utility classes throughout the page components such as `frontend/src/App.vue`, `frontend/src/components/pages/HomePage.vue`, and `frontend/src/components/pages/RestaurantPage.vue`.
- Transitions are used for interactive state changes in `frontend/src/App.vue` and across page-level buttons and cards.
- The frontend keeps a consistent visual language with shared layout components such as `frontend/src/components/layout/AppHeader.vue` and `frontend/src/components/layout/StatusBanner.vue`.

### Sessions

- The application now uses PHP sessions to store login information in addition to JWTs.
- Sessions are started in `backend/app/public/index.php`.
- Authenticated user data is stored and read through `$_SESSION` in `backend/app/src/Framework/Controller.php`.
- The login, register, profile, and logout flows use session-backed authentication in `backend/app/src/Controllers/UserController.php`.
- Cross-origin frontend API requests include credentials in `frontend/src/utils/api.js`, allowing the browser to send the session cookie to the backend.

### Security

- SQL injection is mitigated with prepared statements and bound parameters in repository classes such as `backend/app/src/Repositories/RestaurantRepository.php`, `backend/app/src/Repositories/ReservationRepository.php`, and `backend/app/src/Repositories/UserRepository.php`.
- PDO emulated prepares are disabled in `backend/app/src/Utils/Database.php`.
- Passwords are hashed with `password_hash` and checked with `password_verify` in `backend/app/src/Services/UserService.php` and `backend/app/src/Controllers/UserController.php`.
- Protected routes use authentication and authorization checks in `backend/app/src/Framework/Controller.php`, `backend/app/src/Controllers/RestaurantController.php`, and `backend/app/src/Controllers/ReservationController.php`.
- Server-side validation checks required fields, types, URL format, date format, time format, enum values, integer ranges, email format, and password length in `backend/app/src/Framework/Controller.php` and the CRUD controllers.
- Browser output is protected against XSS by relying on Vue's escaped template interpolation and by avoiding unsafe rendering helpers such as `v-html` in the frontend component files.

### MVC

- Routing is defined centrally in `backend/app/public/index.php`.
- Controllers handle request parsing and HTTP responses in `backend/app/src/Controllers`.
- Models represent application entities in `backend/app/src/Models`.
- Business logic is separated into service classes in `backend/app/src/Services`.
- Data access is encapsulated in repository classes in `backend/app/src/Repositories`.
- Interfaces are used between layers, for example `backend/app/src/Services/IRestaurantService.php` and `backend/app/src/Repositories/IRestaurantRepository.php`.
- CRUD operations are available for restaurants, menus, menu items, timeslots, reservations, and articles.

### API

- The backend exposes JSON API endpoints using `GET`, `POST`, `PUT`, and `DELETE` routes in `backend/app/public/index.php`.
- Shared JSON response helpers are implemented in `backend/app/src/Framework/Controller.php`.
- Pagination and filtering are implemented for list endpoints such as restaurants, reservations, and timeslots.

### JavaScript

- The frontend uses JavaScript through Vue 3 to update the page without full refreshes.
- API communication is centralized in `frontend/src/utils/api.js`.
- Application state and async actions are managed in `frontend/src/composables/useRestaurantApp.js`.
- Login, registration, reservation creation, filtering, and administrator actions all update the interface dynamically after JSON API responses.

### Legal / Accessibility

- The document language is set in `frontend/index.html`.
- Form fields in the authentication, search/filter, and reservation flows include labels, autocomplete hints, and required or constrained input states in `frontend/src/components/pages/AuthPage.vue`, `frontend/src/components/pages/HomePage.vue`, and `frontend/src/components/pages/RestaurantPage.vue`.
- Images include alternative text in components such as `frontend/src/components/pages/HomePage.vue`, `frontend/src/components/pages/RestaurantPage.vue`, and `frontend/src/components/organisms/RestaurantCard/RestaurantCard.vue`.
- Interactive controls already include ARIA labels where needed, for example the social links in `frontend/src/components/organisms/Footer/Footer.vue`.
- The application only stores the minimum login data required for authentication, public registration always creates a normal customer account in `backend/app/src/Controllers/UserController.php`, an essential session cookie is used for signed-in users, no analytics or tracking cookies are included, and logout clears the authenticated session in `backend/app/src/Controllers/UserController.php` and `frontend/src/composables/useRestaurantApp.js`.

## Suggested Verification

Before submission, verify:

- customer login and registration
- session-backed authentication by logging in, refreshing, and opening `/profile`
- admin-only access to restaurant, menu, menu item, and timeslot management
- reservation creation and status updates
- restaurant filtering and pagination
- responsive layouts at mobile, tablet, laptop, and desktop sizes

## AI Disclosure

AI tools were used as a development assistant for:

- reviewing the rubric against the codebase
- identifying missing session, validation, and documentation requirements
- helping refactor small parts of the backend and frontend

All generated suggestions were reviewed, integrated, and understood before being kept in the project.

## Additional Docs

- [Backend README](./backend/README.md)
- [Frontend README](./frontend/README.md)
