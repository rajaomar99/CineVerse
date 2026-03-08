const bcrypt = require('bcryptjs');

const sql = require('mssql');

const config = {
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

async function seedAdmin() {
    try {
        // 1. Connect to the database
        await sql.connect(config);
        console.log("Connected to Cineverse database.");

        // 2. Hash the password
        const plainPassword = 'admin1122';
        const saltRounds = 10;
        const hashedPassword = await bcrypt.hash(plainPassword, saltRounds);

        // 3. Prepare the SQL Query
        const query = `
            INSERT INTO dbo.Users (name, email, password, role)
            VALUES (@name, @email, @password, @role)
        `;

        const request = new sql.Request();
        request.input('name', sql.VarChar, 'System Admin 1');
        request.input('email', sql.VarChar, 'admin1@cineverse.com');
        request.input('password', sql.VarChar, hashedPassword);
        request.input('role', sql.VarChar, 'admin');

        // 4. Execute
        await request.query(query);
        console.log("Admin user seeded successfully!");

    } catch (err) {
        console.error("Error seeding database:", err);
    } finally {
        await sql.close();
    }
}

seedAdmin();
