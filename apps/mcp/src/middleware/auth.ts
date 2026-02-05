/**
 * Authentication middleware for MCP endpoints.
 * Implements static bearer token authentication.
 * @module middleware/auth
 */
import { InvalidTokenError } from "@modelcontextprotocol/sdk/server/auth/errors.js";
import { requireBearerAuth } from "@modelcontextprotocol/sdk/server/auth/middleware/bearerAuth.js";
import type { AuthInfo } from "@modelcontextprotocol/sdk/server/auth/types.js";
import { env } from "../env";

/**
 * Token verifier that validates against a static API key.
 * Compares the provided token with the MCP_API_KEY environment variable.
 */
const staticTokenVerifier = {
  /**
   * Verifies the access token against the configured API key.
   * @param token - The bearer token to verify
   * @returns Auth info if token is valid
   * @throws {InvalidTokenError} If the token doesn't match the API key
   */
  async verifyAccessToken(token: string): Promise<AuthInfo> {
    if (token !== env.MCP_API_KEY) {
      throw new InvalidTokenError(`Invalid token: ${token}`);
    }
    return {
      token,
      clientId: "static",
      scopes: [],
      expiresAt: Math.floor(Date.now() / 1000) + 365 * 24 * 60 * 60, // 1 year required by SDK's bearer auth middleware
    };
  },
};

/**
 * Express middleware that requires bearer token authentication.
 * Use this middleware to protect MCP endpoints.
 */
export const authMiddleware = requireBearerAuth({
  verifier: staticTokenVerifier,
});
