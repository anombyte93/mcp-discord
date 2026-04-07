/**
 * Health/Status Tool — proxied to Moll-E daemon
 */

import { ToolContext, ToolResponse } from './types.js';
import { proxyToMolle } from './proxy.js';

export async function getHealthStatusHandler(
  _args: unknown,
  _ctx: ToolContext
): Promise<ToolResponse> {
  return proxyToMolle('GET', '/discord/health');
}
