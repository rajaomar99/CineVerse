import React, { useState, useEffect } from 'react';
import { Link, useNavigate, useLocation } from 'react-router-dom';
import { useAuth } from '../../contexts/AuthContext';
import { moviesAPI } from '../../services/api';
import './Navbar.css';

const Navbar = () => {
  const navigate = useNavigate();
  const location = useLocation();
  const { user, logout } = useAuth();
  const [active, setActive] = useState('home');
  const [isFocused, setIsFocused] = useState(false);
  const [movies, setMovies] = useState([]);
  const [search, setSearch] = useState('');
  const [menuOpen, setMenuOpen] = useState(false);

  useEffect(() => {
    moviesAPI.getAll().then((res) => setMovies(res.data)).catch(() => {});
  }, []);

  useEffect(() => {
    setMenuOpen(false);
  }, [location.pathname]);

  const renderSearch = (extraClass = '') => (
    <div className={`textbox ${extraClass}`}>
      <input
        type="text"
        placeholder="Search movies..."
        value={search}
        onFocus={() => setIsFocused(true)}
        onBlur={() => setTimeout(() => setIsFocused(false), 150)}
        onChange={(e) => setSearch(e.target.value)}
      />
      {isFocused && search && (
        <div className="search-results">
          {movies
            .filter((m) => m.moviename?.toLowerCase().includes(search.toLowerCase()))
            .slice(0, 5)
            .map((movie) => (
              <Link
                to={`/Movies/${movie.movieid}`}
                key={movie.movieid}
                onClick={() => setIsFocused(false)}
              >
                <div className="movie-search-box">
                  <span>{movie.moviename}</span>
                  <img src={movie.movie_mainimage_url} alt="" />
                </div>
              </Link>
            ))}
          {movies.filter((m) =>
            m.moviename?.toLowerCase().includes(search.toLowerCase())
          ).length === 0 && <div className="no-movies-found">No movies found</div>}
        </div>
      )}
      {search.trim() ? (
        <Link to={`/Search/${search}`}>
          <button type="button" onClick={() => setMenuOpen(false)}>Search</button>
        </Link>
      ) : (
        <button type="button" disabled>Search</button>
      )}
    </div>
  );

  const handleLogout = async () => {
    await logout();
    navigate('/LogIn');
  };

  return (
    <nav className="navbar">
      <div className="bar1">
        <Link to="/" className="logo">
          <img src="/images/logo.png" alt="CineVerse" />
        </Link>

        <button
          type="button"
          className={`nav-toggle ${menuOpen ? 'open' : ''}`}
          aria-label="Toggle navigation menu"
          aria-expanded={menuOpen}
          onClick={() => setMenuOpen((prev) => !prev)}
        >
          <span />
          <span />
          <span />
        </button>

        {renderSearch()}
      </div>

      <div className={`bar2 ${menuOpen ? 'open' : ''}`}>
        {renderSearch('menu-search')}
        <div className="options">
          <Link to="/" onClick={() => { setActive('home'); setMenuOpen(false); }}>
            <span className={active === 'home' ? 'option active' : 'option'}>Home</span>
          </Link>
          {user?.role === 'admin' && (
            <Link to="/admin" onClick={() => { setActive('admin'); setMenuOpen(false); }}>
              <span className={active === 'admin' ? 'option active' : 'option'}>Admin</span>
            </Link>
          )}
          {user ? (
            <Link to="/MyBookings" onClick={() => { setActive('mybookings'); setMenuOpen(false); }}>
              <span className={active === 'mybookings' ? 'option active' : 'option'}>My Bookings</span>
            </Link>
          ) : (
            <Link to="/LogIn" onClick={() => { setActive('mybookings'); setMenuOpen(false); }}>
              <span className="option">My Bookings</span>
            </Link>
          )}
          <Link to="/TopRated" onClick={() => { setActive('toprated'); setMenuOpen(false); }}>
            <span className={active === 'toprated' ? 'option active' : 'option'}>Top Rated</span>
          </Link>
          <Link to="/Contact" onClick={() => { setActive('contact'); setMenuOpen(false); }}>
            <span className={active === 'contact' ? 'option active' : 'option'}>Contact</span>
          </Link>
          <Link to="/About" onClick={() => { setActive('about'); setMenuOpen(false); }}>
            <span className={active === 'about' ? 'option active' : 'option'}>About</span>
          </Link>
        </div>

        <div className="nav-socialicons">
          {user ? (
            <div className="logged-in-box">
              <span>{user.role === 'admin' ? `Admin: ${user.name}` : `Hi, ${user.name}`}</span>
              <button type="button" className="signup-login-button" onClick={handleLogout}>
                Log Out
              </button>
            </div>
          ) : (
            <Link to="/SignUp" onClick={() => setMenuOpen(false)}>
              <button type="button" className="signup-login-button">Sign Up / Log In</button>
            </Link>
          )}
          <a href="#facebook" className="icon" aria-label="Facebook">
            <img src="/images/facebook-brands-solid.svg" alt="" />
          </a>
          <a href="#instagram" className="icon" aria-label="Instagram">
            <img src="/images/instagram-brands-solid.svg" alt="" />
          </a>
          <a href="#youtube" className="icon" aria-label="YouTube">
            <img src="/images/youtube-brands-solid.svg" alt="" />
          </a>
        </div>
      </div>
      <div className="line" />
    </nav>
  );
};

export default Navbar;
