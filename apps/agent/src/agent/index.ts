/**
 * Order Processing Pipeline - WORKSHOP EXERCISE
 *
 * Your task: Design and implement the AI agent pipeline.
 *
 * You have access to:
 * - LLM (see ./llm.ts) - ChatOpenAI with structured output support
 * - MCP Client (see ../mcp/client.ts) - for calling MCP tools (get-products, submit_order)
 * - Agent State (see ../types.ts) - the state shape that flows through your pipeline
 * - PII Redaction (see ../utils/pii.ts) - redact PII before sending to LLM
 *
 * The email listener (../services/email-listener.ts) will call runOrderAgent()
 * with { emailText, customerEmail } when a new email arrives.
 *
 * Hints:
 * - Create nodes in a ./nodes/ directory
 * - Each node is an async function: (state: AgentState) => Promise<Partial<AgentState>>
 * - Use llm.withStructuredOutput(zodSchema) for type-safe LLM responses
 * - Use mcpClient.getTools() to get available MCP tools
 */
import { createLogger } from "@email-order-intake/logger";
import { traceable } from "langsmith/traceable";
import type { AgentState } from "../types";

const logger = createLogger("pipeline");

async function processOrder(params: { emailText: string; customerEmail: string }): Promise<AgentState> {
  logger.info("Starting order pipeline");

  // Initialize state
  let state: AgentState = {
    ...params,
    status: "pending",
    orderItems: [],
    lineItems: [],
  };

  // TODO: Implement your pipeline here
  // Example pattern for calling nodes:
  //   state = { ...state, ...(await yourNode(state)) };
  //
  // Consider:
  // - How will you detect if an email is actually an order?
  // - How will you extract order information from the email?
  // - How will you look up products using the MCP server?
  // - How will you submit the final order?

  throw new Error("TODO: Implement your agent pipeline");

  return state;
}

export const runOrderAgent = traceable(processOrder, {
  name: "OrderIntakePipeline",
  metadata: { version: "1.0" },
});
