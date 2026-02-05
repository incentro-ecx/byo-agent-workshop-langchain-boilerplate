/**
 * MCP Server entry point.
 * Starts the HTTP server and handles graceful shutdown.
 * @module index
 */
import { createLogger } from "@email-order-intake/logger";
import { app, transports } from "./app";
import { env } from "./env";

const logger = createLogger("mcp");
const MCP_PORT = env.MCP_PORT;

app.listen(MCP_PORT, (error) => {
  if (error) {
    logger.error({ err: error }, "Failed to start server");
    process.exit(1);
  }
  logger.info({ port: MCP_PORT }, "MCP Streamable HTTP Server listening");
});

/**
 * Handles graceful shutdown on SIGINT (Ctrl+C).
 * Closes all active MCP transports before exiting.
 */
process.on("SIGINT", async () => {
  logger.info("Shutting down server...");

  for (const sessionId in transports) {
    const transport = transports[sessionId];
    if (transport) {
      try {
        logger.debug({ sessionId }, "Closing transport for session");
        await transport.close();
        delete transports[sessionId];
      } catch (error) {
        logger.error({ err: error, sessionId }, "Error closing transport for session");
      }
    }
  }
  logger.info("Server shutdown complete");
  process.exit(0);
});
