import React, { useEffect, useState } from 'react';
import { useParams, Link, useNavigate } from 'react-router-dom';
import { ReactComponent as DeleteIcon } from '../../assets/delete.svg';
import { moviesAPI, showtimesAPI, reviewsAPI } from '../../services/api';
import { useAuth } from '../../contexts/AuthContext';
import './Movie.css';

const Movie = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const { user } = useAuth();
  const [movie, setMovie] = useState(null);
  const [times, setTimes] = useState([]);
  const [reviews, setReviews] = useState([]);
  const [text, setText] = useState('');
  const [error, setError] = useState('');
  const [reviewMsg, setReviewMsg] = useState('');

  useEffect(() => {
    window.scrollTo(0, 0);
    Promise.all([
      moviesAPI.getById(id),
      showtimesAPI.getAll(),
      reviewsAPI.getByMovieId(id),
    ])
      .then(([mRes, tRes, rRes]) => {
        setMovie(mRes.data);
        setTimes(tRes.data);
        setReviews(rRes.data);
      })
      .catch(() => setError('Failed to load data'));
  }, [id]);

  const handlePostReview = async () => {
    if (!user) {
      navigate('/LogIn');
      return;
    }
    if (!text.trim()) {
      setReviewMsg('Review cannot be empty');
      return;
    }

    try {
      const res = await reviewsAPI.add({
        userid: user.userid,
        movieid: id,
        review_text: text.trim(),
      });
      setReviews((prev) => [res.data, ...prev]);
      setReviewMsg('Review posted!');
      setText('');
    } catch (err) {
      setReviewMsg('Failed to post review');
    }
  };

  const deleteReview = async (rev) => {
    try {
      await reviewsAPI.delete(rev.reviewid);
      setReviews((prev) => prev.filter((r) => r.reviewid !== rev.reviewid));
    } catch (err) {
      console.error(err);
    }
  };

  if (error) return <h2 className="movie-error">{error}</h2>;
  if (!movie) return <div className="movie-loading">Loading...</div>;

  const showtimes = times.filter((t) => String(t.movieid) === String(id));

  return (
    <div className="movie-container">
      <section
        className="sec1"
        style={{ backgroundImage: `url(${movie.movie_bg_url})` }}
      >
        <img src={movie.movie_mainimage_url} alt={movie.moviename} />
      </section>

      <section className="sec2">
        {movie.trailer && (
          <a href={movie.trailer} target="_blank" rel="noopener noreferrer" className="trailer-button">
            Watch Trailer
          </a>
        )}
        {movie.status === 'comingsoon' && <div className="heading">Coming Soon!</div>}
        <div><span className="heading">Name:</span> {movie.moviename}</div>
        <div><span className="heading">Release:</span> {movie.releasedate?.slice(0, 10)}</div>
        <div><span className="heading">Genre:</span> {movie.genre}</div>
        {movie.rating != null && (
          <div><span className="heading">Rating:</span> {movie.rating}</div>
        )}
        {movie.duration > 0 && (
          <div>
            <span className="heading">Duration:</span>{' '}
            {Math.floor(movie.duration / 60)}hr {movie.duration % 60}min
          </div>
        )}
        <p className="description">{movie.description || 'No description available.'}</p>
      </section>

      {movie.status === 'showing' && (
        <section className="sec3">
          <h3>Movie Timings</h3>
          <div className="timings">
            {showtimes.length > 0 ? (
              showtimes.map((time) => (
                <div className="showtime-box" key={time.showid}>
                  <span className="date">{time.showdate?.slice(0, 10)}</span>
                  <span className="date">{time.screenname}</span>
                  <span className="date ticket-price">{time.ticketprice} Rs</span>
                  {user ? (
                    <Link to={`/Booking/${time.showid}`}>
                      <span className="time-box">{time.showtime?.slice(11, 16)}</span>
                    </Link>
                  ) : (
                    <Link to="/LogIn">
                      <span className="time-box">{time.showtime?.slice(11, 16)}</span>
                    </Link>
                  )}
                </div>
              ))
            ) : (
              <span className="noshow-box">No showtimes available.</span>
            )}
          </div>
        </section>
      )}

      {movie.status === 'showing' && (
        <section className="reviews-container">
          <h2>Reviews ({reviews.length})</h2>
          <div className="new-review">
            <textarea
              placeholder="Write a review..."
              value={text}
              onChange={(e) => setText(e.target.value)}
              rows={3}
            />
            <button type="button" onClick={handlePostReview}>Post</button>
            {reviewMsg && <span className="review-msg">{reviewMsg}</span>}
          </div>

          {reviews.length > 0 ? (
            <div className="reviews-list">
              {reviews.map((rev) => (
                <div key={rev.reviewid} className="review-box">
                  <div className="rev-user-name">{rev.name}</div>
                  <div className="rev-time">
                    {rev.review_date?.slice(11, 16)} | {rev.review_date?.slice(0, 10)}
                  </div>
                  <div className="rev-text">{rev.review_text}</div>
                  {user?.userid === rev.userid && (
                    <button
                      type="button"
                      className="delete-button"
                      onClick={() => deleteReview(rev)}
                      aria-label="Delete review"
                    >
                      <DeleteIcon width={20} height={20} />
                    </button>
                  )}
                </div>
              ))}
            </div>
          ) : (
            <div className="no-reviews">No reviews yet</div>
          )}
        </section>
      )}
    </div>
  );
};

export default Movie;
