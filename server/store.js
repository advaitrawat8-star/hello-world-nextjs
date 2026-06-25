'use strict';
/**
 * Dead-simple JSON file persistence. Good enough for a single-user / demo
 * backend; swap for Postgres or SQLite when this grows up.
 */
const fs = require('fs');
const path = require('path');

const DATA_DIR = process.env.CREMA_DATA_DIR || path.join(__dirname, 'data');
const FILE = path.join(DATA_DIR, 'db.json');

function ensure() {
  if (!fs.existsSync(DATA_DIR)) fs.mkdirSync(DATA_DIR, { recursive: true });
  if (!fs.existsSync(FILE)) fs.writeFileSync(FILE, JSON.stringify({ beans: [], shots: [] }, null, 2));
}

function read() {
  ensure();
  try {
    return JSON.parse(fs.readFileSync(FILE, 'utf8'));
  } catch {
    return { beans: [], shots: [] };
  }
}

function write(db) {
  ensure();
  fs.writeFileSync(FILE, JSON.stringify(db, null, 2));
  return db;
}

module.exports = { read, write, FILE };
