import "server-only";

/**
 * Log levels for structured logging
 */
type LogLevel = "error" | "warn" | "info" | "debug";

/**
 * Logger interface for structured logging
 */
interface Logger {
  error: (
    message: string,
    error?: unknown,
    context?: Record<string, unknown>
  ) => void;
  warn: (message: string, context?: Record<string, unknown>) => void;
  info: (message: string, context?: Record<string, unknown>) => void;
  debug: (message: string, context?: Record<string, unknown>) => void;
}

/**
 * Formats error object for logging
 */
function formatError(error: unknown): Record<string, unknown> {
  if (error instanceof Error) {
    return {
      message: error.message,
      name: error.name,
      stack: error.stack,
    };
  }
  return {
    error: String(error),
  };
}

/**
 * Creates a structured log entry
 */
function createLogEntry(
  level: LogLevel,
  message: string,
  error?: unknown,
  context?: Record<string, unknown>
): void {
  const timestamp = new Date().toISOString();
  const logEntry: Record<string, unknown> = {
    timestamp,
    level,
    message,
    ...context,
  };

  if (error) {
    logEntry.error = formatError(error);
  }

  // In production, you might want to send logs to a service like Sentry, LogRocket, etc.
  // For now, we use console methods with structured output
  switch (level) {
    case "error":
      console.error(JSON.stringify(logEntry));
      break;
    case "warn":
      console.warn(JSON.stringify(logEntry));
      break;
    case "info":
      console.info(JSON.stringify(logEntry));
      break;
    case "debug":
      console.debug(JSON.stringify(logEntry));
      break;
  }
}

/**
 * Server-side logger instance
 * Provides structured logging for the application
 */
export const logger: Logger = {
  error: (
    message: string,
    error?: unknown,
    context?: Record<string, unknown>
  ) => {
    createLogEntry("error", message, error, context);
  },
  warn: (message: string, context?: Record<string, unknown>) => {
    createLogEntry("warn", message, undefined, context);
  },
  info: (message: string, context?: Record<string, unknown>) => {
    createLogEntry("info", message, undefined, context);
  },
  debug: (message: string, context?: Record<string, unknown>) => {
    createLogEntry("debug", message, undefined, context);
  },
};
