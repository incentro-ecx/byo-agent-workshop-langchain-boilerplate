/**
 * Database connection test utility.
 * Verifies connectivity to the Neon PostgreSQL database and checks for required tables.
 * Run with: pnpm --filter mcp run test:db
 * @module db/connection.test
 */
import { neon } from "@neondatabase/serverless";
import { env } from "../env";

/**
 * Tests the database connection and reports status.
 * Checks basic connectivity, PostgreSQL version, and table existence.
 */
async function testConnection() {
  const databaseUrl = env.ORDER_DATABASE_URL;

  if (!databaseUrl) {
    console.error("❌ ORDER_DATABASE_URL environment variable is not set");
    console.log("\nAdd it to your .env file:");
    console.log("ORDER_DATABASE_URL=postgresql://user:password@ep-xxx.region.aws.neon.tech/dbname?sslmode=require");
    process.exit(1);
  }

  console.log("🔄 Testing Neon database connection...\n");

  try {
    const sql = neon(databaseUrl);

    // Test basic connectivity
    const result = await sql`SELECT NOW() as current_time, version() as pg_version`;
    const row = result[0];
    if (!row) {
      throw new Error("No result returned from database");
    }
    console.log("✅ Connection successful!");
    console.log(`   Time: ${row.current_time}`);
    console.log(`   PostgreSQL: ${String(row.pg_version).split(",")[0]}`);

    // Check if tables exist
    const tables = await sql`
      SELECT table_name
      FROM information_schema.tables
      WHERE table_schema = 'public'
      AND table_name IN ('products', 'orders', 'order_items')
    `;

    if (tables.length === 0) {
      console.log("\n⚠️  Tables not found. Run the schema to create them:");
      console.log("   Copy contents of db-schema.sql and run in Neon SQL Editor");
    } else {
      console.log(`\n✅ Found tables: ${tables.map((t) => t.table_name).join(", ")}`);
    }
  } catch (error) {
    console.error("❌ Connection failed:", error instanceof Error ? error.message : error);
    process.exit(1);
  }
}

testConnection();
