import { getDb } from './client.js';
import { seedIfEmpty } from './seed.js';

// @libsql/client chi chap nhan 1 statement moi lan execute
// -> phai tach tung bang va dung db.batch() cho hieu qua
const SCHEMA_STATEMENTS = [
  `CREATE TABLE IF NOT EXISTS admin_users (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    username TEXT UNIQUE NOT NULL,
    password_hash TEXT NOT NULL,
    name TEXT,
    created_at TEXT DEFAULT CURRENT_TIMESTAMP
  )`,
  `CREATE TABLE IF NOT EXISTS rooms (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    name TEXT NOT NULL,
    description TEXT,
    price INTEGER NOT NULL,
    capacity TEXT,
    tags TEXT,
    is_visible INTEGER DEFAULT 1
  )`,
  `CREATE TABLE IF NOT EXISTS tours (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    name TEXT NOT NULL,
    description TEXT,
    price INTEGER NOT NULL,
    duration TEXT,
    max_guests INTEGER,
    is_visible INTEGER DEFAULT 1
  )`,
  `CREATE TABLE IF NOT EXISTS products (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    name TEXT NOT NULL,
    description TEXT,
    price INTEGER NOT NULL,
    stock INTEGER DEFAULT 100,
    is_visible INTEGER DEFAULT 1
  )`,
  `CREATE TABLE IF NOT EXISTS orders (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    code TEXT UNIQUE NOT NULL,
    type TEXT NOT NULL,
    source TEXT NOT NULL DEFAULT 'website',
    customer_name TEXT NOT NULL,
    customer_phone TEXT NOT NULL,
    contact_channel TEXT DEFAULT 'website',
    date_from TEXT,
    date_to TEXT,
    guests TEXT,
    payment_method TEXT,
    payment_status TEXT DEFAULT 'pending',
    status TEXT DEFAULT 'new',
    total_amount INTEGER DEFAULT 0,
    internal_note TEXT,
    created_at TEXT DEFAULT CURRENT_TIMESTAMP
  )`,
  `CREATE TABLE IF NOT EXISTS order_items (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    order_id INTEGER NOT NULL,
    item_type TEXT NOT NULL,
    item_id INTEGER,
    item_name TEXT NOT NULL,
    quantity INTEGER DEFAULT 1,
    unit_price INTEGER NOT NULL,
    FOREIGN KEY (order_id) REFERENCES orders(id)
  )`,
  `CREATE TABLE IF NOT EXISTS payments (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    order_id INTEGER NOT NULL,
    method TEXT NOT NULL,
    status TEXT NOT NULL,
    transaction_code TEXT,
    amount INTEGER,
    created_at TEXT DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (order_id) REFERENCES orders(id)
  )`,
];

let initialized = false;

export async function initDb() {
  if (initialized) return;
  const db = getDb();
  // Chay tung CREATE TABLE IF NOT EXISTS trong 1 batch write
  await db.batch(
    SCHEMA_STATEMENTS.map(sql => ({ sql, args: [] })),
    'write'
  );
  // Migration: them cot moi neu chua co (bat loi neu da ton tai)
  const migrations = [
    'ALTER TABLE rooms ADD COLUMN images TEXT DEFAULT \'[]\'',
    'ALTER TABLE rooms ADD COLUMN amenities TEXT DEFAULT \'[]\'',
    'ALTER TABLE rooms ADD COLUMN adults INTEGER DEFAULT 2',
    'ALTER TABLE rooms ADD COLUMN children INTEGER DEFAULT 0',
    'ALTER TABLE tours ADD COLUMN images TEXT DEFAULT \'[]\'',
    'ALTER TABLE tours ADD COLUMN amenities TEXT DEFAULT \'[]\'',
    'ALTER TABLE products ADD COLUMN images TEXT DEFAULT \'[]\'',
    'ALTER TABLE orders ADD COLUMN customer_email TEXT',
    'ALTER TABLE order_items ADD COLUMN item_code TEXT',
  ];
  for (const sql of migrations) {
    try { await db.execute({ sql, args: [] }); } catch { /* column da ton tai */ }
  }
  await seedIfEmpty();
  initialized = true;
}

export default initDb;
