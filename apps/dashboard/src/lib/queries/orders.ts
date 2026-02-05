/**
 * Orders query function for fetching orders with their line items.
 * @module lib/queries/orders
 */
import { db } from "../db";
import type { Order, OrderItem, OrderWithItemsRow } from "../types";

/**
 * Fetches all orders with their line items from the database.
 * Orders are sorted by creation date (newest first).
 * @returns Array of orders with nested items
 */
export async function getOrders(): Promise<Order[]> {
  const sql = db();

  // Query orders with LEFT JOIN to get items (orders without items still appear)
  const rows = (await sql`
    SELECT 
      o.id as order_id,
      o.created_at,
      o.total_price,
      o.customer_name,
      oi.menu_number,
      oi.name as item_name,
      oi.quantity,
      oi.unit_price
    FROM orders o
    LEFT JOIN order_items oi ON o.id = oi.order_id
    ORDER BY o.created_at DESC, oi.id ASC
  `) as OrderWithItemsRow[];

  // Group rows by order
  const ordersMap = new Map<number, Order>();

  for (const row of rows) {
    if (!ordersMap.has(row.order_id)) {
      ordersMap.set(row.order_id, {
        id: row.order_id,
        createdAt: row.created_at,
        totalPrice: parseFloat(row.total_price),
        customerName: row.customer_name,
        items: [],
      });
    }

    // Add item if it exists (LEFT JOIN may have null items)
    if (row.menu_number && row.item_name && row.quantity && row.unit_price) {
      const order = ordersMap.get(row.order_id)!;
      const item: OrderItem = {
        menuNumber: row.menu_number,
        name: row.item_name,
        quantity: row.quantity,
        unitPrice: parseFloat(row.unit_price),
      };
      order.items.push(item);
    }
  }

  return Array.from(ordersMap.values());
}
