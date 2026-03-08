const { sql, poolPromise } = require('../lib/db');
const asyncHandler = require('../middlewares/asyncHandler');

// Review CRUD tied to a movie and user.
const getByMovieId = asyncHandler(async (req, res) => {
  const movieid = req.params.id;
  const pool = await poolPromise;
  const result = await pool.request()
    .input('movieid', sql.Int, movieid)
    .query(`
      SELECT R.*, U.name FROM Reviews R
      INNER JOIN Users U ON R.userid = U.userid
      WHERE R.movieid = @movieid
      ORDER BY review_date DESC
    `);
  res.json(result.recordset);
});

const create = asyncHandler(async (req, res) => {
  const { userid, movieid, review_text } = req.body;
  const pool = await poolPromise;
  const insertResult = await pool.request()
    .input('userid', sql.Int, userid)
    .input('movieid', sql.Int, movieid)
    .input('review_text', sql.Text, review_text)
    .query(`
      INSERT INTO Reviews (userid, movieid, review_text) 
      VALUES (@userid, @movieid, @review_text);
      SELECT SCOPE_IDENTITY() AS reviewid;
    `);

  const reviewid = insertResult.recordset[0].reviewid;
  const result = await pool.request()
    .input('reviewid', sql.Int, reviewid)
    .query(`
      SELECT r.*, u.name
      FROM Reviews r
      JOIN Users u ON r.userid = u.userid
      WHERE r.reviewid = @reviewid
    `);
  res.status(201).json(result.recordset[0]);
});

const remove = asyncHandler(async (req, res) => {
  const reviewid = req.params.reviewid;
  const pool = await poolPromise;
  await pool.request()
    .input('reviewid', sql.Int, reviewid)
    .query('DELETE FROM Reviews WHERE reviewid = @reviewid');
  res.json({ message: 'Review deleted successfully' });
});

module.exports = { getByMovieId, create, remove };
