"use client";

import { useState } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import * as z from "zod";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { useOrderStore } from "@/lib/order-store-sqlite";
import type { Order, Company, OrderStatus, PaymentStatus } from "@/lib/types";
import { Calendar } from "@/components/ui/calendar";
import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from "@/components/ui/popover";
import { CalendarIcon } from "lucide-react";
import { format } from "date-fns";
import { cn } from "@/lib/utils";

const orderSchema = z.object({
  orderNumber: z.string().min(1, "Order number is required"),
  customerName: z
    .string()
    .min(2, "Customer name must be at least 2 characters"),
  customerPhone: z.string().min(10, "Valid phone number is required"),
  customerEmail: z.string().email("Valid email is required"),
  company: z.enum(["Flipkart", "Amazon", "Jio Mart"]),
  phoneBrand: z.string().min(1, "Phone brand is required"),
  phoneModel: z.string().min(1, "Phone model is required"),
  quantity: z.number().min(1, "Quantity must be at least 1"),
  unitPrice: z.number().min(0, "Unit price must be positive"),
  orderDate: z.date(),
  deliveryDate: z.date().optional(),
  status: z.enum([
    "Pending",
    "Processing",
    "Shipped",
    "Delivered",
    "Cancelled",
  ]),
  paymentStatus: z.enum(["Paid", "Unpaid", "Refunded"]),
  shippingAddress: z.string().min(10, "Shipping address is required"),
  notes: z.string().optional(),
});

type OrderFormData = z.infer<typeof orderSchema>;

interface OrderFormProps {
  order?: Order;
  onSuccess?: () => void;
}

