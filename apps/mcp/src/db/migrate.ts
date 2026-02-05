/**
 * Database migration script for creating the schema.
 * Creates products, orders, and order_items tables if they don't exist.
 * Run with: pnpm --filter mcp run migrate
 * @module db/migrate
 */
import { createLogger } from "@email-order-intake/logger";
import "dotenv/config";
import { neon } from "@neondatabase/serverless";
import { env } from "../env";

const logger = createLogger("migrate");

/**
 * Executes database migrations within a transaction.
 * Creates all required tables and indexes, rolling back on any failure.
 */
async function migrate() {
  const databaseUrl = env.ORDER_DATABASE_URL;
  if (!databaseUrl) {
    logger.error("ORDER_DATABASE_URL not set");
    process.exit(1);
  }

  const sql = neon(databaseUrl);

  logger.info("Creating tables...");

  try {
    await sql`BEGIN`;

    // Create products table
    await sql`
      CREATE TABLE IF NOT EXISTS products (
        id VARCHAR(50) PRIMARY KEY,
        title VARCHAR(255) NOT NULL,
        description TEXT,
        category VARCHAR(50) NOT NULL CHECK (category IN ('soep', 'voorgerecht', 'hoofdgerecht')),
        price DECIMAL(10, 2) NOT NULL CHECK (price >= 0)
      )
    `;
    logger.info("products table created");

    // Create orders table
    await sql`
      CREATE TABLE IF NOT EXISTS orders (
        id SERIAL PRIMARY KEY,
        created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
        total_price DECIMAL(10, 2) NOT NULL CHECK (total_price >= 0),
        customer_name VARCHAR(255)
      )
    `;
    logger.info("orders table created");

    // Create order_items table
    await sql`
      CREATE TABLE IF NOT EXISTS order_items (
        id SERIAL PRIMARY KEY,
        order_id INTEGER NOT NULL REFERENCES orders(id) ON DELETE CASCADE,
        menu_number VARCHAR(50) NOT NULL,
        name VARCHAR(255) NOT NULL,
        quantity INTEGER NOT NULL CHECK (quantity > 0),
        unit_price DECIMAL(10, 2) NOT NULL CHECK (unit_price >= 0)
      )
    `;
    logger.info("order_items table created");

    // Create index
    await sql`
      CREATE INDEX IF NOT EXISTS idx_order_items_order_id ON order_items(order_id)
    `;
    logger.info("index created");

    await sql`COMMIT`;
    logger.info("Migration complete!");
  } catch (error) {
    await sql`ROLLBACK`;
    logger.error({ err: error }, "Migration failed, rolled back");
    process.exit(1);
  }
}

migrate().catch((err) => logger.error({ err }, "Migration error"));
