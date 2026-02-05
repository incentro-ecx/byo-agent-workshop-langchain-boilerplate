/**
 * MCP tool registration for product retrieval.
 * Exposes the get-products tool to MCP clients.
 * @module tools/products
 */
import type { McpServer } from "@modelcontextprotocol/sdk/server/mcp.js";
import { z } from "zod";
import { getProductsByIds } from "../services/products";

/**
 * Registers the product retrieval tool with the MCP server.
 * @param server - The MCP server instance to register the tool with
 */
export const registerProductsTools = (server: McpServer) => {
  server.registerTool(
    "get-products",
    {
      title: "Get Products Tool",
      description:
        "Retrieve product details (name, description, price variants) by their menu IDs. Returns matching products and lists any IDs that weren't found.",
      inputSchema: {
        productIds: z
          .array(z.string())
          .min(1, "At least one product ID required")
          .max(50, "Maximum 50 products per request")
          .describe("Array of product numbers."),
      },
    },
    async ({ productIds }) => {
      const results = await getProductsByIds(productIds);
      const foundIds = new Set(results.map((p) => p.id));
      const notFound = productIds.filter((id) => !foundIds.has(id));

      return {
        content: [
          {
            type: "text",
            text: JSON.stringify({ results, notFound }, null, 2),
          },
        ],
      };
    }
  );
};
