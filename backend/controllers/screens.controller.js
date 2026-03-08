const { sql, poolPromise } = require('../lib/db');
const asyncHandler = require('../middlewares/asyncHandler');

// Screen configuration CRUD (seat counts and layout hints).
const getAll = asyncHandler(async (req, res) => {
  const pool = await poolPromise;
  const result = await pool.request().query('SELECT * FROM Screens');
  res.json(result.recordset);
});

const create = asyncHandler(async (req, res) => {
  const { screenid, screenname, totalseats, seats_per_row } = req.body;
  const pool = await poolPromise;
  await pool.request()
    .input('screenid', sql.Int, screenid)
    .input('screenname', sql.NVarChar(100), screenname)
    .input('totalseats', sql.Int, totalseats)
    .input('seats_per_row', sql.Int, seats_per_row || null)
    .query(`
      INSERT INTO Screens (screenid, screenname, totalseats, seats_per_row) 
      VALUES (@screenid, @screenname, @totalseats, @seats_per_row)
    `);
  res.status(201).json({ message: 'Screen added successfully' });
});

const update = asyncHandler(async (req, res) => {
  const screenid = req.params.screenid;
  const { screenname, totalseats, seats_per_row } = req.body;
  const pool = await poolPromise;

  await pool.request()
    .input('screenid', sql.Int, screenid)
    .input('screenname', sql.NVarChar(100), screenname)
    .input('totalseats', sql.Int, totalseats)
    .input('seats_per_row', sql.Int, seats_per_row || null)
    .query(`
      UPDATE Screens
      SET screenname = @screenname,
          totalseats = @totalseats,
          seats_per_row = @seats_per_row
      WHERE screenid = @screenid
    `);

  res.json({ message: 'Screen updated successfully' });
});

const remove = asyncHandler(async (req, res) => {
  const pool = await poolPromise;
  await pool.request()
    .input('screenid', sql.Int, req.params.screenid)
    .query('DELETE FROM Screens WHERE screenid = @screenid');
  res.json({ message: 'Screen deleted successfully' });
});

module.exports = { getAll, create, update, remove };
