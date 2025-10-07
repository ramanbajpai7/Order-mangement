import { statements } from '@/lib/sqlite'
import type { Order, OrderFilters, DashboardStats } from './types'
import { randomUUID } from 'crypto'

// Server-side order service
export class OrderService {
  
  // Generate a unique order number
  private generateOrderNumber(): string {
    const year = new Date().getFullYear()
    const randomNum = Math.floor(Math.random() * 10000).toString().padStart(4, '0')
    return `ORD-${year}-${randomNum}`
  }

  // Convert database row to Order object
  private mapRowToOrder(row: any): Order {
    return {
      id: row.id,
      orderNumber: row.orderNumber,
      customerName: row.customerName,
      customerPhone: row.customerPhone,
      customerEmail: row.customerEmail,
      company: row.company,
      phoneBrand: row.phoneBrand,
      phoneModel: row.phoneModel,
      quantity: row.quantity,
      unitPrice: row.unitPrice,
      totalAmount: row.totalAmount,
      orderDate: new Date(row.orderDate),
      deliveryDate: row.deliveryDate ? new Date(row.deliveryDate) : undefined,
      status: row.status,
      paymentStatus: row.paymentStatus,
      shippingAddress: row.shippingAddress,
      notes: row.notes,
      createdAt: new Date(row.createdAt),
      updatedAt: new Date(row.updatedAt)
    }
  }

  // Get all orders
  getAllOrders(): Order[] {
    try {
      const rows = statements.getAllOrders.all()
      return rows.map(row => this.mapRowToOrder(row))
    } catch (error) {
      console.error('Error getting all orders:', error)
      throw new Error('Failed to fetch orders')
    }
  }

  // Get filtered orders
  getFilteredOrders(filters: OrderFilters = {}, searchQuery: string = ''): Order[] {
    try {
      const company = filters.company || null
      const status = filters.status || null
      const paymentStatus = filters.paymentStatus || null
      const search = searchQuery || null

      const rows = statements.getFilteredOrders.all(
        company, company,
        status, status,
        paymentStatus, paymentStatus,
        search, search, search, search, search, search
      )

      let filtered = rows.map(row => this.mapRowToOrder(row))

      // Apply additional filters that can't be done in SQL easily
      if (filters.dateFrom) {
        filtered = filtered.filter(order => new Date(order.orderDate) >= filters.dateFrom!)
      }
      if (filters.dateTo) {
        filtered = filtered.filter(order => new Date(order.orderDate) <= filters.dateTo!)
      }
      if (filters.minAmount) {
        filtered = filtered.filter(order => order.totalAmount >= filters.minAmount!)
      }
      if (filters.maxAmount) {
        filtered = filtered.filter(order => order.totalAmount <= filters.maxAmount!)
      }

      return filtered
    } catch (error) {
      console.error('Error getting filtered orders:', error)
      throw new Error('Failed to fetch filtered orders')
    }
  }

  // Get order by ID
  getOrderById(id: string): Order | null {
    try {
      const row = statements.getOrderById.get(id)
      return row ? this.mapRowToOrder(row) : null
    } catch (error) {
      console.error('Error getting order by ID:', error)
      throw new Error('Failed to fetch order')
    }
  }

  // Create a new order
  addOrder(orderData: Omit<Order, "id" | "createdAt" | "updatedAt">): Order {
    try {
      const id = randomUUID()
      const now = new Date().toISOString()
      const orderNumber = orderData.orderNumber || this.generateOrderNumber()

      statements.insertOrder.run(
        id,
        orderNumber,
        orderData.customerName,
        orderData.customerPhone,
        orderData.customerEmail,
        orderData.company,
        orderData.phoneBrand,
        orderData.phoneModel,
        orderData.quantity,
        orderData.unitPrice,
        orderData.totalAmount,
        orderData.orderDate.toISOString(),
        orderData.deliveryDate?.toISOString() || null,
        orderData.status,
        orderData.paymentStatus,
        orderData.shippingAddress,
        orderData.notes || null,
        now,
        now
      )

      const newOrder = this.getOrderById(id)
      if (!newOrder) {
        throw new Error('Failed to retrieve created order')
      }

      return newOrder
    } catch (error) {
      console.error('Error adding order:', error)
      if (error instanceof Error && error.message.includes('UNIQUE constraint failed')) {
        throw new Error('Order number already exists')
      }
      throw new Error('Failed to create order')
    }
  }

  // Update an order
  updateOrder(id: string, orderData: Partial<Order>): Order {
    try {
      const existingOrder = this.getOrderById(id)
      if (!existingOrder) {
        throw new Error('Order not found')
      }

      const updatedOrder = { ...existingOrder, ...orderData }
      const now = new Date().toISOString()

      statements.updateOrder.run(
        updatedOrder.orderNumber,
        updatedOrder.customerName,
        updatedOrder.customerPhone,
        updatedOrder.customerEmail,
        updatedOrder.company,
        updatedOrder.phoneBrand,
        updatedOrder.phoneModel,
        updatedOrder.quantity,
        updatedOrder.unitPrice,
        updatedOrder.totalAmount,
        updatedOrder.orderDate.toISOString(),
        updatedOrder.deliveryDate?.toISOString() || null,
        updatedOrder.status,
        updatedOrder.paymentStatus,
        updatedOrder.shippingAddress,
        updatedOrder.notes || null,
        now,
        id
      )

      const result = this.getOrderById(id)
      if (!result) {
        throw new Error('Failed to retrieve updated order')
      }

      return result
    } catch (error) {
      console.error('Error updating order:', error)
      throw new Error('Failed to update order')
    }
  }

  // Delete an order
  deleteOrder(id: string): boolean {
    try {
      const result = statements.deleteOrder.run(id)
      return result.changes > 0
    } catch (error) {
      console.error('Error deleting order:', error)
      throw new Error('Failed to delete order')
    }
  }

  // Get dashboard statistics
  getDashboardStats(): DashboardStats {
    try {
      const row = statements.getStats.get() as any
      
      return {
        totalOrders: row.totalOrders,
        totalRevenue: row.totalRevenue,
        pendingOrders: row.pendingOrders,
        deliveredOrders: row.deliveredOrders,
        averageOrderValue: row.averageOrderValue,
        ordersByCompany: {
          Flipkart: row.flipkartOrders,
          Amazon: row.amazonOrders,
          "Jio Mart": row.jioMartOrders,
        },
        ordersByStatus: {
          Pending: row.pendingOrders,
          Processing: row.processingOrders,
          Shipped: row.shippedOrders,
          Delivered: row.deliveredOrders,
          Cancelled: row.cancelledOrders,
        },
      }
    } catch (error) {
      console.error('Error getting dashboard stats:', error)
      throw new Error('Failed to fetch statistics')
    }
  }

  // Seed database with mock data
  seedDatabase(mockOrders: Omit<Order, "id" | "createdAt" | "updatedAt">[]): number {
    try {
      // Clear existing orders
      statements.deleteAllOrders.run()

      // Insert mock orders
      let inserted = 0
      for (const orderData of mockOrders) {
        try {
          this.addOrder(orderData)
          inserted++
        } catch (error) {
          console.warn('Failed to insert mock order:', error)
        }
      }

      return inserted
    } catch (error) {
      console.error('Error seeding database:', error)
      throw new Error('Failed to seed database')
    }
  }

  // Clear all orders
  clearDatabase(): number {
    try {
      const result = statements.deleteAllOrders.run()
      return result.changes
    } catch (error) {
      console.error('Error clearing database:', error)
      throw new Error('Failed to clear database')
    }
  }
}

// Create a singleton instance
export const orderService = new OrderService()