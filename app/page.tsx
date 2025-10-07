"use client";

import { useEffect, useState } from "react";
import { DashboardStats } from "@/components/dashboard-stats";
import { DashboardCharts } from "@/components/dashboard-charts";
import { RecentOrders } from "@/components/recent-orders";
import { Button } from "@/components/ui/button";
import { Plus, Database, Trash2 } from "lucide-react";
import Link from "next/link";
import { useOrderStore } from "@/lib/order-store-sqlite";
import { toast } from "sonner";

export default function DashboardPage() {
  const { orders, fetchOrders, seedDatabase, clearDatabase, loading } =
    useOrderStore();
  const [isSeeding, setIsSeeding] = useState(false);
  const [isClearing, setIsClearing] = useState(false);

  useEffect(() => {
    // Fetch orders from API on page load
    fetchOrders();
  }, [fetchOrders]);

  const handleSeedDatabase = async () => {
    setIsSeeding(true);
    try {
      await seedDatabase();
      toast.success("Database seeded successfully with mock data!");
    } catch (error) {
      toast.error("Failed to seed database");
      console.error(error);
    } finally {
      setIsSeeding(false);
    }
  };

  const handleClearDatabase = async () => {
    if (
      window.confirm(
        "Are you sure you want to clear all orders? This cannot be undone."
      )
    ) {
      setIsClearing(true);
      try {
        await clearDatabase();
        toast.success("Database cleared successfully!");
      } catch (error) {
        toast.error("Failed to clear database");
        console.error(error);
      } finally {
        setIsClearing(false);
      }
    }
  };

  return (
    <div className="space-y-8">
      {/* Header */}
      <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-4xl font-bold tracking-tight">Dashboard</h1>
          <p className="text-muted-foreground">
            Welcome to your Order Management Platform
          </p>
        </div>
        <div className="flex gap-2">
          {orders.length === 0 && (
            <Button
              onClick={handleSeedDatabase}
              disabled={isSeeding || loading}
              variant="outline"
              className="gap-2"
            >
              <Database className="h-4 w-4" />
              {isSeeding ? "Seeding..." : "Seed Data"}
            </Button>
          )}
          <Button
            onClick={handleClearDatabase}
            disabled={isClearing || loading || orders.length === 0}
            variant="outline"
            className="gap-2"
          >
            <Trash2 className="h-4 w-4" />
            {isClearing ? "Clearing..." : "Clear Data"}
          </Button>
          <Link href="/orders/new">
            <Button className="gap-2">
              <Plus className="h-4 w-4" />
              New Order
            </Button>
          </Link>
        </div>
      </div>

      {loading && orders.length === 0 ? (
        <div className="text-center py-8">
          <p className="text-muted-foreground">
            Loading orders from database...
          </p>
        </div>
      ) : (
        <>
          {/* Stats Cards */}
          <DashboardStats />

          {/* Charts */}
          <DashboardCharts />

          {/* Recent Orders */}
          <RecentOrders />
        </>
      )}
    </div>
  );
}
