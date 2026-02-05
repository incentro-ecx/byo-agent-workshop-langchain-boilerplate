/**
 * MCP Server factory module.
 * Creates and configures the Model Context Protocol server with registered tools.
 * @module server
 */
import { McpServer } from "@modelcontextprotocol/sdk/server/mcp.js";
import { registerOrderTools } from "./tools/order";
import { registerProductsTools } from "./tools/products";

/**
 * Creates a new MCP server instance with all tools registered.
 * @returns Configured McpServer ready to be connected to a transport
 */
export const createMcpServer = () => {
  const server = new McpServer({
    name: "mcp-new",
    version: "1.0.0",
    icons: [{ src: "./mcp.svg", sizes: ["512x512"], mimeType: "image/svg+xml" }],
  });

  registerProductsTools(server);
  registerOrderTools(server);

  return server;
};
