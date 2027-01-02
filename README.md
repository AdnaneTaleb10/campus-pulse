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

### Backend

- Node.js
- Express
- SQLite
- better-sqlite3
- Express Session
- bcryptjs

## Features

### Public Website

- **Home:** Introduction to the club and its activities.
- **A_Events:** Browse and search published club events.
- **Event Details:** View event descriptions, categories, dates, locations, and organizing departments.
- **Membership Applications:** Submit an application to join the club.

### Administration

The administrative system is being developed to support the following roles and features:

- **Club Leader:** Full access to club management.
- **HR:** Manage members, departments, and membership applications.
- **Department Manager:** Manage their department's members and events.

Planned administrative features include:

- Dashboard and statistics.
- Department management.
- Member management.
- Event management.
- Membership application review.
- Authentication and role-based authorization.

> Note: The public website is implemented. Administrative pages and some management features are still under development.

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

### 4. Start the backend

Open a terminal at the project root:

```bash
npm run dev
```

The backend will run at:

```text
http://localhost:3000
```

### 5. Start the frontend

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
| `npm run seed:admin` | Create the initial administrator account. |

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
