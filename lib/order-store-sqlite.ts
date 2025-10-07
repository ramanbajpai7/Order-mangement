"use client"

import { create } from "zustand"
import type { Order, OrderFilters, DashboardStats } from "./types"
import {
  getAllOrdersAction,
  getFilteredOrdersAction,
  addOrderAction,
  updateOrderAction,
  deleteOrderAction,
  getDashboardStatsAction,
  seedDatabaseAction,
  clearDatabaseAction
} from './order-actions'

interface OrderStore {
  orders: Order[]
  loading: boolean
  error: string | null
  // Actions
  fetchOrders: (filters?: OrderFilters, searchQuery?: string) => Promise<void>
  addOrder: (order: Omit<Order, "id" | "createdAt" | "updatedAt">) => Promise<void>
  updateOrder: (id: string, order: Partial<Order>) => Promise<void>
  deleteOrder: (id: string) => Promise<void>
  getFilteredOrders: (filters: OrderFilters, searchQuery: string) => Order[]
  getDashboardStats: () => Promise<DashboardStats>
  seedDatabase: () => Promise<void>
  clearDatabase: () => Promise<void>
}

export const useOrderStore = create<OrderStore>((set, get) => ({
  orders: [],
  loading: false,
  error: null,

  fetchOrders: async (filters = {}, searchQuery = "") => {
    set({ loading: true, error: null })
    try {
      const orders = await getFilteredOrdersAction(filters, searchQuery)
      set({ orders, loading: false })
    } catch (error) {
      set({ error: error instanceof Error ? error.message : 'Unknown error', loading: false })
    }
  },

  addOrder: async (orderData) => {
    set({ loading: true, error: null })
    try {
      const newOrder = await addOrderAction(orderData)
      set((state) => ({
        orders: [newOrder, ...state.orders],
        loading: false
      }))
    } catch (error) {
      set({ error: error instanceof Error ? error.message : 'Unknown error', loading: false })
      throw error
    }
  },

  updateOrder: async (id, orderData) => {
    set({ loading: true, error: null })
    try {
      const updatedOrder = await updateOrderAction(id, orderData)
      set((state) => ({
        orders: state.orders.map((order) =>
          order.id === id ? updatedOrder : order
        ),
        loading: false
      }))
    } catch (error) {
      set({ error: error instanceof Error ? error.message : 'Unknown error', loading: false })
      throw error
    }
  },

  deleteOrder: async (id) => {
    set({ loading: true, error: null })
    try {
      await deleteOrderAction(id)
      set((state) => ({
        orders: state.orders.filter((order) => order.id !== id),
        loading: false
      }))
    } catch (error) {
      set({ error: error instanceof Error ? error.message : 'Unknown error', loading: false })
      throw error
    }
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
          order.phoneBrand.toLowerCase().includes(query)
      )
    }

    return filtered
  },

  getDashboardStats: async () => {
    try {
      return await getDashboardStatsAction()
    } catch (error) {
      set({ error: error instanceof Error ? error.message : 'Unknown error' })
      // Return default stats if action fails
      return {
        totalOrders: 0,
        totalRevenue: 0,
        pendingOrders: 0,
        deliveredOrders: 0,
        averageOrderValue: 0,
        ordersByCompany: {
          Flipkart: 0,
          Amazon: 0,
          "Jio Mart": 0,
        },
        ordersByStatus: {
          Pending: 0,
          Processing: 0,
          Shipped: 0,
          Delivered: 0,
          Cancelled: 0,
        },
      }
    }
  },

  seedDatabase: async () => {
    set({ loading: true, error: null })
    try {
      await seedDatabaseAction()
      // Refresh orders after seeding
      await get().fetchOrders()
    } catch (error) {
      set({ error: error instanceof Error ? error.message : 'Unknown error', loading: false })
      throw error
    }
  },

  clearDatabase: async () => {
    set({ loading: true, error: null })
    try {
      await clearDatabaseAction()
      set({ orders: [], loading: false })
    } catch (error) {
      set({ error: error instanceof Error ? error.message : 'Unknown error', loading: false })
      throw error
    }
  },
}))