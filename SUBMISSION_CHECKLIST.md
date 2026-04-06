# Submission Checklist

Use this checklist before submitting the Web Development 2 assignment.

## Documentation

- [ ] Read through `README.md` and make sure the proposal still matches the final app.
- [ ] Confirm the AI disclosure is honest and complete.
- [ ] Make sure the teacher has received the written proposal if this must be submitted separately.

## Frontend

- [ ] Test `/`, `/auth`, `/reservations`, `/admin`, and `/restaurants/1` in the browser.
- [ ] Confirm the app works on mobile, tablet, laptop, and desktop widths.
- [ ] Check that Storybook still runs with `npm run storybook`.
- [ ] Verify admin-only UI is hidden from non-admin users.

## Backend

- [ ] Start Docker and verify the API responds at `http://localhost`.
- [ ] Test login with `admin@tabletrail.demo` / `admin123`.
- [ ] Test login with `jamie@tabletrail.demo` / `welcome123`.
- [ ] Verify CRUD flows for restaurants, timeslots, reservations, menus, and menu items.
- [ ] Confirm pagination and filtering work on list endpoints.

## Demo Readiness

- [ ] Make one customer reservation in the UI.
- [ ] Update one reservation status from the admin dashboard.
- [ ] Add a restaurant and a timeslot from the admin area.
- [ ] Confirm seeded restaurants appear after a fresh database start.

## Understanding

- [ ] Be ready to explain JWT login, token storage, and backend authorization.
- [ ] Be ready to explain the frontend state flow in `useRestaurantApp.js`.
- [ ] Be ready to explain the backend MVC structure: controllers, services, repositories, and models.
