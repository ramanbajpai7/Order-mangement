"use client"

import { useState, useEffect } from "react"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { useOrderStore } from "@/lib/order-store-sqlite"
import { Bar, BarChart, ResponsiveContainer, XAxis, YAxis, Cell, Pie, PieChart } from "recharts"
import { ChartContainer, ChartTooltip, ChartTooltipContent } from "@/components/ui/chart"
import type { DashboardStats } from "@/lib/types"

export function DashboardCharts() {
  const { getDashboardStats } = useOrderStore()
  const [stats, setStats] = useState<DashboardStats | null>(null)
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

  if (loading || !stats) {
    return (
      <div className="grid gap-4 md:grid-cols-2">
        <Card>
          <CardHeader>
            <CardTitle>Loading...</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="h-[300px] flex items-center justify-center">
              <p className="text-muted-foreground">Loading chart data...</p>
            </div>
          </CardContent>
        </Card>
        <Card>
          <CardHeader>
            <CardTitle>Loading...</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="h-[300px] flex items-center justify-center">
              <p className="text-muted-foreground">Loading chart data...</p>
            </div>
          </CardContent>
        </Card>
      </div>
    )
  }

  const companyData = [
    { name: "Flipkart", orders: stats.ordersByCompany.Flipkart, fill: "hsl(var(--chart-1))" },
    { name: "Amazon", orders: stats.ordersByCompany.Amazon, fill: "hsl(var(--chart-2))" },
    { name: "Jio Mart", orders: stats.ordersByCompany["Jio Mart"], fill: "hsl(var(--chart-3))" },
  ]

  const statusData = [
    { name: "Pending", value: stats.ordersByStatus.Pending, fill: "hsl(var(--chart-1))" },
    { name: "Processing", value: stats.ordersByStatus.Processing, fill: "hsl(var(--chart-2))" },
    { name: "Shipped", value: stats.ordersByStatus.Shipped, fill: "hsl(var(--chart-3))" },
    { name: "Delivered", value: stats.ordersByStatus.Delivered, fill: "hsl(var(--chart-4))" },
    { name: "Cancelled", value: stats.ordersByStatus.Cancelled, fill: "hsl(var(--chart-5))" },
  ].filter((item) => item.value > 0)

  return (
    <div className="grid gap-4 md:grid-cols-2">
      {/* Orders by Company */}
      <Card>
        <CardHeader>
          <CardTitle>Orders by Company</CardTitle>
          <CardDescription>Distribution of orders across platforms</CardDescription>
        </CardHeader>
        <CardContent>
          <ChartContainer
            config={{
              orders: {
                label: "Orders",
                color: "hsl(var(--chart-1))",
              },
            }}
            className="h-[300px]"
          >
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={companyData}>
                <XAxis dataKey="name" />
                <YAxis />
                <ChartTooltip content={<ChartTooltipContent />} />
                <Bar dataKey="orders" radius={[8, 8, 0, 0]}>
                  {companyData.map((entry, index) => (
                    <Cell key={`cell-${index}`} fill={entry.fill} />
                  ))}
                </Bar>
              </BarChart>
            </ResponsiveContainer>
          </ChartContainer>
        </CardContent>
      </Card>

      {/* Orders by Status */}
      <Card>
        <CardHeader>
          <CardTitle>Orders by Status</CardTitle>
          <CardDescription>Current status distribution</CardDescription>
        </CardHeader>
        <CardContent>
          <ChartContainer
            config={{
              value: {
                label: "Orders",
                color: "hsl(var(--chart-1))",
              },
            }}
            className="h-[300px]"
          >
            <ResponsiveContainer width="100%" height="100%">
              <PieChart>
                <Pie
                  data={statusData}
                  cx="50%"
                  cy="50%"
                  labelLine={false}
                  label={({ name, percent }) => `${name} ${(percent * 100).toFixed(0)}%`}
                  outerRadius={80}
                  fill="#8884d8"
                  dataKey="value"
                >
                  {statusData.map((entry, index) => (
                    <Cell key={`cell-${index}`} fill={entry.fill} />
                  ))}
                </Pie>
                <ChartTooltip content={<ChartTooltipContent />} />
              </PieChart>
            </ResponsiveContainer>
          </ChartContainer>
        </CardContent>
      </Card>
    </div>
  )
}
