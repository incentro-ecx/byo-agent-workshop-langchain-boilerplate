/**
 * Order intake agent entry point.
 * Initializes the MCP client and starts the email listener.
 * @module index
 */
import { awaitAllCallbacks } from "@langchain/core/callbacks/promises";
import { createLogger } from "@email-order-intake/logger";
import { mcpClient } from "./mcp/client";
import { startEmailListener, stopEmailListener } from "./services/email-listener";

const logger = createLogger("agent");

/**
 * Main entry point that bootstraps the agent.
 * Connects to the MCP server and starts listening for incoming emails.
 */
async function main() {
  logger.info("Starting order intake agent...");

  // Initialize MCP client connection
  logger.info("Connecting to MCP server...");
  await mcpClient.getTools(); // This establishes the connection
  logger.info("MCP connection established");

  // Start email listener
  await startEmailListener();
}

/**
 * Handles graceful shutdown on SIGINT (Ctrl+C).
 * Stops the email listener, flushes LangSmith traces, and closes MCP connection.
 */
process.on("SIGINT", async () => {
  logger.info("Shutting down...");
  await stopEmailListener();
  await awaitAllCallbacks(); // Ensure all LangSmith traces are flushed
  await mcpClient.close();
  process.exit(0);
});

main().catch((err) => {
  logger.error({ err }, "Failed to start agent");
  process.exit(1);
});
