import React, { useEffect, useState } from 'react';
import { useParams, Link } from 'react-router-dom';
import SeatSelector from '../../components/SeatSelector';
import { seatsAPI } from '../../services/api';
import { useProtectedRoute } from '../../hooks/useProtectedRoute';
import './Booking.css';

const Booking = () => {
  const { id } = useParams();
  const { loading } = useProtectedRoute();
  const [ticketquantity, setTicketquantity] = useState(1);
  const [seatdata, setSeatdata] = useState([]);
  const [seatLayout, setSeatLayout] = useState(null);
  const [error, setError] = useState(null);
  const [seatInfo, setSeatInfo] = useState(null);
  const [selectedSeats, setSelectedSeats] = useState([]);

  useEffect(() => {
    let isMounted = true;

    Promise.all([seatsAPI.getAvailability(id), seatsAPI.getAvailSeatsAndPrice(id)])
      .then(([availabilityRes, priceRes]) => {
        if (!isMounted) return;
        const availability = availabilityRes.data;
        setSeatdata(availability?.seats ?? availability);
        setSeatLayout(availability?.layout ?? null);

        const priceRow = Array.isArray(priceRes.data) ? priceRes.data[0] : null;
        setSeatInfo(priceRow || null);

        const available = priceRow?.availseats ?? 0;
        setTicketquantity((prev) => {
          if (available <= 0) return 0;
          const next = Number.isFinite(prev) ? prev : 1;
          return Math.min(Math.max(next, 1), available);
        });
      })
      .catch(() => setError('Failed to load seat data'));

    return () => {
      isMounted = false;
    };
  }, [id]);

  useEffect(() => {
    setSelectedSeats((prev) => prev.slice(0, Math.max(ticketquantity, 0)));
  }, [ticketquantity]);

  const toggleSeat = (seatid, seatnumber) => {
    setSelectedSeats((prev) => {
      const isAlreadySelected = prev.some((s) => s.seatid === seatid);
      if (isAlreadySelected) {
        return prev.filter((s) => s.seatid !== seatid);
      }
      if (prev.length < ticketquantity) {
        return [...prev, { seatid, seatnumber }];
      }
      return prev;
    });
  };

  if (loading) return <div className="booking-loading">Loading...</div>;
  if (error) return <div className="booking-error">{error}</div>;
  if (!seatdata.length) return <div className="booking-loading">Loading seats...</div>;

  const availableCount = seatInfo?.availseats ?? seatdata.filter((s) => s.Availability !== 'booked').length;
  const availableSeats = Math.max(availableCount - ticketquantity, 0);
  const totalbill = (seatInfo?.ticketprice ?? 0) * ticketquantity;
  const canBook = ticketquantity > 0 && selectedSeats.length === ticketquantity && totalbill > 0;

  return (
    <div className="booking-box">
      <h3>
        Select {ticketquantity} seat{ticketquantity !== 1 ? 's' : ''}
      </h3>
      <p className="booking-hint">Click on seats to select. Row letters and seat numbers are shown.</p>

      <div className="booking-meta">
        <div>
          <div className="booking-meta__label">Tickets</div>
          <div className="quantity-box">
            <button
              type="button"
              className="quantity-button"
              onClick={() => setTicketquantity((prev) => Math.max(prev - 1, 0))}
              disabled={ticketquantity <= 0}
            >
              −
            </button>
            <span className="quantity-value">{ticketquantity}</span>
            <button
              type="button"
              className="quantity-button"
              onClick={() => setTicketquantity((prev) => {
                const limit = availableCount || prev + 1;
                return Math.min(prev + 1, limit);
              })}
              disabled={availableCount != null && ticketquantity >= availableCount}
            >
              +
            </button>
          </div>
          <div className="booking-meta__hint">Available: {availableSeats}</div>
        </div>

        <div className="booking-meta__price">
          <div className="booking-meta__label">Price per seat</div>
          <div className="booking-meta__value">
            {seatInfo?.ticketprice ? `${seatInfo.ticketprice} Rs` : '—'}
          </div>
        </div>

        <div className="booking-meta__price booking-meta__price--total">
          <div className="booking-meta__label">Total</div>
          <div className="booking-meta__value">{totalbill > 0 ? `${totalbill} Rs` : '—'}</div>
        </div>
      </div>

      <SeatSelector
        seats={seatdata}
        layout={seatLayout}
        selectedSeats={selectedSeats}
        onToggleSeat={toggleSeat}
        maxSeats={ticketquantity}
      />

      {selectedSeats.length > 0 && (
        <div className="booking-selected">
          Selected: {selectedSeats.map((s) => s.seatnumber).join(', ')}
        </div>
      )}

      {canBook ? (
        <Link
          to="/Confirmation"
          state={{ id, totalbill, selectedSeats }}
          onClick={() => {
            localStorage.setItem(
              'finalbookingdetails',
              JSON.stringify({ id, ticketquantity, totalbill, selectedSeats })
            );
          }}
        >
          <button className="book-now" type="button">Book Now</button>
        </Link>
      ) : (
        <button className="book-now" disabled type="button">Book Now</button>
      )}
    </div>
  );
};

export default Booking;
