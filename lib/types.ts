export type OrderStatus = "Pending" | "Processing" | "Shipped" | "Delivered" | "Cancelled"
export type PaymentStatus = "Paid" | "Unpaid" | "Refunded"
export type Company = "Flipkart" | "Amazon" | "Jio Mart"

export interface Order {
  id: string
  orderNumber: string
  customerName: string
  customerPhone: string
  customerEmail: string
  company: Company
  phoneBrand: string
  phoneModel: string
  quantity: number
  unitPrice: number
  totalAmount: number
  orderDate: Date
  deliveryDate?: Date
  status: OrderStatus
  paymentStatus: PaymentStatus
  shippingAddress: string
  notes?: string
  createdAt: Date
  updatedAt: Date
}

export interface OrderFilters {
  company?: Company
  status?: OrderStatus
  paymentStatus?: PaymentStatus
  dateFrom?: Date
  dateTo?: Date
  minAmount?: number
  maxAmount?: number
}

export interface DashboardStats {
  totalOrders: number
  totalRevenue: number
  pendingOrders: number
  deliveredOrders: number
  averageOrderValue: number
  ordersByCompany: Record<Company, number>
  ordersByStatus: Record<OrderStatus, number>
}
