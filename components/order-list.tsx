"use client";

import { useState } from "react";
import { useOrderStore } from "@/lib/order-store-sqlite";
import { OrderTable } from "@/components/order-table";
import { OrderFiltersComponent } from "@/components/order-filters";
import { OrderSearch } from "@/components/order-search";
import { OrderDetailsDialog } from "@/components/order-details-dialog";
import { Button } from "@/components/ui/button";
import { Download, Plus } from "lucide-react";
import type { Order, OrderFilters } from "@/lib/types";
import { exportToCSV, exportToJSON } from "@/lib/utils/export";
import Link from "next/link";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { OrderForm } from "@/components/order-form";

export function OrderList() {
  const { orders, deleteOrder, getFilteredOrders } = useOrderStore();
  const [filters, setFilters] = useState<OrderFilters>({});
  const [searchQuery, setSearchQuery] = useState("");
  const [selectedOrder, setSelectedOrder] = useState<Order | null>(null);
  const [viewOrder, setViewOrder] = useState<Order | null>(null);
  const [editDialogOpen, setEditDialogOpen] = useState(false);

  const filteredOrders = getFilteredOrders(filters, searchQuery);

  const handleEdit = (order: Order) => {
    setSelectedOrder(order);
    setEditDialogOpen(true);
  };

  const handleView = (order: Order) => {
    setViewOrder(order);
  };

  const handleExportCSV = () => {
    exportToCSV(
      filteredOrders,
      `orders-${new Date().toISOString().split("T")[0]}.csv`
    );
  };

  const handleExportJSON = () => {
    exportToJSON(
      filteredOrders,
      `orders-${new Date().toISOString().split("T")[0]}.json`
    );
  };

  const resetFilters = () => {
    setFilters({});
    setSearchQuery("");
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
        <div>
          <h2 className="text-3xl font-bold tracking-tight">Orders</h2>
          <p className="text-muted-foreground">
            Manage and track all your mobile phone orders
          </p>
        </div>
        <div className="flex gap-2">
          <DropdownMenu>
            <DropdownMenuTrigger asChild>
              <Button variant="outline" className="gap-2 bg-transparent">
                <Download className="h-4 w-4" />
                Export
              </Button>
            </DropdownMenuTrigger>
            <DropdownMenuContent align="end">
              <DropdownMenuLabel>Export Format</DropdownMenuLabel>
              <DropdownMenuSeparator />
              <DropdownMenuItem onClick={handleExportCSV}>
                Export as CSV
              </DropdownMenuItem>
              <DropdownMenuItem onClick={handleExportJSON}>
                Export as JSON
              </DropdownMenuItem>
            </DropdownMenuContent>
          </DropdownMenu>
          <Link href="/orders/new">
            <Button className="gap-2">
              <Plus className="h-4 w-4" />
              New Order
            </Button>
          </Link>
        </div>
      </div>

      {/* Search and Filters */}
      <div className="flex flex-col gap-4">
        <div className="flex flex-col sm:flex-row gap-4">
          <OrderSearch value={searchQuery} onChange={setSearchQuery} />
        </div>
        <OrderFiltersComponent
          filters={filters}
          onFiltersChange={setFilters}
          onReset={resetFilters}
        />
      </div>

      {/* Results Count */}
      <div className="flex items-center justify-between">
        <p className="text-sm text-muted-foreground">
          Showing {filteredOrders.length} of {orders.length} orders
        </p>
      </div>

      {/* Orders Table */}
      <OrderTable
        orders={filteredOrders}
        onEdit={handleEdit}
        onDelete={deleteOrder}
        onView={handleView}
      />

      {/* Edit Dialog */}
      <Dialog open={editDialogOpen} onOpenChange={setEditDialogOpen}>
        <DialogContent className="max-w-4xl max-h-[90vh] overflow-y-auto">
          <DialogHeader>
            <DialogTitle>Edit Order</DialogTitle>
          </DialogHeader>
          {selectedOrder && (
            <OrderForm
              order={selectedOrder}
              onSuccess={() => {
                setEditDialogOpen(false);
                setSelectedOrder(null);
              }}
            />
          )}
        </DialogContent>
      </Dialog>

      {/* View Details Dialog */}
      <OrderDetailsDialog
        order={viewOrder}
        open={!!viewOrder}
        onOpenChange={(open) => !open && setViewOrder(null)}
      />
    </div>
  );
}
