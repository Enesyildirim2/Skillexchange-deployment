require('dotenv').config();

const mysql = require('mysql2/promise');

const host = process.env.DB_HOST;

module.exports = mysql.createPool({
    host: host,
    port: Number(process.env.DB_PORT || 3306),
    user: process.env.DB_USER,
    password: process.env.DB_PASSWORD,
    database: process.env.DB_NAME,

    connectionLimit: 10,
    dateStrings: true,
    timezone: 'Z',

    allowPublicKeyRetrieval:
        process.env.DB_TRUST_PRIVATE_NETWORK === 'true'
        && host?.endsWith('.railway.internal'),

    ...(process.env.DB_SSL === 'true'
        ? { ssl: { rejectUnauthorized: true } }
        : {})
});