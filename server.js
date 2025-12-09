'use strict'

const path = require('path')
const express = require('express')
const { db, initDb } = require('./db')

const app = express()
const PORT = process.env.PORT || 3000

// View engine
app.set('view engine', 'ejs')
app.set('views', path.join(__dirname, 'views'))

// Middleware
app.use(express.urlencoded({ extended: true }))
app.use(express.json())
app.use(express.static(path.join(__dirname, 'public')))

// Simple navigation middleware to expose baseUrl
app.use((req, res, next) => {
  res.locals.baseUrl = `${req.protocol}://${req.get('host')}`
  next()
})

// Routes
app.get('/', (req, res) => {
  res.redirect('/admin')
})

app.get('/admin', (req, res) => {
  res.render('admin/index', { title: 'Admin Dashboard' })
})

// Products list
app.get('/admin/products', (req, res) => {
  const products = db.prepare(
    `SELECT p.id, p.name, p.sku, p.price, IFNULL(s.quantity, 0) as quantity
     FROM products p
     LEFT JOIN stock s ON s.product_id = p.id
     ORDER BY p.id`
  ).all()
  res.render('admin/products', { title: 'Produk', products })
})

// Purchases list
app.get('/admin/purchases', (req, res) => {
  const purchases = db.prepare(
    `SELECT pu.id, pu.product_id, pu.quantity, pu.total_price, pu.status, pu.customer_name, pu.created_at,
            p.name as product_name, p.sku as product_sku
     FROM purchases pu
     JOIN products p ON p.id = pu.product_id
     ORDER BY pu.created_at DESC`
  ).all()
  res.render('admin/purchases', { title: 'Pembelian', purchases })
})

// New purchase form
app.get('/admin/purchase/new', (req, res) => {
  const products = db.prepare('SELECT id, name, sku FROM products ORDER BY name').all()
  res.render('admin/purchase_new', { title: 'Input Pembelian', products, error: null })
})

// Create purchase
app.post('/admin/purchase', (req, res) => {
  const { product_id, quantity, customer_name } = req.body
  const qty = parseInt(quantity, 10) || 0
  const product = db.prepare('SELECT * FROM products WHERE id = ?').get(product_id)
  if (!product) {
    const products = db.prepare('SELECT id, name, sku FROM products ORDER BY name').all()
    return res.status(400).render('admin/purchase_new', { title: 'Input Pembelian', products, error: 'Produk tidak ditemukan' })
  }

  const stockRow = db.prepare('SELECT quantity FROM stock WHERE product_id = ?').get(product.id)
  const available = stockRow ? stockRow.quantity : 0
  if (qty <= 0 || qty > available) {
    const products = db.prepare('SELECT id, name, sku FROM products ORDER BY name').all()
    return res.status(400).render('admin/purchase_new', { title: 'Input Pembelian', products, error: 'Stok tidak cukup atau jumlah tidak valid' })
  }

  const total = product.price * qty
  const insert = db.prepare(
    `INSERT INTO purchases (product_id, quantity, total_price, status, customer_name, created_at)
     VALUES (?, ?, ?, 'ACTIVE', ?, datetime('now'))`
  )
  const updateStock = db.prepare('UPDATE stock SET quantity = quantity - ? WHERE product_id = ?')

  const tx = db.transaction(() => {
    insert.run(product.id, qty, total, customer_name || null)
    updateStock.run(qty, product.id)
  })
  tx()

  res.redirect('/admin/purchases')
})

// Cancel purchase
app.post('/admin/purchases/:id/cancel', (req, res) => {
  const id = req.params.id
  const purchase = db.prepare('SELECT * FROM purchases WHERE id = ?').get(id)
  if (!purchase || purchase.status !== 'ACTIVE') {
    return res.redirect('/admin/purchases')
  }

  const cancel = db.prepare("UPDATE purchases SET status = 'CANCELLED' WHERE id = ?")
  const restore = db.prepare('UPDATE stock SET quantity = quantity + ? WHERE product_id = ?')

  const tx = db.transaction(() => {
    cancel.run(id)
    restore.run(purchase.quantity, purchase.product_id)
  })
  tx()

  res.redirect('/admin/purchases')
})

// Start
initDb()
app.listen(PORT, () => {
  console.log(`Server running at http://localhost:${PORT}`)
})
