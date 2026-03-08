import React, { useEffect, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import { moviesAPI } from '../../services/api';
import './Search.css';

const Search = () => {
  const { searchedmovie } = useParams();
  const [movies, setMovies] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    moviesAPI
      .getAll()
      .then((res) => setMovies(res.data))
      .catch(() => {})
      .finally(() => setLoading(false));
  }, []);

  const filtered = movies.filter((m) =>
    m.moviename?.toLowerCase().includes((searchedmovie || '').toLowerCase())
  );

  if (loading) return <div className="search-loading">Searching...</div>;

  return (
    <div className="search-page">
      <h2 className="search-results-title">
        Results for &quot;{searchedmovie}&quot;
      </h2>
      <div className="search-grid">
        {filtered.length > 0 ? (
          filtered.map((movie) => (
            <Link to={`/Movies/${movie.movieid}`} key={movie.movieid} className="movie-link">
              <article className="movie-box">
                <img src={movie.movie_mainimage_url} alt={movie.moviename} />
                <div className="movie-name">{movie.moviename}</div>
                {movie.duration > 0 && (
                  <div className="duration">
                    {Math.floor(movie.duration / 60)}hr {movie.duration % 60}min
                  </div>
                )}
              </article>
            </Link>
          ))
        ) : (
          <p className="search-no-results">No movies found</p>
        )}
      </div>
    </div>
  );
};

export default Search;
