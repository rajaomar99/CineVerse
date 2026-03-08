const { sql, poolPromise } = require('../lib/db');
const asyncHandler = require('../middlewares/asyncHandler');

// Booking CRUD plus joins for admin/customer booking views.
const getAll = asyncHandler(async (req, res) => {
  const pool = await poolPromise;
  const result = await pool.request().query(`
    SELECT 
      B.bookingid,
      B.userid,
      U.name AS username,
      U.email AS useremail,
      B.showid,
      B.booking_date,
      B.total_price,
      M.moviename,
      M.movie_mainimage_url,
      S.screenname,
      SH.showdate,
      SH.showtime,
      STUFF((
        SELECT ', ' + SR2.seatnumber
        FROM Seat_reservations SR1
        JOIN Seats SR2 ON SR1.seatid = SR2.seatid
        WHERE SR1.bookingid = B.bookingid
        FOR XML PATH(''), TYPE
      ).value('.', 'NVARCHAR(MAX)'), 1, 2, '') AS seat_numbers
    FROM Bookings B
    JOIN Users U ON B.userid = U.userid
    JOIN Showtime SH ON B.showid = SH.showid
    JOIN Movies M ON SH.movieid = M.movieid
    JOIN Screens S ON SH.screenid = S.screenid
    ORDER BY B.booking_date DESC
  `);
  res.json(result.recordset);
});

const getMyBookings = asyncHandler(async (req, res) => {
  const userid = req.params.id;
  const pool = await poolPromise;
  const result = await pool.request()
    .input('userid', sql.Int, userid)
    .query(`
      SELECT 
        M.moviename,
        M.movie_mainimage_url,
        S.screenname,
        B.bookingid,
        B.booking_date,
        SH.showdate,
        SH.showtime,
        STUFF((
          SELECT ', ' + SR2.seatnumber
          FROM Seat_reservations SR1
          JOIN Seats SR2 ON SR1.seatid = SR2.seatid
          WHERE SR1.bookingid = B.bookingid
          FOR XML PATH(''), TYPE
        ).value('.', 'NVARCHAR(MAX)'), 1, 2, '') AS seat_numbers,
        B.total_price
      FROM Bookings B
      JOIN Showtime SH ON B.showid = SH.showid
      JOIN Movies M ON SH.movieid = M.movieid
      JOIN Screens S ON SH.screenid = S.screenid
      WHERE B.userid = @userid
    `);
  res.json(result.recordset);
});

const create = asyncHandler(async (req, res) => {
  const { userid, showid, total_price } = req.body;
  const pool = await poolPromise;
  const result = await pool.request()
    .input('userid', sql.Int, userid)
    .input('showid', sql.Int, showid)
    .input('total_price', sql.Decimal(10, 2), total_price)
    .query(`
      INSERT INTO Bookings (userid, showid, total_price) 
      VALUES (@userid, @showid, @total_price);
      SELECT SCOPE_IDENTITY() AS bookingid;
    `);
  const bookingid = result.recordset[0].bookingid;
  res.status(201).json({ bookingid: parseInt(bookingid, 10) });
});

const remove = asyncHandler(async (req, res) => {
  const bookingid = req.params.id;
  const pool = await poolPromise;
  await pool.request()
    .input('bookingid', sql.Int, bookingid)
    .query('DELETE FROM Bookings WHERE bookingid = @bookingid');
  res.json({ message: 'Booking canceled' });
});

const update = asyncHandler(async (req, res) => {
  const bookingid = req.params.id;
  const { userid, showid, total_price } = req.body;
  const pool = await poolPromise;

  await pool.request()
    .input('bookingid', sql.Int, bookingid)
    .input('userid', sql.Int, userid || null)
    .input('showid', sql.Int, showid || null)
    .input('total_price', sql.Decimal(10, 2), total_price ?? null)
    .query(`
      UPDATE Bookings
      SET userid = COALESCE(@userid, userid),
          showid = COALESCE(@showid, showid),
          total_price = COALESCE(@total_price, total_price)
      WHERE bookingid = @bookingid
    `);

  res.json({ message: 'Booking updated successfully' });
});

module.exports = { getAll, getMyBookings, create, update, remove };
