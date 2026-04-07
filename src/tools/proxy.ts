/**
 * Moll-E Daemon Proxy
 * All Discord operations are proxied through the Moll-E daemon HTTP API.
 * This replaces direct discord.js Client usage.
 */

const MOLLE_BASE = process.env.MOLLE_URL || 'http://127.0.0.1:3100';

export async function proxyToMolle(
  method: string,
  path: string,
  body?: Record<string, unknown>
): Promise<{ content: Array<{ type: string; text: string }>; isError?: boolean }> {
  try {
    const opts: RequestInit = {
      method,
      headers: { 'Content-Type': 'application/json' },
    };
    if (body && method !== 'GET') opts.body = JSON.stringify(body);

    const res = await fetch(`${MOLLE_BASE}${path}`, opts);
    const data = await res.json();

    if (!res.ok) {
      return { content: [{ type: 'text', text: `Error: ${data.error || res.statusText}` }], isError: true };
    }
    return { content: [{ type: 'text', text: JSON.stringify(data, null, 2) }] };
  } catch (err: any) {
    return { content: [{ type: 'text', text: `Moll-E unreachable: ${err.message}` }], isError: true };
  }
}
