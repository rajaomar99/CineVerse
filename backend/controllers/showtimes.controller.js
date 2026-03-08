const { sql, poolPromise } = require('../lib/db');
const asyncHandler = require('../middlewares/asyncHandler');

// Showtime CRUD with basic input normalization for dates/times.
const getAll = asyncHandler(async (req, res) => {
  const pool = await poolPromise;
  const result = await pool.request().query(`
    SELECT Showtime.*, Screens.screenname 
    FROM Showtime 
    INNER JOIN Screens ON Showtime.screenid = Screens.screenid
  `);
  res.json(result.recordset);
});

const normalizeDate = (value) => {
  if (!value) return null;
  if (value instanceof Date) {
    return Number.isNaN(value.getTime()) ? null : value.toISOString().slice(0, 10);
  }
  if (typeof value === 'string') {
    if (/^\d{4}-\d{2}-\d{2}$/.test(value)) return value;
    const parsed = new Date(value);
    return Number.isNaN(parsed.getTime()) ? null : parsed.toISOString().slice(0, 10);
  }
  return null;
};

const normalizeTime = (value) => {
  if (!value) return null;
  if (value instanceof Date) {
    return Number.isNaN(value.getTime()) ? null : value;
  }
  if (typeof value === 'string') {
    const timeValue = /^\d{2}:\d{2}(:\d{2})?$/.test(value)
      ? (value.length === 5 ? `${value}:00` : value)
      : value;
    const parsed = new Date(`1970-01-01T${timeValue}`);
    return Number.isNaN(parsed.getTime()) ? null : parsed;
  }
  return null;
};

const create = asyncHandler(async (req, res) => {
  const { showid, movieid, screenid, showdate, showtime, ticketprice } = req.body;
  const parsedDate = normalizeDate(showdate);
  const parsedTime = normalizeTime(showtime);
  const showIdNumber = Number(showid);
  const movieIdNumber = Number(movieid);
  const screenIdNumber = Number(screenid);
  const ticketPriceNumber = Number(ticketprice);

  if (!Number.isInteger(showIdNumber) || !Number.isInteger(movieIdNumber) || !Number.isInteger(screenIdNumber) || !parsedDate || !parsedTime || !Number.isFinite(ticketPriceNumber)) {
    return res.status(400).json({ error: 'showid, movieid, screenid, showdate, showtime, and ticketprice are required' });
  }

  const pool = await poolPromise;

  const result = await pool.request()
    .input('showid', sql.Int, showIdNumber)
    .input('movieid', sql.Int, movieIdNumber)
    .input('screenid', sql.Int, screenIdNumber)
    .input('showdate', sql.Date, parsedDate)
    .input('showtime', sql.Time, parsedTime)
    .input('ticketprice', sql.Decimal(10, 2), ticketPriceNumber)
    .query(`
      INSERT INTO Showtime (showid, movieid, screenid, showdate, showtime, ticketprice)
      VALUES (@showid, @movieid, @screenid, @showdate, @showtime, @ticketprice);
      SELECT SCOPE_IDENTITY() AS showid;
    `);

  const returnedId = result.recordset?.[0]?.showid;
  const resolvedId = Number.isFinite(Number(returnedId)) ? parseInt(returnedId, 10) : showIdNumber;
  res.status(201).json({ showid: resolvedId });
});

const update = asyncHandler(async (req, res) => {
  const showid = req.params.id;
  const { movieid, screenid, showdate, showtime, ticketprice } = req.body;
  const parsedDate = normalizeDate(showdate);
  const parsedTime = normalizeTime(showtime);
  const movieIdNumber = Number(movieid);
  const screenIdNumber = Number(screenid);
  const ticketPriceNumber = Number(ticketprice);

  if (!Number.isInteger(movieIdNumber) || !Number.isInteger(screenIdNumber) || !parsedDate || !parsedTime || !Number.isFinite(ticketPriceNumber)) {
    return res.status(400).json({ error: 'movieid, screenid, showdate, showtime, and ticketprice are required' });
  }

  const pool = await poolPromise;

  await pool.request()
    .input('showid', sql.Int, showid)
    .input('movieid', sql.Int, movieIdNumber)
    .input('screenid', sql.Int, screenIdNumber)
    .input('showdate', sql.Date, parsedDate)
    .input('showtime', sql.Time, parsedTime)
    .input('ticketprice', sql.Decimal(10, 2), ticketPriceNumber)
    .query(`
      UPDATE Showtime
      SET movieid = @movieid,
          screenid = @screenid,
          showdate = @showdate,
          showtime = @showtime,
          ticketprice = @ticketprice
      WHERE showid = @showid
    `);

  res.json({ message: 'Showtime updated successfully' });
});

const remove = asyncHandler(async (req, res) => {
  const showid = req.params.id;
  const pool = await poolPromise;
  await pool.request()
    .input('showid', sql.Int, showid)
    .query('DELETE FROM Showtime WHERE showid = @showid');

  res.json({ message: 'Showtime deleted successfully' });
});

module.exports = { getAll, create, update, remove };