export function OrderForm({ order, onSuccess }: OrderFormProps) {
  const { addOrder, updateOrder } = useOrderStore();
  const [orderDate, setOrderDate] = useState<Date | undefined>(
    order?.orderDate || new Date()
  );
  const [deliveryDate, setDeliveryDate] = useState<Date | undefined>(
    order?.deliveryDate
  );

  const {
    register,
    handleSubmit,
    setValue,
    watch,
    formState: { errors, isSubmitting },
  } = useForm<OrderFormData>({
    resolver: zodResolver(orderSchema),
    defaultValues: order
      ? {
          orderNumber: order.orderNumber,
          customerName: order.customerName,
          customerPhone: order.customerPhone,
          customerEmail: order.customerEmail,
          company: order.company,
          phoneBrand: order.phoneBrand,
          phoneModel: order.phoneModel,
          quantity: order.quantity,
          unitPrice: order.unitPrice,
          orderDate: new Date(order.orderDate),
          deliveryDate: order.deliveryDate
            ? new Date(order.deliveryDate)
            : undefined,
          status: order.status,
          paymentStatus: order.paymentStatus,
          shippingAddress: order.shippingAddress,
          notes: order.notes,
        }
      : {
          orderNumber: `ORD-${new Date().getFullYear()}-${String(
            Math.floor(Math.random() * 10000)
          ).padStart(4, "0")}`,
          orderDate: new Date(),
          status: "Pending",
          paymentStatus: "Unpaid",
          quantity: 1,
          unitPrice: 0,
        },
  });

  const quantity = watch("quantity") || 0;
  const unitPrice = watch("unitPrice") || 0;
  const totalAmount = quantity * unitPrice;

  const onSubmit = async (data: OrderFormData) => {
    try {
      const orderData = {
        ...data,
        totalAmount,
        orderDate: orderDate || new Date(),
        deliveryDate: deliveryDate,
      };

      if (order) {
        updateOrder(order.id, orderData);
      } else {
        addOrder(orderData);
      }

      onSuccess?.();
    } catch (error) {
      console.error("Error saving order:", error);
    }
  };

  return (
    <Card>
      <CardHeader>
        <CardTitle>{order ? "Edit Order" : "Create New Order"}</CardTitle>
        <CardDescription>
          {order
            ? "Update the order details below"
            : "Fill in the details to create a new order"}
        </CardDescription>
      </CardHeader>
      <CardContent>
        <form onSubmit={handleSubmit(onSubmit)} className="space-y-6">
          {/* Order Information */}
          <div className="space-y-4">
            <h3 className="font-semibold text-lg">Order Information</h3>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div className="space-y-2">
                <Label htmlFor="orderNumber">Order Number</Label>
                <Input id="orderNumber" {...register("orderNumber")} />
                {errors.orderNumber && (
                  <p className="text-sm text-destructive">
                    {errors.orderNumber.message}
                  </p>
                )}
              </div>

              <div className="space-y-2">
                <Label htmlFor="company">Company</Label>
                <Select
                  defaultValue={order?.company}
                  onValueChange={(value) =>
                    setValue("company", value as Company)
                  }
                >
                  <SelectTrigger>
                    <SelectValue placeholder="Select company" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="Flipkart">Flipkart</SelectItem>
                    <SelectItem value="Amazon">Amazon</SelectItem>
                    <SelectItem value="Jio Mart">Jio Mart</SelectItem>
                  </SelectContent>
                </Select>
                {errors.company && (
                  <p className="text-sm text-destructive">
                    {errors.company.message}
                  </p>
                )}
              </div>

              <div className="space-y-2">
                <Label htmlFor="orderDate">Order Date</Label>
                <Popover>
                  <PopoverTrigger asChild>
                    <Button
                      variant="outline"
                      className={cn(
                        "w-full justify-start text-left font-normal",
                        !orderDate && "text-muted-foreground"
                      )}
                    >
                      <CalendarIcon className="mr-2 h-4 w-4" />
                      {orderDate ? (
                        format(orderDate, "PPP")
                      ) : (
                        <span>Pick a date</span>
                      )}
                    </Button>
                  </PopoverTrigger>
                  <PopoverContent className="w-auto p-0">
                    <Calendar
                      mode="single"
                      selected={orderDate}
                      onSelect={(date) => {
                        setOrderDate(date);
                        setValue("orderDate", date || new Date());
                      }}
                      initialFocus
                    />
                  </PopoverContent>
                </Popover>
              </div>

              <div className="space-y-2">
                <Label htmlFor="deliveryDate">Delivery Date (Optional)</Label>
                <Popover>
                  <PopoverTrigger asChild>
                    <Button
                      variant="outline"
                      className={cn(
                        "w-full justify-start text-left font-normal",
                        !deliveryDate && "text-muted-foreground"
                      )}
                    >
                      <CalendarIcon className="mr-2 h-4 w-4" />
                      {deliveryDate ? (
                        format(deliveryDate, "PPP")
                      ) : (
                        <span>Pick a date</span>
                      )}
                    </Button>
                  </PopoverTrigger>
                  <PopoverContent className="w-auto p-0">
                    <Calendar
                      mode="single"
                      selected={deliveryDate}
                      onSelect={(date) => {
                        setDeliveryDate(date);
                        setValue("deliveryDate", date);
                      }}
                      initialFocus
                    />
                  </PopoverContent>
                </Popover>
              </div>
            </div>
          </div>

          {/* Customer Information */}
          <div className="space-y-4">
            <h3 className="font-semibold text-lg">Customer Information</h3>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div className="space-y-2">
                <Label htmlFor="customerName">Customer Name</Label>
                <Input id="customerName" {...register("customerName")} />
                {errors.customerName && (
                  <p className="text-sm text-destructive">
                    {errors.customerName.message}
                  </p>
                )}
              </div>

              <div className="space-y-2">
                <Label htmlFor="customerPhone">Phone Number</Label>
                <Input
                  id="customerPhone"
                  {...register("customerPhone")}
                  placeholder="+91 98765 43210"
                />
                {errors.customerPhone && (
                  <p className="text-sm text-destructive">
                    {errors.customerPhone.message}
                  </p>
                )}
              </div>

              <div className="space-y-2 md:col-span-2">
                <Label htmlFor="customerEmail">Email</Label>
                <Input
                  id="customerEmail"
                  type="email"
                  {...register("customerEmail")}
                />
                {errors.customerEmail && (
                  <p className="text-sm text-destructive">
                    {errors.customerEmail.message}
                  </p>
                )}
              </div>

              <div className="space-y-2 md:col-span-2">
                <Label htmlFor="shippingAddress">Shipping Address</Label>
                <Textarea
                  id="shippingAddress"
                  {...register("shippingAddress")}
                  rows={3}
                />
                {errors.shippingAddress && (
                  <p className="text-sm text-destructive">
                    {errors.shippingAddress.message}
                  </p>
                )}
              </div>
            </div>
          </div>

          {/* Product Information */}
          <div className="space-y-4">
            <h3 className="font-semibold text-lg">Product Information</h3>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div className="space-y-2">
                <Label htmlFor="phoneBrand">Phone Brand</Label>
                <Input
                  id="phoneBrand"
                  {...register("phoneBrand")}
                  placeholder="e.g., Samsung, Apple"
                />
                {errors.phoneBrand && (
                  <p className="text-sm text-destructive">
                    {errors.phoneBrand.message}
                  </p>
                )}
              </div>

              <div className="space-y-2">
                <Label htmlFor="phoneModel">Phone Model</Label>
                <Input
                  id="phoneModel"
                  {...register("phoneModel")}
                  placeholder="e.g., Galaxy S24 Ultra"
                />
                {errors.phoneModel && (
                  <p className="text-sm text-destructive">
                    {errors.phoneModel.message}
                  </p>
                )}
              </div>

              <div className="space-y-2">
                <Label htmlFor="quantity">Quantity</Label>
                <Input
                  id="quantity"
                  type="number"
                  {...register("quantity", { valueAsNumber: true })}
                  min="1"
                />
                {errors.quantity && (
                  <p className="text-sm text-destructive">
                    {errors.quantity.message}
                  </p>
                )}
              </div>

              <div className="space-y-2">
                <Label htmlFor="unitPrice">Unit Price (₹)</Label>
                <Input
                  id="unitPrice"
                  type="number"
                  {...register("unitPrice", { valueAsNumber: true })}
                  min="0"
                  step="0.01"
                />
                {errors.unitPrice && (
                  <p className="text-sm text-destructive">
                    {errors.unitPrice.message}
                  </p>
                )}
              </div>

              <div className="space-y-2 md:col-span-2">
                <Label>Total Amount</Label>
                <div className="text-2xl font-bold">
                  ₹{totalAmount.toLocaleString("en-IN")}
                </div>
              </div>
            </div>
          </div>

          {/* Status Information */}
          <div className="space-y-4">
            <h3 className="font-semibold text-lg">Status</h3>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div className="space-y-2">
                <Label htmlFor="status">Order Status</Label>
                <Select
                  defaultValue={order?.status || "Pending"}
                  onValueChange={(value) =>
                    setValue("status", value as OrderStatus)
                  }
                >
                  <SelectTrigger>
                    <SelectValue placeholder="Select status" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="Pending">Pending</SelectItem>
                    <SelectItem value="Processing">Processing</SelectItem>
                    <SelectItem value="Shipped">Shipped</SelectItem>
                    <SelectItem value="Delivered">Delivered</SelectItem>
                    <SelectItem value="Cancelled">Cancelled</SelectItem>
                  </SelectContent>
                </Select>
                {errors.status && (
                  <p className="text-sm text-destructive">
                    {errors.status.message}
                  </p>
                )}
              </div>

              <div className="space-y-2">
                <Label htmlFor="paymentStatus">Payment Status</Label>
                <Select
                  defaultValue={order?.paymentStatus || "Unpaid"}
                  onValueChange={(value) =>
                    setValue("paymentStatus", value as PaymentStatus)
                  }
                >
                  <SelectTrigger>
                    <SelectValue placeholder="Select payment status" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="Paid">Paid</SelectItem>
                    <SelectItem value="Unpaid">Unpaid</SelectItem>
                    <SelectItem value="Refunded">Refunded</SelectItem>
                  </SelectContent>
                </Select>
                {errors.paymentStatus && (
                  <p className="text-sm text-destructive">
                    {errors.paymentStatus.message}
                  </p>
                )}
              </div>
            </div>
          </div>

          {/* Notes */}
          <div className="space-y-2">
            <Label htmlFor="notes">Notes (Optional)</Label>
            <Textarea
              id="notes"
              {...register("notes")}
              rows={3}
              placeholder="Any additional notes..."
            />
          </div>

          <div className="flex gap-4">
            <Button type="submit" disabled={isSubmitting} className="flex-1">
              {isSubmitting
                ? "Saving..."
                : order
                ? "Update Order"
                : "Create Order"}
            </Button>
          </div>
        </form>
      </CardContent>
    </Card>
  );
}
