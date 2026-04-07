import { ToolResponse, ToolContext, ToolHandler } from "./types.js";
import { loginHandler } from './login.js';
import { sendMessageHandler } from './send-message.js';
import {
  getForumChannelsHandler,
  createForumPostHandler,
  getForumPostHandler,
  replyToForumHandler,
  deleteForumPostHandler
} from './forum.js';
import {
  createTextChannelHandler,
  deleteChannelHandler,
  readMessagesHandler,
  createCategoryHandler,
  editCategoryHandler,
  deleteCategoryHandler,
  editChannelHandler
} from './channel.js';
import {
  getServerInfoHandler,
  listServersHandler,
  searchMessagesHandler
} from "./server.js";
import {
  addReactionHandler,
  addMultipleReactionsHandler,
  removeReactionHandler,
  deleteMessageHandler
} from './reactions.js';
import {
  createWebhookHandler,
  sendWebhookMessageHandler,
  editWebhookHandler,
  deleteWebhookHandler,
  listGuildWebhooksHandler,
  listChannelWebhooksHandler,
  getWebhookHandler
} from './webhooks.js';
import { deployCommandsHandler } from './deploy-commands.js';
import {
  kickMemberHandler,
  banUserHandler,
  unbanUserHandler,
  timeoutMemberHandler,
  removeTimeoutHandler,
  listBansHandler,
  warnUserHandler
} from './moderation.js';
import {
  getAuditLogsHandler,
  getModerationLogsHandler
} from './audit.js';
import {
  createVoiceChannelHandler,
  editVoiceChannelHandler,
  moveMemberHandler,
  setMemberVoiceStateHandler,
  getVoiceStateHandler,
  disconnectAllHandler
} from './voice.js';
import {
  listRolesHandler,
  getRoleHandler,
  createRoleHandler,
  editRoleHandler,
  deleteRoleHandler,
  assignRoleHandler,
  removeRoleHandler,
  getMemberRolesHandler,
  getRoleMembersHandler,
  bulkAssignRoleHandler
} from './roles.js';
import {
  scheduleMessageHandler,
  scheduleAnnouncementHandler,
  cancelScheduledHandler,
  listScheduledHandler
} from './scheduled.js';

// Export tool handlers
export {
  loginHandler,
  sendMessageHandler,
  getForumChannelsHandler,
  createForumPostHandler,
  getForumPostHandler,
  replyToForumHandler,
  deleteForumPostHandler,
  createTextChannelHandler,
  deleteChannelHandler,
  editChannelHandler,
  readMessagesHandler,
  getServerInfoHandler,
  addReactionHandler,
  addMultipleReactionsHandler,
  removeReactionHandler,
  deleteMessageHandler,
  createWebhookHandler,
  sendWebhookMessageHandler,
  editWebhookHandler,
  deleteWebhookHandler,
  listGuildWebhooksHandler,
  listChannelWebhooksHandler,
  getWebhookHandler,
  createCategoryHandler,
  editCategoryHandler,
  deleteCategoryHandler,
  listServersHandler,
  searchMessagesHandler,
  deployCommandsHandler,
  kickMemberHandler,
  banUserHandler,
  unbanUserHandler,
  timeoutMemberHandler,
  removeTimeoutHandler,
  listBansHandler,
  warnUserHandler,
  getAuditLogsHandler,
  getModerationLogsHandler,
  createVoiceChannelHandler,
  editVoiceChannelHandler,
  moveMemberHandler,
  setMemberVoiceStateHandler,
  getVoiceStateHandler,
  disconnectAllHandler,
  listRolesHandler,
  getRoleHandler,
  createRoleHandler,
  editRoleHandler,
  deleteRoleHandler,
  assignRoleHandler,
  removeRoleHandler,
  getMemberRolesHandler,
  getRoleMembersHandler,
  bulkAssignRoleHandler,
  scheduleMessageHandler,
  scheduleAnnouncementHandler,
  cancelScheduledHandler,
  listScheduledHandler
};

// Export common types
export { ToolResponse, ToolContext, ToolHandler };

// Create tool context — now empty since Moll-E owns the connection
export function createToolContext(): ToolContext {
  return {};
}
