import React, { useEffect, useState } from 'react';
import { ReactComponent as DeleteIcon } from '../../assets/delete.svg';
import { bookingsAPI } from '../../services/api';
import { useProtectedRoute } from '../../hooks/useProtectedRoute';
import './MyBookings.css';

const MyBookings = () => {
  const { user, loading } = useProtectedRoute();
  const [bookings, setBookings] = useState([]);
  const [, setError] = useState(null);

  useEffect(() => {
    if (user) {
      bookingsAPI
        .getMyBookings(user.userid)
        .then((res) => setBookings(res.data))
        .catch(() => setError('Failed to load bookings'));
    }
  }, [user]);

  const handleDelete = async (booking) => {
    try {
      await bookingsAPI.delete(booking.bookingid);
      setBookings((prev) => prev.filter((b) => b.bookingid !== booking.bookingid));
    } catch (err) {
      console.error('Error deleting booking', err);
    }
  };

  if (loading) return <div className="mybookings-loading">Loading...</div>;

  if (!bookings?.length) {
    return (
      <div className="no-booking-error">
        <p>No bookings yet.</p>
        <p>Book tickets from a movie showtime!</p>
      </div>
    );
  }

  return (
    <div className="my-bookings-outer-box">
      {bookings.map((booking) => (
        <div className="my-bookings-inner-box" key={booking.bookingid}>
          <div className="booking-info">
            <h3>{booking.moviename}</h3>
            <p><strong>Screen:</strong> {booking.screenname}</p>
            <p><strong>Seats:</strong> {booking.seat_numbers}</p>
            <p><strong>Date:</strong> {booking.showdate?.slice(0, 10)}</p>
            <p><strong>Time:</strong> {booking.showtime?.slice(11, 16)}</p>
            <p><strong>Total:</strong> {booking.total_price} Rs</p>
            <button
              type="button"
              className="delete-button"
              onClick={() => handleDelete(booking)}
              aria-label="Cancel booking"
            >
              <DeleteIcon width={24} height={24} />
            </button>
          </div>
          <div className="my-booking-img">
            <img src={booking.movie_mainimage_url} alt={booking.moviename} />
          </div>
        </div>
      ))}
    </div>
  );
};

export default MyBookings;
