import { DiscordAPIError, RESTJSONErrorCodes } from 'discord.js';
import { z } from 'zod';
import { error as logError, warn } from './logger.js';

// Custom error types for categorized handling
export class DiscordMCPError extends Error {
  public readonly code: string;
  public readonly recoverable: boolean;
  public readonly retryAfter?: number;

  constructor(message: string, code: string, recoverable = false, retryAfter?: number) {
    super(message);
    this.name = 'DiscordMCPError';
    this.code = code;
    this.recoverable = recoverable;
    this.retryAfter = retryAfter;
  }
}

export class RateLimitError extends DiscordMCPError {
  constructor(message: string, retryAfter: number) {
    super(message, 'RATE_LIMITED', true, retryAfter);
    this.name = 'RateLimitError';
  }
}

export class AuthenticationError extends DiscordMCPError {
  constructor(message: string) {
    super(message, 'AUTH_ERROR', false);
    this.name = 'AuthenticationError';
  }
}

export class PermissionError extends DiscordMCPError {
  constructor(message: string) {
    super(message, 'PERMISSION_DENIED', false);
    this.name = 'PermissionError';
  }
}

export class NotFoundError extends DiscordMCPError {
  constructor(resource: string, id: string) {
    super(`${resource} not found: ${id}`, 'NOT_FOUND', false);
    this.name = 'NotFoundError';
  }
}

export class ValidationError extends DiscordMCPError {
  public readonly details: z.ZodIssue[];

  constructor(zodError: z.ZodError) {
    const message = zodError.errors
      .map((e) => `${e.path.join('.')}: ${e.message}`)
      .join(', ');
    super(`Invalid arguments: ${message}`, 'VALIDATION_ERROR', false);
    this.name = 'ValidationError';
    this.details = zodError.errors;
  }
}

// Map Discord API error codes to our custom errors
const ERROR_CODE_MAP: Record<number, (message: string) => DiscordMCPError> = {
  [RESTJSONErrorCodes.UnknownChannel]: (msg) => new NotFoundError('Channel', msg),
  [RESTJSONErrorCodes.UnknownGuild]: (msg) => new NotFoundError('Guild', msg),
  [RESTJSONErrorCodes.UnknownMember]: (msg) => new NotFoundError('Member', msg),
  [RESTJSONErrorCodes.UnknownMessage]: (msg) => new NotFoundError('Message', msg),
  [RESTJSONErrorCodes.UnknownUser]: (msg) => new NotFoundError('User', msg),
  [RESTJSONErrorCodes.UnknownRole]: (msg) => new NotFoundError('Role', msg),
  [RESTJSONErrorCodes.UnknownWebhook]: (msg) => new NotFoundError('Webhook', msg),
  [RESTJSONErrorCodes.MissingAccess]: (msg) => new PermissionError(msg),
  [RESTJSONErrorCodes.MissingPermissions]: (msg) => new PermissionError(msg),
  [RESTJSONErrorCodes.InvalidToken]: () => new AuthenticationError('Invalid bot token'),
};

// Convert any error to a structured MCP response
// [H2] Index signature for ToolResponse compatibility
export interface MCPErrorResponse {
  content: Array<{ type: 'text'; text: string }>;
  isError: true;
  metadata?: {
    code: string;
    recoverable: boolean;
    retryAfter?: number;
  };
  [key: string]: unknown;
}

export function formatErrorResponse(err: unknown): MCPErrorResponse {
  // Handle our custom errors
  if (err instanceof DiscordMCPError) {
    return {
      content: [{ type: 'text', text: err.message }],
      isError: true,
      metadata: {
        code: err.code,
        recoverable: err.recoverable,
        retryAfter: err.retryAfter
      }
    };
  }

  // Handle Zod validation errors
  if (err instanceof z.ZodError) {
    const validationError = new ValidationError(err);
    return formatErrorResponse(validationError);
  }

  // Handle Discord API errors
  if (err instanceof DiscordAPIError) {
    const code = err.code as number;
    const mapper = ERROR_CODE_MAP[code];

    if (mapper) {
      return formatErrorResponse(mapper(err.message));
    }

    // Check for rate limit (429)
    if (err.status === 429) {
      const retryAfter = (err as any).retryAfter || 5000;
      return formatErrorResponse(new RateLimitError(err.message, retryAfter));
    }

    // Log unexpected Discord API errors
    logError('Discord API error', {
      code,
      status: err.status,
      message: err.message,
      method: err.method,
      url: err.url
    });

    return {
      content: [{ type: 'text', text: `Discord API error: ${err.message}` }],
      isError: true,
      metadata: {
        code: `DISCORD_${code}`,
        recoverable: err.status >= 500 // Server errors are potentially recoverable
      }
    };
  }

  // Handle generic errors
  const errorMessage = err instanceof Error ? err.message : String(err);
  logError('Unexpected error', {
    error: errorMessage,
    stack: err instanceof Error ? err.stack : undefined
  });

  return {
    content: [{ type: 'text', text: `Error: ${errorMessage}` }],
    isError: true,
    metadata: {
      code: 'UNKNOWN_ERROR',
      recoverable: false
    }
  };
}

// Wrapper for tool handlers with automatic error handling
export function withErrorHandling<T extends Record<string, unknown>, R>(
  handler: (args: T, ctx: unknown) => Promise<R>
): (args: T, ctx: unknown) => Promise<R | MCPErrorResponse> {
  return async (args: T, ctx: unknown) => {
    try {
      return await handler(args, ctx);
    } catch (err) {
      return formatErrorResponse(err);
    }
  };
}

// Retry utility with exponential backoff
interface RetryOptions {
  maxRetries?: number;
  baseDelayMs?: number;
  maxDelayMs?: number;
}

export async function withRetry<T>(
  fn: () => Promise<T>,
  options: RetryOptions = {}
): Promise<T> {
  const { maxRetries = 3, baseDelayMs = 1000, maxDelayMs = 30000 } = options;
  let lastError: unknown;

  for (let attempt = 0; attempt <= maxRetries; attempt++) {
    try {
      return await fn();
    } catch (err) {
      lastError = err;

      // Don't retry non-recoverable errors
      if (err instanceof DiscordMCPError && !err.recoverable) {
        throw err;
      }

      // Check for rate limit with specific retry time
      if (err instanceof RateLimitError && err.retryAfter) {
        warn(`Rate limited, retrying after ${err.retryAfter}ms`, { attempt });
        await sleep(err.retryAfter);
        continue;
      }

      // Don't retry on last attempt
      if (attempt === maxRetries) {
        break;
      }

      // Exponential backoff with jitter
      const delay = Math.min(
        baseDelayMs * Math.pow(2, attempt) + Math.random() * 1000,
        maxDelayMs
      );
      warn(`Retrying after ${delay}ms`, { attempt, error: String(err) });
      await sleep(delay);
    }
  }

  throw lastError;
}

function sleep(ms: number): Promise<void> {
  return new Promise((resolve) => setTimeout(resolve, ms));
}
