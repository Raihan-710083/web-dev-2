# Frontend

A Vue 3 application built with Vite, Tailwind CSS, and Vue Router for the TableTrail restaurant reservation platform.

## Tech Stack

- Vue 3
- Vite
- Tailwind CSS v4
- Vue Router
- Pinia
- Axios
- Storybook

## Project Structure

```text
src/
├── assets/           # Global styles
├── components/
│   ├── atoms/        # Reusable low-level UI elements
│   ├── layout/       # App shell and status components
│   └── pages/        # Main reservation system pages
├── stores/           # Pinia-backed application state and async actions
├── config.js         # Frontend configuration
├── router.js         # Client-side routes
├── utils/            # API helpers
└── main.js           # App entry
```

## Setup

Prerequisites:

- Node.js ^20.19.0 or >=22.12.0
- npm

Install dependencies:

```sh
npm install
```

## Scripts

Development:

```sh
npm run dev
npm run storybook
```

Production:

```sh
npm run build
npm run preview
npm run build-storybook
```

## API Configuration

To override the local backend URL, create a `.env` file in the frontend root:

```env
VITE_API_DOMAIN=http://localhost
```

The default API domain is `http://localhost`.

## API Usage

The frontend uses Axios through `frontend/src/utils/api.js` for backend requests:

```javascript
import { get, post, put, del } from "@/utils/api";

const restaurants = await get("/restaurants?page=1&per_page=12");

await post("/reservations", {
  restaurant_id: 1,
  timeslot_id: 101,
  guests: 2,
  status: "confirmed",
});
```

## Development Guidelines

- Use Vue 3 Composition API with `<script setup>`
- Keep layout, page, and atom components clearly separated
- Use Tailwind CSS utility classes
- Keep API calls centralized in `api.js`
- Keep shared frontend state centralized with Pinia
- Use async/await consistently for asynchronous frontend actions
- Access configuration through `config.js`

## Store Structure

The frontend state is organized with Pinia and split into smaller store modules.

- `src/stores/useRestaurantApp.js`
  - main public Pinia store used by the app
  - combines the smaller store modules into one interface
- `src/stores/restaurantApp/shared.js`
  - shared constants
  - pure helper functions
  - normalizers and date formatting helpers
- `src/stores/restaurantApp/catalog.js`
  - restaurant loading
  - backend hydration
  - search and filter actions
  - cache invalidation helpers
- `src/stores/restaurantApp/user.js`
  - login and registration
  - logout
  - customer reservation creation, editing, and status updates
- `src/stores/restaurantApp/admin.js`
  - main admin store entry point
  - combines the smaller admin modules into one interface
- `src/stores/restaurantApp/admin/restaurants.js`
  - admin restaurant management
  - image upload
- `src/stores/restaurantApp/admin/menus.js`
  - menu and menu item management
- `src/stores/restaurantApp/admin/timeslots.js`
  - timeslot management

This structure keeps the main store smaller and makes the app easier to maintain than keeping all state logic in one large file.

## Storybook

Storybook is included for lecture-aligned component development and demonstrates isolated UI work on reusable atoms such as:

- `Button`
- `Badge`
- `Heading`

## Lecture Fit

The frontend reflects the main lecture topics:

- Vue single-file components and data binding
- component communication and routing with Vue Router
- Storybook for isolated component development
- REST API communication with Axios
- JWT-based authenticated requests
- centralized state management with Pinia
- Promise-based async flows with `async` / `await`
- a simple query-client style caching layer for backend reads

## Recommended IDE Setup

- [Vue (Official)](https://marketplace.visualstudio.com/items?itemName=Vue.volar)

## Additional Resources

- [Vue 3 Documentation](https://vuejs.org/)
- [Vite Documentation](https://vite.dev/)
- [Tailwind CSS Documentation](https://tailwindcss.com/)
