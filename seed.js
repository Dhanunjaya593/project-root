// seed.js
const fs = require('fs');
const sqlite3 = require('sqlite3').verbose();
const dbFile = './database.sqlite';

if (fs.existsSync(dbFile)) {
  fs.unlinkSync(dbFile); // start fresh
}

const db = new sqlite3.Database(dbFile);

const schema = fs.readFileSync('./schema.sql', 'utf8');

db.serialize(() => {
  db.exec(schema, (err) => {
    if (err) return console.error('Schema error:', err);
    console.log('Tables created.');
  });

  const products = [
    ['Wireless Headphones', 'Electronics', 'Bluetooth over-ear', 'High fidelity wireless headphones with 20h battery', 79.99, '/images/headphones.jpg'],
    ['Mechanical Keyboard', 'Electronics', 'Compact 75% keyboard', 'Hot-swappable switches, RGB backlight', 119.99, '/images/keyboard.jpg'],
    ['Travel Mug', 'Home', 'Insulated mug 500ml', 'Keeps drinks hot for 8 hours', 19.99, '/images/mug.jpg'],
    ['JavaScript Book', 'Books', 'Learn modern JS', 'Comprehensive guide to modern JavaScript with examples', 29.99, '/images/jsbook.jpg'],
    ['Desk Lamp', 'Home', 'LED Desk Lamp', 'Adjustable brightness and color temperature', 34.5, '/images/lamp.jpg'],
    ['Running Shoes', 'Fashion', 'Lightweight running shoes', 'Comfortable running shoes for daily training', 64.0, '/images/shoes.jpg']
  ];

  const stmt = db.prepare(`INSERT INTO products (name, category, short_desc, long_desc, price, image_url) VALUES (?, ?, ?, ?, ?, ?)`);

  products.forEach(p => stmt.run(p, (err) => {
    if (err) console.error('Insert product err:', err);
  }));

  stmt.finalize(() => {
    console.log('Sample products inserted.');
    db.close();
  });
});
