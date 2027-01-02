# CampusPulse

CampusPulse is a web application for managing a university scientific club. It provides a public website where visitors can discover club events and apply for membership, alongside an administrative system for managing the club's activities and members.

## Tech Stack

### Frontend

- React
- TypeScript
- Vite
- Tailwind CSS
- React Router
- TanStack Query
- React Hook Form
- Zod
- Lucide React
- shadcn/ui Select (Radix)

### Backend

- Node.js
- Express
- SQLite
- better-sqlite3
- Express Session
- bcryptjs

## Features

### Public Website

- **Home:** The club's mission, departments, upcoming events, activities and live figures.
- **Events:** Browse and search published club events.
- **Event Details:** View event descriptions, categories, dates, locations, and organizing departments.
- **Membership Applications:** Submit an application to join the club.

### Administration

Staff sign in at `/admin/login` with their member email. The backend enforces every permission below.

| Area                                  | Club Leader       | HR                 | Department Manager               |
| ------------------------------------- | ----------------- | ------------------ | -------------------------------- |
| Dashboard, activity logs, notifications | All             | All                | Own department                   |
| Departments and manager assignment    | Manage            | Manage             | View own                         |
| Members                               | Manage            | Manage (see below) | View own department; activate or deactivate regular members |
| Events                                | All departments   | No access          | Own department                   |
| Membership applications               | No access         | Review             | No access                        |

- Only the Club Leader can change the Club Leader's email, and nobody can deactivate the Club Leader.
- Members with a staff account cannot be deleted.
- HR works for the whole club and never belongs to a department. The API refuses it, and database triggers enforce it.
- A department that still has members, events or applications cannot be deleted.
- Deleting a member, department or event, deactivating a member, cancelling an event and rejecting an application show an **Undo** button for 8 seconds. Accepting an application cannot be undone. Undo offers are held in memory and are lost when the server restarts.
- Deactivating a staff member disables their login and signs them out. Reactivating restores it, except for a manager whose department has been given another manager or who has moved departments; assign them as manager again instead.

## Accounts and Security

### Sessions

- Stored in the SQLite database, so they survive server restarts and browser restarts.
- Expire after **7 days without activity**, and at the latest **30 days after sign-in**.
- Logging out deletes the session. Changing a password signs out every other session.
- The cookie is `httpOnly` and `SameSite=Lax`, and `Secure` when `NODE_ENV=production`.

### Rate limits

| Action                          | Limit                       | Cooldown   |
| ------------------------------- | --------------------------- | ---------- |
| Failed sign-ins, per IP + email | 5 in 15 minutes             | 15 minutes |
| Failed sign-ins, per IP         | 30 in 15 minutes            | 15 minutes |
| Wrong current password          | 5 in 15 minutes, per account | 15 minutes |
| Public applications, per IP     | 20 per hour                 | 1 hour     |

Counters are held in memory and reset when the server restarts.

### Passwords

Passwords are hashed with bcrypt and need at least 8 characters (72 bytes at most). Signed-in staff change their own from the key icon in the sidebar.

There is no password recovery by email. Someone with access to the server can set a new password for a staff member who forgot theirs:

```bash
npm run reset:password -- staff@example.com
```

## Project Structure

```text
campus-pulse/
├── backend/
│   ├── data/
│   │   └── campus-pulse.db
│   └── src/
│       ├── controllers/
│       ├── db/
│       │   ├── database.js
│       │   ├── init.js
│       │   ├── schema.sql
│       │   └── seed-admin.js
│       ├── middleware/
│       ├── routes/
│       ├── services/
│       └── server.js
│
├── frontend/
│   ├── public/
│   └── src/
│       ├── assets/
│       ├── components/
│       ├── hooks/
│       ├── layouts/
│       ├── pages/
│       ├── services/
│       ├── App.tsx
│       ├── index.css
│       └── main.tsx
│
├── package.json
├── package-lock.json
└── README.md
```

## Getting Started

### Prerequisites

Make sure you have the following installed:

