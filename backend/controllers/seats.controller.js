const { sql, poolPromise } = require('../lib/db');
const asyncHandler = require('../middlewares/asyncHandler');

// Seat inventory plus availability and layout helpers.
// Compute a simple cinema-friendly layout (left | aisle | center | aisle | right)
const getCinemaLayout = (totalseats, seatsPerRowHint) => {
  const n = Math.max(1, totalseats);
  const seatsPerRow = Math.max(4, Math.min(20, seatsPerRowHint || Math.ceil(n / Math.max(3, Math.ceil(n / 12)))));
  const rows = Math.max(1, Math.ceil(n / seatsPerRow));

  const leftCount = Math.max(1, Math.floor(seatsPerRow * 0.3));
  const rightCount = Math.max(1, Math.floor(seatsPerRow * 0.3));
  const centerCount = Math.max(1, seatsPerRow - leftCount - rightCount);

  const aisleAfterCol = [];
  if (leftCount > 0 && centerCount > 0) aisleAfterCol.push(leftCount - 1);
  if (centerCount > 0 && rightCount > 0) aisleAfterCol.push(leftCount + centerCount - 1);

  return { seatsPerRow, rows, aisleAfterCol };
};

// Deterministic layout: assign seats row-by-row using seatsPerRow, ignoring odd seatnumber patterns
const assignSeatLayout = (seats, totalseats, seatsPerRowHint) => {
  const sorted = [...seats].sort((a, b) => a.seatid - b.seatid);
  const n = sorted.length;
  const { seatsPerRow, rows, aisleAfterCol } = getCinemaLayout(totalseats || n, seatsPerRowHint);

  sorted.forEach((seat, i) => {
    const rowIndex = Math.floor(i / seatsPerRow);
    seat.rowIndex = rowIndex;
    seat.colIndex = i % seatsPerRow;
    seat.rowLabel = String.fromCharCode(65 + (rowIndex % 26));
  });

  const maxRowIndex = Math.max(...sorted.map((s) => s.rowIndex), 0);
  const maxColIndex = Math.max(...sorted.map((s) => s.colIndex), 0);

  return {
    seats: sorted,
    aisleAfterCol,
    seatsPerRow: Math.max(seatsPerRow, maxColIndex + 1),
    rows: Math.max(rows, maxRowIndex + 1),
  };
};

const getAll = asyncHandler(async (req, res) => {
  const pool = await poolPromise;
  const result = await pool.request().query('SELECT * FROM Seats');
  res.json(result.recordset);
});

const getAvailability = asyncHandler(async (req, res) => {
  const showid = req.params.showid;
  const pool = await poolPromise;

  const [seatsResult, screenResult] = await Promise.all([
    pool.request().input('showid', sql.Int, showid).query(`
      SELECT 
        s.seatid,
        s.seatnumber,
        CASE 
          WHEN EXISTS (
            SELECT 1 
            FROM Seat_reservations sr
            JOIN Bookings b ON sr.bookingid = b.bookingid
            WHERE sr.seatid = s.seatid AND b.showid = @showid
          ) THEN 'booked'
          ELSE 'available'
        END AS Availability
      FROM Seats s
      JOIN Showtime st ON s.screenid = st.screenid
      WHERE st.showid = @showid
      ORDER BY s.seatid
    `),
    pool.request().input('showid', sql.Int, showid).query(`
      SELECT sc.totalseats, sc.seats_per_row
      FROM Showtime st
      JOIN Screens sc ON st.screenid = sc.screenid
      WHERE st.showid = @showid
    `),
  ]);

  const seats = seatsResult.recordset;
  const screen = screenResult.recordset[0];
  const totalseats = screen?.totalseats ?? seats.length;
  const seatsPerRowHint = screen?.seats_per_row || null;
  const { seats: seatsWithLayout, aisleAfterCol, seatsPerRow, rows } = assignSeatLayout(
    seats,
    totalseats,
    seatsPerRowHint
  );

  res.json({
    seats: seatsWithLayout,
    layout: {
      rows,
      cols: seatsPerRow,
      totalseats,
      seatsPerRow,
      aisleAfterCol: aisleAfterCol || [],
    },
  });
});

const getAvailSeatsAndPrice = asyncHandler(async (req, res) => {
  const showid = req.params.showid;
  const pool = await poolPromise;
  const result = await pool.request()
    .input('showid', sql.Int, showid)
    .query(`
      SELECT 
        s.ticketprice, 
        COUNT(se.seatid) AS availseats
      FROM Showtime s
      JOIN Seats se ON s.screenid = se.screenid
      WHERE s.showid = @showid
      AND NOT EXISTS (
        SELECT 1
        FROM Seat_reservations sr
        JOIN Bookings b ON sr.bookingid = b.bookingid
        WHERE sr.seatid = se.seatid
        AND b.showid = s.showid
      )
      GROUP BY s.ticketprice
    `);
  res.json(result.recordset);
});

const create = asyncHandler(async (req, res) => {
  const { seatid, screenid, seatnumber } = req.body;
  const pool = await poolPromise;
  await pool.request()
    .input('seatid', sql.Int, seatid)
    .input('screenid', sql.Int, screenid)
    .input('seatnumber', sql.NVarChar(20), seatnumber)
    .query(`
      INSERT INTO Seats (seatid, screenid, seatnumber) 
      VALUES (@seatid, @screenid, @seatnumber)
    `);
  res.status(201).json({ message: 'Seat added successfully' });
});

const remove = asyncHandler(async (req, res) => {
  const pool = await poolPromise;
  await pool.request()
    .input('seatid', sql.Int, req.params.seatid)
    .query('DELETE FROM Seats WHERE seatid = @seatid');
  res.json({ message: 'Seat deleted successfully' });
});

module.exports = { getAll, getAvailability, getAvailSeatsAndPrice, create, remove };
