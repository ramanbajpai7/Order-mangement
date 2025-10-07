import Database from 'better-sqlite3'
import path from 'path'
import fs from 'fs'

const dbPath = path.join(process.cwd(), 'data', 'orders.db')

// Ensure the data directory exists
const dataDir = path.dirname(dbPath)
if (!fs.existsSync(dataDir)) {
  fs.mkdirSync(dataDir, { recursive: true })
}

// Create or connect to the SQLite database
const db = new Database(dbPath)

// Enable foreign keys
db.pragma('foreign_keys = ON')

// Create the orders table if it doesn't exist
const createOrdersTable = `
  CREATE TABLE IF NOT EXISTS orders (
    id TEXT PRIMARY KEY,
    orderNumber TEXT UNIQUE NOT NULL,
    customerName TEXT NOT NULL,
    customerPhone TEXT NOT NULL,
    customerEmail TEXT NOT NULL,
    company TEXT NOT NULL CHECK (company IN ('Flipkart', 'Amazon', 'Jio Mart')),
    phoneBrand TEXT NOT NULL,
    phoneModel TEXT NOT NULL,
    quantity INTEGER NOT NULL CHECK (quantity > 0),
    unitPrice REAL NOT NULL CHECK (unitPrice >= 0),
    totalAmount REAL NOT NULL CHECK (totalAmount >= 0),
    orderDate TEXT NOT NULL,
    deliveryDate TEXT,
    status TEXT NOT NULL CHECK (status IN ('Pending', 'Processing', 'Shipped', 'Delivered', 'Cancelled')) DEFAULT 'Pending',
    paymentStatus TEXT NOT NULL CHECK (paymentStatus IN ('Paid', 'Unpaid', 'Refunded')) DEFAULT 'Unpaid',
    shippingAddress TEXT NOT NULL,
    notes TEXT,
    createdAt TEXT NOT NULL DEFAULT (datetime('now')),
    updatedAt TEXT NOT NULL DEFAULT (datetime('now'))
  )
`

// Create indexes for better performance
const createIndexes = [
  'CREATE INDEX IF NOT EXISTS idx_orders_orderNumber ON orders(orderNumber)',
  'CREATE INDEX IF NOT EXISTS idx_orders_customerName ON orders(customerName)',
  'CREATE INDEX IF NOT EXISTS idx_orders_company ON orders(company)',
  'CREATE INDEX IF NOT EXISTS idx_orders_status ON orders(status)',
  'CREATE INDEX IF NOT EXISTS idx_orders_createdAt ON orders(createdAt)',
  'CREATE INDEX IF NOT EXISTS idx_orders_orderDate ON orders(orderDate)'
]

// Initialize database
try {
  db.exec(createOrdersTable)
  createIndexes.forEach(indexSql => {
    db.exec(indexSql)
  })
  console.log('✅ SQLite database initialized successfully')
} catch (error) {
  console.error('❌ Error initializing SQLite database:', error)
}

// Prepared statements for better performance
export const statements = {
  // Get all orders with optional filtering
  getAllOrders: db.prepare(`
    SELECT * FROM orders 
    ORDER BY createdAt DESC
  `),

  // Get orders with search and filters
  getFilteredOrders: db.prepare(`
    SELECT * FROM orders 
    WHERE 
      (? IS NULL OR company = ?) AND
      (? IS NULL OR status = ?) AND
      (? IS NULL OR paymentStatus = ?) AND
      (? IS NULL OR (
        orderNumber LIKE '%' || ? || '%' OR
        customerName LIKE '%' || ? || '%' OR
        customerPhone LIKE '%' || ? || '%' OR
        phoneModel LIKE '%' || ? || '%' OR
        phoneBrand LIKE '%' || ? || '%'
      ))
    ORDER BY createdAt DESC
  `),

  // Get a single order by ID
  getOrderById: db.prepare('SELECT * FROM orders WHERE id = ?'),

  // Insert a new order
  insertOrder: db.prepare(`
    INSERT INTO orders (
      id, orderNumber, customerName, customerPhone, customerEmail,
      company, phoneBrand, phoneModel, quantity, unitPrice, totalAmount,
      orderDate, deliveryDate, status, paymentStatus, shippingAddress, notes,
      createdAt, updatedAt
    ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
  `),

  // Update an order
  updateOrder: db.prepare(`
    UPDATE orders SET
      orderNumber = ?, customerName = ?, customerPhone = ?, customerEmail = ?,
      company = ?, phoneBrand = ?, phoneModel = ?, quantity = ?, unitPrice = ?,
      totalAmount = ?, orderDate = ?, deliveryDate = ?, status = ?, paymentStatus = ?,
      shippingAddress = ?, notes = ?, updatedAt = ?
    WHERE id = ?
  `),

  // Delete an order
  deleteOrder: db.prepare('DELETE FROM orders WHERE id = ?'),

  // Delete all orders
  deleteAllOrders: db.prepare('DELETE FROM orders'),

  // Count orders
  countOrders: db.prepare('SELECT COUNT(*) as count FROM orders'),

  // Get statistics
  getStats: db.prepare(`
    SELECT 
      COUNT(*) as totalOrders,
      COALESCE(SUM(totalAmount), 0) as totalRevenue,
      COALESCE(AVG(totalAmount), 0) as averageOrderValue,
      COUNT(CASE WHEN status = 'Pending' THEN 1 END) as pendingOrders,
      COUNT(CASE WHEN status = 'Delivered' THEN 1 END) as deliveredOrders,
      COUNT(CASE WHEN company = 'Flipkart' THEN 1 END) as flipkartOrders,
      COUNT(CASE WHEN company = 'Amazon' THEN 1 END) as amazonOrders,
      COUNT(CASE WHEN company = 'Jio Mart' THEN 1 END) as jioMartOrders,
      COUNT(CASE WHEN status = 'Processing' THEN 1 END) as processingOrders,
      COUNT(CASE WHEN status = 'Shipped' THEN 1 END) as shippedOrders,
      COUNT(CASE WHEN status = 'Cancelled' THEN 1 END) as cancelledOrders
    FROM orders
  `)
}

export default db