- [Node.js](https://nodejs.org/)
- npm

### 1. Clone the repository

```bash
git clone https://github.com/AdnaneTaleb10/campus-pulse.git
cd campus-pulse
```

### 2. Install backend dependencies

From the project root:

```bash
npm install
```

### 3. Install frontend dependencies

```bash
cd frontend
npm install
```

### 4. Configure and create the database

Create a `.env` file in the project root:

| Variable         | Purpose                                                               |
| ---------------- | --------------------------------------------------------------------- |
| `PORT`           | API port. Default `3000` (the frontend dev proxy expects it).         |
| `SESSION_SECRET` | Signs session cookies. Required in production.                        |
| `NODE_ENV`       | Set to `production` to send cookies over HTTPS only.                  |
| `TRUST_PROXY`    | Number of reverse proxies in front of the API (`1` for one). Default `0`. |
| `ADMIN_USERNAME`, `ADMIN_PASSWORD`, `ADMIN_EMAIL`, `ADMIN_NAME` | First Club Leader account, used by the seed script. `ADMIN_NAME` is optional. |
| `SEED_PASSWORD`  | Password of the sample accounts (see below). Development only.        |

To show a contact address in the public footer, create `frontend/.env` with the club's address, then restart `npm run dev` or build again. Without it, no address is shown.

```bash
VITE_CONTACT_EMAIL=
```

Everything starting with `VITE_` is public: never put secrets in that file.

Behind an HTTPS proxy, set `TRUST_PROXY` or the secure cookie is not sent and rate limits apply to the proxy's address.

```bash
npm run db:init
npm run seed:admin
```

#### Sample data (development only)

```bash
npm run db:seed
```

This first backs up the database (see [Backups](#backups)), then adds sample departments, members, staff accounts, events, applications, activity logs and notifications. It never changes or deletes existing records, can be run again without creating duplicates, and refuses to run when `NODE_ENV=production`. Nothing runs it automatically.

| Sample account                         | Role                                     |
| -------------------------------------- | ---------------------------------------- |
| `leader@campuspulse.example`           | Club Leader                              |
| `hr@campuspulse.example`               | HR                                       |
| `manager.ai@campuspulse.example`       | Manager, Artificial Intelligence         |
| `manager.software@campuspulse.example` | Manager, Software Engineering            |
| `manager.security@campuspulse.example` | Manager, Cybersecurity                   |
| `manager.robotics@campuspulse.example` | Manager, Robotics & Embedded Systems     |
| `manager.design@campuspulse.example`   | Manager, Design & Media                  |

They share the password in `SEED_PASSWORD` in `.env`. Without it, the script creates a random one and prints it once.

To start again from an empty database, stop the backend and move the file away (this removes **all** data from the app, not only the samples):

```bash
mv backend/data/campus-pulse.db backend/data/old-campus-pulse.db
npm run db:init
npm run seed:admin   # optional: your own Club Leader
npm run db:seed
```

#### Backups

```bash
npm run db:backup
```

This saves a checked copy as `backend/data/backups/campus-pulse-<date>.db`, and is safe while the backend is running. `npm run db:seed` does it first, and does not seed if the backup fails. Backups contain personal data and password hashes: they are not tracked by Git and only your user can read them. They are never deleted automatically and sit on the same disk, so copy important ones elsewhere.

To restore one, stop the backend, keep the current file, and copy the backup into place:

```bash
mv backend/data/campus-pulse.db backend/data/replaced-campus-pulse.db
cp backend/data/backups/campus-pulse-<date>.db backend/data/campus-pulse.db
```

### 5. Start the backend

Open a terminal at the project root:

```bash
npm run dev
```

The backend will run at:

```text
http://localhost:3000
```

### 6. Start the frontend

Open another terminal:

```bash
cd frontend
npm run dev
```

The frontend will run at:

```text
http://localhost:5173
```

You can now open the application in your browser:

[http://localhost:5173](http://localhost:5173)

## Available Scripts

### Backend

Run these commands from the project root:

| Command              | Description                               |
| -------------------- | ----------------------------------------- |
| `npm run dev`        | Start the backend in development mode.    |
| `npm start`          | Start the backend.                        |
| `npm run db:init`    | Create the database tables and roles.     |
| `npm run db:backup`  | Save a copy of the database.              |
| `npm run db:seed`    | Back up, then add sample data (development only). |
| `npm run seed:admin` | Create the initial administrator account. |
| `npm run reset:password -- <email>` | Set a new password for a staff account. |

### Frontend

Run these commands from the `frontend/` directory:

| Command           | Description                                       |
| ----------------- | ------------------------------------------------- |
| `npm run dev`     | Start the Vite development server.                |
| `npm run build`   | Type-check and build the frontend for production. |
| `npm run lint`    | Run ESLint.                                       |
| `npm run preview` | Preview the production build locally.             |

## Production Build

To create a production build of the frontend:

```bash
cd frontend
npm run build
```

The generated files will be available in:

```text
frontend/dist/
```

## License

This project is developed for educational purposes.
