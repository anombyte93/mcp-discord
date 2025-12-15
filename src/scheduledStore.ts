import fs from 'fs/promises';
import path from 'path';
import { z } from 'zod';
import { error } from './logger.js';

const persistedMessageSchema = z.object({
  id: z.string(),
  channelId: z.string(),
  message: z.string().optional(),
  announcement: z.object({
    title: z.string(),
    content: z.string(),
    color: z.number().optional(),
    mentionRole: z.string().optional(),
    mentionEveryone: z.boolean().optional()
  }).optional(),
  scheduledFor: z.string(),
  createdAt: z.string(),
  reason: z.string().optional()
}).refine((data) => Boolean(data.message || data.announcement), {
  message: 'Either message or announcement content must be provided'
});

export type PersistedScheduledMessage = z.infer<typeof persistedMessageSchema>;

export function getScheduledStorePath(): string {
  return process.env.SCHEDULED_STORE_PATH ||
    path.join(process.cwd(), 'data', 'scheduled-messages.json');
}

function parsePersisted(entry: unknown): PersistedScheduledMessage | null {
  const parsed = persistedMessageSchema.safeParse(entry);
  if (!parsed.success) {
    return null;
  }
  return parsed.data;
}

export async function loadScheduledMessages(filePath = getScheduledStorePath()): Promise<PersistedScheduledMessage[]> {
  try {
    const raw = await fs.readFile(filePath, 'utf-8');
    const data = JSON.parse(raw);
    if (!Array.isArray(data)) {
      return [];
    }
    return data
      .map(parsePersisted)
      .filter((entry): entry is PersistedScheduledMessage => Boolean(entry));
  } catch (err: any) {
    if (err?.code === 'ENOENT') {
      return [];
    }
    error('Failed to load scheduled messages', {
      error: err instanceof Error ? err.message : String(err),
      filePath
    });
    return [];
  }
}

export async function saveScheduledMessages(
  messages: PersistedScheduledMessage[],
  filePath = getScheduledStorePath()
): Promise<void> {
  try {
    await fs.mkdir(path.dirname(filePath), { recursive: true });
    await fs.writeFile(filePath, JSON.stringify(messages, null, 2), 'utf-8');
  } catch (err: any) {
    error('Failed to persist scheduled messages', {
      error: err instanceof Error ? err.message : String(err),
      filePath
    });
    throw err;
  }
}
