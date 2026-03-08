import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { moviesAPI } from '../../services/api';
import './TopRated.css';

const TopRated = () => {
  const [movies, setMovies] = useState([]);
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    moviesAPI
      .getTopRated()
      .then((res) => setMovies(res.data))
      .catch(() => setError('Failed to load top rated movies'))
      .finally(() => setLoading(false));
  }, []);

  if (loading) return <div className="toprated-loading">Loading...</div>;
  if (error) return <h2 className="toprated-error">{error}</h2>;
  if (!movies.length) return <div className="toprated-empty">No top rated movies yet.</div>;

  return (
    <div className="toprated-outer">
      <h1 className="toprated-title">Top Rated</h1>
      <div className="toprated-grid">
        {movies.map((mov) => (
          <Link to={`/Movies/${mov.movieid}`} key={mov.movieid} className="toprated-link">
            <article
              className="toprated-box"
              style={{ backgroundImage: `url(${mov.movie_bg_url})` }}
            >
              <img src={mov.movie_mainimage_url} alt={mov.moviename} />
              <div className="details">
                <div>Name: {mov.moviename}</div>
                <div>Rating: {mov.rating}</div>
                <div>Genre: {mov.genre}</div>
              </div>
            </article>
          </Link>
        ))}
      </div>
    </div>
  );
};

export default TopRated;
