"use client"

import { useState, useEffect } from "react"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { useOrderStore } from "@/lib/order-store-sqlite"
import { Package, DollarSign, Clock, CheckCircle, TrendingUp } from "lucide-react"
import type { DashboardStats as StatsType } from "@/lib/types"

export function DashboardStats() {
  const { getDashboardStats } = useOrderStore()
  const [stats, setStats] = useState<StatsType>({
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
  })
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    const fetchStats = async () => {
      try {
        const data = await getDashboardStats()
        setStats(data)
      } catch (error) {
        console.error('Error fetching stats:', error)
      } finally {
        setLoading(false)
      }
    }

    fetchStats()
  }, [getDashboardStats])

  const statCards = [
    {
      title: "Total Orders",
      value: loading ? "..." : stats.totalOrders,
      icon: Package,
      description: "All time orders",
      color: "text-blue-600",
    },
    {
      title: "Total Revenue",
      value: loading ? "..." : `₹${stats.totalRevenue.toLocaleString("en-IN")}`,
      icon: DollarSign,
      description: "Total earnings",
      color: "text-green-600",
    },
    {
      title: "Pending Orders",
      value: loading ? "..." : stats.pendingOrders,
      icon: Clock,
      description: "Awaiting processing",
      color: "text-yellow-600",
    },
    {
      title: "Delivered Orders",
      value: loading ? "..." : stats.deliveredOrders,
      icon: CheckCircle,
      description: "Successfully completed",
      color: "text-emerald-600",
    },
    {
      title: "Average Order Value",
      value: loading ? "..." : `₹${Math.round(stats.averageOrderValue).toLocaleString("en-IN")}`,
      icon: TrendingUp,
      description: "Per order average",
      color: "text-purple-600",
    },
  ]

  return (
    <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-5">
      {statCards.map((stat) => {
        const Icon = stat.icon
        return (
          <Card key={stat.title}>
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">{stat.title}</CardTitle>
              <Icon className={`h-4 w-4 ${stat.color}`} />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">{stat.value}</div>
              <p className="text-xs text-muted-foreground">{stat.description}</p>
            </CardContent>
          </Card>
        )
      })}
    </div>
  )
}
