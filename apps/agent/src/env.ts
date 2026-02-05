/**
 * Environment configuration with Zod validation.
 * Validates and exports typed environment variables for the agent.
 * @module env
 */
import { createLogger } from "@email-order-intake/logger";
import "dotenv/config";
import { z } from "zod";

const logger = createLogger("env");

/** Zod schema for validating required environment variables */
const schema = z.object({
  EMAIL_ID: z.string(),
  EMAIL_HOST: z.string(),
  EMAIL_USER: z.string().email(),
  EMAIL_PASS: z.string(),
  MCP_SERVER_URL: z.string().url(),
  OPENAI_MODEL: z.string(),
  OPENAI_API_KEY: z.string().min(10),
  
  LOG_LEVEL: z
    .enum(["trace", "debug", "info", "warn", "error", "fatal", "silent"])
    .default("info"),

  // LangSmith (Observability)
  LANGSMITH_TRACING: z.enum(["true", "false"]).optional().default("false"),
  LANGSMITH_API_KEY: z.string(),
  LANGSMITH_PROJECT: z.string(),
  LANGSMITH_ENDPOINT: z.string().url(),
  LANGCHAIN_CALLBACKS_BACKGROUND: z.enum(["true", "false"]),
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
