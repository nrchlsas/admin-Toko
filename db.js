'use strict'

const path = require('path')
const Database = require('better-sqlite3')

const dbPath = path.join(__dirname, 'data.sqlite')
const db = new Database(dbPath)

function initDb() {
  db.exec(`
    PRAGMA foreign_keys = ON;
    CREATE TABLE IF NOT EXISTS products (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      name TEXT NOT NULL,
      sku TEXT NOT NULL UNIQUE,
      price REAL NOT NULL
    );
    CREATE TABLE IF NOT EXISTS stock (
      product_id INTEGER PRIMARY KEY,
      quantity INTEGER NOT NULL DEFAULT 0,
      FOREIGN KEY(product_id) REFERENCES products(id) ON DELETE CASCADE
    );
    CREATE TABLE IF NOT EXISTS purchases (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      product_id INTEGER NOT NULL,
      quantity INTEGER NOT NULL,
      total_price REAL NOT NULL,
      status TEXT NOT NULL,
      customer_name TEXT,
      created_at TEXT NOT NULL,
      FOREIGN KEY(product_id) REFERENCES products(id)
    );
  `)

  const count = db.prepare('SELECT COUNT(*) as c FROM products').get().c
  if (count === 0) {
    const products = [
      { name: 'Kopi Arabika', sku: 'PRD-001', price: 45000 },
      { name: 'Kopi Robusta', sku: 'PRD-002', price: 35000 },
      { name: 'Teh Hijau', sku: 'PRD-003', price: 25000 },
      { name: 'Teh Hitam', sku: 'PRD-004', price: 23000 },
      { name: 'Gula Pasir', sku: 'PRD-005', price: 15000 },
      { name: 'Susu Bubuk', sku: 'PRD-006', price: 42000 },
      { name: 'Coklat Bubuk', sku: 'PRD-007', price: 38000 },
      { name: 'Sirup Vanila', sku: 'PRD-008', price: 32000 },
      { name: 'Air Mineral', sku: 'PRD-009', price: 5000 },
      { name: 'Snack Biskuit', sku: 'PRD-010', price: 12000 }
    ]
    const insertProduct = db.prepare('INSERT INTO products (name, sku, price) VALUES (?, ?, ?)')
    const insertStock = db.prepare('INSERT INTO stock (product_id, quantity) VALUES (?, ?)')
    const tx = db.transaction(() => {
      for (const p of products) {
        const info = insertProduct.run(p.name, p.sku, p.price)
        insertStock.run(info.lastInsertRowid, 100)
      }
    })
    tx()
    console.log('Seeded 10 products with default stock 100')
  }
}

module.exports = { db, initDb }

