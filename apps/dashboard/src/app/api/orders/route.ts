/**
 * API route for fetching orders.
 * @module app/api/orders/route
 */
import { NextResponse } from "next/server";
import { getOrders } from "@/lib/queries/orders";

/**
 * GET /api/orders
 * Returns all orders with their line items.
 */
export async function GET() {
  try {
    const orders = await getOrders();
    return NextResponse.json({ orders });
  } catch (error) {
    console.error("Failed to fetch orders:", error);
    return NextResponse.json(
      { error: "Failed to fetch orders" },
      { status: 500 }
    );
  }
}
