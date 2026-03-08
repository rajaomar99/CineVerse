# CineVerse - Movie Booking Platform

A full-stack cinema booking application with React frontend and Node.js/Express backend. Features movie browsing, seat selection with row/column layout, user authentication with secure httpOnly cookies, and booking management.

## Tech Stack

- **Frontend:** React 19, React Router, Axios, CSS3
- **Backend:** Node.js, Express, MSSQL, JWT, bcrypt, cookie-parser
- **Database:** Microsoft SQL Server

## Features

- **Authentication:** Sign up, login, logout with httpOnly cookies
- **Movies:** Browse now showing, coming soon, top rated
- **Booking:** Select showtime → choose seats → confirm
- **My Bookings:** View and cancel bookings
- **Reviews:** Post and delete movie reviews
- **Newsletter:** Email subscription
- **Responsive design** for mobile, tablet, and desktop

## Setup

### Prerequisites

- Node.js 18+
- Microsoft SQL Server
- npm or yarn

### Backend

```bash
cd backend
npm install
```

Create `.env`:

```
PORT=5000
JWT_SECRET=your-secret-key
FRONTEND_URL=http://localhost:3000
DB_SERVER=localhost\SQLEXPRESS
DB_PORT=portnum
DB_NAME=Cineverse
# Add DB_USER, DB_PASSWORD for SQL auth, or DB_NT_USER/DB_NT_PASSWORD for Windows auth
```

Run the database schema (create Tables: Users, Movies, Showtime, Screens, Seats, Bookings, Seat_reservations, Reviews, Subscribers as per your schema).

```bash
npm run dev   # or: node server.js
```

### Frontend

```bash
cd frontend
npm install
```

Create `.env`:

```
REACT_APP_API_URL=http://localhost:5000/api
```

```bash
npm start
```

Open [http://localhost:3000](http://localhost:3000).

## Security

- JWT stored in httpOnly cookies (XSS-resistant)
- CORS with credentials for cross-origin requests
- Auth middleware on protected routes
- Password hashing with bcrypt
