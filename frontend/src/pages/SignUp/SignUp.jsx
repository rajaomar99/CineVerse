import { useState, useEffect } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import validator from 'validator';
import { useAuth } from '../../contexts/AuthContext';
import { authAPI } from '../../services/api';
import './SignUp.css';

const SignUp = () => {
  const navigate = useNavigate();
  const { user, signup } = useAuth();
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState(null);

  useEffect(() => {
    if (user) navigate('/', { replace: true });
  }, [user, navigate]);

  const handleSignUp = async (e) => {
    e.preventDefault();

    if (!name.trim() || !email.trim() || !password) {
      setError('All fields are required');
      return;
    }
    if (!validator.isEmail(email)) {
      setError('Please enter a valid email address');
      return;
    }
    if (password.length < 8) {
      setError('Password must be at least 8 characters');
      return;
    }

    try {
      const { data } = await authAPI.checkEmail(email);
      if (data.exists) {
        setError('An account with this email already exists');
        return;
      }
    } catch {
      // Continue if check fails (e.g. network)
    }

    try {
      await signup({ name, email, password });
      navigate('/LogIn');
    } catch (err) {
      setError(err.response?.data?.error || 'Registration failed. Please try again.');
    }
  };

  return (
    <div className="signup">
      <form onSubmit={handleSignUp} className="signup-form">
        <h2>Sign Up</h2>
        <input
          type="text"
          placeholder="Name"
          value={name}
          onChange={(e) => setName(e.target.value)}
          autoComplete="name"
        />
        <input
          type="email"
          placeholder="Email"
          value={email}
          onChange={(e) => setEmail(e.target.value)}
          autoComplete="email"
        />
        <input
          type="password"
          placeholder="Password (min 8 characters)"
          value={password}
          onChange={(e) => setPassword(e.target.value)}
          autoComplete="new-password"
        />
        <button type="submit">Sign Up</button>
        {error && <div className="signup-error">{error}</div>}
      </form>
      <p className="signup-login-link">
        Already have an account? <Link to="/LogIn">Log In</Link>
      </p>
    </div>
  );
};

export default SignUp;
