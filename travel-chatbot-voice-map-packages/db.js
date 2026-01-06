// db.js
const sqlite3 = require('sqlite3').verbose();
const db = new sqlite3.Database('./travel.db');

// Create table if not exists
db.serialize(() => {
  db.run(`CREATE TABLE IF NOT EXISTS packages (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    destination TEXT NOT NULL,
    duration TEXT NOT NULL,
    price INTEGER NOT NULL,
    description TEXT NOT NULL,
    image_url TEXT
  )`);

  // Optional: insert sample data
  db.run(`INSERT INTO packages (destination, duration, price, description, image_url)
    VALUES (?, ?, ?, ?, ?)`,
    ['Manali', '5N/6D', 12999, 'Manali trip including Volvo travel and hotel', 'https://example.com/manali.jpg']
  );
});

module.exports = db;
