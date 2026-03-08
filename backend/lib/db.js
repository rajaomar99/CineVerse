const sql = require('mssql');

const dbConfig = {
  server: process.env.DB_SERVER || 'localhost\\SQLEXPRESS',
  port: parseInt(process.env.DB_PORT, 10) || 1433,
  database: process.env.DB_NAME || 'Cineverse',
  authentication: {
    type: process.env.DB_USER ? 'default' : 'ntlm',
    options: {
      domain: process.env.DB_DOMAIN || 'LENOVO-T480S',
      userName: process.env.DB_USER || process.env.DB_NT_USER || 'RAJA OMAR',
      password: process.env.DB_PASSWORD || process.env.DB_NT_PASSWORD || 'raja1234',
    },
  },
  options: {
    encrypt: process.env.DB_ENCRYPT === 'true',
    trustServerCertificate: true,
  },
};

// Reusable connection pool for the MSSQL instance.
const poolPromise = new sql.ConnectionPool(dbConfig)
  .connect()
  .then((pool) => {
    console.log('Successfully connected to MSSQL');
    return pool;
  })
  .catch((err) => {
    console.error('Database connection failed:', err);
    throw err;
  });

module.exports = { sql, poolPromise };
