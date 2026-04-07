#!/usr/bin/env node
import { config as dotenvConfig } from 'dotenv';
import { DiscordMCPServer } from './server.js';
import { StdioTransport, StreamableHttpTransport } from './transport.js';
import { info, error, warn } from './logger.js';

// Load environment variables from .env file if exists
dotenvConfig();

// Configuration with priority for command line arguments
const config = {
    TRANSPORT: (() => {
        const transportIndex = process.argv.indexOf('--transport');
        if (transportIndex !== -1 && transportIndex + 1 < process.argv.length) {
            return process.argv[transportIndex + 1];
        }
        return 'stdio';
    })(),
    HTTP_PORT: (() => {
        const portIndex = process.argv.indexOf('--port');
        if (portIndex !== -1 && portIndex + 1 < process.argv.length) {
            return parseInt(process.argv[portIndex + 1]);
        }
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

const MOLLE_URL = process.env.MOLLE_URL || 'http://127.0.0.1:3100';
info(`DiscordMCP starting in proxy mode — Moll-E daemon at ${MOLLE_URL}`);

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
const mcpServer = new DiscordMCPServer(transport);

try {
    await mcpServer.start();
    info('MCP server started successfully');

    // Keep the Node.js process running
    if (config.TRANSPORT.toLowerCase() === 'http') {
        setInterval(() => {
            info('MCP server is running');
        }, 30000);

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
