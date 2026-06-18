const sqlite3 = require('sqlite3').verbose();
const path = require('path');

const useMySQL = process.env.DB_HOST ? true : false;

let mysqlPool = null;
let sqliteDb = null;

if (useMySQL) {
  const mysql = require('mysql2/promise');
  mysqlPool = mysql.createPool({
    host: process.env.DB_HOST,
    user: process.env.DB_USER,
    password: process.env.DB_PASSWORD,
    database: process.env.DB_NAME,
    port: parseInt(process.env.DB_PORT || '3306'),
    waitForConnections: true,
    connectionLimit: 10,
    queueLimit: 0
  });
  console.log('Database Config: Connecting to MySQL database...');
} else {
  const dbPath = process.env.NODE_ENV === 'test'
    ? ':memory:'
    : path.resolve(__dirname, '../db/music_tracker.db');
  // Make sure db directory exists
  const fs = require('fs');
  const dir = path.dirname(dbPath);
  if (!fs.existsSync(dir)){
    fs.mkdirSync(dir, { recursive: true });
  }

  sqliteDb = new sqlite3.Database(dbPath, (err) => {
    if (err) {
      console.error('Database Config: Failed to connect to SQLite database:', err);
    } else {
      console.log(`Database Config: Connected to SQLite database at ${dbPath}`);
    }
  });
}

/**
 * Execute a query with parameters
 * @param {string} sql 
 * @param {Array} params 
 * @returns {Promise<any>}
 */
function query(sql, params = []) {
  if (useMySQL) {
    // Translate SQL syntax from SQLite to MySQL if any specific mismatch occurs, 
    // but we write standard SQL that is compatible with both.
    return mysqlPool.query(sql, params).then(([rows]) => {
      // In mysql2, insert results might return an object like ResultSetHeader
      if (rows && typeof rows.insertId !== 'undefined') {
        return { insertId: rows.insertId, affectedRows: rows.affectedRows };
      }
      return rows;
    });
  } else {
    return new Promise((resolve, reject) => {
      const trimmedSql = sql.trim().toUpperCase();
      const isSelect = trimmedSql.startsWith('SELECT');
      if (isSelect) {
        sqliteDb.all(sql, params, (err, rows) => {
          if (err) reject(err);
          else resolve(rows);
        });
      } else {
        sqliteDb.run(sql, params, function(err) {
          if (err) reject(err);
          else resolve({ insertId: this.lastID, affectedRows: this.changes });
        });
      }
    });
  }
}

/**
 * Execute multiple raw SQL statements
 * @param {string} sql 
 * @returns {Promise<void>}
 */
async function exec(sql) {
  if (useMySQL) {
    // For MySQL, split by semicolon and run sequentially
    const statements = sql
      .split(';')
      .map(s => s.trim())
      .filter(s => s.length > 0 && !s.startsWith('--'));
    for (const stmt of statements) {
      await mysqlPool.query(stmt);
    }
  } else {
    return new Promise((resolve, reject) => {
      sqliteDb.exec(sql, (err) => {
        if (err) reject(err);
        else resolve();
      });
    });
  }
}

function closeDb() {
  if (sqliteDb) {
    return new Promise((resolve, reject) => {
      sqliteDb.close((err) => {
        if (err) reject(err);
        else resolve();
      });
    });
  }
  return Promise.resolve();
}

module.exports = {
  query,
  exec,
  useMySQL,
  closeDb
};
