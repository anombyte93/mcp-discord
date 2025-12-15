/**
 * Handler Registry - Replaces the 292-line switch statement in server.ts
 * [Q1] Improvement: Clean handler registry pattern
 */

import { ToolContext, ToolResponse } from './tools/types.js';
import { formatErrorResponse } from './errors.js';
import { logToolInvoked, logToolCompleted, logToolError } from './logger.js';
import { getRateLimitManager } from './rateLimiter.js';

// Handler function type
export type ToolHandler = (args: unknown, ctx: ToolContext) => Promise<ToolResponse>;

// Registry of all tool handlers
const handlerRegistry: Map<string, ToolHandler> = new Map();

/**
 * Register a tool handler
 */
export function registerHandler(toolName: string, handler: ToolHandler): void {
  handlerRegistry.set(toolName, handler);
}

/**
 * Register multiple handlers at once
 */
export function registerHandlers(handlers: Record<string, ToolHandler>): void {
  for (const [name, handler] of Object.entries(handlers)) {
    registerHandler(name, handler);
  }
}

/**
 * Get a handler by tool name
 */
export function getHandler(toolName: string): ToolHandler | undefined {
  return handlerRegistry.get(toolName);
}

/**
 * Check if a handler exists
 */
export function hasHandler(toolName: string): boolean {
  return handlerRegistry.has(toolName);
}

/**
 * Get all registered tool names
 */
export function getRegisteredTools(): string[] {
  return Array.from(handlerRegistry.keys());
}

/**
 * Execute a tool with full error handling, logging, and rate limiting
 * [H1] Rate limiter integration
 * [H2] Consolidated error handling
 * [M3] Structured logging
 */
export async function executeHandler(
  toolName: string,
  args: unknown,
  ctx: ToolContext
): Promise<ToolResponse> {
  const handler = handlerRegistry.get(toolName);

  if (!handler) {
    return {
      content: [{ type: 'text', text: `Unknown tool: ${toolName}` }],
      isError: true
    };
  }

  const startTime = Date.now();

  // Log tool invocation
  logToolInvoked({
    toolName,
    args: args as Record<string, unknown>,
    guildId: (args as any)?.guildId,
    channelId: (args as any)?.channelId,
    userId: (args as any)?.userId
  });

  try {
    // Get route for rate limiting (use tool name as route)
    const rateLimiter = getRateLimitManager();

    let result: ToolResponse;

    if (rateLimiter) {
      // Execute through rate limiter
      result = await rateLimiter.execute(
        `/tools/${toolName}`,
        () => handler(args, ctx),
        getPriority(toolName)
      );
    } else {
      // Direct execution if rate limiter not initialized
      result = await handler(args, ctx);
    }

    // Log successful completion
    logToolCompleted({
      toolName,
      args: args as Record<string, unknown>,
      durationMs: Date.now() - startTime,
      status: result.isError ? 'error' : 'success',
      guildId: (args as any)?.guildId,
      channelId: (args as any)?.channelId
    });

    return result;
  } catch (error) {
    // Log error
    logToolError(toolName, error instanceof Error ? error : String(error), args as Record<string, unknown>);

    // Use consolidated error handling
    return formatErrorResponse(error);
  }
}

/**
 * Get priority for a tool (lower = higher priority)
 * Moderation tools get higher priority
 */
function getPriority(toolName: string): number {
  // Moderation actions are high priority
  if (toolName.includes('kick') || toolName.includes('ban') || toolName.includes('timeout')) {
    return 1;
  }

  // Admin operations
  if (toolName.includes('create') || toolName.includes('delete') || toolName.includes('edit')) {
    return 3;
  }

  // Read operations
  if (toolName.includes('get') || toolName.includes('list') || toolName.includes('read')) {
    return 7;
  }

  // Default priority
  return 5;
}

export { handlerRegistry };
