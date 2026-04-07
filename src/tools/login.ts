import { DiscordLoginSchema } from '../schemas.js';
import { ToolHandler } from './types.js';
import { handleDiscordError } from "../errorHandler.js";
import { info, error } from '../logger.js';

// REST-only login: sets the token for API calls without opening a gateway.
// Phone-bridge owns the single gateway connection per bot token.
export const loginHandler: ToolHandler = async (args, context) => {
  DiscordLoginSchema.parse(args);
  try {
        // Check if token is already set
        if (context.client.token) {
          return {
            content: [{ type: "text", text: `Token already set (REST-only mode). Gateway is managed by phone-bridge.` }]
          };
        }

        const token = args.token || context.client.token;

        if (!token) {
          return {
            content: [{ type: "text", text: "Discord token not provided and not configured. Set DISCORD_TOKEN env var or provide token argument." }],
            isError: true
          };
        }

        // Set token for REST API usage — no gateway connection
        context.client.token = token;
        info('Token set for REST-only operation');
        return {
          content: [{ type: "text", text: `Token set for REST-only operation. All API calls will work. Gateway is managed by phone-bridge.` }]
        };
  } catch (err) {
    error(`Error in login handler: ${err instanceof Error ? err.message : String(err)}`);
    return handleDiscordError(err);
  }
}; 
