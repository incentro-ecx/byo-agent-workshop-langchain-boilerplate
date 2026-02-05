/**
 * Environment configuration with Zod validation.
 * Validates and exports typed environment variables for the MCP server.
 * @module env
 */
import { createLogger } from "@email-order-intake/logger";
import "dotenv/config";
import { z } from "zod";

const logger = createLogger("env");

/** Zod schema for validating required environment variables */
const schema = z.object({
  MCP_PORT: z
    .string()
    .transform((val) => parseInt(val, 10))
    .pipe(z.coerce.number().int().positive()),
  MCP_API_KEY: z.string().min(10),
  MCP_SERVER_URL: z.string().url(),
  ORDER_DATABASE_URL: z.string().startsWith("postgresql://"),
  LOG_LEVEL: z.enum(["trace", "debug", "info", "warn", "error", "fatal", "silent"]).default("info"),
});

/**
 * Parses and validates environment variables against the schema.
 * Exits the process with an error if validation fails.
 * @returns Validated and typed environment variables
 */
function createServerEnv() {
  const result = schema.safeParse(process.env);

  if (!result.success) {
    const errors = result.error.issues.map((issue) => `  ${issue.path.join(".")}: ${issue.message}`).join("\n");

    logger.error({ errors }, "Invalid environment variables");
    process.exit(1);
  }

  return result.data;
}

export const env = createServerEnv();
