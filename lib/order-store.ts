"use client"

import { create } from "zustand"
import { persist } from "zustand/middleware"
import type { Order, OrderFilters, DashboardStats } from "./types"

interface OrderStore {
  orders: Order[]
  addOrder: (order: Omit<Order, "id" | "createdAt" | "updatedAt">) => void
  updateOrder: (id: string, order: Partial<Order>) => void
  deleteOrder: (id: string) => void
  getFilteredOrders: (filters: OrderFilters, searchQuery: string) => Order[]
  getDashboardStats: () => DashboardStats
}

export const useOrderStore = create<OrderStore>()(
  persist(
    (set, get) => ({
      orders: [],

      addOrder: (orderData) => {
        const newOrder: Order = {
          ...orderData,
          id: crypto.randomUUID(),
          createdAt: new Date(),
          updatedAt: new Date(),
        }
        set((state) => ({ orders: [...state.orders, newOrder] }))
      },

      updateOrder: (id, orderData) => {
        set((state) => ({
          orders: state.orders.map((order) =>
            order.id === id ? { ...order, ...orderData, updatedAt: new Date() } : order,
          ),
        }))
      },

      deleteOrder: (id) => {
        set((state) => ({
          orders: state.orders.filter((order) => order.id !== id),
        }))
      },

      getFilteredOrders: (filters, searchQuery) => {
        let filtered = get().orders

        // Apply filters
        if (filters.company) {
          filtered = filtered.filter((order) => order.company === filters.company)
        }
        if (filters.status) {
          filtered = filtered.filter((order) => order.status === filters.status)
        }
        if (filters.paymentStatus) {
          filtered = filtered.filter((order) => order.paymentStatus === filters.paymentStatus)
        }
        if (filters.dateFrom) {
          filtered = filtered.filter((order) => new Date(order.orderDate) >= filters.dateFrom!)
        }
        if (filters.dateTo) {
          filtered = filtered.filter((order) => new Date(order.orderDate) <= filters.dateTo!)
        }
        if (filters.minAmount) {
          filtered = filtered.filter((order) => order.totalAmount >= filters.minAmount!)
        }
        if (filters.maxAmount) {
          filtered = filtered.filter((order) => order.totalAmount <= filters.maxAmount!)
        }

        // Apply search
        if (searchQuery) {
          const query = searchQuery.toLowerCase()
          filtered = filtered.filter(
            (order) =>
              order.orderNumber.toLowerCase().includes(query) ||
              order.customerName.toLowerCase().includes(query) ||
              order.customerPhone.includes(query) ||
              order.phoneModel.toLowerCase().includes(query) ||
              order.phoneBrand.toLowerCase().includes(query),
          )
        }

        return filtered
      },

      getDashboardStats: () => {
        const orders = get().orders

        const stats: DashboardStats = {
          totalOrders: orders.length,
          totalRevenue: orders.reduce((sum, order) => sum + order.totalAmount, 0),
          pendingOrders: orders.filter((o) => o.status === "Pending").length,
          deliveredOrders: orders.filter((o) => o.status === "Delivered").length,
          averageOrderValue:
            orders.length > 0 ? orders.reduce((sum, order) => sum + order.totalAmount, 0) / orders.length : 0,
          ordersByCompany: {
            Flipkart: orders.filter((o) => o.company === "Flipkart").length,
            Amazon: orders.filter((o) => o.company === "Amazon").length,
            "Jio Mart": orders.filter((o) => o.company === "Jio Mart").length,
          },
          ordersByStatus: {
            Pending: orders.filter((o) => o.status === "Pending").length,
            Processing: orders.filter((o) => o.status === "Processing").length,
            Shipped: orders.filter((o) => o.status === "Shipped").length,
            Delivered: orders.filter((o) => o.status === "Delivered").length,
            Cancelled: orders.filter((o) => o.status === "Cancelled").length,
          },
        }

        return stats
      },
    }),
    {
      name: "order-storage",
    },
  ),
)
