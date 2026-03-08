require('dotenv').config();
const express = require('express');
const cors = require('cors');
const cookieParser = require('cookie-parser');

const errorHandler = require('./middlewares/errorHandler.middleware');

const app = express();

// Allow the frontend to call the API and send auth cookies.
app.use(cors({
  origin: process.env.FRONTEND_URL || 'http://localhost:3000',
  credentials: true,
}));
app.use(express.json());
// Parse JWT from cookies for auth middleware.
app.use(cookieParser());

// API Routes (MVC architecture)
app.use('/api/auth', require('./routes/auth.routes'));
app.use('/api/users', require('./routes/users.routes'));
app.use('/api/movies', require('./routes/movies.routes'));
app.use('/api/showtimes', require('./routes/showtimes.routes'));
app.use('/api/bookings', require('./routes/bookings.routes'));
app.use('/api/screens', require('./routes/screens.routes'));
app.use('/api/seats', require('./routes/seats.routes'));
app.use('/api/reservations', require('./routes/reservations.routes'));
app.use('/api/reviews', require('./routes/reviews.routes'));
app.use('/api/subscribers', require('./routes/subscribers.routes'));

// Error handling middleware (must be last)
app.use(errorHandler);

const PORT = process.env.PORT || 5000;
app.listen(PORT, () => console.log(`Server running on port ${PORT}`));
