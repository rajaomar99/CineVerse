const nodemailer = require('nodemailer');
const { sql, poolPromise } = require('../lib/db');
const asyncHandler = require('../middlewares/asyncHandler');

// Newsletter subscriptions with optional welcome email.
const subscribe = asyncHandler(async (req, res) => {
  const { email } = req.body;
  const pool = await poolPromise;

  const checkExisting = await pool.request()
    .input('subemail', sql.VarChar(50), email)
    .query('SELECT subid FROM Subscribers WHERE subemail = @subemail');

  if (checkExisting.recordset.length > 0) {
    return res.status(409).json({ error: 'User already subscribed' });
  }

  if (process.env.MAIL_USER && process.env.MAIL_PASS) {
    const transporter = nodemailer.createTransport({
      service: 'gmail',
      auth: {
        user: process.env.MAIL_USER,
        pass: process.env.MAIL_PASS,
      },
    });

    await transporter.sendMail({
      from: process.env.MAIL_USER,
      to: email,
      subject: 'Welcome to CineVerse!',
      text: 'Thank you for signing up! Looking forward to seeing you at CineVerse!',
    });
  }

  await pool.request()
    .input('subemail', sql.VarChar(50), email)
    .query('INSERT INTO Subscribers (subemail) VALUES (@subemail)');

  res.status(201).json({ message: 'Subscribed successfully!' });
});

const getByEmail = asyncHandler(async (req, res) => {
  const subemail = req.params.subemail;
  const pool = await poolPromise;
  const result = await pool.request()
    .input('subemail', sql.VarChar(50), subemail)
    .query('SELECT subid FROM Subscribers WHERE subemail = @subemail');
  res.json(result.recordset);
});

module.exports = { subscribe, getByEmail };
