const { sql, poolPromise } = require('../lib/db');
const asyncHandler = require('../middlewares/asyncHandler');

// Seat reservation linkage between bookings and seats.
const getAll = asyncHandler(async (req, res) => {
  const pool = await poolPromise;
  const result = await pool.request().query('SELECT * FROM Seat_reservations');
  res.json(result.recordset);
});

const create = asyncHandler(async (req, res) => {
  const { bookingid, seatid } = req.body;
  const pool = await poolPromise;
  await pool.request()
    .input('bookingid', sql.Int, bookingid)
    .input('seatid', sql.Int, seatid)
    .query(`
      INSERT INTO Seat_reservations (bookingid, seatid)
      VALUES (@bookingid, @seatid)
    `);
  res.status(201).json({ message: 'Seat reserved successfully' });
});

module.exports = { getAll, create };
