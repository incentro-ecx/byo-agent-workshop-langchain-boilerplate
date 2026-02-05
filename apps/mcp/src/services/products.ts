/**
 * Product service for retrieving product data from the database.
 * @module services/products
 */
import { createLogger } from "@email-order-intake/logger";
import { db } from "../db";
import type { Product, ProductCategory, ProductRow } from "../types";

const logger = createLogger("products-service");

/**
 * Fetches products by their IDs from the database.
 * @param ids - Array of product IDs (menu numbers) to fetch
 * @returns Array of products found (may be fewer than requested if some IDs don't exist)
 * @throws {Error} If the database query fails
 */
export async function getProductsByIds(ids: string[]): Promise<Product[]> {
  if (ids.length === 0) {
    logger.debug("No product IDs provided, returning empty array");
    return [];
  }

  logger.debug({ productIds: ids }, "Fetching products from database");
  const sql = db();

  const rows = (await sql`
    SELECT id, title, description, category, price
    FROM products
    WHERE id = ANY(${ids})
  `) as ProductRow[];

  const products = rows.map((row) => ({
    id: row.id,
    title: row.title,
    description: row.description,
    category: row.category as ProductCategory,
    price: parseFloat(row.price),
  }));

  logger.debug({ requested: ids.length, found: products.length }, "Products fetched");

  return products;
}
