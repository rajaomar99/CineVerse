import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { moviesAPI } from '../../services/api';
import './Home.css';

const Home = () => {
  const [movies, setMovies] = useState([]);
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    moviesAPI
      .getAll()
      .then((res) => setMovies(res.data))
      .catch(() => setError('Failed to load movies'))
      .finally(() => setLoading(false));
  }, []);

  if (loading) return <div className="home-loading">Loading...</div>;
  if (error) return <h2 className="home-error">{error}</h2>;

  const showing = movies.filter((m) => m.status === 'showing');
  const comingSoon = movies.filter((m) => m.status === 'comingsoon');

  return (
    <main className="home">
      <section
        className="section1"
        style={{
          backgroundImage: `url(${process.env.PUBLIC_URL || ''}/images/home_bg.jpg)`,
        }}
      >
        <div className="hero-overlay" />
        <div className="main-texts">
          <h1 className="text1">
            Welcome to <span>CineVerse</span>
          </h1>
          <p className="text2">Your Ultimate Movie Universe!</p>
          <p className="text3">
            Discover the latest blockbusters, timeless classics, and hidden gems.
            Stay updated with showtimes, reviews, and exclusive content.
          </p>
          <Link to="/About">
            <button type="button" className="readmore">Read More</button>
          </Link>
        </div>
      </section>

      <div className="line" />

      <section className="section2-wrapper">
        <h2 className="section-title">Now Showing</h2>
        <div className="section2">
          {showing.map((movie) => (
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
          ))}
        </div>
      </section>

      <section className="section2-wrapper">
        <h2 className="section-title">Coming Soon</h2>
        <div className="section2">
          {comingSoon.map((movie) => (
            <Link to={`/Movies/${movie.movieid}`} key={movie.movieid} className="movie-link">
              <article className="movie-box">
                <img src={movie.movie_mainimage_url} alt={movie.moviename} />
                <div className="movie-name">{movie.moviename}</div>
              </article>
            </Link>
          ))}
        </div>
      </section>
    </main>
  );
};

export default Home;
