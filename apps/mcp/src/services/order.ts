/**
 * Order service for persisting orders to the database.
 * @module services/order
 */
import { createLogger } from "@email-order-intake/logger";
import { db } from "../db";
import type { CreatedOrder, Order, OrderLine, OrderLineItem, OrderLineItemRow } from "../types";

const logger = createLogger("order-service");

/**
 * Submits a new order to the database within a transaction.
 * Creates the order record and all associated line items atomically.
 * @param order - The order to submit containing line items and total price
 * @returns The created order with its generated ID and timestamp
 * @throws {Error} If the database transaction fails (automatically rolled back)
 */
export async function submitOrder(order: Order): Promise<CreatedOrder> {
  logger.debug({ itemCount: order.lineItems.length, totalPrice: order.totalPrice }, "Submitting order to database");
  const sql = db();

  try {
    await sql`BEGIN`;

    const orderResult = (await sql`
      INSERT INTO orders (total_price, customer_name)
      VALUES (${order.totalPrice}, ${order.customerName ?? null})
      RETURNING id, created_at, total_price, customer_name
    `) as OrderLine[];

    const submittedOrder = orderResult[0];
    if (!submittedOrder) {
      throw new Error("Failed to create order");
    }
    const orderId = submittedOrder.id;

    const itemResults: OrderLineItemRow[] = [];
    for (const item of order.lineItems) {
      const result = (await sql`
        INSERT INTO order_items (order_id, menu_number, name, quantity, unit_price)
        VALUES (${orderId}, ${item.id}, ${item.title}, ${item.quantity}, ${item.unitPrice})
        RETURNING id, menu_number, name, quantity, unit_price
      `) as OrderLineItemRow[];
      if (result[0]) {
        itemResults.push(result[0]);
      }
    }

    const lineItems: OrderLineItem[] = itemResults.map((row) => ({
      id: row.menu_number,
      title: row.name,
      quantity: row.quantity,
      unitPrice: row.unit_price,
    }));

    await sql`COMMIT`;

    logger.info({ orderId, itemCount: lineItems.length }, "Order created successfully");

    return {
      id: orderId,
      createdAt: submittedOrder.created_at,
      totalPrice: submittedOrder.total_price,
      customerName: submittedOrder.customer_name,
      lineItems: lineItems,
    };
  } catch (error) {
    await sql`ROLLBACK`;
    logger.error({ err: error }, "Order creation failed, rolled back");
    throw error;
  }
}
