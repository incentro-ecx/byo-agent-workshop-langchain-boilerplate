/**
 * MCP tool registration for order submission.
 * Exposes the submit_order tool to MCP clients.
 * @module tools/order
 */
import type { McpServer } from "@modelcontextprotocol/sdk/server/mcp.js";
import { z } from "zod";
import { submitOrder } from "../services/order";

/**
 * Registers the order submission tool with the MCP server.
 * @param server - The MCP server instance to register the tool with
 */
export const registerOrderTools = (server: McpServer) => {
  server.registerTool(
    "submit_order",
    {
      title: "Submit Order Tool",
      description:
        "Submit a new order to the database. Accepts an order with items and total price, and persists it to the Neon PostgreSQL database. Returns the created order with its ID.",
      inputSchema: z.object({
        lineItems: z
          .array(
            z.object({
              id: z.string().describe("The menu number of the item"),
              title: z.string().describe("The name of the item"),
              quantity: z.number().describe("The quantity ordered"),
              unitPrice: z.number().describe("The unit price of the item"),
            }),
          )
          .describe("Array of order line items"),
        totalPrice: z.number().describe("The total price of the order"),
        customerName: z.string().optional().describe("The customer's name, if available"),
      }),
    },
    async (order) => {
      const submittedOrder = await submitOrder(order);
      return {
        content: [
          {
            type: "text",
            text: JSON.stringify(submittedOrder, null, 2),
          },
        ],
      };
    },
  );
};
