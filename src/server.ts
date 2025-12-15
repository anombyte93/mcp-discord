import { Server } from "@modelcontextprotocol/sdk/server/index.js";
import { Client } from "discord.js";
import {
  CallToolRequestSchema,
  ListToolsRequestSchema,
} from "@modelcontextprotocol/sdk/types.js";
import { toolList } from './toolList.js';
import { createToolContext } from './tools/tools.js';
import { MCPTransport } from './transport.js';
import { logClientState, info, warn } from './logger.js';
import { executeHandler } from './handlerRegistry.js';
import { initializeHandlers } from './registerHandlers.js';
import { restoreScheduledMessages } from './tools/scheduled.js';

export class DiscordMCPServer {
  private server: Server;
  private toolContext: ReturnType<typeof createToolContext>;
  private clientStatusInterval: NodeJS.Timeout | null = null;

  constructor(
    private client: Client, 
    private transport: MCPTransport
  ) {
    this.server = new Server(
      {
        name: "MCP-Discord",
        version: "1.0.0"
      },
      {
        capabilities: {
          tools: {}
        }
      }
    );

    this.toolContext = createToolContext(client);
    this.setupHandlers();
  }

  private setupHandlers() {
    // Initialize handler registry with all tool handlers
    initializeHandlers();

    // Set up the tool list
    this.server.setRequestHandler(ListToolsRequestSchema, async () => {
      return {
        tools: toolList
      };
    });

    // Handle tool execution requests via handler registry
    // [Q1] Improvement: Clean handler registry replaces 292-line switch
    // [M3] Improvement: Structured logging via executeHandler
    // [H1] Improvement: Rate limiting via executeHandler
    this.server.setRequestHandler(CallToolRequestSchema, async (request) => {
      const { name, arguments: args } = request.params;

      // Log client state before tool execution
      logClientState(`before ${name}`, {
        isReady: this.client.isReady(),
        hasToken: !!this.client.token,
        user: this.client.user ? {
          id: this.client.user.id,
          tag: this.client.user.tag
        } : null
      });

      // Execute through handler registry (with logging, rate limiting, error handling)
      return executeHandler(name, args, this.toolContext);
    });
  }

  async start() {
    // Add client to server context so transport can access it
    (this.server as any)._context = { client: this.client };
    (this.server as any).client = this.client;

    try {
      const restored = await restoreScheduledMessages(this.client);
      if (restored > 0) {
        info(`Restored ${restored} scheduled message(s) before server start`);
      }
    } catch (err) {
      warn('Failed to restore scheduled messages on startup', {
        error: err instanceof Error ? err.message : String(err)
      });
    }
    
    // Setup periodic client state logging
    this.clientStatusInterval = setInterval(() => {
      logClientState("periodic check", {
        isReady: this.client.isReady(),
        hasToken: !!this.client.token,
        user: this.client.user ? {
          id: this.client.user.id,
          tag: this.client.user.tag
        } : null,
        guildCount: this.client.guilds.cache.size
      });
    }, 10000);
    
    await this.transport.start(this.server);
  }

  async stop() {
    // Clear the periodic check interval
    if (this.clientStatusInterval) {
      clearInterval(this.clientStatusInterval);
      this.clientStatusInterval = null;
    }
    
    await this.transport.stop();
  }
} 
