'use server'

import { orderService } from '@/lib/order-service-server'
import { mockOrders } from '@/lib/mock-data'
import type { Order, OrderFilters, DashboardStats } from '@/lib/types'
import { revalidatePath } from 'next/cache'

export async function getAllOrdersAction(): Promise<Order[]> {
  try {
    return orderService.getAllOrders()
  } catch (error) {
    console.error('Server action error:', error)
    throw new Error('Failed to fetch orders')
  }
}

export async function getFilteredOrdersAction(
  filters: OrderFilters = {},
  searchQuery: string = ''
): Promise<Order[]> {
  try {
    return orderService.getFilteredOrders(filters, searchQuery)
  } catch (error) {
    console.error('Server action error:', error)
    throw new Error('Failed to fetch filtered orders')
  }
}

export async function getOrderByIdAction(id: string): Promise<Order | null> {
  try {
    return orderService.getOrderById(id)
  } catch (error) {
    console.error('Server action error:', error)
    throw new Error('Failed to fetch order')
  }
}

export async function addOrderAction(
  orderData: Omit<Order, "id" | "createdAt" | "updatedAt">
): Promise<Order> {
  try {
    const result = orderService.addOrder(orderData)
    revalidatePath('/')
    revalidatePath('/orders')
    return result
  } catch (error) {
    console.error('Server action error:', error)
    throw error
  }
}

export async function updateOrderAction(
  id: string,
  orderData: Partial<Order>
): Promise<Order> {
  try {
    const result = orderService.updateOrder(id, orderData)
    revalidatePath('/')
    revalidatePath('/orders')
    return result
  } catch (error) {
    console.error('Server action error:', error)
    throw error
  }
}

export async function deleteOrderAction(id: string): Promise<boolean> {
  try {
    const result = orderService.deleteOrder(id)
    revalidatePath('/')
    revalidatePath('/orders')
    return result
  } catch (error) {
    console.error('Server action error:', error)
    throw new Error('Failed to delete order')
  }
}

export async function getDashboardStatsAction(): Promise<DashboardStats> {
  try {
    return orderService.getDashboardStats()
  } catch (error) {
    console.error('Server action error:', error)
    throw new Error('Failed to fetch statistics')
  }
}

export async function seedDatabaseAction(): Promise<{ message: string; ordersCreated: number }> {
  try {
    const ordersCreated = orderService.seedDatabase(mockOrders)
    revalidatePath('/')
    revalidatePath('/orders')
    return {
      message: 'Database seeded successfully',
      ordersCreated
    }
  } catch (error) {
    console.error('Server action error:', error)
    throw new Error('Failed to seed database')
  }
}

export async function clearDatabaseAction(): Promise<{ message: string; deletedCount: number }> {
  try {
    const deletedCount = orderService.clearDatabase()
    revalidatePath('/')
    revalidatePath('/orders')
    return {
      message: 'Database cleared successfully',
      deletedCount
    }
  } catch (error) {
    console.error('Server action error:', error)
    throw new Error('Failed to clear database')
  }
}