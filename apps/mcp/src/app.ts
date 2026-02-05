/**
 * Express application with MCP (Model Context Protocol) HTTP transport routes.
 * Implements the Streamable HTTP transport for MCP communication.
 * @module app
 */
import { createLogger } from "@email-order-intake/logger";
import { StreamableHTTPServerTransport } from "@modelcontextprotocol/sdk/server/streamableHttp.js";
import { randomUUID } from "crypto";
import express from "express";
// import { authMiddleware } from "./middleware/auth";
import { createMcpServer } from "./server";

const logger = createLogger("mcp-http");

/**
 * Map of active MCP transports indexed by session ID.
 * Used to maintain persistent connections for each client session.
 */
export const transports: { [sessionId: string]: StreamableHTTPServerTransport } = {};

export const app = express();

// Parse JSON bodies for MCP requests
app.use(express.json());

// app.use("/mcp", authMiddleware);

/**
 * GET /mcp - Establishes SSE stream for receiving server-to-client messages.
 * Requires a valid session ID from a previous POST /mcp initialization.
 * Supports resumability via Last-Event-ID header.
 */
app.get("/mcp", async (req, res) => {
  const sessionId = req.headers["mcp-session-id"] as string | undefined;
  if (!sessionId || !transports[sessionId]) {
    res.status(400).send("Invalid or missing session ID");
    return;
  }

  // Check for Last-Event-ID header for resumability
  const lastEventId = req.headers["last-event-id"] as string | undefined;
  if (lastEventId) {
    logger.debug({ lastEventId }, "Client reconnecting");
  } else {
    logger.debug({ sessionId }, "Establishing SSE stream for session");
  }

  const transport = transports[sessionId];
  await transport.handleRequest(req, res);
});

/**
 * POST /mcp - Handles MCP JSON-RPC requests from clients.
 * Creates a new session on first request (no session ID), or routes
 * subsequent requests to the existing session's transport.
 */
app.post("/mcp", async (req, res) => {
  const sessionId = req.headers["mcp-session-id"] as string | undefined;

  try {
    let transport: StreamableHTTPServerTransport;
    if (sessionId && transports[sessionId]) {
      // Reuse existing transport
      transport = transports[sessionId];
    } else if (!sessionId) {
      // TODO: Add check for initialize request: isInitializeRequest(req.body)
      // New initialization request
      transport = new StreamableHTTPServerTransport({
        sessionIdGenerator: () => randomUUID(),
        onsessioninitialized: (sessionId) => {
          // Store the transport by session ID when session is initialized
          // This avoids race conditions where requests might come in before the session is stored
          logger.debug({ sessionId }, "Session initialized");
          transports[sessionId] = transport;
        },
      });

      // Set up onclose handler to clean up transport when closed
      transport.onclose = () => {
        const sid = transport.sessionId;
        if (sid && transports[sid]) {
          logger.debug({ sessionId: sid }, "Transport closed, removing session");
          delete transports[sid];
        }
      };

      // Connect the transport to the MCP server BEFORE handling the request
      // so responses can flow back through the same transport
      const server = createMcpServer();
      await server.connect(transport);

      await transport.handleRequest(req, res, req.body);
      return; // Already handled
    } else {
      // Invalid request - no session ID or not initialization request
      res.status(400).json({
        jsonrpc: "2.0",
        error: {
          code: -32000,
          message: "Bad Request: No valid session ID provided",
        },
        id: null,
      });
      return;
    }

    // Handle the request with existing transport - no need to reconnect
    // The existing transport is already connected to the server
    await transport.handleRequest(req, res, req.body);
  } catch (error) {
    logger.error({ err: error }, "Error handling MCP request");
    if (!res.headersSent) {
      res.status(500).json({
        jsonrpc: "2.0",
        error: {
          code: -32603,
          message: "Internal server error",
        },
        id: null,
      });
    }
  }
});

/**
 * DELETE /mcp - Terminates an MCP session and cleans up resources.
 * Requires a valid session ID header.
 */
app.delete("/mcp", async (req, res) => {
  const sessionId = req.headers["mcp-session-id"] as string | undefined;

  if (!sessionId || !transports[sessionId]) {
    res.status(400).send("Invalid or missing session ID");
    return;
  }

  logger.debug({ sessionId }, "Session termination request");

  try {
    const transport = transports[sessionId];
    await transport.handleRequest(req, res);
  } catch (error) {
    logger.error({ err: error }, "Error handling session termination");
    if (!res.headersSent) {
      res.status(500).send("Error processing session termination");
    }
  }
});
