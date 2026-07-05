# Employee Tracker

A full-stack-feeling, frontend-only Employee Time Tracking & Order Management app.
No backend, no database, no external APIs — everything is stored in the browser's
`localStorage` under the `employeeTracker` namespace. Each device/browser has its
own independent data.

## Tech stack

- React 18 + Vite
- React Router (client-side routing)
- Context API + `useReducer` for state management (data layer + auth layer)
- Tailwind CSS for styling
- `uuid` for ID generation
- Web Crypto API (SHA-256) for password hashing — no plaintext passwords in storage

## Getting started

```bash
npm install
npm run dev
```

Then open the printed local URL (usually `http://localhost:5173`).

To build for production:

```bash
npm run build
npm run preview
```

## How it works

- All app data (managers, employees, attendance, orders) lives in
  `localStorage.employeeTracker` as one JSON object.
- The logged-in session (who's currently logged in) is stored separately in
  `localStorage.employeeTracker_session`.
- Passwords are hashed with SHA-256 before being stored — never in plaintext.
- There is intentionally no backend: clearing your browser's site data / localStorage
  will reset the app to a blank slate.

## Roles

**Manager**
- Register the first time (email + password), log in afterward.
- Add / edit / delete employees, reset their passwords, search & filter.
- View & manually correct attendance for any employee; filter by employee/date range; export CSV.
- View and update the status of employee orders (pending → completed / cancelled).
- Dashboard with quick stats (employee count, present today, orders, pending orders).

**Employee**
- Accounts are created by a manager only — employees cannot self-register.
- Check in / check out once per day; see hours worked.
- View their own attendance history (date range filter).
- Place orders (online or in-store) with line items, quantities and prices.
- View their own orders with filters and pagination.
- View their profile (read-only, manager-controlled fields) and change their own password.

## Notes on the "multi-manager" design

Employees are linked to the manager who created them (`managerId`). If more than
one manager account is registered on the same device, each manager only sees the
employees, attendance, and orders they created — data is fully separated per manager.
