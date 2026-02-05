import "dotenv/config";
import pino from "pino";

const isDev = process.env.NODE_ENV !== "production";
const logLevel = process.env.LOG_LEVEL || "info";

/**
 * Create a logger instance with the given name.
 * In development, logs are pretty-printed.
 * In production, logs are JSON for structured logging.
 */
export function createLogger(name: string) {
  return pino({
    name,
    level: logLevel,
    transport: isDev
      ? {
          target: "pino-pretty",
          options: {
            colorize: true,
            translateTime: "HH:MM:ss",
            ignore: "pid,hostname",
          },
        }
      : undefined,
  });
}

export type Logger = pino.Logger;
