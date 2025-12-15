import winston from 'winston';

// Custom format for MCP-compatible JSON logging
const mcpFormat = winston.format.printf(({ level, message, timestamp, ...metadata }) => {
  // For MCP transport (stdio), emit JSON-RPC log messages
  if (process.env.LOG_FORMAT === 'mcp' || !process.env.LOG_FORMAT) {
    const logMessage = {
      jsonrpc: '2.0',
      method: 'log',
      params: {
        level: level === 'warn' ? 'warning' : level,
        message,
        timestamp,
        ...metadata
      }
    };
    return JSON.stringify(logMessage);
  }

  // For human-readable format (development)
  const meta = Object.keys(metadata).length ? ` ${JSON.stringify(metadata)}` : '';
  return `${timestamp} [${level.toUpperCase()}] ${message}${meta}`;
});

// Create the logger instance
const logger = winston.createLogger({
  level: process.env.LOG_LEVEL || 'info',
  format: winston.format.combine(
    winston.format.timestamp({ format: 'YYYY-MM-DD HH:mm:ss.SSS' }),
    winston.format.errors({ stack: true }),
    mcpFormat
  ),
  defaultMeta: { service: 'mcp-discord' },
  transports: [
    new winston.transports.Console({
      // Write to stdout for MCP compatibility
      stderrLevels: ['error']
    })
  ]
});

// Add file transport if LOG_FILE is set
if (process.env.LOG_FILE) {
  logger.add(new winston.transports.File({
    filename: process.env.LOG_FILE,
    format: winston.format.combine(
      winston.format.timestamp(),
      winston.format.json()
    )
  }));
}

// Tool call instrumentation
interface ToolCallMetadata {
  toolName: string;
  args?: Record<string, unknown>;
  guildId?: string;
  channelId?: string;
  userId?: string;
}

interface ToolResultMetadata extends ToolCallMetadata {
  durationMs: number;
  status: 'success' | 'error';
  errorCode?: string;
  resultId?: string;
}

// Structured logging functions
export function log(message: string, level: 'info' | 'error' = 'info') {
  logger.log(level, message);
}

export function info(message: string, meta?: Record<string, unknown>) {
  logger.info(message, meta);
}

export function error(message: string, meta?: Record<string, unknown>) {
  logger.error(message, meta);
}

export function warn(message: string, meta?: Record<string, unknown>) {
  logger.warn(message, meta);
}

export function debug(message: string, meta?: Record<string, unknown>) {
  logger.debug(message, meta);
}

// Tool invocation tracking
export function logToolInvoked(meta: ToolCallMetadata) {
  logger.info('tool_invoked', {
    event: 'tool_invoked',
    ...meta,
    timestamp: Date.now()
  });
}

export function logToolCompleted(meta: ToolResultMetadata) {
  logger.info('tool_completed', {
    event: 'tool_completed',
    ...meta,
    timestamp: Date.now()
  });
}

export function logToolError(toolName: string, error: Error | string, args?: Record<string, unknown>) {
  logger.error('tool_error', {
    event: 'tool_error',
    toolName,
    error: error instanceof Error ? error.message : error,
    stack: error instanceof Error ? error.stack : undefined,
    args,
    timestamp: Date.now()
  });
}

// Rate limit event tracking
export function logRateLimited(route: string, timeToReset: number, global: boolean) {
  logger.warn('rate_limited', {
    event: 'rate_limited',
    route,
    timeToReset,
    global,
    timestamp: Date.now()
  });
}

// Discord client state tracking
export function logClientState(context: string, state: {
  isReady: boolean;
  hasToken: boolean;
  user?: { id: string; tag: string } | null;
  guildCount?: number;
}) {
  logger.debug('client_state', {
    event: 'client_state',
    context,
    ...state,
    timestamp: Date.now()
  });
}

// Export the raw logger for advanced use cases
export { logger };
