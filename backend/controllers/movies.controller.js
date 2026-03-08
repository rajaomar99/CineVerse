const { sql, poolPromise } = require('../lib/db');
const asyncHandler = require('../middlewares/asyncHandler');

// Movie catalog endpoints, including top-rated listing.
const getTopRated = asyncHandler(async (req, res) => {
  const pool = await poolPromise;
  const result = await pool.request().query(
    "SELECT * FROM Movies WHERE status = 'showing' ORDER BY rating DESC"
  );
  res.json(result.recordset);
});

const getAll = asyncHandler(async (req, res) => {
  const pool = await poolPromise;
  const result = await pool.request().query('SELECT * FROM Movies');
  res.json(result.recordset);
});

const getById = asyncHandler(async (req, res) => {
  const movieid = req.params.id;
  const pool = await poolPromise;
  const result = await pool.request()
    .input('movieid', sql.Int, movieid)
    .query('SELECT * FROM Movies WHERE movieid = @movieid');

  if (result.recordset.length === 0) {
    return res.status(404).json({ error: 'Movie not found' });
  }
  res.json(result.recordset[0]);
});

const create = asyncHandler(async (req, res) => {
  const { movieid, moviename, genre, duration, rating, releasedate, movie_bg_url, movie_mainimage_url, status } = req.body;
  const pool = await poolPromise;
  await pool.request()
    .input('movieid', sql.Int, movieid)
    .input('moviename', sql.VarChar(100), moviename)
    .input('genre', sql.VarChar(50), genre)
    .input('duration', sql.Int, duration)
    .input('rating', sql.Decimal(2, 1), rating)
    .input('releasedate', sql.Date, releasedate)
    .input('movie_bg_url', sql.VarChar(255), movie_bg_url)
    .input('movie_mainimage_url', sql.VarChar(255), movie_mainimage_url)
    .input('status', sql.VarChar(50), status || null)
    .query(`INSERT INTO Movies (movieid, moviename, genre, duration, rating, releasedate, movie_bg_url, movie_mainimage_url, status) 
         VALUES (@movieid, @moviename, @genre, @duration, @rating, @releasedate, @movie_bg_url, @movie_mainimage_url, @status)`);
  res.status(201).json({ message: 'Movie added successfully' });
});

const update = asyncHandler(async (req, res) => {
  const { moviename, genre, duration, rating, releasedate, movie_bg_url, movie_mainimage_url, status } = req.body;
  const movieid = req.params.id;
  const pool = await poolPromise;
  await pool.request()
    .input('movieid', sql.Int, movieid)
    .input('moviename', sql.VarChar(100), moviename)
    .input('genre', sql.VarChar(50), genre)
    .input('duration', sql.Int, duration)
    .input('rating', sql.Decimal(2, 1), rating)
    .input('releasedate', sql.Date, releasedate)
    .input('movie_bg_url', sql.VarChar(255), movie_bg_url)
    .input('movie_mainimage_url', sql.VarChar(255), movie_mainimage_url)
        .input('status', sql.VarChar(50), status || null)
    .query(`UPDATE Movies SET 
            moviename = @moviename, genre = @genre, duration = @duration, rating = @rating, 
          releasedate = @releasedate, movie_bg_url = @movie_bg_url, movie_mainimage_url = @movie_mainimage_url, status = @status
            WHERE movieid = @movieid`);
  res.json({ message: 'Movie updated successfully' });
});

const remove = asyncHandler(async (req, res) => {
  const movieid = req.params.id;
  const pool = await poolPromise;
  await pool.request()
    .input('movieid', sql.Int, movieid)
    .query('DELETE FROM Movies WHERE movieid = @movieid');
  res.json({ message: 'Movie deleted successfully' });
});

module.exports = { getTopRated, getAll, getById, create, update, remove };
