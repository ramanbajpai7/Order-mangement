# Order Management System with MongoDB

A modern order management system built with Next.js, TypeScript, Tailwind CSS, and MongoDB.

## 🌟 Features

- **MongoDB Integration**: Full database integration with CRUD operations
- **RESTful API**: Complete API endpoints for order management
- **Real-time Data**: Data persistence with MongoDB
- **Search & Filtering**: Advanced search and filtering capabilities
- **Dashboard Analytics**: Real-time statistics and charts
- **Export Functionality**: Export orders to CSV/JSON
- **Responsive Design**: Mobile-first responsive design
- **Type Safety**: Full TypeScript support

## 🚀 Getting Started

### Prerequisites

- Node.js 18+ installed
- MongoDB installed locally OR MongoDB Atlas account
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

3. **Set up environment variables:**
   Create a `.env.local` file in the root directory:

```env
# MongoDB Connection String
MONGODB_URI=mongodb://localhost:27017/order-management

# For MongoDB Atlas, use:
# MONGODB_URI=mongodb+srv://username:password@cluster.mongodb.net/order-management?retryWrites=true&w=majority

# Next.js
NEXTAUTH_SECRET=your-secret-key-here
NEXTAUTH_URL=http://localhost:3000
```

### MongoDB Setup Options

#### Option 1: Local MongoDB

1. Install MongoDB Community Edition
2. Start MongoDB service:

```bash
# Windows (as Administrator)
net start MongoDB

# macOS/Linux
sudo systemctl start mongod
```

3. Use the local connection string in `.env.local`

#### Option 2: MongoDB Atlas (Cloud)

1. Create a free account at [MongoDB Atlas](https://cloud.mongodb.com)
2. Create a new cluster
3. Create a database user
4. Get your connection string
5. Update the `MONGODB_URI` in `.env.local`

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

## 📡 API Endpoints

### Orders

- `GET /api/orders` - Get all orders with optional filtering
- `POST /api/orders` - Create a new order
- `GET /api/orders/[id]` - Get a specific order
- `PUT /api/orders/[id]` - Update a specific order
- `DELETE /api/orders/[id]` - Delete a specific order

### Statistics

- `GET /api/orders/stats` - Get dashboard statistics

### Database Management

- `POST /api/seed` - Seed database with mock data
- `DELETE /api/seed` - Clear all orders from database

### Query Parameters for GET /api/orders

```
?page=1&limit=10&company=Flipkart&status=Pending&search=ORD-2024
```

## 🏗️ Project Structure

```
order-management/
├── app/
│   ├── api/
│   │   ├── orders/
│   │   │   ├── route.ts           # Main orders API
│   │   │   ├── [id]/
│   │   │   │   └── route.ts       # Individual order API
│   │   │   └── stats/
│   │   │       └── route.ts       # Statistics API
│   │   └── seed/
│   │       └── route.ts           # Database seeding API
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
│   ├── models/
│   │   └── Order.ts               # MongoDB Order model
│   ├── mongodb.ts                 # Database connection
│   ├── order-store-api.ts         # Zustand store with API calls
│   ├── types.ts                   # TypeScript types
│   └── utils/
│       └── export.ts              # Export utilities
├── .env.local                     # Environment variables
├── global.d.ts                    # Global TypeScript declarations
└── package.json
```

## 💾 Database Schema

### Order Model

```typescript
{
  orderNumber: String (unique)
  customerName: String
  customerPhone: String
  customerEmail: String
  company: 'Flipkart' | 'Amazon' | 'Jio Mart'
  phoneBrand: String
  phoneModel: String
  quantity: Number
  unitPrice: Number
  totalAmount: Number
  orderDate: Date
  deliveryDate?: Date
  status: 'Pending' | 'Processing' | 'Shipped' | 'Delivered' | 'Cancelled'
  paymentStatus: 'Paid' | 'Unpaid' | 'Refunded'
  shippingAddress: String
  notes?: String
  createdAt: Date (auto)
  updatedAt: Date (auto)
}
```

## 🔧 Development

### Adding New Features

1. **API Endpoints**: Add new routes in `app/api/`
2. **Database Models**: Create models in `lib/models/`
3. **Components**: Add components in `components/`
4. **Store Actions**: Update `lib/order-store-api.ts`

### Building for Production

```bash
npm run build
npm start
```

## 🐛 Troubleshooting

### Common Issues

1. **MongoDB Connection Error**

   - Check if MongoDB service is running
   - Verify connection string in `.env.local`
   - Ensure database user has proper permissions

2. **Build Errors**

   - Run `npm run build` to check for TypeScript errors
   - Ensure all environment variables are set

3. **API Errors**
   - Check browser console for detailed error messages
   - Verify API endpoints are accessible

### Debugging

- Use browser DevTools Network tab to monitor API calls
- Check terminal output for server-side errors
- Enable MongoDB logs for database debugging

## 📝 License

This project is licensed under the MIT License.

## 🤝 Contributing

1. Fork the repository
2. Create a feature branch
3. Make your changes
4. Add tests if applicable
5. Submit a pull request

## 📞 Support

If you encounter any issues or need help setting up MongoDB, please check the troubleshooting section or create an issue in the repository.
