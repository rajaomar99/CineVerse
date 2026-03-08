import React, { useEffect, useState, useRef } from 'react';
import { useLocation, Link } from 'react-router-dom';
import { bookingsAPI, reservationsAPI } from '../../services/api';
import { useProtectedRoute } from '../../hooks/useProtectedRoute';
import './Confirmation.css';

const Confirmation = () => {
  const location = useLocation();
  const { user, loading } = useProtectedRoute();
  const [error, setError] = useState(null);
  const [bookingId, setBookingId] = useState(null);
  const [selectedSeats, setSelectedSeats] = useState([]);
  const hasBooked = useRef(false);
  const hasReserved = useRef(false);
  const local = JSON.parse(localStorage.getItem('finalbookingdetails'));

  useEffect(() => {
    const bookingdata = location.state;
    const rawSeats = bookingdata?.selectedSeats;
    const formattedSeats = Array.isArray(rawSeats) ? rawSeats : Object.values(rawSeats || {});
    setSelectedSeats(formattedSeats);

    const handleBooking = async () => {
      if (hasBooked.current || !user) return;
      hasBooked.current = true;

      try {
        const res = await bookingsAPI.create({
          userid: user.userid,
          showid: bookingdata?.id,
          total_price: bookingdata?.totalbill,
        });
        setBookingId(res.data.bookingid);
      } catch (err) {
        setError('Booking failed. Please try again.');
      }
    };

    if (bookingdata) handleBooking();
  }, [location.state, user]);

  useEffect(() => {
    const handleReservation = async () => {
      if (hasReserved.current || !bookingId || selectedSeats.length === 0) return;
      hasReserved.current = true;

      try {
        await Promise.all(
          selectedSeats.map((seat) =>
            reservationsAPI.create({ bookingid: bookingId, seatid: seat.seatid })
          )
        );
        localStorage.removeItem('finalbookingdetails');
      } catch (err) {
        setError('Reservation failed. Please contact support.');
      }
    };

    handleReservation();
  }, [bookingId, selectedSeats]);

  if (loading) return <div className="confirmation-loading">Processing...</div>;
  if (!local) return <div className="confirmation-error">Invalid booking. Please start over.</div>;
  if (error) return <div className="confirmation-error">{error}</div>;

  return (
    <div className="confirmation-outer-box">
      <h2 className="success-heading">Booking Successful</h2>
      <div className="confirmation-inner-box">
        <div>Number of tickets: {local.ticketquantity}</div>
        <div>Total: {local.totalbill} Rs</div>
        <div>
          <span>Seats: </span>
          <div className="seats-box">
            {local.selectedSeats?.map((seat, idx) => (
              <span key={idx} className="seat-num-box">{seat.seatnumber}</span>
            ))}
          </div>
        </div>
      </div>
      <Link to="/">
        <button type="button" className="finish-button">Done</button>
      </Link>
    </div>
  );
};

export default Confirmation;
