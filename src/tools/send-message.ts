import { SendMessageSchema } from '../schemas.js';
import { ToolHandler } from './types.js';
import { proxyToMolle } from './proxy.js';

export const sendMessageHandler: ToolHandler = async (args, _ctx) => {
  const { channelId, message, replyToMessageId } = SendMessageSchema.parse(args);

  return proxyToMolle('POST', `/discord/channels/${channelId}/messages`, {
    content: message,
    replyTo: replyToMessageId
  });
};
