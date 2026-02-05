/**
 * Single item in an order.
 */
export interface OrderLineItem {
  id: string;
  title: string;
  quantity: number;
  unitPrice: number;
}

/**
 * Customer order to be submitted.
 */
export interface Order {
  lineItems: OrderLineItem[];
  totalPrice: number;
  customerName?: string;
}

/**
 * Order after it has been persisted to the database.
 */
export interface CreatedOrder {
  id: number;
  createdAt: Date;
  totalPrice: number;
  customerName: string | null;
  lineItems: OrderLineItem[];
}

/**
 * Database row type for orders table.
 * Uses snake_case to match PostgreSQL column naming conventions.
 */
export interface OrderLine {
  id: number;
  created_at: Date;
  total_price: number;
  customer_name: string | null;
}

/**
 * Database row type for order_items table.
 * Uses snake_case to match PostgreSQL column naming conventions.
 */
export interface OrderLineItemRow {
  id: number;
  menu_number: string;
  name: string;
  quantity: number;
  unit_price: number;
}

/** Available product categories in the menu */
export type ProductCategory = "pizza" | "calzone" | "dessert";

/**
 * Represents a product in the menu.
 */
export interface Product {
  id: string;
  title: string;
  description: string | null;
  category: ProductCategory;
  price: number;
}

/**
 * Database row type for products table.
 * Uses snake_case to match PostgreSQL column naming conventions.
 * Note: price is a string because DECIMAL is returned as string from PostgreSQL.
 */
export interface ProductRow {
  id: string;
  title: string;
  description: string | null;
  category: string;
  price: string;
}
