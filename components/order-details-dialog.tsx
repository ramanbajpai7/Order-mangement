"use client"

import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog"
import { Badge } from "@/components/ui/badge"
import { Separator } from "@/components/ui/separator"
import type { Order } from "@/lib/types"
import { format } from "date-fns"
import { Calendar, MapPin, Phone, Mail, Package, CreditCard } from "lucide-react"

interface OrderDetailsDialogProps {
  order: Order | null
  open: boolean
  onOpenChange: (open: boolean) => void
}

export function OrderDetailsDialog({ order, open, onOpenChange }: OrderDetailsDialogProps) {
  if (!order) return null

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-2xl max-h-[90vh] overflow-y-auto">
        <DialogHeader>
          <DialogTitle className="text-2xl">Order Details</DialogTitle>
        </DialogHeader>

        <div className="space-y-6">
          {/* Order Header */}
          <div className="flex items-start justify-between">
            <div>
              <h3 className="text-lg font-semibold">{order.orderNumber}</h3>
              <p className="text-sm text-muted-foreground">
                Ordered on {format(new Date(order.orderDate), "MMMM dd, yyyy")}
              </p>
            </div>
            <div className="flex gap-2">
              <Badge variant="secondary" className="text-sm">
                {order.status}
              </Badge>
              <Badge variant="secondary" className="text-sm">
                {order.paymentStatus}
              </Badge>
            </div>
          </div>

          <Separator />

          {/* Customer Information */}
          <div>
            <h4 className="font-semibold mb-3">Customer Information</h4>
            <div className="space-y-2 text-sm">
              <div className="flex items-center gap-2">
                <span className="font-medium min-w-24">Name:</span>
                <span>{order.customerName}</span>
              </div>
              <div className="flex items-center gap-2">
                <Phone className="h-4 w-4 text-muted-foreground" />
                <span className="font-medium min-w-24">Phone:</span>
                <span>{order.customerPhone}</span>
              </div>
              <div className="flex items-center gap-2">
                <Mail className="h-4 w-4 text-muted-foreground" />
                <span className="font-medium min-w-24">Email:</span>
                <span>{order.customerEmail}</span>
              </div>
              <div className="flex items-start gap-2">
                <MapPin className="h-4 w-4 text-muted-foreground mt-0.5" />
                <span className="font-medium min-w-24">Address:</span>
                <span className="flex-1">{order.shippingAddress}</span>
              </div>
            </div>
          </div>

          <Separator />

          {/* Product Information */}
          <div>
            <h4 className="font-semibold mb-3">Product Information</h4>
            <div className="space-y-2 text-sm">
              <div className="flex items-center gap-2">
                <Package className="h-4 w-4 text-muted-foreground" />
                <span className="font-medium min-w-24">Company:</span>
                <span>{order.company}</span>
              </div>
              <div className="flex items-center gap-2">
                <span className="font-medium min-w-24">Brand:</span>
                <span>{order.phoneBrand}</span>
              </div>
              <div className="flex items-center gap-2">
                <span className="font-medium min-w-24">Model:</span>
                <span>{order.phoneModel}</span>
              </div>
              <div className="flex items-center gap-2">
                <span className="font-medium min-w-24">Quantity:</span>
                <span>{order.quantity}</span>
              </div>
              <div className="flex items-center gap-2">
                <span className="font-medium min-w-24">Unit Price:</span>
                <span>₹{order.unitPrice.toLocaleString("en-IN")}</span>
              </div>
            </div>
          </div>

          <Separator />

          {/* Payment Information */}
          <div>
            <h4 className="font-semibold mb-3">Payment Information</h4>
            <div className="space-y-2 text-sm">
              <div className="flex items-center gap-2">
                <CreditCard className="h-4 w-4 text-muted-foreground" />
                <span className="font-medium min-w-24">Status:</span>
                <Badge variant="secondary">{order.paymentStatus}</Badge>
              </div>
              <div className="flex items-center justify-between pt-2 border-t">
                <span className="font-semibold text-base">Total Amount:</span>
                <span className="font-bold text-xl">₹{order.totalAmount.toLocaleString("en-IN")}</span>
              </div>
            </div>
          </div>

          {/* Delivery Information */}
          {order.deliveryDate && (
            <>
              <Separator />
              <div>
                <h4 className="font-semibold mb-3">Delivery Information</h4>
                <div className="flex items-center gap-2 text-sm">
                  <Calendar className="h-4 w-4 text-muted-foreground" />
                  <span className="font-medium">Delivery Date:</span>
                  <span>{format(new Date(order.deliveryDate), "MMMM dd, yyyy")}</span>
                </div>
              </div>
            </>
          )}

          {/* Notes */}
          {order.notes && (
            <>
              <Separator />
              <div>
                <h4 className="font-semibold mb-2">Notes</h4>
                <p className="text-sm text-muted-foreground">{order.notes}</p>
              </div>
            </>
          )}
        </div>
      </DialogContent>
    </Dialog>
  )
}
