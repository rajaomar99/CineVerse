import React, { useEffect, useState } from 'react';
import { useAdminRoute } from '../../hooks/useAdminRoute';
import { useAuth } from '../../contexts/AuthContext';
import { bookingsAPI, moviesAPI, screensAPI, showtimesAPI, usersAPI } from '../../services/api';
import './Admin.css';

const emptyMovie = {
  movieid: '',
  moviename: '',
  genre: '',
  duration: '',
  rating: '',
  releasedate: '',
  movie_bg_url: '',
  movie_mainimage_url: '',
  status: 'showing',
};

const emptyScreen = {
  screenid: '',
  screenname: '',
  totalseats: '',
  seats_per_row: '',
};

const emptyShowtime = {
  showid: '',
  movieid: '',
  screenid: '',
  showdate: '',
  showtime: '',
  ticketprice: '',
};

const Admin = () => {
  useAdminRoute();
  const { user } = useAuth();
  const [movies, setMovies] = useState([]);
  const [screens, setScreens] = useState([]);
  const [showtimes, setShowtimes] = useState([]);
  const [bookings, setBookings] = useState([]);
  const [users, setUsers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [creating, setCreating] = useState(false);
  const [pwdLoading, setPwdLoading] = useState(false);
  const [pwdMsg, setPwdMsg] = useState('');

  const [movieForm, setMovieForm] = useState(emptyMovie);
  const [screenForm, setScreenForm] = useState(emptyScreen);
  const [showtimeForm, setShowtimeForm] = useState(emptyShowtime);
  const [bookingForm, setBookingForm] = useState({ userid: '', showid: '', total_price: '' });
  const [passwordForm, setPasswordForm] = useState({ currentPassword: '', newPassword: '', confirmPassword: '' });
  const [editingMovieId, setEditingMovieId] = useState(null);
  const [editingScreenId, setEditingScreenId] = useState(null);
  const [editingShowtimeId, setEditingShowtimeId] = useState(null);
  const [editingBookingId, setEditingBookingId] = useState(null);

  const fetchAll = async () => {
    try {
      setLoading(true);
      const [mRes, sRes, stRes, bRes, uRes] = await Promise.all([
        moviesAPI.getAll(),
        screensAPI.getAll(),
        showtimesAPI.getAll(),
        bookingsAPI.getAll(),
        usersAPI.getAll(),
      ]);
      setMovies(mRes.data || []);
      setScreens(sRes.data || []);
      setShowtimes(stRes.data || []);
      setBookings(bRes.data || []);
      setUsers(uRes.data || []);
      setError('');
    } catch (err) {
      setError('Failed to load admin data');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchAll();
  }, []);

  const handleCreateMovie = async (e) => {
    e.preventDefault();
    setCreating(true);
    try {
      const payload = {
        ...movieForm,
        duration: movieForm.duration ? Number(movieForm.duration) : null,
        rating: movieForm.rating ? Number(movieForm.rating) : null,
      };
      if (editingMovieId) {
        await moviesAPI.update(editingMovieId, payload);
      } else {
        await moviesAPI.create(payload);
      }
      setMovieForm(emptyMovie);
      setEditingMovieId(null);
      fetchAll();
    } catch (err) {
      setError(editingMovieId ? 'Failed to update movie' : 'Failed to create movie');
    } finally {
      setCreating(false);
    }
  };

  const handleCreateScreen = async (e) => {
    e.preventDefault();
    setCreating(true);
    try {
      const payload = {
        ...screenForm,
        screenid: screenForm.screenid ? Number(screenForm.screenid) : null,
        totalseats: screenForm.totalseats ? Number(screenForm.totalseats) : null,
        seats_per_row: screenForm.seats_per_row ? Number(screenForm.seats_per_row) : null,
      };
      if (editingScreenId) {
        await screensAPI.update(editingScreenId, payload);
      } else {
        await screensAPI.create(payload);
      }
      setScreenForm(emptyScreen);
      setEditingScreenId(null);
      fetchAll();
    } catch (err) {
      setError(editingScreenId ? 'Failed to update screen' : 'Failed to create screen');
    } finally {
      setCreating(false);
    }
  };

  const handleCreateShowtime = async (e) => {
    e.preventDefault();
    setCreating(true);
    try {
      const payload = {
        ...showtimeForm,
        showid: showtimeForm.showid ? Number(showtimeForm.showid) : null,
        movieid: showtimeForm.movieid ? Number(showtimeForm.movieid) : null,
        screenid: showtimeForm.screenid ? Number(showtimeForm.screenid) : null,
        ticketprice: showtimeForm.ticketprice ? Number(showtimeForm.ticketprice) : null,
      };
      if (editingShowtimeId) {
        await showtimesAPI.update(editingShowtimeId, payload);
      } else {
        await showtimesAPI.create(payload);
      }
      setShowtimeForm(emptyShowtime);
      setEditingShowtimeId(null);
      fetchAll();
    } catch (err) {
      setError(editingShowtimeId ? 'Failed to update showtime' : 'Failed to create showtime');
    } finally {
      setCreating(false);
    }
  };

  const handleUpdateBooking = async (e) => {
    e.preventDefault();
    if (!editingBookingId) return;
    setCreating(true);
    try {
      const payload = {
        userid: bookingForm.userid ? Number(bookingForm.userid) : null,
        showid: bookingForm.showid ? Number(bookingForm.showid) : null,
        total_price: bookingForm.total_price ? Number(bookingForm.total_price) : null,
      };
      await bookingsAPI.update(editingBookingId, payload);
      setBookingForm({ userid: '', showid: '', total_price: '' });
      setEditingBookingId(null);
      fetchAll();
    } catch (err) {
      setError('Failed to update booking');
    } finally {
      setCreating(false);
    }
  };

  const handleUserRoleChange = async (userid, role) => {
    try {
      await usersAPI.updateRole(userid, role);
      fetchAll();
    } catch (err) {
      setError('Failed to update user role');
    }
  };

  const handleEditMovie = (movie) => {
    setMovieForm({
      movieid: movie.movieid || '',
      moviename: movie.moviename || '',
      genre: movie.genre || '',
      duration: movie.duration || '',
      rating: movie.rating || '',
      releasedate: movie.releasedate ? movie.releasedate.slice(0, 10) : '',
      movie_bg_url: movie.movie_bg_url || '',
      movie_mainimage_url: movie.movie_mainimage_url || '',
      status: movie.status || 'showing',
    });
    setEditingMovieId(movie.movieid);
  };

  const handleDeleteMovie = async (movieid) => {
    try {
      await moviesAPI.remove(movieid);
      fetchAll();
    } catch (err) {
      setError('Failed to delete movie');
    }
  };

  const handleEditScreen = (screen) => {
    setScreenForm({
      screenid: screen.screenid || '',
      screenname: screen.screenname || '',
      totalseats: screen.totalseats || '',
      seats_per_row: screen.seats_per_row || '',
    });
    setEditingScreenId(screen.screenid);
  };

  const handleDeleteScreen = async (screenid) => {
    try {
      await screensAPI.remove(screenid);
      fetchAll();
    } catch (err) {
      setError('Failed to delete screen');
    }
  };

  const handleEditShowtime = (showtime) => {
    setShowtimeForm({
      showid: showtime.showid || '',
      movieid: showtime.movieid || '',
      screenid: showtime.screenid || '',
      showdate: showtime.showdate ? showtime.showdate.slice(0, 10) : '',
      showtime: showtime.showtime ? showtime.showtime.slice(0, 5) : '',
      ticketprice: showtime.ticketprice || '',
    });
    setEditingShowtimeId(showtime.showid);
  };

  const handleDeleteShowtime = async (showid) => {
    try {
      await showtimesAPI.remove(showid);
      fetchAll();
    } catch (err) {
      setError('Failed to delete showtime');
    }
  };

  const handleEditBooking = (booking) => {
    setBookingForm({
      userid: booking.userid || '',
      showid: booking.showid || '',
      total_price: booking.total_price || '',
    });
    setEditingBookingId(booking.bookingid);
  };

  const handleDeleteBooking = async (bookingid) => {
    try {
      await bookingsAPI.delete(bookingid);
      fetchAll();
    } catch (err) {
      setError('Failed to delete booking');
    }
  };

  const handlePasswordChange = async (e) => {
    e.preventDefault();
    setPwdMsg('');
    if (!passwordForm.newPassword || passwordForm.newPassword.length < 6) {
      setPwdMsg('New password must be at least 6 characters');
      return;
    }
    if (passwordForm.newPassword !== passwordForm.confirmPassword) {
      setPwdMsg('Passwords do not match');
      return;
    }

    try {
      setPwdLoading(true);
      await usersAPI.updatePassword(user.userid, passwordForm.currentPassword, passwordForm.newPassword);
      setPasswordForm({ currentPassword: '', newPassword: '', confirmPassword: '' });
      setPwdMsg('Password updated successfully');
    } catch (err) {
      setPwdMsg(err.response?.data?.error || 'Failed to update password');
    } finally {
      setPwdLoading(false);
    }
  };

  if (loading) {
    return <div className="admin-page">Loading admin data...</div>;
  }

  return (
    <div className="admin-page">
      <h1>Admin Panel</h1>
      {error && <div className="admin-error">{error}</div>}

      <section className="admin-section">
        <div className="admin-section__header">
          <h2>Movies</h2>
          <span>{movies.length} total</span>
        </div>
        <form className="admin-form" onSubmit={handleCreateMovie}>
          <div className="form-row">
            <input
              required
              placeholder="Movie ID"
              value={movieForm.movieid}
              onChange={(e) => setMovieForm({ ...movieForm, movieid: e.target.value })}
            />
            <input
              required
              placeholder="Name"
              value={movieForm.moviename}
              onChange={(e) => setMovieForm({ ...movieForm, moviename: e.target.value })}
            />
            <input
              placeholder="Genre"
              value={movieForm.genre}
              onChange={(e) => setMovieForm({ ...movieForm, genre: e.target.value })}
            />
          </div>
          <div className="form-row">
            <input
              type="number"
              placeholder="Duration (min)"
              value={movieForm.duration}
              onChange={(e) => setMovieForm({ ...movieForm, duration: e.target.value })}
            />
            <input
              type="number"
              step="0.1"
              placeholder="Rating"
              value={movieForm.rating}
              onChange={(e) => setMovieForm({ ...movieForm, rating: e.target.value })}
            />
            <input
              type="date"
              placeholder="Release Date"
              value={movieForm.releasedate}
              onChange={(e) => setMovieForm({ ...movieForm, releasedate: e.target.value })}
            />
            <select
              value={movieForm.status}
              onChange={(e) => setMovieForm({ ...movieForm, status: e.target.value })}
            >
              <option value="showing">Showing</option>
              <option value="comingsoon">Coming Soon</option>
            </select>
          </div>
          <div className="form-row">
            <input
              placeholder="Backdrop URL"
              value={movieForm.movie_bg_url}
              onChange={(e) => setMovieForm({ ...movieForm, movie_bg_url: e.target.value })}
            />
            <input
              placeholder="Poster URL"
              value={movieForm.movie_mainimage_url}
              onChange={(e) => setMovieForm({ ...movieForm, movie_mainimage_url: e.target.value })}
            />
          </div>
          <div className="admin-actions">
            <button type="submit" disabled={creating}>
              {editingMovieId ? 'Update Movie' : 'Add Movie'}
            </button>
            {editingMovieId && (
              <button
                type="button"
                className="secondary"
                onClick={() => {
                  setMovieForm(emptyMovie);
                  setEditingMovieId(null);
                }}
              >
                Cancel
              </button>
            )}
          </div>
        </form>

        <div className="admin-table">
          <div className="admin-table__head">
            <span>ID</span>
            <span>Name</span>
            <span>Status</span>
            <span>Genre</span>
            <span>Duration</span>
            <span>Actions</span>
          </div>
          {movies.map((m) => (
            <div key={m.movieid} className="admin-table__row">
              <span>{m.movieid}</span>
              <span>{m.moviename}</span>
              <span className={`status-pill status-${m.status || 'na'}`}>{m.status || 'n/a'}</span>
              <span>{m.genre}</span>
              <span>{m.duration} min</span>
              <div className="admin-row-actions">
                <button type="button" onClick={() => handleEditMovie(m)}>Edit</button>
                <button type="button" className="danger" onClick={() => handleDeleteMovie(m.movieid)}>Delete</button>
              </div>
            </div>
          ))}
        </div>
      </section>

      <section className="admin-section">
        <div className="admin-section__header">
          <h2>Screens</h2>
          <span>{screens.length} total</span>
        </div>
        <form className="admin-form" onSubmit={handleCreateScreen}>
          <div className="form-row">
            <input
              required
              placeholder="Screen ID"
              value={screenForm.screenid}
              onChange={(e) => setScreenForm({ ...screenForm, screenid: e.target.value })}
            />
            <input
              required
              placeholder="Name"
              value={screenForm.screenname}
              onChange={(e) => setScreenForm({ ...screenForm, screenname: e.target.value })}
            />
            <input
              type="number"
              required
              placeholder="Total seats"
              value={screenForm.totalseats}
              onChange={(e) => setScreenForm({ ...screenForm, totalseats: e.target.value })}
            />
            <input
              type="number"
              placeholder="Seats per row"
              value={screenForm.seats_per_row}
              onChange={(e) => setScreenForm({ ...screenForm, seats_per_row: e.target.value })}
            />
          </div>
          <div className="admin-actions">
            <button type="submit" disabled={creating}>
              {editingScreenId ? 'Update Screen' : 'Add Screen'}
            </button>
            {editingScreenId && (
              <button
                type="button"
                className="secondary"
                onClick={() => {
                  setScreenForm(emptyScreen);
                  setEditingScreenId(null);
                }}
              >
                Cancel
              </button>
            )}
          </div>
        </form>

        <div className="admin-table">
          <div className="admin-table__head">
            <span>ID</span>
            <span>Name</span>
            <span>Total Seats</span>
            <span>Seats/Row</span>
            <span>Actions</span>
          </div>
          {screens.map((s) => (
            <div key={s.screenid} className="admin-table__row">
              <span>{s.screenid}</span>
              <span>{s.screenname}</span>
              <span>{s.totalseats}</span>
              <span>{s.seats_per_row || '—'}</span>
              <div className="admin-row-actions">
                <button type="button" onClick={() => handleEditScreen(s)}>Edit</button>
                <button type="button" className="danger" onClick={() => handleDeleteScreen(s.screenid)}>Delete</button>
              </div>
            </div>
          ))}
        </div>
      </section>

      <section className="admin-section">
        <div className="admin-section__header">
          <h2>Showtimes</h2>
          <span>{showtimes.length} total</span>
        </div>
        <form className="admin-form" onSubmit={handleCreateShowtime}>
          <div className="form-row">
            <input
              type="number"
              required
              placeholder="Show ID"
              value={showtimeForm.showid}
              disabled={!!editingShowtimeId}
              onChange={(e) => setShowtimeForm({ ...showtimeForm, showid: e.target.value })}
            />
            <select
              required
              value={showtimeForm.movieid}
              onChange={(e) => setShowtimeForm({ ...showtimeForm, movieid: e.target.value })}
            >
              <option value="">Select movie</option>
              {movies.map((m) => (
                <option key={m.movieid} value={m.movieid}>{m.moviename}</option>
              ))}
            </select>
            <select
              required
              value={showtimeForm.screenid}
              onChange={(e) => setShowtimeForm({ ...showtimeForm, screenid: e.target.value })}
            >
              <option value="">Select screen</option>
              {screens.map((s) => (
                <option key={s.screenid} value={s.screenid}>{s.screenname}</option>
              ))}
            </select>
            <input
              type="date"
              required
              value={showtimeForm.showdate}
              onChange={(e) => setShowtimeForm({ ...showtimeForm, showdate: e.target.value })}
            />
            <input
              type="time"
              required
              value={showtimeForm.showtime}
              onChange={(e) => setShowtimeForm({ ...showtimeForm, showtime: e.target.value })}
            />
            <input
              type="number"
              required
              placeholder="Ticket price"
              value={showtimeForm.ticketprice}
              onChange={(e) => setShowtimeForm({ ...showtimeForm, ticketprice: e.target.value })}
            />
          </div>
          <div className="admin-actions">
            <button type="submit" disabled={creating}>
              {editingShowtimeId ? 'Update Showtime' : 'Add Showtime'}
            </button>
            {editingShowtimeId && (
              <button
                type="button"
                className="secondary"
                onClick={() => {
                  setShowtimeForm(emptyShowtime);
                  setEditingShowtimeId(null);
                }}
              >
                Cancel
              </button>
            )}
          </div>
        </form>

        <div className="admin-table">
          <div className="admin-table__head">
            <span>ID</span>
            <span>Movie</span>
            <span>Screen</span>
            <span>Date</span>
            <span>Time</span>
            <span>Price</span>
            <span>Actions</span>
          </div>
          {showtimes.map((st) => (
            <div key={st.showid} className="admin-table__row">
              <span>{st.showid}</span>
              <span>{st.movieid}</span>
              <span>{st.screenname || st.screenid}</span>
              <span>{st.showdate?.slice(0, 10)}</span>
              <span>{st.showtime?.slice(0, 5)}</span>
              <span>{st.ticketprice}</span>
              <div className="admin-row-actions">
                <button type="button" onClick={() => handleEditShowtime(st)}>Edit</button>
                <button type="button" className="danger" onClick={() => handleDeleteShowtime(st.showid)}>Delete</button>
              </div>
            </div>
          ))}
        </div>
      </section>

      <section className="admin-section">
        <div className="admin-section__header">
          <h2>Bookings</h2>
          <span>{bookings.length} total</span>
        </div>
        <form className="admin-form" onSubmit={handleUpdateBooking}>
          <div className="form-row">
            <input
              type="number"
              placeholder="User ID"
              value={bookingForm.userid}
              onChange={(e) => setBookingForm({ ...bookingForm, userid: e.target.value })}
            />
            <input
              type="number"
              placeholder="Show ID"
              value={bookingForm.showid}
              onChange={(e) => setBookingForm({ ...bookingForm, showid: e.target.value })}
            />
            <input
              type="number"
              step="0.01"
              placeholder="Total Price"
              value={bookingForm.total_price}
              onChange={(e) => setBookingForm({ ...bookingForm, total_price: e.target.value })}
            />
          </div>
          <div className="admin-actions">
            <button type="submit" disabled={creating || !editingBookingId}>
              Update Booking
            </button>
            {editingBookingId && (
              <button
                type="button"
                className="secondary"
                onClick={() => {
                  setBookingForm({ userid: '', showid: '', total_price: '' });
                  setEditingBookingId(null);
                }}
              >
                Cancel
              </button>
            )}
          </div>
        </form>
        <div className="admin-table">
          <div className="admin-table__head">
            <span>ID</span>
            <span>User</span>
            <span>Email</span>
            <span>Movie</span>
            <span>Screen</span>
            <span>Show</span>
            <span>Seats</span>
            <span>Total</span>
            <span>Booked</span>
            <span>Actions</span>
          </div>
          {bookings.map((b) => (
            <div key={b.bookingid} className="admin-table__row">
              <span>{b.bookingid}</span>
              <span>{b.username || b.userid}</span>
              <span>{b.useremail || '—'}</span>
              <span>{b.moviename || b.movieid || b.showid}</span>
              <span>{b.screenname || b.screenid || '—'}</span>
              <span>
                {b.showdate ? b.showdate.slice(0, 10) : '—'}{' '}
                {b.showtime ? b.showtime.slice(0, 5) : ''}
              </span>
              <span>{b.seat_numbers || '—'}</span>
              <span>{b.total_price ?? '—'}</span>
              <span>{b.booking_date ? b.booking_date.slice(0, 10) : '—'}</span>
              <div className="admin-row-actions">
                <button type="button" onClick={() => handleEditBooking(b)}>Edit</button>
                <button type="button" className="danger" onClick={() => handleDeleteBooking(b.bookingid)}>Delete</button>
              </div>
            </div>
          ))}
        </div>
      </section>

      <section className="admin-section">
        <div className="admin-section__header">
          <h2>Users</h2>
          <span>{users.length} total</span>
        </div>
        <div className="admin-table">
          <div className="admin-table__head">
            <span>ID</span>
            <span>Name</span>
            <span>Email</span>
            <span>Role</span>
          </div>
          {users.map((u) => (
            <div key={u.userid} className="admin-table__row">
              <span>{u.userid}</span>
              <span>{u.name}</span>
              <span>{u.email}</span>
              <select
                value={u.role}
                onChange={(e) => handleUserRoleChange(u.userid, e.target.value)}
              >
                <option value="customer">Customer</option>
                <option value="admin">Admin</option>
              </select>
            </div>
          ))}
        </div>
      </section>

      <section className="admin-section">
        <div className="admin-section__header">
          <h2>Change Password</h2>
        </div>
        <form className="admin-form" onSubmit={handlePasswordChange}>
          <div className="form-row">
            <input
              type="password"
              placeholder="Current password"
              value={passwordForm.currentPassword}
              onChange={(e) => setPasswordForm({ ...passwordForm, currentPassword: e.target.value })}
              required
            />
            <input
              type="password"
              placeholder="New password"
              value={passwordForm.newPassword}
              onChange={(e) => setPasswordForm({ ...passwordForm, newPassword: e.target.value })}
              required
            />
            <input
              type="password"
              placeholder="Confirm new password"
              value={passwordForm.confirmPassword}
              onChange={(e) => setPasswordForm({ ...passwordForm, confirmPassword: e.target.value })}
              required
            />
          </div>
          <button type="submit" disabled={pwdLoading}>{pwdLoading ? 'Updating...' : 'Update Password'}</button>
          {pwdMsg && <div className="admin-hint">{pwdMsg}</div>}
        </form>
      </section>
    </div>
  );
};

export default Admin;
