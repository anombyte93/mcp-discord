/**
 * Discord OAuth2 Authentication Tools
 * Pure REST operations — no gateway needed.
 * Uses fetch() directly to Discord's OAuth2 endpoints.
 */

import { z } from 'zod';
import { ToolContext, ToolResponse } from './types.js';

// --- Schemas ---

export const OAuthUrlSchema = z.object({
  clientId: z.string().min(1).optional(),
  redirectUri: z.string().url(),
  scopes: z.array(z.string()).default(['identify']),
  state: z.string().optional()
});

export const OAuthCallbackSchema = z.object({
  code: z.string().min(1),
  clientId: z.string().min(1).optional(),
  clientSecret: z.string().min(1).optional(),
  redirectUri: z.string().url()
});

export const GetUserSchema = z.object({
  accessToken: z.string().min(1)
});

// --- Handlers ---

export async function oauthUrlHandler(
  args: unknown,
  _ctx: ToolContext
): Promise<ToolResponse> {
  const { clientId: argClientId, redirectUri, scopes, state } = OAuthUrlSchema.parse(args);

  const clientId = argClientId || process.env.DISCORD_CLIENT_ID;
  if (!clientId) {
    return {
      content: [{ type: 'text', text: 'Error: No client ID provided and DISCORD_CLIENT_ID env var not set' }],
      isError: true
    };
  }

  const params = new URLSearchParams({
    client_id: clientId,
    redirect_uri: redirectUri,
    response_type: 'code',
    scope: scopes.join(' ')
  });
  if (state) params.set('state', state);

  const url = `https://discord.com/api/oauth2/authorize?${params.toString()}`;

  return {
    content: [{ type: 'text', text: JSON.stringify({ url, clientId, redirectUri, scopes }, null, 2) }]
  };
}

export async function oauthCallbackHandler(
  args: unknown,
  _ctx: ToolContext
): Promise<ToolResponse> {
  const { code, clientId: argClientId, clientSecret: argClientSecret, redirectUri } = OAuthCallbackSchema.parse(args);

  const clientId = argClientId || process.env.DISCORD_CLIENT_ID;
  const clientSecret = argClientSecret || process.env.DISCORD_CLIENT_SECRET;

  if (!clientId || !clientSecret) {
    return {
      content: [{ type: 'text', text: 'Error: Missing client ID or client secret. Provide as args or set DISCORD_CLIENT_ID/DISCORD_CLIENT_SECRET env vars.' }],
      isError: true
    };
  }

  try {
    const res = await fetch('https://discord.com/api/oauth2/token', {
      method: 'POST',
      headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
      body: new URLSearchParams({
        grant_type: 'authorization_code',
        client_id: clientId,
        client_secret: clientSecret,
        code,
        redirect_uri: redirectUri
      })
    });

    const data = await res.json();

    if (!res.ok) {
      return {
        content: [{ type: 'text', text: `OAuth error: ${JSON.stringify(data)}` }],
        isError: true
      };
    }

    return {
      content: [{ type: 'text', text: JSON.stringify({
        access_token: data.access_token,
        token_type: data.token_type,
        expires_in: data.expires_in,
        refresh_token: data.refresh_token,
        scope: data.scope
      }, null, 2) }]
    };
  } catch (err: any) {
    return {
      content: [{ type: 'text', text: `OAuth request failed: ${err.message}` }],
      isError: true
    };
  }
}

export async function getUserHandler(
  args: unknown,
  _ctx: ToolContext
): Promise<ToolResponse> {
  const { accessToken } = GetUserSchema.parse(args);

  try {
    const res = await fetch('https://discord.com/api/users/@me', {
      headers: { Authorization: `Bearer ${accessToken}` }
    });

    const data = await res.json();

    if (!res.ok) {
      return {
        content: [{ type: 'text', text: `Discord API error: ${JSON.stringify(data)}` }],
        isError: true
      };
    }

    return {
      content: [{ type: 'text', text: JSON.stringify(data, null, 2) }]
    };
  } catch (err: any) {
    return {
      content: [{ type: 'text', text: `Failed to fetch user: ${err.message}` }],
      isError: true
    };
  }
}
