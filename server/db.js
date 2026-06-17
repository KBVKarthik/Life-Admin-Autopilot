const sqlite3 = require('sqlite3').verbose();
const path = require('path');
const fs = require('fs');

const DB_PATH = path.join(__dirname, 'data.sqlite');

function runAsync(db, sql, params = []) {
  return new Promise((resolve, reject) => {
    db.run(sql, params, function (err) {
      if (err) return reject(err);
      resolve(this);
    });
  });
}

function allAsync(db, sql, params = []) {
  return new Promise((resolve, reject) => {
    db.all(sql, params, (err, rows) => {
      if (err) return reject(err);
      resolve(rows);
    });
  });
}

let db;

async function initDb() {
  const exists = fs.existsSync(DB_PATH);
  db = new sqlite3.Database(DB_PATH);
  if (!exists) {
    const schema = fs.readFileSync(path.join(__dirname, 'schema.sql'), 'utf8');
    await runAsync(db, 'PRAGMA foreign_keys = ON');
    await new Promise((res, rej) => db.exec(schema, err => err ? rej(err) : res()));
  }
}

module.exports = { db: () => db, runAsync, allAsync, initDb };
