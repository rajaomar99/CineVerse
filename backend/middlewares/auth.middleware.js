const jwt = require('jsonwebtoken');
const { sql, poolPromise } = require('../lib/db');

/**
 * Authentication middleware - verifies JWT from cookie or Authorization header
 */
const authenticate = (req, res, next) => {
  try {
    const token = req.cookies?.token || req.headers.authorization?.replace('Bearer ', '');

    if (!token) {
      return res.status(401).json({ error: 'Authentication required' });
    }

    const decoded = jwt.verify(token, process.env.JWT_SECRET);
    req.user = decoded;
    next();
  } catch (err) {
    if (err.name === 'TokenExpiredError') {
      return res.status(401).json({ error: 'Session expired. Please login again.' });
    }
    return res.status(401).json({ error: 'Invalid token' });
  }
};

/**
 * Role guard - ensures the authenticated user has one of the allowed roles.
 * Falls back to DB lookup if the JWT payload has no role (backward compatibility).
 */
const requireRole = (...roles) => async (req, res, next) => {
  try {
    const userRole = req.user?.role;

    if (userRole && roles.includes(userRole)) {
      return next();
    }

    // Backward compatibility: fetch role from DB if token lacks it
    if (!userRole && req.user?.userid) {
      const pool = await poolPromise;
      const result = await pool.request()
        .input('userid', sql.Int, req.user.userid)
        .query('SELECT role FROM Users WHERE userid = @userid');

      const dbRole = result.recordset[0]?.role;
      if (dbRole && roles.includes(dbRole)) {
        req.user.role = dbRole;
        return next();
      }
    }

    return res.status(403).json({ error: 'Insufficient permissions' });
  } catch (err) {
    return res.status(403).json({ error: 'Insufficient permissions' });
  }
};

module.exports = { authenticate, requireRole };
