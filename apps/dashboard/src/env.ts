/**
 * Environment configuration with Zod validation.
 * Validates and exports typed environment variables for the dashboard.
 * @module env
 */
import "dotenv/config";
import { z } from "zod";

/** Zod schema for validating required environment variables */
const schema = z.object({
  ORDER_DATABASE_URL: z.string().startsWith("postgresql://"),
});

/**
 * Parses and validates environment variables against the schema.
 * Exits the process with an error if validation fails.
 * @returns Validated and typed environment variables
 */
function createEnv() {
  const result = schema.safeParse(process.env);

  if (!result.success) {
    const errors = result.error.issues.map((issue) => `  ${issue.path.join(".")}: ${issue.message}`).join("\n");

    console.error("Invalid environment variables:\n", errors);
    process.exit(1);
  }

  return result.data;
}

export const env = createEnv();
