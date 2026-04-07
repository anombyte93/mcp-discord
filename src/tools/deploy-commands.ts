/**
 * Deploy slash commands tool — proxied to Moll-E daemon
 */

import { z } from "zod";
import { ToolContext, ToolResponse } from "./types.js";
import { proxyToMolle } from './proxy.js';

export const DeployCommandsSchema = z.object({
  guildId: z.string().optional(),
  clientId: z.string().optional()
});

export async function deployCommandsHandler(
  args: unknown,
  _context: ToolContext
): Promise<ToolResponse> {
  const { guildId, clientId } = DeployCommandsSchema.parse(args);
  return proxyToMolle('POST', '/discord/deploy-commands', { guildId, clientId });
}
