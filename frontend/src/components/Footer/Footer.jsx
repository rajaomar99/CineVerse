import React, { useState } from 'react';
import validator from 'validator';
import { subscribersAPI } from '../../services/api';
import './Footer.css';

const Footer = () => {
  const [email, setEmail] = useState('');
  const [error, setError] = useState(null);
  const [success, setSuccess] = useState(null);

  const handleSubscribe = async (e) => {
    e.preventDefault();
    setError(null);
    setSuccess(null);

    if (!email.trim()) {
      setError('Email is required');
      return;
    }
    if (!validator.isEmail(email)) {
      setError('Please enter a valid email');
      return;
    }

    try {
      const checkRes = await subscribersAPI.check(email);
      if (checkRes.data?.length > 0) {
        setError('Already subscribed');
        return;
      }
    } catch {
      // Continue
    }

    try {
      await subscribersAPI.subscribe(email);
      setSuccess('Subscribed successfully!');
      setEmail('');
    } catch (err) {
      if (err.response?.status === 409) {
        setError('Already subscribed');
      } else {
        setError('Something went wrong');
      }
    }
  };

  return (
    <>
      <div className="line" />
      <footer className="footer">
        <div className="genres">
          <h4>Genres</h4>
          <div className="genre-options">
            {['Action', 'Animation', 'Fantasy', 'Horror', 'Musical', 'Romance', 'Comedy'].map(
              (g) => (
                <span key={g} className="gen-opt">{g}</span>
              )
            )}
          </div>
        </div>

        <form className="subscribe" onSubmit={handleSubscribe}>
          <h4>Subscribe</h4>
          <p>Get updates on movies and showtimes.</p>
          <input
            type="email"
            placeholder="Enter your email"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
          />
          {error && <span className="subscribe-error">{error}</span>}
          {success && <span className="subscribe-success">{success}</span>}
          <button type="submit">Subscribe</button>
        </form>

        <div className="social-cr">
          <h4>Connect</h4>
          <div className="footer-socialicons">
            {['facebook', 'instagram', 'youtube'].map((p) => (
              <a key={p} href={`#${p}`} className="ft-icon" aria-label={p}>
                <img src={`/images/${p}-brands-solid.svg`} alt="" width={24} height={24} />
              </a>
            ))}
          </div>
          <p className="cr">© CineVerse. All rights reserved.</p>
        </div>
      </footer>
    </>
  );
};

export default Footer;
