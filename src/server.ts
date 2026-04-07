import { Server } from "@modelcontextprotocol/sdk/server/index.js";
import {
  CallToolRequestSchema,
  ListToolsRequestSchema,
} from "@modelcontextprotocol/sdk/types.js";
import { toolList } from './toolList.js';
import { createToolContext } from './tools/tools.js';
import { MCPTransport } from './transport.js';
import { info, warn } from './logger.js';
import { executeHandler } from './handlerRegistry.js';
import { initializeHandlers } from './registerHandlers.js';

export class DiscordMCPServer {
  private server: Server;
  private toolContext: ReturnType<typeof createToolContext>;

  constructor(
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

    this.toolContext = createToolContext();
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
    this.server.setRequestHandler(CallToolRequestSchema, async (request) => {
      const { name, arguments: args } = request.params;

      // Execute through handler registry (with logging, rate limiting, error handling)
      return executeHandler(name, args, this.toolContext);
    });
  }

  async start() {
    await this.transport.start(this.server);
  }

  async stop() {
    await this.transport.stop();
  }
}
