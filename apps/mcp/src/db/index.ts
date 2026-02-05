/**
 * Database connection singleton for Neon PostgreSQL.
 * Provides a lazy-initialized connection that is reused across the application.
 * @module db
 */
import { neon } from "@neondatabase/serverless";
import { env } from "../env";

/** Cached database connection instance */
let _sql: ReturnType<typeof neon> | null = null;

/**
 * Returns the database connection, initializing it on first call.
 * Uses the singleton pattern to ensure only one connection is created.
 * @returns Neon SQL tagged template function for executing queries
 * @throws {Error} If ORDER_DATABASE_URL environment variable is not set
 */
export const db = () => {
  if (!_sql) {
    const url = env.ORDER_DATABASE_URL;
    if (!url) {
      throw new Error("ORDER_DATABASE_URL environment variable is not set");
    }
    _sql = neon(url);
  }
  return _sql;
};
