#!/usr/bin/env node
import { Client } from "discord.js";
import { config as dotenvConfig } from 'dotenv';
import { DiscordMCPServer } from './server.js';
import { StdioTransport, StreamableHttpTransport } from './transport.js';
import { info, error, warn } from './logger.js';

// Load environment variables from .env file if exists
dotenvConfig();

// Configuration with priority for command line arguments
const config = {
    DISCORD_TOKEN: (() => {
        try {
            // First try to get from command line arguments
            const configIndex = process.argv.indexOf('--config');
            if (configIndex !== -1 && configIndex + 1 < process.argv.length) {
                const configArg = process.argv[configIndex + 1];
                // Handle both string and object formats
                if (typeof configArg === 'string') {
                    try {
                        const parsedConfig = JSON.parse(configArg);
                        return parsedConfig.DISCORD_TOKEN;
                    } catch (err) {
                        // If not valid JSON, try using the string directly
                        return configArg;
                    }
                }
            }
            // Then try environment variable
            return process.env.DISCORD_TOKEN;
        } catch (err) {
            error('Error parsing config: ' + String(err));
            return null;
        }
    })(),
    TRANSPORT: (() => {
        // Check for transport type argument
        const transportIndex = process.argv.indexOf('--transport');
        if (transportIndex !== -1 && transportIndex + 1 < process.argv.length) {
            return process.argv[transportIndex + 1];
        }
        // Default to stdio
        return 'stdio';
    })(),
    HTTP_PORT: (() => {
        // Check for port argument
        const portIndex = process.argv.indexOf('--port');
        if (portIndex !== -1 && portIndex + 1 < process.argv.length) {
            return parseInt(process.argv[portIndex + 1]);
        }
        // Default port for MCP
        return 8080;
    })(),
    HTTP_AUTH_TOKEN: (() => {
        const tokenIndex = process.argv.indexOf('--auth-token');
        if (tokenIndex !== -1 && tokenIndex + 1 < process.argv.length) {
            return process.argv[tokenIndex + 1];
        }
        return process.env.HTTP_AUTH_TOKEN || process.env.MCP_HTTP_AUTH_TOKEN || null;
    })(),
    HTTP_AUTH_HEADER: (() => {
        const headerIndex = process.argv.indexOf('--auth-header');
        if (headerIndex !== -1 && headerIndex + 1 < process.argv.length) {
            return process.argv[headerIndex + 1];
        }
        return process.env.HTTP_AUTH_HEADER || 'authorization';
    })()
};

// Create Discord client in REST-only mode (no gateway WebSocket).
// Multiple MCP instances share the same bot token — only phone-bridge
// should hold the single gateway connection Discord allows per token.
const client = new Client({
    intents: []  // No gateway intents — REST-only mode
});

// Set token for REST API calls without opening a gateway connection.
// client.login() opens a WebSocket — we deliberately skip it.
if (config.DISCORD_TOKEN) {
    client.token = config.DISCORD_TOKEN;
    info('Discord token set for REST-only operation (no gateway connection)');
} else {
    warn('No Discord token found — REST API calls will fail');
}

// Initialize transport based on configuration
const initializeTransport = () => {
    switch (config.TRANSPORT.toLowerCase()) {
        case 'http':
            info(`Initializing HTTP transport on 0.0.0.0:${config.HTTP_PORT}`);
            return new StreamableHttpTransport({
                port: config.HTTP_PORT,
                authToken: config.HTTP_AUTH_TOKEN || undefined,
                authHeader: config.HTTP_AUTH_HEADER
            });
        case 'stdio':
            info('Initializing stdio transport');
            return new StdioTransport();
        default:
            error(`Unknown transport type: ${config.TRANSPORT}. Falling back to stdio.`);
            return new StdioTransport();
    }
};

// Create and start MCP server with selected transport
const transport = initializeTransport();
const mcpServer = new DiscordMCPServer(client, transport);

try {
    await mcpServer.start();
    info('MCP server started successfully');
    
    // Keep the Node.js process running
    if (config.TRANSPORT.toLowerCase() === 'http') {
        // Send a heartbeat every 30 seconds to keep the process alive
        setInterval(() => {
            info('MCP server is running');
        }, 30000);
        
        // Handle termination signals
        process.on('SIGINT', async () => {
            info('Received SIGINT. Shutting down server...');
            await mcpServer.stop();
            process.exit(0);
        });
        
        process.on('SIGTERM', async () => {
            info('Received SIGTERM. Shutting down server...');
            await mcpServer.stop();
            process.exit(0);
        });
        
        info('Server running in keep-alive mode. Press Ctrl+C to stop.');
    }
} catch (err) {
    error('Failed to start MCP server: ' + String(err));
    process.exit(1);
}
