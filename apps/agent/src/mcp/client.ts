/**
 * MCP client configuration for connecting to the product/order server.
 * Provides access to MCP tools for product lookup and order submission.
 * @module mcp/client
 */
import { MultiServerMCPClient } from "@langchain/mcp-adapters";
import { env } from "../env";

/**
 * Pre-configured MCP client for the products server.
 * Connects via HTTP transport to the MCP server URL from environment.
 */
export const mcpClient = new MultiServerMCPClient({
  throwOnLoadError: true,
  prefixToolNameWithServerName: false,
  additionalToolNamePrefix: "",
  mcpServers: {
    products: {
      transport: "http",
      url: env.MCP_SERVER_URL,
    },
  },
});
