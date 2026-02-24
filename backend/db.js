const mysql = require('mysql2');

const pool = mysql.createPool({
    host: 'localhost',
    user: 'root',
    password: '',
    database: 'waterloo',
    port: 3307,
    waitForConnections: true
});

module.exports = pool.promise();