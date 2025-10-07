import type { Order } from "../types"

export function exportToCSV(orders: Order[], filename = "orders.csv") {
  const headers = [
    "Order Number",
    "Customer Name",
    "Phone",
    "Email",
    "Company",
    "Brand",
    "Model",
    "Quantity",
    "Unit Price",
    "Total Amount",
    "Order Date",
    "Delivery Date",
    "Status",
    "Payment Status",
    "Shipping Address",
    "Notes",
  ]

  const rows = orders.map((order) => [
    order.orderNumber,
    order.customerName,
    order.customerPhone,
    order.customerEmail,
    order.company,
    order.phoneBrand,
    order.phoneModel,
    order.quantity,
    order.unitPrice,
    order.totalAmount,
    new Date(order.orderDate).toLocaleDateString(),
    order.deliveryDate ? new Date(order.deliveryDate).toLocaleDateString() : "",
    order.status,
    order.paymentStatus,
    order.shippingAddress,
    order.notes || "",
  ])

  const csvContent = [
    headers.join(","),
    ...rows.map((row) => row.map((cell) => `"${String(cell).replace(/"/g, '""')}"`).join(",")),
  ].join("\n")

  const blob = new Blob([csvContent], { type: "text/csv;charset=utf-8;" })
  const link = document.createElement("a")
  const url = URL.createObjectURL(blob)

  link.setAttribute("href", url)
  link.setAttribute("download", filename)
  link.style.visibility = "hidden"
  document.body.appendChild(link)
  link.click()
  document.body.removeChild(link)
}

export function exportToJSON(orders: Order[], filename = "orders.json") {
  const jsonContent = JSON.stringify(orders, null, 2)
  const blob = new Blob([jsonContent], { type: "application/json" })
  const link = document.createElement("a")
  const url = URL.createObjectURL(blob)

  link.setAttribute("href", url)
  link.setAttribute("download", filename)
  link.style.visibility = "hidden"
  document.body.appendChild(link)
  link.click()
  document.body.removeChild(link)
}
