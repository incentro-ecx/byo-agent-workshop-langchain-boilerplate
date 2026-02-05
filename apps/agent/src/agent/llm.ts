/**
 * LLM client configuration for the order intake agent.
 * Provides a pre-configured OpenAI chat model instance.
 * @module agent/llm
 */
import { ChatOpenAI } from "@langchain/openai";
import { env } from "../env";

/**
 * Pre-configured OpenAI chat model instance.
 * Uses temperature 0 for deterministic outputs in order processing.
 */
export const llm = new ChatOpenAI({
  model: env.OPENAI_MODEL,
  temperature: 0,
  apiKey: env.OPENAI_API_KEY,
});
