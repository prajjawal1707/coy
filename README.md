# Coy — Discover

A swipe-based profile discovery application built as part of the Coy SDE Intern assignment.

## Features

### Part B — Discover

- Browse 30 mock user profiles.
- View one profile at a time.
- Swipe right to like and left to pass.
- Use action buttons or drag gestures.
- Previously swiped profiles are excluded from the feed.
- Mutual likes automatically create a match.
- View mutual matches in a dedicated Matches section.
- Filter profiles by city and age.
- Swipe and match data persists in MySQL.
- Incoming likes remain private until a mutual match exists.

## Tech Stack

### Frontend
- React
- Vite
- Tailwind CSS
- Framer Motion
- Lucide React
- Axios

### Backend
- Node.js
- Express.js
- Sequelize ORM
- MySQL
- Zod

### Testing
- Vitest
- Supertest

## Project Structure

```text
coy-discover/
├── frontend/
│   └── src/
│       ├── data/
│       ├── services/
│       ├── App.jsx
│       └── index.css
├── backend/
│   └── src/
│       ├── config/
│       ├── controllers/
│       ├── middleware/
│       ├── models/
│       ├── routes/
│       ├── seed/
│       ├── services/
│       ├── tests/
│       ├── validators/
│       └── server.js
└── README.md
```

## Getting Started

### Prerequisites

- Node.js
- MySQL Server
- npm

### 1. Clone the repository

```bash
git clone https://github.com/prajjawal1707/coy.git
cd coy
```

### 2. Configure the backend

```bash
cd backend
npm install
```

Create a `.env` file inside the backend directory:

```env
PORT=8000
FRONTEND_URL=http://localhost:5173

DB_HOST=localhost
DB_PORT=3306
DB_NAME=coy_discover
DB_USER=root
DB_PASSWORD=your_mysql_password

CURRENT_USER_ID=1
```

Create the database in MySQL:

```sql
CREATE DATABASE coy_discover;
```

Start the backend:

```bash
npm run dev
```

Seed the mock profiles:

```bash
npm run seed
```

Run the seed command only once on a fresh database.

### 3. Configure the frontend

Open another terminal:

```bash
cd frontend
npm install
npm run dev
```

Open the local Vite URL shown in your terminal, usually:

http://localhost:5173

## API Documentation

Base URL: `http://localhost:8000`

| Method | Endpoint | Description |
|---|---|---|
| GET | `/health` | Backend health check |
| GET | `/feed` | Fetch profiles not yet swiped |
| POST | `/swipe` | Save a LIKE or PASS |
| GET | `/matches` | Fetch mutual matches |

### Swipe request

```json
{
  "toUserId": 2,
  "action": "LIKE"
}
```

Allowed actions: `LIKE`, `PASS`.

A match is created only when both users have liked each other.

## Database Models

- **User:** Profile information, including name, age, photo, city, college and interests.
- **Swipe:** Records the sender, recipient and swipe action. A user can swipe on another user only once.
- **Match:** Stores mutual matches using a unique, canonical user pair.

## Running Tests

The automated tests use a separate database named `coy_discover_test`.

Create it first:

```sql
CREATE DATABASE coy_discover_test;
```

Run the backend tests:

```bash
cd backend
npm test
```

The test suite covers feed retrieval, swipe persistence, duplicate prevention, reciprocal likes, match privacy and input validation.

## Assignment Scope

### Part A
Feature suggestions are documented separately in the submission.

### Part B
Implemented a swipe-based Discover experience with persistent backend storage and mutual-match functionality.

## Author

Developed as part of the Coy SDE Intern assignment.
