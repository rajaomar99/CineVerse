const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');
const { sql, poolPromise } = require('../lib/db');
const asyncHandler = require('../middlewares/asyncHandler');

// Auth flows: signup, login, logout, and current user profile.
const COOKIE_OPTIONS = {
  httpOnly: true,
  secure: process.env.NODE_ENV === 'production',
  sameSite: 'strict',
  maxAge: 60 * 60 * 1000, // 1 hour
};

const signup = asyncHandler(async (req, res) => {
  const { name, email, password } = req.body;

  const pool = await poolPromise;
  const hashedPassword = await bcrypt.hash(password, 10);

  await pool.request()
    .input('name', sql.VarChar(50), name)
    .input('email', sql.VarChar(50), email)
    .input('password', sql.VarChar(255), hashedPassword)
    .input('role', sql.VarChar(50), 'customer')
    .query('INSERT INTO Users (name, email, password, role) VALUES (@name, @email, @password, @role)');

  res.status(201).json({ message: 'Signup successful' });
});

const login = asyncHandler(async (req, res) => {
  const { email, password } = req.body;

  const pool = await poolPromise;
  const result = await pool.request()
    .input('email', sql.VarChar(50), email)
    .query('SELECT * FROM Users WHERE email = @email');

  const user = result.recordset[0];

  if (!user) {
    return res.status(400).json({ message: 'Invalid email or password' });
  }

  const match = await bcrypt.compare(password, user.password);
  if (!match) {
    return res.status(400).json({ message: 'Invalid email or password' });
  }

  const token = jwt.sign(
    { userid: user.userid, role: user.role },
    process.env.JWT_SECRET,
    { expiresIn: '1h' }
  );

  const userResponse = {
    userid: user.userid,
    name: user.name,
    email: user.email,
    role: user.role,
  };

  res.cookie('token', token, COOKIE_OPTIONS);
  res.json({ user: userResponse, message: 'Login successful' });
});

const logout = asyncHandler(async (req, res) => {
  res.clearCookie('token');
  res.json({ message: 'Logged out successfully' });
});

const getMe = asyncHandler(async (req, res) => {
  const pool = await poolPromise;
  const result = await pool.request()
    .input('userid', sql.Int, req.user.userid)
    .query('SELECT userid, name, email, role FROM Users WHERE userid = @userid');

  if (result.recordset.length === 0) {
    return res.status(404).json({ error: 'User not found' });
  }

  res.json(result.recordset[0]);
});

const checkEmail = asyncHandler(async (req, res) => {
  const { email } = req.params;
  const pool = await poolPromise;
  const result = await pool.request()
    .input('email', sql.VarChar(50), email)
    .query('SELECT userid FROM Users WHERE email = @email');

  res.json({ exists: result.recordset.length > 0 });
});

module.exports = { signup, login, logout, getMe, checkEmail };
