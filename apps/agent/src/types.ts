/**
 * Type definitions for the order intake agent.
 * Contains types for order items, line items, and agent state.
 * @module types
 */

/**
 * Represents an item extracted from the email before product lookup.
 * Contains only the product ID and quantity from the customer's request.
 */
export type OrderItem = {
  productId: string;
  quantity: number;
};

/**
 * Represents an enriched line item after MCP product lookup.
 * Contains full product details including title and price.
 */
export type LineItem = {
  id: string;
  title: string;
  quantity: number;
  unitPrice: number;
};

/**
 * Represents the result of a successful order submission.
 */
export type OrderResult = {
  orderId: string;
  totalPrice: number;
};

/**
 * Represents the state of the order processing pipeline.
 * Passed between pipeline nodes and accumulates data through processing.
 *
 * TODO: You don't have to use this example, but this might point you in the
 * right direction.
 */
export type AgentState = {
  emailText: string;
  customerEmail: string;
  customerName?: string | null;
  isOrder?: boolean;
  orderItems: OrderItem[];
  lineItems: LineItem[];
  orderResult?: OrderResult | null;
  status: "pending" | "processing" | "success" | "not_order" | "error";
  errorMessage?: string;
};
