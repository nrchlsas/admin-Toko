# Admin Toko · Produk

Aplikasi admin sederhana untuk input dan pembatalan pembelian dengan daftar produk dan stok.

## Teknologi
- Node.js, Express
- View engine: EJS
- Database: SQLite (via `better-sqlite3`)

## Cara Menjalankan
1. Install dependency:
   ```bash
   npm install
   ```
2. Jalankan server (port default `3000`):
   ```bash
   npm start
   ```
3. Buka `http://localhost:3000/`.

Opsional (hot-reload dev):
```bash
npm run dev
```

## Struktur Proyek
```
.
├─ server.js          # konfigurasi express & routes
├─ db.js              # koneksi & inisialisasi SQLite + seeding
├─ views/             # EJS templates
│  ├─ admin/
│  │  ├─ index.ejs
│  │  ├─ products.ejs
│  │  ├─ purchases.ejs
│  │  └─ purchase_new.ejs
│  └─ partials/
│     ├─ header.ejs
│     └─ footer.ejs
├─ public/
│  └─ styles.css      # gaya UI sederhana
└─ package.json
```

## Routes
- `GET /admin` — dashboard
- `GET /admin/products` — daftar produk + stok
- `GET /admin/purchase/new` — form input pembelian
- `POST /admin/purchase` — simpan pembelian (kurangi stok)
- `GET /admin/purchases` — daftar pembelian
- `POST /admin/purchases/:id/cancel` — batalkan pembelian (pulihkan stok)

## Skema Database
- `products(id, name, sku UNIQUE, price)`
- `stock(product_id PK/FK→products.id, quantity)`
- `purchases(id, product_id FK, quantity, total_price, status, customer_name, created_at)`

## Seeding
- Saat pertama kali berjalan, otomatis membuat 10 produk contoh dan stok awal `100` per produk.

## Catatan
- Pembatalan menggunakan literal string `'CANCELLED'` di kolom `status`.
- Jika ingin pindah ke MySQL/PostgreSQL, adaptasikan driver dan DDL di `db.js`.

## Lisensi
Proyek demo internal. Gunakan bebas untuk keperluan belajar.
