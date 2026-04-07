/**
 * Message Components — Buttons, Select Menus, Interaction Waiting
 * Proxied to Moll-E daemon which holds the discord.js gateway client.
 *
 * Component JSON format (Discord API):
 *   ActionRow: { type: 1, components: [...] }
 *   Button:    { type: 2, style: 1-5, label, custom_id }
 *   StringSelect: { type: 3, custom_id, options: [...] }
 */

import { z } from 'zod';
import { ToolContext, ToolResponse } from './types.js';
import { proxyToMolle } from './proxy.js';
import { discordIdSchema, messageContentSchema } from '../schemas.js';

// --- Schemas ---

const buttonSchema = z.object({
  label: z.string().min(1).max(80),
  customId: z.string().min(1).max(100),
  style: z.enum(['primary', 'secondary', 'success', 'danger', 'link']).default('primary'),
  emoji: z.string().optional(),
  url: z.string().url().optional(),
  disabled: z.boolean().optional()
});

const selectOptionSchema = z.object({
  label: z.string().min(1).max(100),
  value: z.string().min(1).max(100),
  description: z.string().max(100).optional(),
  emoji: z.string().optional(),
  default: z.boolean().optional()
});

export const SendButtonsSchema = z.object({
  channelId: discordIdSchema,
  content: messageContentSchema,
  buttons: z.array(buttonSchema).min(1).max(25),
  replyToMessageId: discordIdSchema.optional()
});

export const SendSelectMenuSchema = z.object({
  channelId: discordIdSchema,
  content: messageContentSchema,
  customId: z.string().min(1).max(100),
  placeholder: z.string().max(150).optional(),
  options: z.array(selectOptionSchema).min(1).max(25),
  minValues: z.number().min(0).max(25).optional(),
  maxValues: z.number().min(1).max(25).optional(),
  replyToMessageId: discordIdSchema.optional()
});

export const AwaitInteractionSchema = z.object({
  channelId: discordIdSchema,
  messageId: discordIdSchema,
  timeoutSeconds: z.number().min(1).max(300).default(60),
  customIds: z.array(z.string()).optional()
});

export const UpdateMessageSchema = z.object({
  channelId: discordIdSchema,
  messageId: discordIdSchema,
  content: z.string().min(1).max(2000).optional(),
  buttons: z.array(buttonSchema).optional(),
  removeComponents: z.boolean().optional()
});

// --- Style mapping ---

const BUTTON_STYLE_MAP: Record<string, number> = {
  primary: 1,
  secondary: 2,
  success: 3,
  danger: 4,
  link: 5
};

// --- Helpers ---

function buildButtonComponents(buttons: z.infer<typeof buttonSchema>[]) {
  // Discord allows max 5 buttons per ActionRow, split into multiple rows
  const rows: Array<{ type: 1; components: unknown[] }> = [];
  for (let i = 0; i < buttons.length; i += 5) {
    const chunk = buttons.slice(i, i + 5);
    rows.push({
      type: 1,
      components: chunk.map(btn => ({
        type: 2,
        style: BUTTON_STYLE_MAP[btn.style] ?? 1,
        label: btn.label,
        ...(btn.style === 'link' ? { url: btn.url } : { custom_id: btn.customId }),
        ...(btn.emoji ? { emoji: { name: btn.emoji } } : {}),
        ...(btn.disabled !== undefined ? { disabled: btn.disabled } : {})
      }))
    });
  }
  return rows;
}

// --- Handlers ---

export async function sendButtonsHandler(
  args: unknown,
  _ctx: ToolContext
): Promise<ToolResponse> {
  const { channelId, content, buttons, replyToMessageId } = SendButtonsSchema.parse(args);

  const components = buildButtonComponents(buttons);

  return proxyToMolle('POST', `/discord/channels/${channelId}/messages`, {
    content,
    components,
    replyTo: replyToMessageId
  });
}

export async function sendSelectMenuHandler(
  args: unknown,
  _ctx: ToolContext
): Promise<ToolResponse> {
  const { channelId, content, customId, placeholder, options, minValues, maxValues, replyToMessageId } = SendSelectMenuSchema.parse(args);

  const components = [{
    type: 1,
    components: [{
      type: 3,
      custom_id: customId,
      ...(placeholder ? { placeholder } : {}),
      ...(minValues !== undefined ? { min_values: minValues } : {}),
      ...(maxValues !== undefined ? { max_values: maxValues } : {}),
      options: options.map(opt => ({
        label: opt.label,
        value: opt.value,
        ...(opt.description ? { description: opt.description } : {}),
        ...(opt.emoji ? { emoji: { name: opt.emoji } } : {}),
        ...(opt.default !== undefined ? { default: opt.default } : {})
      }))
    }]
  }];

  return proxyToMolle('POST', `/discord/channels/${channelId}/messages`, {
    content,
    components,
    replyTo: replyToMessageId
  });
}

export async function awaitInteractionHandler(
  args: unknown,
  _ctx: ToolContext
): Promise<ToolResponse> {
  const { channelId, messageId, timeoutSeconds, customIds } = AwaitInteractionSchema.parse(args);

  // Long-polling request to Moll-E daemon — it holds the gateway connection
  // and waits for the interaction event or timeout
  return proxyToMolle('POST', `/discord/channels/${channelId}/messages/${messageId}/await-interaction`, {
    timeoutMs: timeoutSeconds * 1000,
    customIds
  });
}

export async function updateMessageHandler(
  args: unknown,
  _ctx: ToolContext
): Promise<ToolResponse> {
  const { channelId, messageId, content, buttons, removeComponents } = UpdateMessageSchema.parse(args);

  const body: Record<string, unknown> = {};
  if (content !== undefined) body.content = content;
  if (removeComponents) {
    body.components = [];
  } else if (buttons) {
    body.components = buildButtonComponents(buttons);
  }

  return proxyToMolle('PATCH', `/discord/channels/${channelId}/messages/${messageId}`, body);
}
