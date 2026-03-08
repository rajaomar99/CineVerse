const { sql, poolPromise } = require('../lib/db');
const asyncHandler = require('../middlewares/asyncHandler');
const bcrypt = require('bcryptjs');

// User management endpoints used by admins and account settings.
const getAll = asyncHandler(async (req, res) => {
  const pool = await poolPromise;
  const result = await pool.request().query('SELECT userid, name, email, role FROM Users');
  res.json(result.recordset);
});

const getById = asyncHandler(async (req, res) => {
  const userid = req.params.id;
  const pool = await poolPromise;
  const result = await pool.request()
    .input('userid', sql.Int, userid)
    .query('SELECT userid, name, email, role FROM Users WHERE userid = @userid');

  if (result.recordset.length === 0) {
    return res.status(404).json({ error: 'User not found' });
  }

  res.json(result.recordset[0]);
});

const updateRole = asyncHandler(async (req, res) => {
  const userid = req.params.id;
  const { role } = req.body;
  const allowed = ['admin', 'customer'];

  if (!allowed.includes(role)) {
    return res.status(400).json({ error: 'Invalid role' });
  }

  const pool = await poolPromise;
  const result = await pool.request()
    .input('userid', sql.Int, userid)
    .input('role', sql.NVarChar(50), role)
    .query('UPDATE Users SET role = @role WHERE userid = @userid; SELECT userid, name, email, role FROM Users WHERE userid = @userid');

  const updated = result.recordset[0];
  if (!updated) return res.status(404).json({ error: 'User not found' });

  res.json(updated);
});

const updatePassword = asyncHandler(async (req, res) => {
  const targetUserId = parseInt(req.params.id, 10);
  const { currentPassword, newPassword } = req.body;

  if (!newPassword || newPassword.length < 6) {
    return res.status(400).json({ error: 'Password must be at least 6 characters' });
  }

  const pool = await poolPromise;
  const result = await pool.request()
    .input('userid', sql.Int, targetUserId)
    .query('SELECT userid, password, role FROM Users WHERE userid = @userid');

  const user = result.recordset[0];
  if (!user) {
    return res.status(404).json({ error: 'User not found' });
  }

  const isAdmin = req.user?.role === 'admin';
  const isSelf = req.user?.userid === user.userid;

  if (!isAdmin && !isSelf) {
    return res.status(403).json({ error: 'Not allowed' });
  }

  if (isSelf || !isAdmin) {
    const matches = await bcrypt.compare(currentPassword || '', user.password);
    if (!matches) {
      return res.status(400).json({ error: 'Current password is incorrect' });
    }
  }

  const hashed = await bcrypt.hash(newPassword, 10);
  await pool.request()
    .input('userid', sql.Int, targetUserId)
    .input('password', sql.VarChar(255), hashed)
    .query('UPDATE Users SET password = @password WHERE userid = @userid');

  res.json({ message: 'Password updated successfully' });
});

module.exports = { getAll, getById, updateRole, updatePassword };
