# Order Management System with SQLite

A modern order management system built with Next.js, TypeScript, Tailwind CSS, and SQLite for direct database connectivity.

## 🌟 Features

- **SQLite Integration**: Direct database connection with better-sqlite3
- **Server Actions**: Next.js server actions for database operations (no API routes needed)
- **Real-time Data**: Data persistence with SQLite database
- **Search & Filtering**: Advanced search and filtering capabilities
- **Dashboard Analytics**: Real-time statistics and charts
- **Export Functionality**: Export orders to CSV/JSON
- **Responsive Design**: Mobile-first responsive design
- **Type Safety**: Full TypeScript support
- **Local Database**: No external database server required

## 🚀 Getting Started

### Prerequisites

- Node.js 18+ installed
- npm or pnpm package manager

### Installation

1. **Clone the repository:**

```bash
cd order-management
```

2. **Install dependencies:**

```bash
npm install
# or
pnpm install
```

3. **Environment setup:**
   The SQLite database will be created automatically at `data/orders.db`. No additional configuration needed!

### Running the Application

1. **Start the development server:**

```bash
npm run dev
# or
pnpm dev
```

2. **Open your browser:**
   Navigate to `http://localhost:3000`

3. **Seed the database (optional):**
   Click the "Seed Data" button on the dashboard to populate with sample orders

## 📁 Database Storage

- **Database File**: `data/orders.db` (created automatically)
- **Database Type**: SQLite (embedded database)
- **No Server Required**: Database runs locally with your application
- **Portable**: Single file database that can be easily backed up or moved

## 🏗️ Project Structure

```
order-management/
├── data/
│   └── orders.db                  # SQLite database file (auto-created)
├── app/
│   ├── orders/
│   │   ├── page.tsx               # Orders list page
│   │   └── new/
│   │       └── page.tsx           # New order page
│   ├── layout.tsx                 # Root layout
│   └── page.tsx                   # Dashboard page
├── components/
│   ├── ui/                        # Reusable UI components
│   ├── dashboard-stats.tsx        # Dashboard statistics
│   ├── dashboard-charts.tsx       # Dashboard charts
│   ├── order-form.tsx             # Order creation/editing form
│   ├── order-list.tsx             # Orders list with filtering
│   ├── order-table.tsx            # Orders table component
│   └── ...                       # Other components
├── lib/
│   ├── sqlite.ts                  # SQLite database setup & prepared statements
│   ├── order-service-server.ts   # Server-side order service
│   ├── order-actions.ts          # Next.js server actions
│   ├── order-store-sqlite.ts     # Zustand store with server actions
│   ├── types.ts                  # TypeScript types
│   └── utils/
│       └── export.ts             # Export utilities
├── .env.local                    # Environment variables (minimal config)
├── global.d.ts                   # Global TypeScript declarations
└── package.json
```

## 💾 Database Schema

### Orders Table

```sql
CREATE TABLE orders (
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
);
```

### Indexes for Performance

```sql
CREATE INDEX idx_orders_orderNumber ON orders(orderNumber);
CREATE INDEX idx_orders_customerName ON orders(customerName);
CREATE INDEX idx_orders_company ON orders(company);
CREATE INDEX idx_orders_status ON orders(status);
CREATE INDEX idx_orders_createdAt ON orders(createdAt);
CREATE INDEX idx_orders_orderDate ON orders(orderDate);
```

## 🔧 Architecture

### Direct Database Connection

This application uses **direct database connection** instead of API routes:

1. **Server Actions**: Next.js server actions handle database operations
2. **SQLite**: better-sqlite3 for fast, synchronous database operations
3. **Zustand Store**: Client-side state management calling server actions
4. **No APIs**: Direct database access eliminates API layer overhead

### Key Components

1. **SQLite Setup** (`lib/sqlite.ts`):

   - Database initialization
   - Table creation
   - Prepared statements for performance

2. **Order Service** (`lib/order-service-server.ts`):

   - CRUD operations
   - Data validation
   - Error handling

3. **Server Actions** (`lib/order-actions.ts`):

   - Next.js server actions
   - Client-server communication
   - Cache revalidation

4. **Store** (`lib/order-store-sqlite.ts`):
   - Zustand state management
   - Server action integration
   - Loading states

## 📊 Available Operations

### Order Management

- ✅ Create new orders
- ✅ View order details
- ✅ Update existing orders
- ✅ Delete orders
- ✅ Search orders
- ✅ Filter by company, status, payment status
- ✅ Date range filtering
- ✅ Amount range filtering

### Dashboard Features

- ✅ Total orders count
- ✅ Total revenue calculation
- ✅ Pending/delivered orders statistics
- ✅ Average order value
- ✅ Orders by company (charts)
- ✅ Orders by status (charts)

### Data Management

- ✅ Seed database with sample data
- ✅ Clear all orders
- ✅ Export to CSV/JSON
- ✅ Real-time updates

## 🔧 Development

### Adding New Features

1. **Database Changes**: Update schema in `lib/sqlite.ts`
2. **Service Layer**: Add methods to `lib/order-service-server.ts`
3. **Server Actions**: Create actions in `lib/order-actions.ts`
4. **Store**: Update `lib/order-store-sqlite.ts`
5. **Components**: Add/update UI components

### Building for Production

```bash
npm run build
npm start
```

### Database Backup

```bash
# Backup the database
cp data/orders.db data/orders-backup-$(date +%Y%m%d).db

# Restore from backup
cp data/orders-backup-20241007.db data/orders.db
```

## 🐛 Troubleshooting

### Common Issues

1. **Database Lock Error**

   - Ensure no other process is accessing the database
   - Restart the development server

2. **Permission Errors**

   - Check write permissions for the `data/` directory
   - Ensure the application can create files

3. **Build Errors**
   - Run `npm run build` to check for TypeScript errors
   - Ensure all dependencies are installed

### Database Operations

```bash
# View database file
ls -la data/orders.db

# Check database size
du -h data/orders.db

# SQLite CLI (if installed)
sqlite3 data/orders.db ".tables"
sqlite3 data/orders.db "SELECT COUNT(*) FROM orders;"
```

## ⚡ Performance

### Optimizations

- **Prepared Statements**: All SQL queries use prepared statements
- **Indexes**: Strategic indexes for common queries
- **Server Actions**: Direct database access without API overhead
- **SQLite**: Fast, embedded database with excellent performance

### Scalability

- **File Size**: SQLite can handle databases up to 281 TB
- **Concurrency**: Multiple readers, single writer
- **Performance**: Excellent for read-heavy workloads
- **Portability**: Single file, easy to backup/restore

## 📝 License

This project is licensed under the MIT License.

## 🤝 Contributing

1. Fork the repository
2. Create a feature branch
3. Make your changes
4. Add tests if applicable
5. Submit a pull request

## 📞 Support

If you encounter any issues:

1. Check the troubleshooting section
2. Look at the terminal output for error messages
3. Ensure all dependencies are installed correctly
4. Create an issue in the repository

## ✨ Advantages of SQLite Approach

- **✅ No External Dependencies**: No need for MongoDB, MySQL, or PostgreSQL
- **✅ Easy Setup**: Works out of the box, no database server setup
- **✅ Fast Performance**: Direct file access, no network overhead
- **✅ Zero Configuration**: Database file created automatically
- **✅ Portable**: Single file can be easily moved or backed up
- **✅ ACID Compliance**: Full transaction support
- **✅ Cost Effective**: No database hosting costs
- **✅ Development Friendly**: Perfect for prototyping and small to medium applications
