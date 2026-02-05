/**
 * TypeScript types for orders data.
 * @module lib/types
 */

/**
 * Single item in an order.
 */
export interface OrderItem {
  menuNumber: string;
  name: string;
  quantity: number;
  unitPrice: number;
}

/**
 * Order with its line items.
 */
export interface Order {
  id: number;
  createdAt: string;
  totalPrice: number;
  customerName: string | null;
  items: OrderItem[];
}

/**
 * Database row type for orders with items JOIN.
 * Uses snake_case to match PostgreSQL column naming conventions.
 */
export interface OrderWithItemsRow {
  order_id: number;
  created_at: string;
  total_price: string;
  customer_name: string | null;
  menu_number: string | null;
  item_name: string | null;
  quantity: number | null;
  unit_price: string | null;
}
