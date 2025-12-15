import { z } from "zod";
import { ToolContext, ToolResponse } from "./types.js";
import { deploySlashCommands } from "../slashCommands.js";
import { handleDiscordError } from "../errorHandler.js";
import { info, error } from '../logger.js';

export const DeployCommandsSchema = z.object({
  guildId: z.string().optional(),
  clientId: z.string().optional()
});

export async function deployCommandsHandler(
  args: unknown,
  context: ToolContext
): Promise<ToolResponse> {
  const { guildId, clientId: providedClientId } = DeployCommandsSchema.parse(args);

  try {
    if (!context.client.isReady()) {
      return {
        content: [{ type: "text", text: "Discord client not logged in. Please login first." }],
        isError: true
      };
    }

    const token = context.client.token;
    if (!token) {
      return {
        content: [{ type: "text", text: "No Discord token available." }],
        isError: true
      };
    }

    // Get client ID from environment or use provided one, or fall back to client.user.id
    const clientId = providedClientId || process.env.DISCORD_CLIENT_ID || context.client.user?.id;
    if (!clientId) {
      return {
        content: [{ type: "text", text: "DISCORD_CLIENT_ID not set in environment. Please set it or provide clientId argument." }],
        isError: true
      };
    }

    info(`Deploying slash commands with clientId: ${clientId}, guildId: ${guildId || 'global'}`);
    await deploySlashCommands(token, clientId, guildId);

    const message = guildId
      ? `Successfully deployed slash commands to guild ${guildId}. Commands are available immediately.`
      : `Successfully deployed slash commands globally. Note: Global commands may take up to 1 hour to appear in all servers.`;

    return {
      content: [{ type: "text", text: message }]
    };
  } catch (err) {
    error(`Failed to deploy commands: ${err}`);
    return handleDiscordError(err);
  }
}
